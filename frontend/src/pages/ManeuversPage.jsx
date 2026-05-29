import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaRocket, FaPlay, FaExclamationTriangle, FaCheckCircle } from "react-icons/fa";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import WelcomeTour, { useTour } from "../Components/WelcomeTour";

/* ── THEME (same as CollisionsPage) ── */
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
  surface:    "rgba(255,255,255,0.025)",
};

/* ── GLOW BUTTON ── */
const GlowBtn = ({ children, onClick, primary = false, style = {} }) => (
  <button onClick={onClick} style={{
    background: primary ? G.goldBg : "transparent",
    color: primary ? G.goldBright : G.textMid,
    border: `1px solid ${primary ? G.goldBorder : G.border}`,
    boxShadow: primary ? `0 0 12px ${G.goldGlow}` : "none",
    padding: "8px 18px", fontSize: 11, fontWeight: 300,
    letterSpacing: "0.16em", textTransform: "uppercase",
    cursor: "pointer", fontFamily: "'Jost',sans-serif",
    transition: "all 0.22s ease", whiteSpace: "nowrap",
    display: "flex", alignItems: "center", gap: 6,
    ...style,
  }}
  onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 0 22px rgba(201,168,76,0.3)"; e.currentTarget.style.borderColor = "rgba(201,168,76,0.5)"; e.currentTarget.style.color = G.goldBright; }}
  onMouseLeave={e => { e.currentTarget.style.boxShadow = primary ? `0 0 12px ${G.goldGlow}` : "none"; e.currentTarget.style.borderColor = primary ? G.goldBorder : G.border; e.currentTarget.style.color = primary ? G.goldBright : G.textMid; }}>
    {children}
  </button>
);

const ManeuversPage = () => {
  const navigate = useNavigate();
  const { showTour, setShowTour, resetTour } = useTour();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collisions, setCollisions] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [deltaV, setDeltaV] = useState(2.5);
  const [direction, setDirection] = useState("along-track");
  const [simulated, setSimulated] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    fetch("http://localhost:8000/api/collisions/")
      .then(res => res.json())
      .then(data => {
        const results = data.results || [];
        setCollisions(results);
        if (results.length > 0) setSelectedEvent(results[0]);
      })
      .catch(err => console.error(err));
  }, []);

  const computeManeuver = () => {
    if (!selectedEvent) return null;
    const origMiss  = selectedEvent.miss_distance || 500;
    const origPC    = selectedEvent.collision_probability || 0.001;
    const scale     = 1 + (deltaV * 18) + (direction === "radial" ? deltaV * 8 : 0);
    const newMiss   = origMiss * scale;
    const newPC     = origPC / (scale * scale);
    const safeLevel = newPC < 0.0001 ? "LOW" : newPC < 0.001 ? "MEDIUM" : "HIGH";
    return { origMiss, origPC, newMiss, newPC, safeLevel, deltaV, fuelCost: (deltaV * 0.82).toFixed(2) };
  };

  const result = simulated ? computeManeuver() : null;

  const trendData = selectedEvent ? (() => {
    const baseMiss = selectedEvent.miss_distance || 500;
    const basePC   = selectedEvent.collision_probability || 0.001;
    const times    = [2.0, 1.5, 1.0, 0.75, 0.5, 0.25, 0.1];
    return times.map(t => {
      const factor    = 1 + (2 - t) * 0.3;
      const adjFactor = simulated ? (1 + deltaV * 18) : 1;
      return {
        tca:      t.toFixed(2),
        original: +(baseMiss / factor).toFixed(1),
        adjusted: simulated ? +(baseMiss * adjFactor / factor).toFixed(1) : null,
      };
    });
  })() : [];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2;

    ctx.clearRect(0, 0, W, H);

    const grad = ctx.createRadialGradient(cx, cy, 5, cx, cy, 52);
    grad.addColorStop(0, "#0d1f35");
    grad.addColorStop(1, "#050d1a");
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, cy, 110, 75, -0.2, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(239,68,68,0.6)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    if (simulated) {
      ctx.beginPath();
      ctx.ellipse(cx - 8, cy - 10, 120, 85, -0.2, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(cx + 95, cy - 30, 4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(239,68,68,0.9)";
    ctx.fill();
    ctx.strokeStyle = "rgba(239,68,68,0.2)";
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx + 85, cy - 55, 4, 0, Math.PI * 2);
    ctx.fillStyle = simulated ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.85)";
    ctx.fill();

    if (simulated) {
      ctx.beginPath();
      ctx.arc(cx + 75, cy - 80, 4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.lineWidth = 8;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx + 85, cy - 55);
      ctx.lineTo(cx + 75, cy - 80);
      ctx.strokeStyle = "rgba(255,221,89,0.6)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.font = "9px 'Jost', Arial";
    ctx.fillStyle = "rgba(239,68,68,0.8)";
    ctx.fillText("DEBRIS", cx + 100, cy - 27);
    ctx.fillStyle = simulated ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.6)";
    ctx.fillText("SAT", cx + 90, cy - 60);
    if (simulated) {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fillText("SAT (adj)", cx + 78, cy - 86);
    }
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.font = "8px 'Jost', Arial";
    ctx.fillText("─ ─ Original", cx - 100, cy + 85);
    if (simulated) {
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fillText("─── Adjusted", cx - 100, cy + 97);
    }
  }, [simulated, selectedEvent, deltaV]);

  const runSimulation = () => {
    setSimulating(true);
    setTimeout(() => { setSimulated(true); setSimulating(false); }, 1200);
  };

  const getRiskColor  = r => r === "HIGH" ? "#ef4444" : r === "MEDIUM" ? "#f59e0b" : "#22c55e";
  const origRisk = selectedEvent
    ? selectedEvent.collision_probability > 0.001 ? "HIGH"
    : selectedEvent.collision_probability > 0.0001 ? "MEDIUM" : "LOW"
    : "LOW";

  /* ── NAV TABS — matches TrackingDashboard exactly ── */
  const navTabs = [
    { name: "Dashboard",  path: "/tracking",   active: false },
    { name: "Objects",    path: "/objects",    active: false },
    { name: "Collisions", path: "/collisions", active: false },
    { name: "Maneuvers",  path: "/maneuvers",  active: true  },
    { name: "Analytics",  path: "/analytics",  active: false },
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

  const card = {
    backgroundColor: G.surface,
    border: `1px solid ${G.border}`,
    borderRadius: 4,
  };

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ backgroundColor: "#080604", border: `1px solid ${G.goldBorder}`, padding: "8px 14px", fontFamily: "'Jost', sans-serif", fontSize: 10 }}>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color === "#ef4444" ? "#ef4444" : "rgba(255,255,255,0.7)", marginBottom: 2 }}>
            {p.name}: <span style={{ color: "#fff" }}>{p.value?.toFixed(1)} km</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    /* ── FIX: overflow-x hidden so nothing gets cut off ── */
    <div style={{ backgroundColor: "#000", minHeight: "100vh", width: "100%", overflowX: "hidden", color: "#fff", fontFamily: "'Jost',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes pulse   { 0%,100%{opacity:0.5;} 50%{opacity:1;} }
        @keyframes fadeInDown   { from{opacity:0;transform:translateY(-12px);}to{opacity:1;transform:translateY(0);} }
        @keyframes slideInRight { from{opacity:0;transform:translateX(30px);}to{opacity:1;transform:translateX(0);} }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(201,168,76,0.22); border-radius: 2px; }
        input[type=range] { -webkit-appearance: none; appearance: none; height: 1px; background: rgba(255,255,255,0.1); outline: none; border-radius: 1px; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%; background: ${G.goldBright}; cursor: pointer; border: 1px solid rgba(201,168,76,0.5); box-shadow: 0 0 8px ${G.goldGlow}; }
        select { -webkit-appearance: none; appearance: none; }
        select option { background: #0a0804; color: #fff; }
        @media (max-width: 900px) {
          .sim-grid     { grid-template-columns: 1fr !important; }
          .results-grid { grid-template-columns: 1fr !important; }
          .stats-grid   { grid-template-columns: 1fr 1fr !important; }
          .cam-info-grid{ grid-template-columns: 1fr 1fr !important; }
          .nav-tabs-row { gap: 16px !important; }
          .page-header  { padding: 36px 16px 24px !important; }
          .page-body    { padding: 20px 16px !important; }
        }
        @media (max-width: 560px) {
          .stats-grid   { grid-template-columns: 1fr !important; }
          .cam-info-grid{ grid-template-columns: 1fr !important; }
          .before-after-grid { grid-template-columns: 1fr !important; }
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

        {/* Quick Access */}
        <div style={{ padding: "0 20px 8px", fontSize: 16, color: G.textDim, letterSpacing: "0.28em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>Quick Access</div>
        {sidebarQuick.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} isQuick />)}

        <div style={{ height: 1, background: G.border, margin: "12px 20px", flexShrink: 0 }} />

        {/* Support — Help + Welcome Tour */}
        <div style={{ padding: "0 20px 8px", fontSize: 16, color: G.textDim, letterSpacing: "0.28em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>Support</div>
        {sidebarSupport.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} isQuick />)}
        <WelcomeTourBtn />
      </div>

      {/* ── PAGE HEADER ── */}
      <div className="page-header" style={{ padding: "52px 40px 32px", borderBottom: `1px solid ${G.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
          <span style={{ color: G.text, fontSize: 12, letterSpacing: "0.32em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>
            Orbital Operations
          </span>
        </div>
        <h1 style={{ fontSize: "clamp(36px,4.5vw,62px)", fontWeight: 300, lineHeight: 1.04, letterSpacing: "-0.02em", color: "#fff", fontFamily: "'Cormorant Garamond',serif", marginBottom: 12 }}>
          Collision Avoidance{" "}
          <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.48)", fontWeight: 300 }}>Maneuvers</em>
        </h1>
        <p style={{ color: G.textMid, fontSize: 16, lineHeight: 1.85, fontFamily: "'Jost',sans-serif", fontWeight: 300, maxWidth: 520 }}>
          Simulate CAM burns to understand how delta-V adjustments affect orbital miss distance and collision probability.
        </p>
      </div>

      {/* ── CONTENT ── */}
      <div className="page-body" style={{ padding: "32px 40px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Stats */}
        <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
          {[
            { label: "Events Loaded",   value: collisions.length },
            { label: "Simulations Run", value: simulated ? 1 : 0 },
            { label: "Avg Delta-V",     value: "1.8 m/s"         },
            { label: "PC Threshold",    value: "1e-4"            },
          ].map((s, i) => (
            <div key={i} style={{ ...card, padding: "20px 24px" }}>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.95)", letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 400, marginBottom: 8 }}>{s.label}</div>
              <div style={{ fontSize: "clamp(22px,3vw,32px)", fontWeight: 300, color: G.goldBright, fontFamily: "'Cormorant Garamond',serif", textShadow: `0 0 20px ${G.goldGlow}` }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Sim Grid */}
        <div className="sim-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>

          {/* Controls */}
          <div style={{ ...card, padding: "28px 32px", display: "flex", flexDirection: "column", gap: 24 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <p style={{ color: G.textMid, fontSize: 13, letterSpacing: "0.3em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>CAM Simulator</p>
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 300, fontFamily: "'Cormorant Garamond',serif", color: G.text, margin: 0 }}>
                Configure <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.45)" }}>Maneuver</em>
              </h2>
            </div>

            {/* Event selector */}
            <div>
              <label style={{ display: "block", fontSize: 9, color: G.textMid, letterSpacing: "0.22em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase", marginBottom: 10 }}>
                Select Conjunction Event
              </label>
              <div style={{ position: "relative" }}>
                <select
                  value={selectedEvent?.id || ""}
                  onChange={e => { setSelectedEvent(collisions.find(c => c.id === e.target.value)); setSimulated(false); }}
                  style={{
                    width: "100%",
                    backgroundColor: G.goldBg,
                    border: `1px solid ${G.goldBorder}`,
                    boxShadow: `0 0 12px ${G.goldGlow}`,
                    borderRadius: 2, padding: "10px 14px",
                    color: G.text,
                    fontSize: 11,
                    fontFamily: "'Jost',sans-serif", outline: "none", cursor: "pointer",
                  }}>
                  {collisions.slice(0, 30).map(c => (
                    <option key={c.id} value={c.id} style={{ backgroundColor: "#0a0804", color: "#fff" }}>
                      {c.id} — Miss: {c.miss_distance?.toFixed(0)} km — PC: {c.collision_probability?.toExponential(2)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Event info */}
            {selectedEvent && (
              <div style={{ backgroundColor: G.goldBg, border: `1px solid ${G.goldBorder}`, borderRadius: 2, padding: "16px 18px" }}>
                <p style={{ fontSize: 14, color: G.textDim, letterSpacing: "0.22em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase", marginBottom: 12 }}>Current Event</p>
                {[
                  { label: "Primary Object", value: selectedEvent.primary },
                  { label: "Secondary",      value: selectedEvent.secondary },
                  { label: "Miss Distance",  value: `${selectedEvent.miss_distance?.toFixed(1)} km` },
                  { label: "Collision Prob", value: selectedEvent.collision_probability?.toExponential(2) },
                  { label: "Relative Speed", value: `${selectedEvent.relative_speed?.toFixed(0)} m/s` },
                  { label: "Time to TCA",    value: `${selectedEvent.time_to_tca?.toFixed(2)} days` },
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontSize: 13, color: G.text, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{label}</span>
                    <span style={{ fontSize: 13, color: G.text, fontFamily: "monospace" }}>{value}</span>
                  </div>
                ))}
                <div style={{ borderTop: `1px solid ${G.goldBorder}`, paddingTop: 10, display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 13, color: G.text, letterSpacing: "0.15em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>Risk Level</span>
                  <span style={{ fontSize: 13, fontWeight: 400, color: getRiskColor(origRisk), fontFamily: "'Jost',sans-serif", letterSpacing: "0.1em" }}>{origRisk}</span>
                </div>
              </div>
            )}

            {/* Delta-V slider */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
                <label style={{ fontSize: 13, color: G.text, letterSpacing: "0.22em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>Delta-V (Δv)</label>
                <span style={{ fontSize: 20, fontWeight: 300, color: G.text, fontFamily: "'Cormorant Garamond',serif" }}>{deltaV.toFixed(1)} <span style={{ fontSize: 11, color: G.textMid, fontFamily: "'Jost',sans-serif" }}>m/s</span></span>
              </div>
              <input type="range" min="0.1" max="10" step="0.1" value={deltaV}
                onChange={e => { setDeltaV(parseFloat(e.target.value)); setSimulated(false); }}
                style={{ width: "100%", appearance: "none", height: 2, background: "#f4c542", borderRadius: 999, outline: "none", accentColor: "#f4c542", cursor: "pointer" }} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                <span style={{ fontSize: 9, color: G.textDim, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>0.1 m/s</span>
                <span style={{ fontSize: 9, color: G.textDim, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>10 m/s</span>
              </div>
            </div>

            {/* Direction buttons */}
            <div>
              <label style={{ display: "block", fontSize: 13, color: G.text, letterSpacing: "0.22em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase", marginBottom: 10 }}>
                Maneuver Direction
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                {["along-track", "radial", "normal"].map(d => (
                  <button key={d} onClick={() => { setDirection(d); setSimulated(false); }}
                    style={{
                      padding: "9px 6px", borderRadius: 2, fontSize: 13, fontWeight: 300,
                      letterSpacing: "0.12em", cursor: "pointer", fontFamily: "'Jost',sans-serif",
                      textTransform: "uppercase", transition: "all 0.2s",
                      background: direction === d ? G.goldBg : "transparent",
                      color: G.text,
                      border: direction === d ? `1px solid ${G.goldBorder}` : `1px solid rgba(255,255,255,0.07)`,
                      boxShadow: direction === d ? `0 0 12px ${G.goldGlow}` : "none",
                    }}
                    onMouseEnter={e => { if (direction !== d) { e.currentTarget.style.borderColor = G.goldBorder; }}}
                    onMouseLeave={e => { if (direction !== d) { e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; }}}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Run button */}
            <button onClick={runSimulation} disabled={simulating || !selectedEvent}
              style={{
                width: "100%", padding: "13px", borderRadius: 2, fontSize: 13, fontWeight: 300,
                letterSpacing: "0.22em", cursor: simulating ? "not-allowed" : "pointer",
                fontFamily: "'Jost',sans-serif", textTransform: "uppercase", transition: "all 0.25s",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                background: simulating ? "transparent" : G.goldBg,
                color: G.text,
                border: simulating ? `1px solid ${G.border}` : `1px solid ${G.goldBorder}`,
                boxShadow: simulating ? "none" : `0 0 12px ${G.goldGlow}`,
              }}
              onMouseEnter={e => { if (!simulating) { e.currentTarget.style.boxShadow = "0 0 22px rgba(201,168,76,0.35)"; e.currentTarget.style.borderColor = "rgba(201,168,76,0.5)"; }}}
              onMouseLeave={e => { if (!simulating) { e.currentTarget.style.boxShadow = `0 0 12px ${G.goldGlow}`; e.currentTarget.style.borderColor = G.goldBorder; }}}>
              {simulating
                ? <><div style={{ width: 10, height: 10, border: `1px solid ${G.goldBorder}`, borderTopColor: G.text, borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> Simulating...</>
                : <><FaPlay style={{ fontSize: 13 }} /> Run CAM Simulation</>}
            </button>
          </div>

          {/* Orbit visualization */}
          <div style={{ ...card, padding: "28px 32px" }}>
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <p style={{ color: G.textMid, fontSize: 13, letterSpacing: "0.3em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>Visualization</p>
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 300, fontFamily: "'Cormorant Garamond',serif", color: G.text, margin: 0 }}>
                Orbital <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.45)" }}>Diagram</em>
              </h2>
            </div>

            <div style={{ display: "flex", justifyContent: "center", marginBottom: 24, minHeight: 320 }}>
              <canvas ref={canvasRef} width={420} height={300}
                style={{ borderRadius: 2, background: "#020810", border: `1px solid ${G.goldBorder}`, maxWidth: "100%" }} />
            </div>

            <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
              {[
                { color: "rgba(239,68,68,0.7)",    label: "Original orbit",  dashed: true  },
                { color: "rgba(80,99,185,0.5)",    label: "Adjusted orbit",  dashed: false },
                { color: "rgba(228,228,85,0.85)",  label: "Satellite",       dot: true     },
                { color: "rgba(239,68,68,0.8)",    label: "Debris",          dot: true     },
              ].map((l, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {l.dot
                    ? <div style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: l.color, flexShrink: 0 }} />
                    : <div style={{ width: 18, height: 1, backgroundColor: l.color, flexShrink: 0, borderTop: l.dashed ? "1px dashed " + l.color : "1px solid " + l.color }} />}
                  <span style={{ fontSize: 11, color: G.textMid, letterSpacing: "0.12em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>{l.label}</span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 18, paddingTop: 14, borderTop: `1px solid ${G.border}` }}>
              <p style={{ fontSize: 16, lineHeight: 1.8, color: G.textMid, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                This educational simulation illustrates how a Collision Avoidance Maneuver (CAM) can conceptually alter
                an orbital trajectory to increase separation distance between nearby space objects,
                helping demonstrate how small orbital adjustments may reduce conjunction probability
                and improve long-term orbital safety.
              </p>
            </div>
          </div>
        </div>

        {/* Results */}
        {simulated && result && (
          <div className="results-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>

            {/* Before / After */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <div style={{ width: 20, height: 1, background: G.goldBorder }} />
                  <p style={{ color: G.text, fontSize: 13, letterSpacing: "0.3em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>Simulation Results</p>
                </div>
              </div>

              <div className="before-after-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {/* Before */}
                <div style={{ backgroundColor: "rgba(239,68,68,0.04)", border: "1px solid rgba(239,68,68,0.18)", borderRadius: 4, padding: "18px 20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                    <span style={{ fontSize: 13, color: "rgba(239,68,68,0.7)", letterSpacing: "0.2em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>Before CAM</span>
                  </div>
                  {[
                    { label: "Miss Distance", value: `${result.origMiss.toFixed(1)} km`, accent: false },
                    { label: "Collision PC",  value: result.origPC.toExponential(2),     accent: true  },
                    { label: "Risk",          value: origRisk,                           accent: true  },
                  ].map(({ label, value, accent }) => (
                    <div key={label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontSize: 12, color: G.text, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{label}</span>
                      <span style={{ fontSize: 12, color: accent ? "rgba(255,255,255,0.8)" : G.text, fontFamily: "monospace" }}>{value}</span>
                    </div>
                  ))}
                </div>

                {/* After */}
                <div style={{ backgroundColor: "rgba(34,197,94,0.04)", border: "1px solid rgba(34,197,94,0.18)", borderRadius: 4, padding: "18px 20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                    <span style={{ fontSize: 13, color: "rgba(34,197,94,0.7)", letterSpacing: "0.2em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>After CAM</span>
                  </div>
                  {[
                    { label: "Miss Distance", value: `${result.newMiss.toFixed(1)} km` },
                    { label: "Collision PC",  value: result.newPC.toExponential(2)    },
                    { label: "Risk",          value: result.safeLevel                 },
                  ].map(({ label, value }) => (
                    <div key={label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontSize: 12, color: G.text, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{label}</span>
                      <span style={{ fontSize: 12, color: "rgba(255,255,255,0.8)", fontFamily: "monospace" }}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Maneuver details */}
              <div style={{ ...card, padding: "18px 20px" }}>
                <p style={{ fontSize: 13, color: G.goldBright, letterSpacing: "0.22em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase", marginBottom: 14 }}>Maneuver Details</p>
                {[
                  { label: "Applied Δv",       value: `${result.deltaV.toFixed(1)} m/s` },
                  { label: "Direction",        value: direction                          },
                  { label: "Miss Improvement", value: `+${((result.newMiss / result.origMiss - 1) * 100).toFixed(0)}%` },
                  { label: "PC Reduction",     value: `${((1 - result.newPC / result.origPC) * 100).toFixed(1)}%` },
                  { label: "Est. Fuel Cost",   value: `${result.fuelCost} kg`           },
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 9 }}>
                    <span style={{ fontSize: 12, color: G.text, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{label}</span>
                    <span style={{ fontSize: 12, color: G.text, fontFamily: "monospace" }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Chart */}
            <div style={{ ...card, padding: "28px 32px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <p style={{ color: G.text, fontSize: 13, letterSpacing: "0.3em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>Miss Distance Trend</p>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 300, fontFamily: "'Cormorant Garamond',serif", color: G.text, marginBottom: 20 }}>
                Distance vs <em style={{ fontStyle: "italic" }}>Time to TCA</em>
              </h3>
              <ResponsiveContainer width="100%" height={230}>
                <LineChart data={trendData} margin={{ left: -10, right: 10 }}>
                  <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="tca" stroke="rgba(255,255,255,0.1)"
                    tick={{ fontSize: 10, fontFamily: "'Jost',sans-serif", fill: G.text, letterSpacing: "0.1em" }}
                    axisLine={false} tickLine={false}
                    label={{ value: "Days to TCA", position: "insideBottom", fill: G.text, fontSize: 9, offset: -2 }} />
                  <YAxis stroke="rgba(255,255,255,0.1)"
                    tick={{ fontSize: 10, fontFamily: "'Jost',sans-serif", fill: G.text }}
                    axisLine={false} tickLine={false} width={42} />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine y={100} stroke="rgba(239,68,68,0.25)" strokeDasharray="3 3"
                    label={{ value: "Safety threshold", fill: "rgba(239,68,68,0.5)", fontSize: 10 }} />
                  <Line type="monotone" dataKey="original" stroke="rgba(239,68,68,0.6)" strokeWidth={1.5} dot={false} name="Original orbit" />
                  <Line type="monotone" dataKey="adjusted" stroke={G.goldBright} strokeWidth={1.5} dot={false} name="Adjusted orbit" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* About CAM */}
        <div style={{ ...card, padding: "28px 32px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <p style={{ color: G.textMid, fontSize: 13, letterSpacing: "0.3em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>Background</p>
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 300, fontFamily: "'Cormorant Garamond',serif", color: G.text, marginBottom: 16 }}>
            About Collision Avoidance <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.45)" }}>Maneuvers</em>
          </h2>
          <p style={{ fontSize: 14, color: G.textMid, lineHeight: 2, fontFamily: "'Jost',sans-serif", fontWeight: 300, maxWidth: 680, marginBottom: 24 }}>
            A Collision Avoidance Maneuver (CAM) is a small orbital adjustment performed when the probability of collision exceeds a safety threshold typically 1×10⁻⁴. This simulation demonstrates how applying a delta-V burn can significantly increase miss distance and reduce collision risk. For educational and awareness purposes only.
          </p>
          <div className="cam-info-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
            {[
              { label: "PC Threshold",  value: "1×10⁻⁴"   },
              { label: "Typical Δv",    value: "0.5–5 m/s" },
              { label: "Lead Time",     value: "24–48 hrs" },
              { label: "Safety Buffer", value: ">5 km"     },
            ].map((s, i) => (
              <div key={i} style={{ backgroundColor: G.goldBg, border: `1px solid ${G.goldBorder}`, borderRadius: 2, padding: "16px 18px" }}>
                <div style={{ fontSize: 13, color: G.text, letterSpacing: "0.2em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase", marginBottom: 8 }}>{s.label}</div>
                <div style={{ fontSize: 18, fontWeight: 300, color: G.goldBright, fontFamily: "'Cormorant Garamond',serif" }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{ height: 1, background: "rgba(201,168,76,0.08)", margin: "8px 0 0" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <p style={{ color: "rgba(255,255,255,0.1)", fontSize: 10, letterSpacing: "0.2em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>
            Space Debris Tracker · Orbital Operations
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

export default ManeuversPage;