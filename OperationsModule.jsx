const threshold = 70;

import React, { useEffect, useMemo, useRef, useState } from "react";

const ACTIVITY = {
  health: "/activity/health",
  categories: "/activity/api/categories",
  operationSheets: "/activity/api/operation-sheets",
  sessions: "/activity/api/activity-sessions",
  closeSession: (sessionId) => `/activity/api/activity-sessions/${sessionId}/close`,
  actions: (sessionId) => `/activity/api/activity-sessions/${sessionId}/actions`,
  startAction: (sessionId) => `/activity/api/activity-sessions/${sessionId}/actions/start`,
  endAction: (actionId) => `/activity/api/actions/${actionId}/end`,
  analyzeSession: "/activity/api/analyze-session",
  actograph: (sessionId) => `/activity/api/activity-sessions/${sessionId}/actograph`,
  compare: "/activity/api/compare-prescribed-vs-real",
};

async function _readJsonOrText(res) {
  const text = await res.text();
  try {
    let json = null;
const trimmed = String(text || "").trim();

if (trimmed.startsWith("<!DOCTYPE") || trimmed.startsWith("<html")) {
  throw new Error(`Réponse HTML reçue au lieu de JSON. Début réponse: ${trimmed.slice(0, 160)}`);
}

try {
  json = trimmed ? JSON.parse(trimmed) : null;
} catch {
  throw new Error(`JSON invalide. Début réponse: ${trimmed.slice(0, 160)}`);
}
    return { json, text };
  } catch {
    return { json: null, text };
  }
}

async function fetchJson(url, options = {}, timeoutMs = 20000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const { json, text } = await _readJsonOrText(res);
    if (!res.ok) {
      const detail = json?.detail || json?.error || text || res.statusText || "Request failed";
      throw new Error(`${res.status} ${res.statusText}: ${detail}`);
    }
    return json ?? (text ? { raw: text } : null);
  } catch (err) {
    if (err?.name === "AbortError") throw new Error("Request timed out");
    throw err;
  } finally {
    clearTimeout(id);
  }
}

function Field({ P, label, children }) {
  return (
    <div style={{ display: "grid", gap: 6 }}>
      <div style={{ fontSize: 11, color: P.textSecondary }}>{label}</div>
      {children}
    </div>
  );
}

export default function OperationsModule({
  P,
  apiBase,
  Card,
  SmallButton,
  selectStyle,
  pushToast,
}) {
  const base = String(apiBase || "").replace(/\/+$/, "") || "http://127.0.0.1:8000";

  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState(true);
  const [lastError, setLastError] = useState("");

  const [categories, setCategories] = useState([]);
  const [catName, setCatName] = useState("");
  const [catColor, setCatColor] = useState("#22d3ee");
  const [catDesc, setCatDesc] = useState("");

  const [sheets, setSheets] = useState([]);
  const [sheetOperator, setSheetOperator] = useState("");
  const [sheetStation, setSheetStation] = useState("");
  const [sheetDesc, setSheetDesc] = useState("");

  const [sessions, setSessions] = useState([]);
  const [sessionOperator, setSessionOperator] = useState("");
  const [sessionSource, setSessionSource] = useState("manual");
  const [sessionNotes, setSessionNotes] = useState("");
  const [sessionSheetId, setSessionSheetId] = useState("");

  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [actions, setActions] = useState([]);
  const [actionCategory, setActionCategory] = useState("");
  const [actionLabel, setActionLabel] = useState("");
  const [actionNotes, setActionNotes] = useState("");

  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const timerStartRef = useRef(0);
  const lastActionIdRef = useRef(null);

  const [analysisResult, setAnalysisResult] = useState(null);
  const [actographResult, setActographResult] = useState(null);

  const categoryOptions = useMemo(() => {
    return (categories || []).map((c) => c.name).filter(Boolean);
  }, [categories]);

  const sheetOptions = useMemo(() => {
    return (sheets || []).map((s) => ({
      id: s.id,
      label: `#${s.id} ${s.station || ""} ${s.operator_id || ""}`.trim(),
    }));
  }, [sheets]);

  async function ping() {
    try {
      await fetchJson(`${base}${ACTIVITY.health}`, {}, 4500);
      setOnline(true);
      setLastError("");
    } catch (e) {
      setOnline(false);
      setLastError(String(e?.message || e));
    }
  }

  async function loadAll() {
    setBusy(true);
    try {
      await ping();
      const cats = await fetchJson(`${base}${ACTIVITY.categories}`, {}, 12000);
      const sh = await fetchJson(`${base}${ACTIVITY.operationSheets}`, {}, 12000);
      const sess = await fetchJson(`${base}${ACTIVITY.sessions}`, {}, 12000);
      setCategories(cats?.categories || []);
      setSheets(sh?.sheets || []);
      setSessions(sess?.sessions || []);
      setLastError("");
      setOnline(true);
    } catch (e) {
      setOnline(false);
      setLastError(String(e?.message || e));
      pushToast?.("Operations backend", String(e?.message || e), "error");
    } finally {
      setBusy(false);
    }
  }

  async function loadActions(sessionId) {
    if (!sessionId) return;
    try {
      const payload = await fetchJson(`${base}${ACTIVITY.actions(sessionId)}`, {}, 12000);
      setActions(payload?.actions || []);
    } catch (e) {
      pushToast?.("Actions", String(e?.message || e), "error");
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    timerStartRef.current = Date.now() - elapsedSec * 1000;
    const t = setInterval(() => {
      const sec = Math.max(0, (Date.now() - timerStartRef.current) / 1000);
      setElapsedSec(sec);
    }, 250);
    return () => clearInterval(t);
  }, [timerRunning]);

  useEffect(() => {
    if (!selectedSessionId) return;
    loadActions(selectedSessionId);
  }, [selectedSessionId]);

  async function createCategory() {
    if (!catName.trim()) {
      pushToast?.("Category", "Name is required.", "warning");
      return;
    }
    setBusy(true);
    try {
      await fetchJson(
        `${base}${ACTIVITY.categories}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: catName.trim(), color: catColor, description: catDesc }),
        },
        12000
      );
      setCatName("");
      setCatDesc("");
      pushToast?.("Category", "Category created.", "info");
      await loadAll();
    } catch (e) {
      pushToast?.("Category", String(e?.message || e), "error");
    } finally {
      setBusy(false);
    }
  }

  async function deleteCategory(id) {
    setBusy(true);
    try {
      await fetchJson(`${base}${ACTIVITY.categories}/${id}`, { method: "DELETE" }, 12000);
      pushToast?.("Category", "Category deleted.", "info");
      await loadAll();
    } catch (e) {
      pushToast?.("Category", String(e?.message || e), "error");
    } finally {
      setBusy(false);
    }
  }

  async function createSheet() {
    setBusy(true);
    try {
      await fetchJson(
        `${base}${ACTIVITY.operationSheets}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operator_id: sheetOperator,
            station: sheetStation,
            description: sheetDesc,
            shift: "day",
            duration_planned_sec: 28800,
            metadata: {},
            prescribed_actions: [],
          }),
        },
        20000
      );
      setSheetDesc("");
      pushToast?.("Operation sheet", "Sheet created.", "info");
      await loadAll();
    } catch (e) {
      pushToast?.("Operation sheet", String(e?.message || e), "error");
    } finally {
      setBusy(false);
    }
  }

  async function createSession() {
    setBusy(true);
    try {
      await fetchJson(
        `${base}${ACTIVITY.sessions}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sheet_id: sessionSheetId ? Number(sessionSheetId) : null,
            operator_id: sessionOperator,
            source: sessionSource,
            notes: sessionNotes,
          }),
        },
        20000
      );
      setSessionNotes("");
      pushToast?.("Session", "Session created.", "info");
      await loadAll();
    } catch (e) {
      pushToast?.("Session", String(e?.message || e), "error");
    } finally {
      setBusy(false);
    }
  }

  async function closeSession(sessionId) {
    setBusy(true);
    try {
      await fetchJson(`${base}${ACTIVITY.closeSession(sessionId)}`, { method: "POST" }, 12000);
      pushToast?.("Session", "Session closed.", "info");
      await loadAll();
    } catch (e) {
      pushToast?.("Session", String(e?.message || e), "error");
    } finally {
      setBusy(false);
    }
  }

  async function startAction() {
    if (!selectedSessionId) {
      pushToast?.("Action", "Select a session first.", "warning");
      return;
    }
    if (!actionCategory) {
      pushToast?.("Action", "Choose a category.", "warning");
      return;
    }
    setBusy(true);
    try {
      const payload = await fetchJson(
        `${base}${ACTIVITY.startAction(selectedSessionId)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category_name: actionCategory,
            start_time_sec: Number(elapsedSec.toFixed(2)),
            label: actionLabel,
            notes: actionNotes,
          }),
        },
        20000
      );
      lastActionIdRef.current = payload?.action_id ?? payload?.id ?? null;
      pushToast?.("Action", `Started: ${actionCategory}`, "info");
      await loadActions(selectedSessionId);
    } catch (e) {
      pushToast?.("Action", String(e?.message || e), "error");
    } finally {
      setBusy(false);
    }
  }

  async function endLastAction() {
    const actionId = lastActionIdRef.current;
    if (!actionId) {
      pushToast?.("Action", "No last action id available. Select action from list.", "warning");
      return;
    }
    setBusy(true);
    try {
      await fetchJson(
        `${base}${ACTIVITY.endAction(actionId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ end_time_sec: Number(elapsedSec.toFixed(2)) }),
        },
        20000
      );
      pushToast?.("Action", `Ended action #${actionId}`, "info");
      await loadActions(selectedSessionId);
    } catch (e) {
      pushToast?.("Action", String(e?.message || e), "error");
    } finally {
      setBusy(false);
    }
  }

  async function analyzeSelectedSession() {
    if (!selectedSessionId) {
      pushToast?.("Analysis", "Select a session first.", "warning");
      return;
    }
    setBusy(true);
    try {
      const payload = await fetchJson(
        `${base}${ACTIVITY.analyzeSession}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: Number(selectedSessionId),
            sheet_id: sessionSheetId ? Number(sessionSheetId) : null,
            fragmentation_threshold: 4.0,
          }),
        },
        45000
      );
      setAnalysisResult(payload);
      pushToast?.("Analysis", "Session analysis complete.", "info");
    } catch (e) {
      pushToast?.("Analysis", String(e?.message || e), "error");
    } finally {
      setBusy(false);
    }
  }

  async function buildActograph() {
    if (!selectedSessionId) {
      pushToast?.("Actograph", "Select a session first.", "warning");
      return;
    }
    setBusy(true);
    try {
      const payload = await fetchJson(`${base}${ACTIVITY.actograph(selectedSessionId)}`, {}, 45000);
      setActographResult(payload);
      pushToast?.("Actograph", "Actograph payload generated.", "info");
    } catch (e) {
      pushToast?.("Actograph", String(e?.message || e), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ fontFamily: "var(--tms-font-display)", fontWeight: 900, fontSize: 18, color: P.textPrimary }}>
            Operations Module
          </div>
          <div style={{ fontSize: 11, color: online ? P.accentGreen : P.accentRed }}>
            {online ? "ONLINE" : "OFFLINE"}
          </div>
          {lastError ? (
            <div style={{ fontSize: 11, color: P.accentRed, maxWidth: 520, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {lastError}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <SmallButton P={P} onClick={() => { setTimerRunning(false); setElapsedSec(0); timerStartRef.current = Date.now(); }} soft>
            Reset timer
          </SmallButton>
          <SmallButton P={P} onClick={() => setTimerRunning((v) => !v)} primary>
            {timerRunning ? "Stop timer" : "Start timer"}
          </SmallButton>
          <SmallButton P={P} onClick={loadAll} disabled={busy}>
            Refresh
          </SmallButton>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Card
          P={P}
          title="Action Categories"
          subtitle="Create, list, delete"
          accent={P.accentCyan}
          right={
            <SmallButton P={P} onClick={createCategory} primary disabled={busy}>
              Create
            </SmallButton>
          }
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 90px", gap: 10, marginBottom: 10 }}>
            <Field P={P} label="Name">
              <input
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                style={{ ...selectStyle(P), width: "100%" }}
                placeholder="e.g., Cutting / Packaging / Transfer"
              />
            </Field>
            <Field P={P} label="Color">
              <input value={catColor} onChange={(e) => setCatColor(e.target.value)} type="color" style={{ height: 38, width: "100%", border: "none", background: "transparent" }} />
            </Field>
          </div>
          <Field P={P} label="Description">
            <input
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              style={{ ...selectStyle(P), width: "100%" }}
              placeholder="Optional"
            />
          </Field>

          <div style={{ marginTop: 10, display: "grid", gap: 8, maxHeight: 220, overflow: "auto" }}>
            {(categories || []).length === 0 ? (
              <div style={{ color: P.textMuted, fontSize: 12 }}>No categories yet.</div>
            ) : (
              categories.map((c) => (
                <div key={c.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", padding: "8px 10px", borderRadius: 8, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}88` }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ width: 10, height: 10, borderRadius: 999, background: c.color || P.accentCyan, boxShadow: `0 0 12px ${c.color || P.accentCyan}66` }} />
                    <div>
                      <div style={{ color: P.textPrimary, fontSize: 12, fontWeight: 800 }}>{c.name}</div>
                      <div style={{ color: P.textMuted, fontSize: 11 }}>{c.description || "-"}</div>
                    </div>
                  </div>
                  <SmallButton P={P} danger onClick={() => deleteCategory(c.id)} disabled={busy}>
                    Delete
                  </SmallButton>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card
          P={P}
          title="Operation Sheets + Sessions"
          subtitle="Prescribed plan + activity session"
          accent={P.accentPurple}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Field P={P} label="Sheet operator id">
              <input value={sheetOperator} onChange={(e) => setSheetOperator(e.target.value)} style={selectStyle(P)} placeholder="operator_001" />
            </Field>
            <Field P={P} label="Sheet station">
              <input value={sheetStation} onChange={(e) => setSheetStation(e.target.value)} style={selectStyle(P)} placeholder="workstation_a" />
            </Field>
          </div>
          <Field P={P} label="Sheet description">
            <input value={sheetDesc} onChange={(e) => setSheetDesc(e.target.value)} style={selectStyle(P)} placeholder="Optional description" />
          </Field>
          <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <SmallButton P={P} onClick={createSheet} primary disabled={busy}>
              Create sheet
            </SmallButton>
          </div>

          <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Field P={P} label="Link sheet (optional)">
              <select value={sessionSheetId} onChange={(e) => setSessionSheetId(e.target.value)} style={selectStyle(P)}>
                <option value="">None</option>
                {sheetOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field P={P} label="Session operator id">
              <input value={sessionOperator} onChange={(e) => setSessionOperator(e.target.value)} style={selectStyle(P)} placeholder="operator_001" />
            </Field>
            <Field P={P} label="Source">
              <select value={sessionSource} onChange={(e) => setSessionSource(e.target.value)} style={selectStyle(P)}>
                <option value="manual">manual</option>
                <option value="csv">csv</option>
                <option value="transcript">transcript</option>
              </select>
            </Field>
            <Field P={P} label="Notes">
              <input value={sessionNotes} onChange={(e) => setSessionNotes(e.target.value)} style={selectStyle(P)} placeholder="Shift A / line 2 / etc." />
            </Field>
          </div>

          <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <SmallButton P={P} onClick={createSession} primary disabled={busy}>
              Create session
            </SmallButton>
          </div>

          <div style={{ marginTop: 12 }}>
            <div style={{ color: P.textSecondary, fontSize: 11, marginBottom: 6 }}>
              Sessions ({(sessions || []).length})
            </div>
            <div style={{ display: "grid", gap: 8, maxHeight: 220, overflow: "auto" }}>
              {(sessions || []).map((s) => (
                <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, borderRadius: 10, border: `1px solid ${P.borderGlow}`, background: `${P.bgSecondary}88`, padding: 10 }}>
                  <div style={{ display: "grid", gap: 2 }}>
                    <div style={{ color: P.textPrimary, fontWeight: 900 }}>Session #{s.id}</div>
                    <div style={{ color: P.textMuted, fontSize: 11 }}>
                      operator: {s.operator_id || "-"} Â· status: {s.status || "-"} Â· source: {s.source || "-"}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <SmallButton P={P} onClick={() => setSelectedSessionId(String(s.id))} primary={String(s.id) === String(selectedSessionId)} disabled={busy}>
                      Select
                    </SmallButton>
                    <SmallButton P={P} onClick={() => closeSession(s.id)} disabled={busy}>
                      Close
                    </SmallButton>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 10 }}>
        <Card
          P={P}
          title="Live Action Recorder"
          subtitle="Start/end actions in real time"
          accent={P.accentOrange}
          right={<div style={{ fontFamily: "var(--tms-font-mono)", color: P.accentOrange, fontWeight: 900 }}>{elapsedSec.toFixed(2)}s</div>}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Field P={P} label="Category">
              <select value={actionCategory} onChange={(e) => setActionCategory(e.target.value)} style={selectStyle(P)}>
                <option value="">Selectâ€¦</option>
                {categoryOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </Field>
            <Field P={P} label="Label (optional)">
              <input value={actionLabel} onChange={(e) => setActionLabel(e.target.value)} style={selectStyle(P)} placeholder="e.g., pick / place / scan" />
            </Field>
          </div>
          <Field P={P} label="Notes (optional)">
            <input value={actionNotes} onChange={(e) => setActionNotes(e.target.value)} style={selectStyle(P)} placeholder="Optional notes" />
          </Field>

          <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <SmallButton P={P} primary onClick={startAction} disabled={busy}>
              Start action
            </SmallButton>
            <SmallButton P={P} onClick={endLastAction} disabled={busy}>
              End last action
            </SmallButton>
            <SmallButton P={P} soft onClick={() => { lastActionIdRef.current = null; pushToast?.("Action", "Cleared last action id.", "info"); }}>
              Clear last id
            </SmallButton>
          </div>

          <div style={{ marginTop: 12 }}>
            <div style={{ color: P.textSecondary, fontSize: 11, marginBottom: 6 }}>
              Actions for session {selectedSessionId || "-"}
            </div>
            <div style={{ display: "grid", gap: 8, maxHeight: 220, overflow: "auto" }}>
              {(actions || []).length === 0 ? (
                <div style={{ color: P.textMuted, fontSize: 12 }}>No actions recorded.</div>
              ) : (
                actions.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => { lastActionIdRef.current = a.id; pushToast?.("Action", `Selected action #${a.id}`, "info"); }}
                    style={{
                      textAlign: "left",
                      borderRadius: 10,
                      border: `1px solid ${P.borderGlow}`,
                      background: `${P.bgSecondary}88`,
                      padding: 10,
                      cursor: "pointer",
                      color: P.textPrimary,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <strong style={{ color: P.textPrimary }}>#{a.id} Â· {a.category_name}</strong>
                      <span style={{ fontFamily: "var(--tms-font-mono)", color: P.textMuted }}>
                        {Number(a.start_time_sec || 0).toFixed(2)} â†’ {a.end_time_sec == null ? "â€¦" : Number(a.end_time_sec).toFixed(2)}
                      </span>
                    </div>
                    <div style={{ marginTop: 4, color: P.textSecondary, fontSize: 11 }}>
                      {a.label || "-"} {a.notes ? `Â· ${a.notes}` : ""}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </Card>

        <Card
          P={P}
          title="Session Analysis"
          subtitle="Fragmentation + actograph"
          accent={P.accentTeal}
          right={
            <div style={{ display: "flex", gap: 8 }}>
              <SmallButton P={P} onClick={buildActograph} disabled={busy || !selectedSessionId}>
                Actograph
              </SmallButton>
              <SmallButton P={P} onClick={analyzeSelectedSession} primary disabled={busy || !selectedSessionId}>
                Analyze
              </SmallButton>
            </div>
          }
        >
          <div style={{ display: "grid", gap: 8 }}>
            <div style={{ color: P.textMuted, fontSize: 11 }}>
              Tip: select an action row to set the â€œlast action idâ€, then click â€œEnd last actionâ€.
            </div>
            <pre
              style={{
                margin: 0,
                whiteSpace: "pre-wrap",
                maxHeight: 340,
                overflow: "auto",
                background: `${P.bgSecondary}aa`,
                border: `1px solid ${P.borderGlow}`,
                borderRadius: 8,
                padding: 12,
                color: P.textPrimary,
                fontSize: 11,
                lineHeight: 1.55,
              }}
            >
              {JSON.stringify({ analysis: analysisResult, actograph: actographResult }, null, 2)}
            </pre>
          </div>
        </Card>
      </div>
    </div>
  );
}



