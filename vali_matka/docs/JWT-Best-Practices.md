# JWT Authentication — Best Practices Guide
> Token Generation | Storage Strategy | Secure API Design

---

## 1. What is JWT and Why It Matters

JSON Web Tokens (JWT) are a compact, URL-safe way to represent claims between two parties. They are the most widely adopted method for stateless API authentication — but only when implemented correctly.

> **Key Principle:** JWTs prove identity via cryptographic signature. The server never needs to look them up — it just verifies the signature. This makes them fast, but requires careful design to handle revocation and security.

A JWT has three parts separated by dots:

- **Header** — algorithm and token type (e.g. HS256, RS256)
- **Payload** — claims: user ID, role, expiry, issue time
- **Signature** — cryptographic proof the token hasn't been tampered with

```json
// Decoded JWT payload example
{
  "sub": "user_id_123",      // Subject (user identifier)
  "iat": 1710000000,         // Issued at (Unix timestamp)
  "exp": 1710003600,         // Expiry — keep short: 15-60 min
  "jti": "unique-token-id",  // JWT ID — used for revocation
  "role": "admin",           // Non-sensitive claims only
  "version": 5               // Token version for instant logout
}

// NEVER put in payload:
// passwords, credit card numbers, SSN, raw PII
// Payload is Base64 encoded — not encrypted!
```

---

## 2. Signing Algorithms

Choosing the right algorithm is the first critical decision.

| Algorithm | Type | Use Case | Recommended |
|-----------|------|----------|-------------|
| HS256 | Symmetric (shared secret) | Single service / monolith | Yes — simple apps |
| RS256 | Asymmetric (public/private key) | Distributed / microservices | Yes — best practice |
| ES256 | Asymmetric (elliptic curve) | High-performance systems | Yes — advanced |
| `none` | No signature | Never use this | **NEVER** |

> **Tip:** For microservices, use RS256 — the private key signs tokens, all services verify using the public key. No need to share secrets between services.

### Critical: Always Whitelist the Algorithm

Always explicitly set the allowed algorithm when verifying. Never let the token header decide:

```js
// WRONG — algorithm confusion attack possible
jwt.verify(token, secret)

// CORRECT — always whitelist explicitly
jwt.verify(token, process.env.JWT_SECRET, {
  algorithms: ['HS256'],  // whitelist only
  issuer: 'your-app',
  audience: 'your-api'
})
```

---

## 3. Access Token + Refresh Token Strategy

Never use a single long-lived token. Always use a two-token system:

| Token Type | Lifespan | Stored In | Stored in DB? | Purpose |
|------------|----------|-----------|---------------|---------|
| Access Token | 15 – 60 min | Memory / Auth header | No | Authenticate API calls |
| Refresh Token | 7 – 30 days | HttpOnly Cookie | Yes (hashed) | Get new access token |

### Token Generation

```js
// utils/token.js
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// Access token — short-lived JWT
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      version: user.token_version  // for instant logout
    },
    process.env.JWT_SECRET,
    { expiresIn: '15m', issuer: 'your-app' }
  );
};

// Refresh token — random bytes, NOT a JWT
export const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString('hex');
};

// Always hash before storing
export const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};
```

---

## 4. What to Store in the Database

> **Short Answer:** Access tokens go in **NO** database. Refresh tokens **ALWAYS** go in the database (hashed). Add a `token_version` column to your users table for instant logout support — no Redis needed.

### 4.1 Refresh Token Table

```sql
-- Create refresh_tokens table
CREATE TABLE refresh_tokens (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     INT  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  TEXT NOT NULL UNIQUE,  -- SHA-256 hash, never store raw
  device_info TEXT,                  -- 'Chrome / Android'
  ip_address  TEXT,                  -- for audit trail
  expires_at  TIMESTAMP NOT NULL,
  created_at  TIMESTAMP DEFAULT NOW(),
  is_revoked  BOOLEAN DEFAULT FALSE
);

-- Index for fast lookups
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_hash ON refresh_tokens(token_hash);
```

### 4.2 Version Counter (Instant Logout, No Redis)

Add one column to your users table — this gives instant logout capability without any extra infrastructure:

```sql
-- One column in users table
ALTER TABLE users ADD COLUMN token_version INT DEFAULT 1;

-- Logout ALL devices instantly:
UPDATE users SET token_version = token_version + 1 WHERE id = $1;

-- All existing tokens immediately fail the version check.
```

```js
// In auth middleware — verify version on every request
const user = await db.findUserById(decoded.sub); // you likely fetch user anyway

if (decoded.version !== user.token_version) {
  return res.status(401).json({ error: 'Session invalidated. Please login again.' });
}

// Costs: 1 DB read — same query you'd do anyway for user data
```

---

## 5. Complete Authentication Flow

### 5.1 Login

```js
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const user = await db.findByEmail(email);
  if (!user || !await bcrypt.compare(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // Generate tokens
  const accessToken  = generateAccessToken(user);
  const refreshToken = generateRefreshToken();

  // Save hashed refresh token to DB
  await db.query(
    `INSERT INTO refresh_tokens (user_id, token_hash, device_info, expires_at)
     VALUES ($1, $2, $3, NOW() + INTERVAL '30 days')`,
    [user.id, hashToken(refreshToken), req.headers['user-agent']]
  );

  // Refresh token in HttpOnly cookie — not accessible to JS
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: true,          // HTTPS only
    sameSite: 'Strict',    // CSRF protection
    maxAge: 30 * 24 * 60 * 60 * 1000  // 30 days in ms
  });

  res.json({ accessToken }); // Access token in response body
});
```

### 5.2 API Middleware (Every Protected Route)

```js
// middleware/auth.js
export const authenticate = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.split(' ')[1]; // Bearer <token>

  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'your-app'
    });

    const user = await db.findUserById(decoded.sub);
    if (!user) return res.status(401).json({ error: 'User not found' });

    // Version check — catches forced logouts
    if (decoded.version !== user.token_version) {
      return res.status(401).json({ error: 'Session expired' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(403).json({ error: 'Invalid token' });
  }
};
```

### 5.3 Refresh Token Rotation

Each refresh token can only be used **ONCE**. On reuse detection, revoke all sessions — it indicates a stolen token.

```js
app.post('/refresh', async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) return res.status(401).json({ error: 'No refresh token' });

  const tokenHash = hashToken(refreshToken);

  const stored = await db.query(
    'SELECT * FROM refresh_tokens WHERE token_hash = $1 AND is_revoked = FALSE',
    [tokenHash]
  );

  if (!stored.rows[0]) {
    // Token reuse detected — revoke ALL sessions for this user
    await db.query(
      'UPDATE refresh_tokens SET is_revoked = TRUE WHERE user_id = $1',
      [decoded.sub]
    );
    return res.status(403).json({ error: 'Token reuse detected. All sessions revoked.' });
  }

  // Check expiry
  if (new Date(stored.rows[0].expires_at) < new Date()) {
    return res.status(401).json({ error: 'Refresh token expired' });
  }

  const user = await db.findUserById(stored.rows[0].user_id);

  // ROTATE: delete old, create new
  await db.query('DELETE FROM refresh_tokens WHERE token_hash = $1', [tokenHash]);

  const newRefreshToken = generateRefreshToken();
  await db.query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '30 days')`,
    [user.id, hashToken(newRefreshToken)]
  );

  res.cookie('refreshToken', newRefreshToken, { httpOnly: true, secure: true, sameSite: 'Strict' });
  res.json({ accessToken: generateAccessToken(user) });
});
```

### 5.4 Logout

```js
// Single device logout
app.post('/logout', authenticate, async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  await db.query(
    'DELETE FROM refresh_tokens WHERE token_hash = $1',
    [hashToken(refreshToken)]
  );

  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
});

// All devices logout (or after password change)
app.post('/logout-all', authenticate, async (req, res) => {
  await db.query(
    'UPDATE users SET token_version = token_version + 1 WHERE id = $1',
    [req.user.id]
  );

  await db.query(
    'DELETE FROM refresh_tokens WHERE user_id = $1',
    [req.user.id]
  );

  res.clearCookie('refreshToken');
  res.json({ message: 'All sessions terminated' });
});
```

---

## 6. Secure Client-Side Token Storage

| Storage Method | XSS Risk | CSRF Risk | Recommended | Notes |
|----------------|----------|-----------|-------------|-------|
| `localStorage` | High | Safe | No | JS readable — XSS attack steals tokens |
| `sessionStorage` | High | Safe | No | Same XSS risk as localStorage |
| HttpOnly Cookie | Safe | Moderate | Yes (with CSRF token) | Best for refresh tokens |
| Memory (JS var) | Moderate | Safe | Yes for access tokens | Lost on page refresh — by design |

> **Recommended Pattern:** Store access token in memory (JavaScript variable). Store refresh token in `HttpOnly` + `Secure` + `SameSite=Strict` cookie. Access token is fetched fresh via `/refresh` on page load.

---

## 7. Database Cleanup (No Redis Needed)

Run a daily cron job to keep the `refresh_tokens` table lean:

```js
// cron/cleanupTokens.js — run daily via node-cron or OS cron
import cron from 'node-cron';

cron.schedule('0 2 * * *', async () => {  // 2 AM daily
  const result = await db.query(`
    DELETE FROM refresh_tokens
    WHERE expires_at < NOW()
       OR is_revoked = TRUE
  `);
  console.log(`Cleaned up ${result.rowCount} expired tokens`);
});
```

---

## 8. Security Checklist

| Item | Requirement | Status |
|------|-------------|--------|
| JWT Secret | 256+ bit random string in env variable | Must Have |
| Token Expiry | Access: 15 min, Refresh: 7-30 days | Must Have |
| Algorithm Whitelist | Explicitly set in `jwt.verify()` | Must Have |
| Refresh Token Hash | SHA-256 hash stored, never raw | Must Have |
| HttpOnly Cookie | For refresh token only | Must Have |
| HTTPS Only | Never transmit tokens over HTTP | Must Have |
| Token Version | `token_version` in users table | Recommended |
| `iss` / `aud` Claims | Issuer and audience in payload | Recommended |
| Rate Limiting | On `/login` and `/refresh` endpoints | Recommended |
| Token Rotation | New refresh token on every `/refresh` call | Recommended |
| DB Cleanup Cron | Daily deletion of expired tokens | Recommended |
| Device Info Logging | Log device/IP for audit trail | Optional |

---

## 9. Final Recommendation Summary

| What | Decision | Why |
|------|----------|-----|
| Access token in DB | No | Stateless, short-lived — signature is enough |
| Refresh token in DB | Yes (hashed) | Long-lived — must validate and rotate |
| Redis blacklist | Skip | Use `token_version` counter instead |
| `token_version` column | Yes | Free instant logout for all sessions |
| DB cleanup cron | Yes | Keep `refresh_tokens` table lean |
| HttpOnly cookie | Yes (refresh only) | Protects against XSS token theft |
| Short access token TTL | 15 minutes | Limits damage if token is leaked |

> **Bottom Line:** This setup gives you production-grade security using only your existing database — no Redis, no extra infrastructure. Short-lived access tokens + rotating refresh tokens + `token_version` counter covers 99% of real-world security requirements.
