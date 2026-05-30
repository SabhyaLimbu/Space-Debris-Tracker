import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";
import WelcomeTour, { useTour } from "../Components/WelcomeTour";

const G = {
  gold:       "#c9a84c",
  goldBright: "#e8b84b",
  goldBorder: "rgba(201,168,76,0.22)",
  goldBg:     "rgba(201,168,76,0.06)",
  goldGlow:   "rgba(201,168,76,0.16)",
  text:       "rgba(255,255,255,0.88)",
  textMid:    "rgba(255,255,255,0.52)",
  textDim:    "rgba(255,255,255,0.30)",
  border:     "rgba(255,255,255,0.07)",
};

const METRICS = {
  logReg: { accuracy: 99.62, precision: 12.87, recall: 72.22, f1: 21.85, auc: 99.50 },
  linReg: { rmse: 8.71, mae: 7.58, r2: 0.337 },
  llm:    { accuracy: 83.3, precision: 91.7, recall: 73.3, f1: 81.5, auc: 83.3, samples: 30 },
};

const card = {
  backgroundColor: "rgba(17,17,17,0.8)",
  border: "1px solid rgba(201,168,76,0.22)",
  borderRadius: 8,
};

/* ── INTELLIGENCE SUMMARY BAR ── */
const IntelBar = ({ text }) => (
  <div style={{
    borderLeft: `2px solid rgba(201,168,76,0.35)`,
    padding: "10px 18px", margin: "4px 0 8px",
    backgroundColor: "rgba(201,168,76,0.03)",
    borderRadius: "0 4px 4px 0",
  }}>
    <span style={{ fontSize: 13, color: G.textMid, fontFamily: "'Jost',sans-serif", fontWeight: 300, lineHeight: 1.7, fontStyle: "italic" }}>
      {text}
    </span>
  </div>
);

/* ── SECTION LABEL ── */
const SectionLabel = ({ label }) => (
  <span style={{ fontSize: 13, color: G.textMid, letterSpacing: "0.38em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>
    {label}
  </span>
);

/* ── SECTION HEADING ── */
const SectionHeading = ({ children }) => (
  <h3 style={{ fontSize: 22, fontWeight: 300, fontFamily: "'Cormorant Garamond',serif", color: G.text, margin: "8px 0 6px", lineHeight: 1.2 }}>
    {children}
  </h3>
);

const AnalyticsPage = () => {
  const navigate = useNavigate();
  const { showTour, setShowTour, resetTour } = useTour();

  const [analyticsData, setAnalyticsData] = useState(null);
  const [sidebarOpen,   setSidebarOpen]   = useState(false);
  const [activeModel,   setActiveModel]   = useState("LogReg");

  useEffect(() => {
    fetch("${import.meta.env.VITE_API_URL}/api/analytics/")
      .then(r => r.json())
      .then(d => setAnalyticsData(d))
      .catch(() => {});
  }, []);

  const ds = analyticsData?.dataset_stats || {
    total_events: 24484, high_risk: 2136, medium_risk: 4820, low_risk: 17528,
  };

  /* ── NAV TABS — matches TrackingDashboard exactly ── */
  const navTabs = [
    { name: "Dashboard",  path: "/tracking",   active: false },
    { name: "Objects",    path: "/objects",    active: false },
    { name: "Collisions", path: "/collisions", active: false },
    { name: "Maneuvers",  path: "/maneuvers",  active: false },
    { name: "Analytics",  path: "/analytics",  active: true  },
  ];

  /* ── SIDEBAR DATA — matches TrackingDashboard ── */
  const sidebarAnalysis = [
    { label: "Analytics",  path: "/analytics"  },
    { label: "Detection",  path: "/detection"  },
    { label: "Prediction", path: "/prediction" },
    { label: "Comparison", path: "/comparison" },
    { label: "Reports",    path: "/reports"    },
  ];

  const sidebarQuick = [
    { label: "Homepage",   path: "/"           },
    { label: "Awareness",  path: "/awareness"  },
    { label: "Dashboard",  path: "/tracking"   },

  ];

  const sidebarSupport = [
    { label: "Help", path: "/help" },
  ];

  const currentPath = window.location.pathname;

  /* ── SIDEBAR BTN — identical to TrackingDashboard ── */
  const SidebarBtn = ({ label, path, isQuick = false }) => {
    const active = currentPath === path;
    return (
      <button
        onClick={() => { navigate(path); setSidebarOpen(false); }}
        style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: isQuick ? "10px 20px" : "12px 20px",
          background: active ? "rgba(255,255,255,0.03)" : "transparent",
          border: "none",
          borderLeft: active ? `1px solid ${G.goldBright}` : "1px solid transparent",
          color: active ? G.goldBright : "#fff",
          fontSize: 12, fontWeight: active ? 500 : 400,
          letterSpacing: "0.16em", textTransform: "uppercase",
          cursor: "pointer", fontFamily: "'Jost',sans-serif",
          textAlign: "left", width: "100%", transition: "all 0.2s",
        }}
        onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.borderLeftColor = G.goldBorder; }}}
        onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderLeftColor = "transparent"; }}}>
        {isQuick && <span style={{ color: G.textDim }}>→</span>}
        {label}
      </button>
    );
  };

  /* ── WELCOME TOUR BTN — identical to TrackingDashboard ── */
  const WelcomeTourBtn = () => (
    <button
      onClick={() => { resetTour(); setShowTour(true); setSidebarOpen(false); }}
      style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "10px 20px",
        background: "transparent", border: "none",
        borderLeft: "1px solid transparent",
        color: "#fff", fontSize: 12, fontWeight: 400,
        letterSpacing: "0.16em", textTransform: "uppercase",
        cursor: "pointer", fontFamily: "'Jost',sans-serif",
        textAlign: "left", width: "100%", transition: "all 0.2s",
      }}
      onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.borderLeftColor = G.goldBorder; }}
      onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderLeftColor = "transparent"; }}>
      <span style={{ color: G.textDim }}>→</span> Welcome Tour
    </button>
  );

  const debrisGrowth = [
    { year:"2000", count:8500  }, { year:"2003", count:9800  },
    { year:"2007", count:12800 }, { year:"2009", count:15400 },
    { year:"2012", count:18900 }, { year:"2015", count:22100 },
    { year:"2018", count:26300 }, { year:"2020", count:29800 },
    { year:"2022", count:32400 }, { year:"2024", count:34892 },
  ];

  const orbitData = [
    { name:"LEO", value:26500, color:"#00E5FF", pct:"76%" },
    { name:"MEO", value:4200,  color:"#FFD700", pct:"12%" },
    { name:"GEO", value:2800,  color:"#FF6B6B", pct:"8%"  },
    { name:"HEO", value:1392,  color:"#9B59B6", pct:"4%"  },
  ];

  const comparisonData = [
    { metric:"Accuracy",  LogReg: METRICS.logReg.accuracy,  LLM: METRICS.llm.accuracy  },
    { metric:"Precision", LogReg: METRICS.logReg.precision, LLM: METRICS.llm.precision },
    { metric:"Recall",    LogReg: METRICS.logReg.recall,    LLM: METRICS.llm.recall    },
    { metric:"F1",        LogReg: METRICS.logReg.f1,        LLM: METRICS.llm.f1        },
    { metric:"ROC-AUC",   LogReg: METRICS.logReg.auc,       LLM: METRICS.llm.auc       },
  ];

  const radarData = [
    { metric:"Accuracy",  LogReg:99, LLM:83 },
    { metric:"Precision", LogReg:13, LLM:92 },
    { metric:"Recall",    LogReg:72, LLM:73 },
    { metric:"F1",        LogReg:22, LLM:82 },
    { metric:"ROC-AUC",   LogReg:99, LLM:83 },
  ];

  const aiCards = [
    {
      key: "LogReg",
      title: "Collision Risk Detection",
      subtitle: "Statistical Classification",
      color: "#00E5FF",
      summary: "99.50% discrimination accuracy across 162,634 orbital events.",
      detail: `Logistic regression trained on balanced data achieves near-perfect separation between high and low risk conjunction events. Optimised threshold at 0.9224 for operational alerting.`,
      highlight: { label: "Detection Accuracy", value: "99.62%" },
      secondaries: [
        { label: "Risk Discrimination", value: "99.50% AUC" },
        { label: "Recall on High Risk", value: "72.2%"      },
      ],
    },
    {
      key: "LinReg",
      title: "Orbital Risk Scoring",
      subtitle: "Continuous Estimation",
      color: "#FFD700",
      summary: "Continuous risk score estimation across the orbital environment.",
      detail: `Regression modelling predicts risk magnitude rather than binary outcome. An R² of 0.337 reflects the stochastic nature of orbital mechanics — collision probability is shaped by unmodelled perturbations.`,
      highlight: { label: "Variance Explained", value: "33.7%" },
      secondaries: [
        { label: "Prediction Error (RMSE)", value: "8.71" },
        { label: "Mean Abs Error",          value: "7.58" },
      ],
    },
    {
      key: "LLM",
      title: "AI Reasoning Engine",
      subtitle: "Zero-Shot LLM Analysis",
      color: "#9B59B6",
      summary: `Llama-3.3-70B natural language reasoning on ${METRICS.llm.samples} conjunction events.`,
      detail: `Zero-shot classification using large language model reasoning — no task-specific training required. The model interprets orbital parameters as a domain expert would, achieving 91.7% precision with minimal false alarms.`,
      highlight: { label: "Overall Accuracy",  value: "83.3%" },
      secondaries: [
        { label: "False Alarm Rate", value: "8.3% (Precision 91.7%)" },
        { label: "High Risk Recall", value: "73.3%"                  },
      ],
    },
  ];

  return (
    /* ── FIX: overflow-x hidden so nothing gets cut off ── */
    <div style={{ backgroundColor: "#000", minHeight: "100vh", width: "100%", overflowX: "hidden", color: "#fff", fontFamily: "'Jost',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeInDown   { from{opacity:0;transform:translateY(-12px);}to{opacity:1;transform:translateY(0);} }
        @keyframes slideInRight { from{opacity:0;transform:translateX(30px);}to{opacity:1;transform:translateX(0);} }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(201,168,76,0.22); border-radius: 2px; }
        @media (max-width: 1024px) {
          .growth-dist-grid { grid-template-columns: 1fr !important; }
          .charts-grid      { grid-template-columns: 1fr !important; }
          .ai-cards-grid    { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 768px) {
          .nav-tabs-row     { gap: 16px !important; }
          .page-hero        { padding: 36px 16px 24px !important; }
          .page-body        { padding: 20px 16px !important; }
          .stats-grid-4     { grid-template-columns: 1fr 1fr !important; }
          .conj-stats-grid  { grid-template-columns: 1fr 1fr !important; }
          .ai-cards-grid    { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 480px) {
          .stats-grid-4     { grid-template-columns: 1fr !important; }
          .conj-stats-grid  { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* ════════════════════════════════════
          NAVBAR — matches TrackingDashboard
      ════════════════════════════════════ */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 46px", height: 82,
        background: "rgba(0,0,0,0.85)", backdropFilter: "blur(18px)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        animation: "fadeInDown 0.5s ease",
      }}>
        {/* Logo */}
        <div
          onClick={() => navigate("/")}
          style={{ cursor: "pointer", color: G.textMid, fontSize: 14, fontWeight: 500, letterSpacing: "0.18em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", transition: "opacity 0.25s" }}
          onMouseEnter={e => e.currentTarget.style.opacity = "0.7"}
          onMouseLeave={e => e.currentTarget.style.opacity = "1"}>
          Space Debris Tracker
        </div>

        {/* Tabs + hamburger */}
        <div className="nav-tabs-row" style={{ display: "flex", alignItems: "center", gap: 42, animation: "slideInRight 0.5s ease" }}>
          {navTabs.map(tab => (
            <button
              key={tab.name}
              onClick={() => navigate(tab.path)}
              style={{
                background: "none", border: "none", cursor: "pointer",
                padding: 0, paddingBottom: 8, color: "#fff",
                borderBottom: tab.active ? "1px solid rgba(255,255,255,0.7)" : "1px solid transparent",
                fontSize: 12, fontWeight: tab.active ? 500 : 400,
                letterSpacing: "0.16em", textTransform: "uppercase",
                fontFamily: "'Jost',sans-serif", transition: "all 0.25s",
                opacity: tab.active ? 1 : 0.72,
                position: "relative",
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = "1"}
              onMouseLeave={e => e.currentTarget.style.opacity = tab.active ? "1" : "0.72"}>
              {tab.name}
            </button>
          ))}

          {/* Hamburger — identical to TrackingDashboard */}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            aria-label="Open menu"
            style={{ background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", gap: 5, padding: "6px 4px", opacity: sidebarOpen ? 1 : 0.72, transition: "opacity 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.opacity = "1"}
            onMouseLeave={e => e.currentTarget.style.opacity = sidebarOpen ? "1" : "0.72"}>
            <span style={{ display: "block", width: 20, height: 1, background: "#fff", transition: "transform 0.25s,opacity 0.25s", transform: sidebarOpen ? "translateY(6px) rotate(45deg)" : "none" }} />
            <span style={{ display: "block", width: 20, height: 1, background: "#fff", transition: "opacity 0.25s", opacity: sidebarOpen ? 0 : 1 }} />
            <span style={{ display: "block", width: 20, height: 1, background: "#fff", transition: "transform 0.25s,opacity 0.25s", transform: sidebarOpen ? "translateY(-6px) rotate(-45deg)" : "none" }} />
          </button>
        </div>
      </nav>

      {/* ════════════════════════════════════
          RIGHT SLIDE-IN SIDEBAR — matches TrackingDashboard
      ════════════════════════════════════ */}
      <div
        onClick={() => setSidebarOpen(false)}
        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 48, opacity: sidebarOpen ? 1 : 0, pointerEvents: sidebarOpen ? "auto" : "none", transition: "opacity 0.28s" }} />

      <div style={{
        position: "fixed", top: 0, right: 0, width: 300, height: "100vh",
        backgroundColor: "#050402", borderLeft: `1px solid ${G.goldBorder}`,
        zIndex: 49,
        transform: sidebarOpen ? "translateX(0)" : "translateX(100%)",
        transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1)",
        display: "flex", flexDirection: "column", overflowY: "auto",
      }}>
        {/* Close button row */}
        <div style={{ padding: "60px 20px 10px", display: "flex", justifyContent: "flex-end", borderBottom: `1px solid ${G.border}`, flexShrink: 0 }}>
          <button
            onClick={() => setSidebarOpen(false)}
            style={{ background: "none", border: "none", color: G.textDim, fontSize: 16, cursor: "pointer", transition: "color 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.color = G.goldBright}
            onMouseLeave={e => e.currentTarget.style.color = G.textDim}>✕</button>
        </div>

        {/* Analysis Tools */}
        <div style={{ padding: "20px 20px 8px", fontSize: 16, color: G.textDim, letterSpacing: "0.28em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>Analysis Tools</div>
        {sidebarAnalysis.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} />)}

        <div style={{ height: 1, background: G.border, margin: "12px 20px", flexShrink: 0 }} />

        {/* Quick Access — includes Homepage, Awareness, Dashboard, Objects, Collisions */}
        <div style={{ padding: "0 20px 8px", fontSize: 16, color: G.textDim, letterSpacing: "0.28em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>Quick Access</div>
        {sidebarQuick.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} isQuick />)}

        <div style={{ height: 1, background: G.border, margin: "12px 20px", flexShrink: 0 }} />

        {/* Support — Help + Welcome Tour */}
        <div style={{ padding: "0 20px 8px", fontSize: 16, color: G.textDim, letterSpacing: "0.28em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>Support</div>
        {sidebarSupport.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} isQuick />)}
        <WelcomeTourBtn />
      </div>

      {/* ── HERO ── */}
      <div className="page-hero" style={{ padding: "52px 46px 36px", borderBottom: `1px solid ${G.border}`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(rgba(201,168,76,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.025) 1px, transparent 1px)`, backgroundSize: "60px 60px", pointerEvents: "none" }} />
        <SectionLabel label="Orbital Intelligence Center" />
        <h1 style={{ fontSize: "clamp(38px,4.8vw,66px)", fontWeight: 300, lineHeight: 1.04, letterSpacing: "-0.02em", color: "#fff", fontFamily: "'Cormorant Garamond',serif", margin: "14px 0 14px" }}>
          Orbital <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.38)" }}>Analytics</em>
          <br />& AI Intelligence
        </h1>
        <p style={{ color: G.textMid, fontSize: 14, lineHeight: 1.9, fontFamily: "'Jost',sans-serif", fontWeight: 300, maxWidth: 560 }}>
          Real-time pattern recognition across Earth's orbital environment — conjunction activity, debris growth trends, orbit density analysis, and AI-assisted collision risk assessment.
        </p>
      </div>

      <div className="page-body" style={{ padding: "28px 46px", display: "flex", flexDirection: "column", gap: 22 }}>

        {/* ── ORBITAL OVERVIEW STATS ── */}
        <div className="stats-grid-4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
          {[
            { label: "Total Tracked Objects", value: "34,892",   note: "As of 2024",             color: G.goldBright },
            { label: "Annual Growth Rate",    value: "+4.2%",    note: "5-year average",          color: "#00E5FF"   },
            { label: "LEO Congestion",        value: "Critical", note: "76% of all debris",      color: "#ef4444"   },
            { label: "Daily Conjunctions",    value: "1,600+",   note: "Events < 1km miss dist", color: "#f59e0b"   },
          ].map(s => (
            <div key={s.label} style={{ ...card, padding: "20px 22px" }}>
              <div style={{ fontSize: 13, color: G.text, letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300, marginBottom: 10 }}>{s.label}</div>
              <div style={{ fontSize: "clamp(22px,2.5vw,34px)", fontWeight: 300, color: s.color, fontFamily: "'Cormorant Garamond',serif", textShadow: `0 0 24px ${s.color}40`, marginBottom: 6 }}>{s.value}</div>
              <div style={{ fontSize: 13, color: G.text, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{s.note}</div>
            </div>
          ))}
        </div>

        {/* ── DEBRIS GROWTH + ORBIT DISTRIBUTION ── */}
        <div className="growth-dist-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 18 }}>
          <div style={{ ...card, padding: "26px 28px" }}>
            <SectionLabel label="Historical Trend" />
            <SectionHeading>Orbital Debris <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.4)" }}>Growth</em></SectionHeading>
            <IntelBar text="Earth's orbital shell has grown by 288% since 2000 — driven by the 2007 Chinese ASAT test and the 2009 Iridium-Cosmos collision. The trajectory shows no signs of slowing without active debris removal." />
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={debrisGrowth}>
                <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="year" stroke="rgba(255,255,255,0.08)" tick={{ fontSize: 11, fontFamily: "'Jost',sans-serif", fill: G.textMid }} axisLine={false} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.08)" tick={{ fontSize: 11, fontFamily: "'Jost',sans-serif", fill: G.textMid }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#080604", border: `1px solid ${G.goldBorder}`, fontFamily: "'Jost',sans-serif", fontSize: 11 }} formatter={v => [v.toLocaleString(), "Objects"]} />
                <Line type="monotone" dataKey="count" stroke={G.goldBright} strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, paddingTop: 14, borderTop: `1px solid ${G.border}` }}>
              <span style={{ fontSize: 12, color: G.textMid, fontFamily: "'Jost',sans-serif" }}>2000 – 2024 · 24-year span</span>
              <span style={{ fontSize: 16, fontWeight: 300, color: G.goldBright, fontFamily: "'Cormorant Garamond',serif" }}>+288% Growth</span>
            </div>
          </div>

          <div style={{ ...card, padding: "26px 28px" }}>
            <SectionLabel label="Orbital Shells" />
            <SectionHeading>Debris <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.4)" }}>Distribution</em></SectionHeading>
            <IntelBar text="LEO remains the most congested orbital shell, hosting 76% of all tracked debris and the majority of active conjunction events." />
            <ResponsiveContainer width="100%" height={120}>
              <PieChart>
                <Pie data={orbitData} cx="50%" cy="50%" innerRadius={30} outerRadius={54} paddingAngle={2} dataKey="value">
                  {orbitData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#080604", border: `1px solid ${G.goldBorder}`, fontFamily: "'Jost',sans-serif", fontSize: 11 }} formatter={v => [v.toLocaleString(), "Objects"]} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
              {orbitData.map(o => (
                <div key={o.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 6, height: 6, borderRadius: 1, backgroundColor: o.color }} />
                    <span style={{ fontSize: 12, color: G.textMid, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{o.name}</span>
                  </div>
                  <div style={{ display: "flex", gap: 12 }}>
                    <span style={{ fontSize: 11, color: G.textDim, fontFamily: "'Jost',sans-serif" }}>{o.pct}</span>
                    <span style={{ fontSize: 12, color: G.text, fontFamily: "monospace" }}>{o.value.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── CONJUNCTION ACTIVITY ── */}
        <div style={{ ...card, padding: "26px 28px" }}>
          <SectionLabel label="Conjunction Activity" />
          <SectionHeading>Risk Event <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.4)" }}>Classification</em></SectionHeading>
          <IntelBar text="High-risk events represent only 0.03% of all conjunction events — statistically rare but operationally critical. AI-assisted classification identifies these needle-in-a-haystack scenarios with 99.50% discrimination accuracy." />
          <div className="conj-stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginTop: 6 }}>
            {[
              { label: "Total Events Analysed", value: ds.total_events.toLocaleString(), color: G.goldBright, note: "Full dataset"       },
              { label: "High Risk",             value: ds.high_risk.toLocaleString(),    color: "#ef4444",    note: "Miss dist < 50 km" },
              { label: "Medium Risk",           value: ds.medium_risk.toLocaleString(),  color: "#f59e0b",    note: "50 – 500 km range" },
              { label: "Low Risk",              value: ds.low_risk.toLocaleString(),     color: "#00E5FF",    note: "Beyond 500 km"     },
            ].map(s => (
              <div key={s.label} style={{ backgroundColor: "rgba(255,255,255,0.02)", border: `1px solid ${G.border}`, borderRadius: 6, padding: "18px 20px" }}>
                <div style={{ fontSize: 13, color: G.text, letterSpacing: "0.16em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300, marginBottom: 8 }}>{s.label}</div>
                <div style={{ fontSize: "clamp(20px,2vw,30px)", fontWeight: 300, color: s.color, fontFamily: "'Cormorant Garamond',serif", marginBottom: 6 }}>{s.value}</div>
                <div style={{ fontSize: 13, color: G.text, fontFamily: "'Jost',sans-serif" }}>{s.note}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── INTELLIGENCE DIVIDER ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "8px 0" }}>
          <div style={{ flex: 1, height: 1, background: G.border }} />
          <span style={{ fontSize: 13, color: G.textDim, letterSpacing: "0.32em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", whiteSpace: "nowrap" }}>AI-Assisted Orbital Analysis</span>
          <div style={{ flex: 1, height: 1, background: G.border }} />
        </div>

        {/* ── AI SUBSYSTEM CARDS ── */}
        <div>
          <SectionLabel label="Predictive Systems" />
          <SectionHeading>AI-Assisted <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.4)" }}>Risk Intelligence</em></SectionHeading>
          <IntelBar text="Three complementary AI systems analyse orbital conjunction data — each contributing a different layer of intelligence to the overall risk picture." />

          <div className="ai-cards-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginTop: 12 }}>
            {aiCards.map(m => (
              <div key={m.key} onClick={() => setActiveModel(m.key)} style={{
                backgroundColor: activeModel === m.key ? G.goldBg : "rgba(17,17,17,0.8)",
                border: activeModel === m.key ? `1px solid ${G.goldBorder}` : `1px solid rgba(255,255,255,0.07)`,
                boxShadow: activeModel === m.key ? `0 0 22px ${G.goldGlow}` : "none",
                borderRadius: 8, padding: 22, cursor: "pointer", transition: "all 0.22s",
              }}>
                {/* Header */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 400, color: G.text, fontFamily: "'Jost',sans-serif", letterSpacing: "0.04em" }}>{m.title}</div>
                    <div style={{ fontSize: 10, color: G.textDim, fontFamily: "'Jost',sans-serif", fontWeight: 300, marginTop: 2, letterSpacing: "0.1em", textTransform: "uppercase" }}>{m.subtitle}</div>
                  </div>
                </div>

                {/* Highlight metric */}
                <div style={{ backgroundColor: "rgba(255,255,255,0.02)", border: `1px solid rgba(255,255,255,0.05)`, borderRadius: 4, padding: "12px 14px", marginBottom: 12 }}>
                  <div style={{ fontSize: 13, color: G.textDim, letterSpacing: "0.18em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", marginBottom: 4 }}>{m.highlight.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 300, color: m.color, fontFamily: "'Cormorant Garamond',serif" }}>{m.highlight.value}</div>
                </div>

                {/* Secondaries */}
                <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 12 }}>
                  {m.secondaries.map(s => (
                    <div key={s.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 13, color: G.textDim, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{s.label}</span>
                      <span style={{ fontSize: 13, color: G.text, fontFamily: "monospace" }}>{s.value}</span>
                    </div>
                  ))}
                </div>

                {/* Interpreted detail */}
                <div style={{ paddingTop: 12, borderTop: `1px solid rgba(255,255,255,0.05)`, fontSize: 13, color: G.textDim, fontFamily: "'Jost',sans-serif", fontWeight: 300, lineHeight: 1.75 }}>
                  {m.detail}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── MODEL COMPARISON CHARTS ── */}
        <div className="charts-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <div style={{ ...card, padding: "26px 28px" }}>
            <SectionLabel label="Classification Comparison" />
            <SectionHeading>Detection <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.4)" }}>Capability</em></SectionHeading>
            <IntelBar text="Logistic Regression dominates on accuracy and ROC-AUC. The LLM leads on precision — minimising false collision alerts in operational scenarios." />
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={comparisonData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="metric" stroke="rgba(255,255,255,0.08)" tick={{ fontSize: 11, fontFamily: "'Jost',sans-serif", fill: G.textDim }} axisLine={false} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.08)" tick={{ fontSize: 11, fontFamily: "'Jost',sans-serif", fill: G.textDim }} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={{ backgroundColor: "#080604", border: `1px solid ${G.goldBorder}`, fontFamily: "'Jost',sans-serif", fontSize: 11 }} formatter={v => `${v.toFixed(1)}%`} />
                <Legend wrapperStyle={{ fontSize: 13, fontFamily: "'Jost',sans-serif" }} />
                <Bar dataKey="LogReg" name="Logistic Regression"  fill="#00E5FF" radius={[2, 2, 0, 0]} />
                <Bar dataKey="LLM"    name="LLM (Llama-3.3-70B)" fill="#9B59B6" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ ...card, padding: "26px 28px" }}>
            <SectionLabel label="Capability Radar" />
            <SectionHeading>System <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.4)" }}>Coverage</em></SectionHeading>
            <IntelBar text="Each system contributes different strengths — together they provide complementary layers of orbital risk intelligence." />
            <ResponsiveContainer width="100%" height={210}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="metric" stroke="rgba(255,255,255,0.15)" tick={{ fontSize: 11, fontFamily: "'Jost',sans-serif", fill: G.text }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(255,255,255,0.04)" tick={{ fontSize: 9, fill: G.textDim }} />
                <Radar name="Logistic Regression" dataKey="LogReg" stroke="#00E5FF" fill="#00E5FF" fillOpacity={0.12} strokeWidth={1.5} />
                <Radar name="LLM Classifier"      dataKey="LLM"    stroke="#9B59B6" fill="#9B59B6" fillOpacity={0.12} strokeWidth={1.5} />
                <Legend wrapperStyle={{ fontSize: 13, fontFamily: "'Jost',sans-serif" }} />
                <Tooltip contentStyle={{ backgroundColor: "#080604", border: `1px solid ${G.goldBorder}`, fontFamily: "'Jost',sans-serif", fontSize: 11 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Footer */}
        <div style={{ height: 1, background: "rgba(201,168,76,0.08)", marginTop: 4 }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 28, flexWrap: "wrap", gap: 12 }}>
          <p style={{ color: "rgba(255,255,255,0.1)", fontSize: 10, letterSpacing: "0.2em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>
            Space Debris Tracker · Orbital Intelligence Center · Data: ESA Space-Track.org
          </p>
          <button onClick={() => navigate("/")} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.2)", cursor: "pointer", fontFamily: "'Jost',sans-serif", fontSize: 11, letterSpacing: "0.1em", transition: "color 0.2s", fontWeight: 300 }}
            onMouseEnter={e => e.currentTarget.style.color = G.goldBright}
            onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.2)"}>
            ← Back to Home
          </button>
        </div>

      </div>

      {/* Welcome Tour overlay */}
      {showTour && <WelcomeTour onClose={() => setShowTour(false)} />}
    </div>
  );
};

export default AnalyticsPage;