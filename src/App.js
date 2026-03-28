import { useState, useEffect, useCallback } from "react";

const COLORS = {
  bg: "#0a0e1a",
  surface: "#111827",
  surfaceHover: "#1a2235",
  border: "#1e2d45",
  accent: "#00d4ff",
  accentDim: "#0099bb",
  green: "#00e676",
  yellow: "#ffd740",
  red: "#ff5252",
  purple: "#bb86fc",
  text: "#e2e8f0",
  textDim: "#64748b",
  textMid: "#94a3b8",
};

const mockPipelines = [
  { id: 1, name: "main", repo: "devflow/core", status: "success", duration: "2m 34s", successRate: 94, runs: 142, lastRun: "3 min ago" },
  { id: 2, name: "feature/ai-review", repo: "devflow/core", status: "running", duration: "1m 12s", successRate: 87, runs: 38, lastRun: "just now" },
  { id: 3, name: "release/v2.1", repo: "devflow/api", status: "failed", duration: "4m 01s", successRate: 72, runs: 89, lastRun: "12 min ago" },
  { id: 4, name: "hotfix/auth", repo: "devflow/auth", status: "success", duration: "58s", successRate: 98, runs: 21, lastRun: "1 hr ago" },
];

const mockDeps = [
  { name: "react", current: "18.2.0", latest: "19.1.0", severity: "major", repo: "devflow/core" },
  { name: "axios", current: "1.3.4", latest: "1.7.2", severity: "minor", repo: "devflow/api" },
  { name: "lodash", current: "4.17.19", latest: "4.17.21", severity: "patch", repo: "devflow/core" },
  { name: "express", current: "4.18.0", latest: "5.0.0", severity: "major", repo: "devflow/api" },
  { name: "openai", current: "3.2.1", latest: "4.52.0", severity: "major", repo: "devflow/ai" },
  { name: "jest", current: "29.0.0", latest: "29.7.0", severity: "minor", repo: "devflow/core" },
];

const mockPRs = [
  { id: "#142", title: "Add AI-powered test generation to CI pipeline", author: "riddhi511", status: "open", comments: 4, aiScore: 91 },
  { id: "#139", title: "Refactor dependency scanner to async pattern", author: "alex.dev", status: "open", comments: 2, aiScore: 78 },
  { id: "#137", title: "Fix flaky test in auth module", author: "riddhi511", status: "merged", comments: 7, aiScore: 95 },
  { id: "#133", title: "Update OpenAI SDK to v4", author: "maya.k", status: "open", comments: 1, aiScore: 62 },
];

const mockFlaky = [
  { test: "AuthService > login > handles expired tokens", failures: 14, runs: 100, file: "auth.test.js" },
  { test: "PaymentFlow > checkout > concurrent sessions", failures: 9, runs: 100, file: "payment.test.js" },
  { test: "WebSocket > reconnects after timeout", failures: 6, runs: 100, file: "ws.test.js" },
];

const StatusBadge = ({ status }) => {
  const cfg = {
    success: { color: COLORS.green, label: "✓ Passed", bg: "#00e67620" },
    failed: { color: COLORS.red, label: "✗ Failed", bg: "#ff525220" },
    running: { color: COLORS.yellow, label: "↻ Running", bg: "#ffd74020" },
    open: { color: COLORS.accent, label: "Open", bg: "#00d4ff20" },
    merged: { color: COLORS.purple, label: "Merged", bg: "#bb86fc20" },
  }[status] || { color: COLORS.textDim, label: status, bg: "#ffffff10" };

  return (
    <span style={{
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}40`,
      borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 700,
      fontFamily: "monospace", letterSpacing: 0.5,
    }}>{cfg.label}</span>
  );
};

const SeverityBadge = ({ severity }) => {
  const cfg = {
    major: { color: COLORS.red, bg: "#ff525220" },
    minor: { color: COLORS.yellow, bg: "#ffd74020" },
    patch: { color: COLORS.green, bg: "#00e67620" },
  }[severity];
  return (
    <span style={{
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}40`,
      borderRadius: 4, padding: "1px 8px", fontSize: 10, fontWeight: 700, textTransform: "uppercase",
    }}>{severity}</span>
  );
};

const MetricCard = ({ label, value, sub, color, icon }) => (
  <div style={{
    background: COLORS.surface, border: `1px solid ${COLORS.border}`,
    borderRadius: 12, padding: "20px 24px", flex: 1, minWidth: 140,
    borderTop: `3px solid ${color}`,
  }}>
    <div style={{ fontSize: 22, marginBottom: 4 }}>{icon}</div>
    <div style={{ fontSize: 28, fontWeight: 800, color, fontFamily: "monospace" }}>{value}</div>
    <div style={{ fontSize: 12, color: COLORS.textDim, marginTop: 2 }}>{label}</div>
    {sub && <div style={{ fontSize: 11, color: COLORS.textMid, marginTop: 4 }}>{sub}</div>}
  </div>
);

const ProgressBar = ({ value, color }) => (
  <div style={{ background: "#ffffff10", borderRadius: 4, height: 6, width: "100%", overflow: "hidden" }}>
    <div style={{ width: `${value}%`, background: color, height: "100%", borderRadius: 4, transition: "width 0.6s ease" }} />
  </div>
);

export default function App() {
  const [tab, setTab] = useState("pipelines");
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState([
    { role: "assistant", text: "👋 Hi! I'm your DevFlow AI assistant. Ask me about pipeline health, flaky tests, dependency risks, or PR reviews." }
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setPulse(p => !p), 1200);
    return () => clearInterval(t);
  }, []);

  const sendAI = useCallback(async () => {
    if (!aiInput.trim() || aiLoading) return;
    const userMsg = aiInput.trim();
    setAiMessages(m => [...m, { role: "user", text: userMsg }]);
    setAiInput("");
    setAiLoading(true);

    try {
      const systemPrompt = `You are DevFlow AI, an expert developer productivity assistant embedded in a CI/CD dashboard.
You have access to the following live data:
- Pipelines: ${JSON.stringify(mockPipelines)}
- Dependencies: ${JSON.stringify(mockDeps)}
- PRs: ${JSON.stringify(mockPRs)}
- Flaky Tests: ${JSON.stringify(mockFlaky)}
Answer questions about pipeline health, dependency risks, flaky tests, PR quality, and developer productivity. Be concise, technical, and actionable.`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: systemPrompt,
          messages: [{ role: "user", content: userMsg }],
        }),
      });

      const data = await response.json();
      const reply = data.content?.map(b => b.text || "").join("") || "Sorry, I couldn't process that.";
      setAiMessages(m => [...m, { role: "assistant", text: reply }]);
    } catch {
      setAiMessages(m => [...m, { role: "assistant", text: "⚠ Could not reach AI. Check your API key in the .env file." }]);
    }
    setAiLoading(false);
  }, [aiInput, aiLoading]);

  const tabs = ["pipelines", "dependencies", "prs", "flaky", "ai-assist"];
  const tabLabels = { pipelines: "⚡ Pipelines", dependencies: "📦 Dependencies", prs: "🔀 Pull Requests", flaky: "🧪 Flaky Tests", "ai-assist": "🤖 AI Assist" };

  const successCount = mockPipelines.filter(p => p.status === "success").length;
  const failCount = mockPipelines.filter(p => p.status === "failed").length;
  const majorDeps = mockDeps.filter(d => d.severity === "major").length;

  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", fontFamily: "'JetBrains Mono', 'Fira Code', monospace", color: COLORS.text }}>
      {/* Header */}
      <div style={{ background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`, padding: "16px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 36, height: 36, background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.purple})`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⚡</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: -0.5, color: COLORS.accent }}>DevFlow</div>
            <div style={{ fontSize: 10, color: COLORS.textDim, letterSpacing: 2, textTransform: "uppercase" }}>Developer Productivity Dashboard</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: COLORS.textMid }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: pulse ? COLORS.green : COLORS.accentDim, transition: "background 0.4s" }} />
          Live • Updated just now
        </div>
      </div>

      <div style={{ padding: "24px 32px" }}>
        {/* Metrics */}
        <div style={{ display: "flex", gap: 16, marginBottom: 28, flexWrap: "wrap" }}>
          <MetricCard label="Pipelines Healthy" value={`${successCount}/${mockPipelines.length}`} sub="Last 24 hours" color={COLORS.green} icon="✓" />
          <MetricCard label="Failed Builds" value={failCount} sub="Needs attention" color={COLORS.red} icon="✗" />
          <MetricCard label="Major Dep Updates" value={majorDeps} sub="Breaking changes" color={COLORS.yellow} icon="⚠" />
          <MetricCard label="Open PRs" value={mockPRs.filter(p => p.status === "open").length} sub="Awaiting review" color={COLORS.accent} icon="⟶" />
          <MetricCard label="Flaky Tests" value={mockFlaky.length} sub="Auto-detected" color={COLORS.purple} icon="~" />
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 20, borderBottom: `1px solid ${COLORS.border}` }}>
          {tabs.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              background: tab === t ? `${COLORS.accent}15` : "transparent",
              border: "none", borderBottom: tab === t ? `2px solid ${COLORS.accent}` : "2px solid transparent",
              color: tab === t ? COLORS.accent : COLORS.textDim,
              padding: "10px 18px", cursor: "pointer", fontSize: 12, fontWeight: 700,
              fontFamily: "monospace", letterSpacing: 0.5, transition: "all 0.2s",
            }}>{tabLabels[t]}</button>
          ))}
        </div>

        {/* Pipelines */}
        {tab === "pipelines" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {mockPipelines.map(p => (
              <div key={p.id} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "16px 20px", display: "flex", alignItems: "center", gap: 20 }}>
                <div style={{ flex: 2 }}>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: COLORS.textDim, marginTop: 2 }}>{p.repo} · {p.lastRun}</div>
                </div>
                <StatusBadge status={p.status} />
                <div style={{ flex: 1, minWidth: 120 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 11, color: COLORS.textDim }}>Success rate</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: p.successRate >= 90 ? COLORS.green : p.successRate >= 80 ? COLORS.yellow : COLORS.red }}>{p.successRate}%</span>
                  </div>
                  <ProgressBar value={p.successRate} color={p.successRate >= 90 ? COLORS.green : p.successRate >= 80 ? COLORS.yellow : COLORS.red} />
                </div>
                <div style={{ textAlign: "right", minWidth: 80 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.textMid }}>{p.duration}</div>
                  <div style={{ fontSize: 11, color: COLORS.textDim }}>{p.runs} runs</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Dependencies */}
        {tab === "dependencies" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 12, color: COLORS.textDim, marginBottom: 4 }}>{mockDeps.length} outdated packages · {majorDeps} require immediate attention</div>
            {mockDeps.map((d, i) => (
              <div key={i} style={{ background: COLORS.surface, border: `1px solid ${d.severity === "major" ? COLORS.red + "40" : COLORS.border}`, borderRadius: 10, padding: "14px 20px", display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ flex: 2 }}>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{d.name}</div>
                  <div style={{ fontSize: 11, color: COLORS.textDim, marginTop: 2 }}>{d.repo}</div>
                </div>
                <div style={{ fontFamily: "monospace", fontSize: 12 }}>
                  <span style={{ color: COLORS.red }}>{d.current}</span>
                  <span style={{ color: COLORS.textDim }}> → </span>
                  <span style={{ color: COLORS.green }}>{d.latest}</span>
                </div>
                <SeverityBadge severity={d.severity} />
                <button style={{ background: `${COLORS.accent}15`, border: `1px solid ${COLORS.accent}40`, color: COLORS.accent, borderRadius: 6, padding: "5px 14px", cursor: "pointer", fontSize: 11, fontWeight: 700, fontFamily: "monospace" }}>Auto-PR ↗</button>
              </div>
            ))}
          </div>
        )}

        {/* PRs */}
        {tab === "prs" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {mockPRs.map((pr, i) => (
              <div key={i} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "16px 20px", display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ fontSize: 13, color: COLORS.textDim, minWidth: 40, fontFamily: "monospace" }}>{pr.id}</div>
                <div style={{ flex: 3 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{pr.title}</div>
                  <div style={{ fontSize: 11, color: COLORS.textDim, marginTop: 2 }}>@{pr.author} · {pr.comments} comments</div>
                </div>
                <StatusBadge status={pr.status} />
                <div style={{ textAlign: "center", minWidth: 80 }}>
                  <div style={{ fontSize: 11, color: COLORS.textDim, marginBottom: 3 }}>AI Score</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: pr.aiScore >= 90 ? COLORS.green : pr.aiScore >= 75 ? COLORS.yellow : COLORS.red, fontFamily: "monospace" }}>{pr.aiScore}</div>
                </div>
              </div>
            ))}
            <div style={{ fontSize: 11, color: COLORS.textDim, textAlign: "center", marginTop: 8 }}>AI scores via automated code review · Powered by Claude</div>
          </div>
        )}

        {/* Flaky Tests */}
        {tab === "flaky" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ background: `${COLORS.yellow}10`, border: `1px solid ${COLORS.yellow}30`, borderRadius: 10, padding: "12px 16px", fontSize: 12, color: COLORS.yellow, marginBottom: 4 }}>
              ⚠ {mockFlaky.length} flaky tests detected — responsible for ~67% of unexpected pipeline failures.
            </div>
            {mockFlaky.map((t, i) => (
              <div key={i} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: "16px 20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, fontFamily: "monospace" }}>{t.test}</div>
                    <div style={{ fontSize: 11, color: COLORS.textDim, marginTop: 3 }}>{t.file}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.red, fontFamily: "monospace" }}>{t.failures}%</div>
                    <div style={{ fontSize: 10, color: COLORS.textDim }}>failure rate</div>
                  </div>
                </div>
                <ProgressBar value={t.failures} color={COLORS.red} />
                <div style={{ fontSize: 11, color: COLORS.textDim, marginTop: 6 }}>{t.failures} failures in last {t.runs} runs</div>
              </div>
            ))}
          </div>
        )}

        {/* AI Assist */}
        {tab === "ai-assist" && (
          <div style={{ display: "flex", flexDirection: "column", height: 500 }}>
            <div style={{ flex: 1, background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: "12px 12px 0 0", padding: 20, overflowY: "auto", display: "flex", flexDirection: "column", gap: 14 }}>
              {aiMessages.map((m, i) => (
                <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                  <div style={{
                    maxWidth: "75%", background: m.role === "user" ? `${COLORS.accent}20` : COLORS.surfaceHover,
                    border: `1px solid ${m.role === "user" ? COLORS.accent + "40" : COLORS.border}`,
                    borderRadius: m.role === "user" ? "12px 12px 0 12px" : "12px 12px 12px 0",
                    padding: "10px 16px", fontSize: 13, lineHeight: 1.6,
                    color: m.role === "user" ? COLORS.accent : COLORS.text,
                  }}>
                    {m.role === "assistant" && <span style={{ fontSize: 10, color: COLORS.textDim, display: "block", marginBottom: 4 }}>🤖 DevFlow AI</span>}
                    {m.text}
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div style={{ display: "flex" }}>
                  <div style={{ background: COLORS.surfaceHover, border: `1px solid ${COLORS.border}`, borderRadius: "12px 12px 12px 0", padding: "10px 16px", fontSize: 13, color: COLORS.textDim }}>
                    Analyzing your pipeline data...
                  </div>
                </div>
              )}
            </div>
            <div style={{ display: "flex", background: COLORS.surfaceHover, border: `1px solid ${COLORS.border}`, borderTop: "none", borderRadius: "0 0 12px 12px", padding: 12, gap: 10 }}>
              <input
                value={aiInput}
                onChange={e => setAiInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendAI()}
                placeholder="Ask about pipeline health, flaky tests, dependencies..."
                style={{ flex: 1, background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "10px 16px", color: COLORS.text, fontSize: 13, fontFamily: "monospace", outline: "none" }}
              />
              <button onClick={sendAI} disabled={aiLoading || !aiInput.trim()} style={{
                background: aiLoading || !aiInput.trim() ? COLORS.border : COLORS.accent,
                color: aiLoading || !aiInput.trim() ? COLORS.textDim : COLORS.bg,
                border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer",
                fontWeight: 800, fontSize: 13, fontFamily: "monospace",
              }}>Send →</button>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              {["Why is release/v2.1 failing?", "Which deps need urgent updates?", "Review PR #142", "Show flaky test summary"].map(s => (
                <button key={s} onClick={() => setAiInput(s)} style={{
                  background: "transparent", border: `1px solid ${COLORS.border}`, color: COLORS.textMid,
                  borderRadius: 20, padding: "4px 12px", cursor: "pointer", fontSize: 11, fontFamily: "monospace",
                }}>{s}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
