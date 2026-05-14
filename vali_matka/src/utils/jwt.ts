import crypto from "node:crypto";
import jwt from "jsonwebtoken";

const JWT_ISSUER = process.env.JWT_ISSUER || "platform";
const JWT_AUDIENCE = process.env.JWT_AUDIENCE || "my-api";
const ACCESS_TOKEN_EXPIRY = "30m";

export interface TokenPayload {
  sub: number;
  role: string;
  version: number;
  jti?: string;
}

export const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

function isTokenPayload(payload: any): payload is TokenPayload {
  return (
    typeof payload === "object" &&
    payload !== null &&
    typeof payload.sub === "number" &&
    typeof payload.role === "string" &&
    typeof payload.version === "number"
  );
}

export const generateAccessToken = (user: {
  id: number;
  role: string;
  token_version: number;
}): string => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined");
  }
  const JWT_SECRET = process.env.JWT_SECRET;
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      version: user.token_version,
      jti: crypto.randomUUID(), // optional but useful
    },
    JWT_SECRET,
    {
      expiresIn: ACCESS_TOKEN_EXPIRY,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }
  );
};

export const generateRefreshToken = (): string => {
  return crypto.randomBytes(64).toString("hex");
};

export const verifyJwtToken = (token: string): TokenPayload => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined");
  }

  const JWT_SECRET = process.env.JWT_SECRET;
  const payload = jwt.verify(token, JWT_SECRET, {
    algorithms: ["HS256"],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE
  });
  if (!isTokenPayload(payload)) {
    throw new TypeError("Invalid token payload structure");
  }
  return payload
};
