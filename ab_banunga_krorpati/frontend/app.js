/* ── Config ───────────────────────────────────────────────────────────── */
let API = "/api/v1"; // fallback; overridden by /config on init
const PREDICT_INTERVAL_MS = 60_000; // auto-refresh every 60 s

/* ── Clock ────────────────────────────────────────────────────────────── */
function startClock() {
  const el = document.getElementById("clock");
  const tick = () => {
    el.textContent = new Date().toLocaleTimeString();
  };
  tick();
  setInterval(tick, 1000);
}

/* ── Fetch helpers ────────────────────────────────────────────────────── */
async function apiFetch(path) {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || res.statusText);
  }
  return res.json();
}

async function apiPost(path, body = {}) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || res.statusText);
  }
  return res.json();
}

/* ── Prediction ───────────────────────────────────────────────────────── */
async function fetchPredict() {
  const btn = document.getElementById("btn-predict");
  btn.disabled = true;
  btn.textContent = "Predicting…";

  try {
    const d = await apiFetch("/predict");
    renderPrediction(d);
  } catch (e) {
    document.getElementById("winner-display").textContent = "Error";
    document.getElementById("winner-display").className = "winner-display error";
    console.error(e);
  } finally {
    btn.disabled = false;
    btn.textContent = "Predict Now";
  }
}

function renderPrediction(d) {
  const winnerEl = document.getElementById("winner-display");
  winnerEl.textContent = d.predicted_winner;
  winnerEl.className =
    "winner-display " + (d.predicted_winner === "Player A" ? "winner-a" : "winner-b");

  // Confidence bar
  const bar = document.getElementById("conf-bar");
  bar.style.width = d.confidence + "%";
  document.getElementById("conf-value").textContent = d.confidence + "%";

  // Ensemble
  document.getElementById("ensemble-winner").textContent = d.ensemble_winner;
  document.getElementById("ensemble-winner").className =
    "value " + (d.ensemble_winner === "Player A" ? "col-a" : "col-b");
  document.getElementById("ensemble-conf").textContent = d.ensemble_confidence + "%";
  document.getElementById("votes").textContent =
    `${d.votes_for_B} / ${d.total_models}`;

  // Model badge
  document.getElementById("model-badge").textContent = d.model_used.replace("_", " ");

  // Per-model chips
  const row = document.getElementById("per-model-row");
  row.innerHTML = Object.entries(d.per_model)
    .map(([name, v]) => `
      <div class="per-model-chip">
        <span class="chip-name">${name.replace(/_/g, " ")}</span>
        <span class="chip-pred ${v.predicted === "Player A" ? "col-a" : "col-b"}">
          ${v.predicted} (${(v.confidence_B * 100).toFixed(1)}% B)
        </span>
      </div>`)
    .join("");
}

/* ── Stats ────────────────────────────────────────────────────────────── */
async function fetchStats() {
  try {
    const d = await apiFetch("/stats");
    renderStats(d);
  } catch (e) {
    console.error("Stats error:", e);
  }
}

function renderStats(d) {
  const ov = d.overall;
  document.getElementById("overall-stats").innerHTML = `
    <div class="stat-item">
      <div class="s-label">Player A</div>
      <div class="s-value col-a">${ov.player_a.wins.toLocaleString()}</div>
      <div class="s-pct">${ov.player_a.pct}%</div>
    </div>
    <div class="stat-item">
      <div class="s-label">Player B</div>
      <div class="s-value col-b">${ov.player_b.wins.toLocaleString()}</div>
      <div class="s-pct">${ov.player_b.pct}%</div>
    </div>`;

  const l = d.last_100;
  document.getElementById("last100-stats").innerHTML = `
    <div class="stat-item">
      <div class="s-label">Player A</div>
      <div class="s-value col-a">${l.player_a.wins}</div>
      <div class="s-pct">${l.player_a.pct}%</div>
    </div>
    <div class="stat-item">
      <div class="s-label">Player B</div>
      <div class="s-value col-b">${l.player_b.wins}</div>
      <div class="s-pct">${l.player_b.pct}%</div>
    </div>`;

  const s = d.current_streak;
  document.getElementById("streak-display").innerHTML = `
    <div class="streak-winner ${s.winner === "Player A" ? "col-a" : "col-b"}">${s.winner}</div>
    <div class="streak-count ${s.winner === "Player A" ? "col-a" : "col-b"}">${s.count}</div>
    <div class="streak-label">consecutive wins</div>`;

  // Daily chart
  const maxTotal = Math.max(...d.daily.map((r) => r.total));
  const chartHtml = d.daily
    .map((r) => {
      const aPct = ((r.a_wins / maxTotal) * 100).toFixed(1);
      const bPct = ((r.b_wins / maxTotal) * 100).toFixed(1);
      return `
      <div class="day-row">
        <span class="day-label">${r.date.slice(5)}</span>
        <div class="bar-wrap"><div class="bar-a" style="width:${aPct}%"></div></div>
        <div class="bar-wrap"><div class="bar-b" style="width:${bPct}%"></div></div>
        <span class="day-total">${r.total}</span>
      </div>`;
    })
    .join("");
  document.getElementById("daily-chart").innerHTML = `
    <div class="day-row" style="font-size:10px;color:var(--muted)">
      <span></span><span>Player A</span><span>Player B</span><span>Total</span>
    </div>${chartHtml}`;
}

/* ── History ──────────────────────────────────────────────────────────── */
async function fetchHistory() {
  try {
    const d = await apiFetch("/history?limit=40");
    const html = d.history
      .slice()
      .reverse()
      .map(
        (r) => `
        <div class="history-item">
          <span class="h-time">${r.time}</span>
          <span class="h-winner ${r.winner === "Player A" ? "col-a" : "col-b"}">${r.winner}</span>
        </div>`
      )
      .join("");
    document.getElementById("history-list").innerHTML = html;
  } catch (e) {
    console.error("History error:", e);
  }
}

/* ── Model Info ───────────────────────────────────────────────────────── */
async function fetchModelInfo() {
  try {
    const d = await apiFetch("/model");
    renderModelInfo(d);
  } catch (e) {
    document.getElementById("model-info-grid").innerHTML =
      `<div class="error">Models not trained. Click "Retrain Model".</div>`;
  }
}

function renderModelInfo(d) {
  const models = d.models || {};
  const best = d.best_model;
  const html = Object.entries(models)
    .map(([name, m]) => `
      <div class="model-info-item ${name === best ? "best" : ""}">
        <div class="mi-name">${name.replace(/_/g, " ")}</div>
        <div class="mi-acc">${(m.cv_accuracy * 100).toFixed(2)}%</div>
        <div class="mi-std">± ${(m.cv_std * 100).toFixed(2)}% CV</div>
      </div>`)
    .join("");
  document.getElementById("model-info-grid").innerHTML = html ||
    `<div class="loading">No model data available.</div>`;
}

/* ── Retrain ──────────────────────────────────────────────────────────── */
async function retrain() {
  const btn = document.getElementById("btn-retrain");
  const status = document.getElementById("retrain-status");
  btn.disabled = true;
  btn.textContent = "Training…";
  status.textContent = "Training in progress, please wait…";
  status.className = "retrain-status";

  try {
    const d = await apiPost("/model/retrain");
    status.textContent = `Done! Best model: ${d.best_model} (${(d.best_cv_accuracy * 100).toFixed(2)}%)`;
    await Promise.all([fetchPredict(), fetchModelInfo(), fetchStats()]);
  } catch (e) {
    status.className = "retrain-status error";
    status.textContent = "Training failed: " + e.message;
  } finally {
    btn.disabled = false;
    btn.textContent = "Retrain Model";
  }
}

/* ── Init ─────────────────────────────────────────────────────────────── */
async function init() {
  startClock();

  // Load API base URL from server config
  try {
    const cfg = await fetch("/config").then((r) => r.json());
    if (cfg.apiUrl) API = cfg.apiUrl + "/api/v1";
  } catch (_) {
    // keep fallback
  }

  await Promise.all([fetchPredict(), fetchStats(), fetchHistory(), fetchModelInfo()]);

  // Auto-refresh prediction every minute
  setInterval(async () => {
    await Promise.all([fetchPredict(), fetchStats(), fetchHistory()]);
  }, PREDICT_INTERVAL_MS);
}

document.addEventListener("DOMContentLoaded", init);
