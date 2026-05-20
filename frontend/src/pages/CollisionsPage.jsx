import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaDownload, FaBell } from "react-icons/fa";
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

/* ── THEME ── */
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

/* ── CARD ── */
const Card = ({ children, style = {}, glow = false }) => {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        backgroundColor: glow ? G.goldBg : G.surface,
        border: `1px solid ${hov ? "rgba(201,168,76,0.38)" : glow ? G.goldBorder : G.border}`,
        borderRadius: 4,
        boxShadow: hov ? "0 0 28px rgba(201,168,76,0.22)" : glow ? `0 0 18px ${G.goldGlow}` : "none",
        transition: "box-shadow 0.3s, border-color 0.3s",
        ...style,
      }}>
      {children}
    </div>
  );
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

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ backgroundColor: "#080604", border: `1px solid ${G.goldBorder}`, padding: "10px 14px", fontFamily: "'Jost',sans-serif", fontSize: 11 }}>
      <span style={{ color: G.textDim }}>{payload[0].name || payload[0].dataKey}: </span>
      <span style={{ color: G.goldBright, fontFamily: "'Cormorant Garamond',serif", fontSize: 16 }}>{payload[0].value?.toLocaleString()}</span>
    </div>
  );
};

const getRiskColors = risk => {
  if (risk === "HIGH")   return { color: "#ef4444", bg: "rgba(239,68,68,0.1)",  border: "rgba(239,68,68,0.4)"  };
  if (risk === "MEDIUM") return { color: "#f59e0b", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.4)" };
  return                        { color: "#00E5FF", bg: "rgba(0,229,255,0.08)", border: "rgba(0,229,255,0.35)" };
};

const getStatusColors = status => {
  if (status === "WARNING")          return { color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.3)" };
  if (status === "ACTIVE")           return { color: "#ef4444", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.3)"  };
  if (status === "RESOLVED")         return { color: "#22c55e", bg: "rgba(34,197,94,0.1)",   border: "rgba(34,197,94,0.3)"  };
  if (status === "MANEUVER PLANNED") return { color: G.goldBright, bg: G.goldBg, border: G.goldBorder };
  return                                    { color: G.textMid, bg: G.surface, border: G.border };
};

/* ══════════════════════════════════════════════════════ */
const CollisionsPage = () => {
  const navigate = useNavigate();
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [collisionData, setCollisionData] = useState([]);
  const [riskFilter,    setRiskFilter]    = useState("ALL");
  const [simTime,       setSimTime]       = useState(new Date());
  const [playing,       setPlaying]       = useState(false);
  const [speed,         setSpeed]         = useState(1);
  const [sidebarOpen,   setSidebarOpen]   = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setSimTime(p => new Date(p.getTime() + speed * 60000)), 1000);
    return () => clearInterval(t);
  }, [playing, speed]);

  useEffect(() => {
    if (playing) return;
    const t = setInterval(() => setSimTime(new Date()), 1000);
    return () => clearInterval(t);
  }, [playing]);

  useEffect(() => {
    fetch("http://localhost:8000/api/collisions/")
      .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
      .then(data => setCollisionData(data.results || []))
      .catch(err => console.warn("Collisions API:", err.message));
  }, []);

  const riskCounts = { HIGH: 0, MEDIUM: 0, LOW: 0 };
  collisionData.forEach(item => {
    const p = item.collision_probability || 0;
    if (p >= 0.15)      riskCounts.HIGH++;
    else if (p >= 0.05) riskCounts.MEDIUM++;
    else                riskCounts.LOW++;
  });

  const pieData = [
    { name: "HIGH",   value: riskCounts.HIGH,   color: "#ef4444" },
    { name: "MEDIUM", value: riskCounts.MEDIUM, color: "#f59e0b" },
    { name: "LOW",    value: riskCounts.LOW,    color: "#00E5FF" },
  ];

  const weeklyData = [
    { day: "Mon", count: Math.round(collisionData.length * 0.15), fill: "#ef4444"  },
    { day: "Tue", count: Math.round(collisionData.length * 0.12), fill: "#f59e0b"  },
    { day: "Wed", count: Math.round(collisionData.length * 0.18), fill: G.goldBright },
    { day: "Thu", count: Math.round(collisionData.length * 0.20), fill: "#22c55e"  },
    { day: "Fri", count: Math.round(collisionData.length * 0.14), fill: "#00E5FF"  },
    { day: "Sat", count: Math.round(collisionData.length * 0.10), fill: "#60a5fa"  },
    { day: "Sun", count: Math.round(collisionData.length * 0.11), fill: "#a78bfa"  },
  ];

  const alerts = collisionData.map((item, i) => ({
    id:           `CONJ-${i + 1}`,
    primary:      item.primary   || `SAT-${i}`,
    secondary:    item.secondary || "DEBRIS",
    tca:          "N/A",
    missDistance: (item.miss_distance?.toFixed(3) || "0") + " km",
    pc:           item.collision_probability?.toExponential(2),
    risk:         item.risk_level,
    status:       item.status    || "MONITORING",
    speed:        item.relative_speed?.toFixed(1),
    time_to_tca:  item.time_to_tca,
    risk_score:   item.risk_score,
  }));

  const filteredAlerts = riskFilter === "ALL" ? alerts : alerts.filter(a => a.risk === riskFilter);
  const maxPc = collisionData.length > 0 ? Math.max(...collisionData.map(d => d.collision_probability || 0)).toExponential(2) : "N/A";
  const formatTime = d => d.toISOString().replace("T", " ").slice(0, 19) + " UTC";

  const navTabs = [
    { name: "Dashboard",  path: "/tracking"   },
    { name: "Objects",    path: "/objects"    },
    { name: "Collisions", path: "/collisions" },
    { name: "Maneuvers",  path: "/maneuvers"  },
    { name: "Analytics",  path: "/analytics"  },
  ];

  const sidebarMain = [
    { label: "Analytics",  path: "/analytics"},
    { label: "Detection",  path: "/detection" },
    { label: "Prediction", path: "/prediction" },
    { label: "Comparison", path: "/comparison"},
    { label: "Reports",    path: "/reports"},
  ];

  const sidebarQuick = [
    { label: "Dashboard", path: "/tracking"   },
    { label: "Objects",   path: "/objects"    },
    { label: "Maneuvers", path: "/maneuvers"  },
  ];

  const sidebarSupport = [
    { label: "Help",          path: "/help"          },

  ];

  const currentPath = window.location.pathname;

  /* ── SIDEBAR ITEM SHARED STYLE ── */
  const SidebarBtn = ({ label, path, icon, isQuick = false, isSupport = false }) => {
    const isActive = currentPath === path;
    return (
      <button
        onClick={() => { navigate(path); setSidebarOpen(false); }}
        style={{
          display:"flex", alignItems:"center", gap:10,
          padding:isQuick||isSupport?"10px 20px":"12px 20px",
          background:isActive?"rgba(255,255,255,0.03)":"transparent",
          border:"none",
          borderLeft:isActive?"1px solid rgba(255,255,255,0.7)":"1px solid transparent",
          color:"#fff",
          fontSize:12,
          fontWeight:isActive?500:400,
          letterSpacing:"0.16em",
          textTransform:"uppercase",
          cursor: "pointer", fontFamily: "'Jost',sans-serif",
          textAlign: "left", width: "100%", transition: "all 0.2s",
        }}
        onMouseEnter={e => {
          if (!isActive) {
            e.currentTarget.style.background = "rgba(255,255,255,0.03)";
            e.currentTarget.style.color = "#fff";
            e.currentTarget.style.borderLeftColor = G.goldBorder;
          }
        }}
        onMouseLeave={e => {
          if (!isActive) {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "#fff";
            e.currentTarget.style.borderLeftColor = "transparent";
          }
        }}
      >
        {icon && (
          <span style={{ fontSize: 13, color: isActive ? G.gold : G.textDim, flexShrink: 0 }}>{icon}</span>
        )}
        {(isQuick || isSupport) && (
          <span style={{ color: G.textDim }}>&#x2192;</span>
        )}
        {label}
      </button>
    );
  };

  return (
    <div style={{ backgroundColor: "#000", minHeight: "100vh", color: "#fff", fontFamily: "'Jost',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        @keyframes blink { 0%,100%{opacity:1;}50%{opacity:0.2;} }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(201,168,76,0.22); border-radius: 2px; }
        .alert-row { transition: background 0.15s; }
        .alert-row:hover { background: rgba(201,168,76,0.06) !important; }
        select option { background: #0a0804; color: #fff; }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 46px", height: 82,
        background: "rgba(0,0,0,0.78)", backdropFilter: "blur(18px)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
      }}>

        <div
          onClick={() => navigate("/")}
          style={{ cursor: "pointer", color: "#fff", fontSize: 14, fontWeight: 500, letterSpacing: "0.18em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", transition: "opacity 0.25s ease" }}
          onMouseEnter={e => e.currentTarget.style.opacity = "0.7"}
          onMouseLeave={e => e.currentTarget.style.opacity = "1"}
        >
          Space Debris Tracker
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 42 }}>

          {navTabs.map(tab => {
            const active = tab.name === "Collisions";
            return (
              <button
                key={tab.name}
                onClick={() => navigate(tab.path)}
                style={{
                  background: "none", border: "none", cursor: "pointer", padding: 0,
                  paddingBottom: 8, color: "#fff",
                  borderBottom: active ? "1px solid rgba(255,255,255,0.7)" : "1px solid transparent",
                  fontSize: 12, fontWeight: active ? 500 : 400,
                  letterSpacing: "0.16em", textTransform: "uppercase",
                  fontFamily: "'Jost',sans-serif", transition: "all 0.25s ease",
                  opacity: active ? 1 : 0.72,
                }}
                onMouseEnter={e => e.currentTarget.style.opacity = "1"}
                onMouseLeave={e => e.currentTarget.style.opacity = active ? "1" : "0.72"}
              >
                {tab.name}
              </button>
            );
          })}

          {/* ── HAMBURGER ── */}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            aria-label="Open menu"
            style={{
              background: "none", border: "none", cursor: "pointer",
              display: "flex", flexDirection: "column", gap: 5,
              padding: "6px 4px", opacity: sidebarOpen ? 1 : 0.72,
              transition: "opacity 0.2s",
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = "1"}
            onMouseLeave={e => e.currentTarget.style.opacity = sidebarOpen ? "1" : "0.72"}
          >
            <span style={{
              display: "block", width: 20, height: 1, background: "#fff",
              transition: "transform 0.25s, opacity 0.25s",
              transform: sidebarOpen ? "translateY(6px) rotate(45deg)" : "none",
            }} />
            <span style={{
              display: "block", width: 20, height: 1, background: "#fff",
              transition: "opacity 0.25s",
              opacity: sidebarOpen ? 0 : 1,
            }} />
            <span style={{
              display: "block", width: 20, height: 1, background: "#fff",
              transition: "transform 0.25s, opacity 0.25s",
              transform: sidebarOpen ? "translateY(-6px) rotate(-45deg)" : "none",
            }} />
          </button>

        </div>
      </nav>

      {/* ── SLIDE-IN SIDEBAR BACKDROP ── */}
      <div
        onClick={() => setSidebarOpen(false)}
        style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.6)",
          zIndex: 48,
          opacity: sidebarOpen ? 1 : 0,
          pointerEvents: sidebarOpen ? "auto" : "none",
          transition: "opacity 0.28s ease",
        }}
      />

      {/* ── SLIDE-IN SIDEBAR PANEL ── */}
      <div style={{
        position: "fixed", top: 0, right: 0,
        width: 300, height: "100vh",
        backgroundColor: "#050402",
        borderLeft: `1px solid ${G.goldBorder}`,
        zIndex: 49,
        transform: sidebarOpen ? "translateX(0)" : "translateX(100%)",
        transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1)",
        display: "flex", flexDirection: "column",
        overflowY: "auto",
      }}>

        {/* Panel header */}
        <div style={{
          padding: "96px 20px 16px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          borderBottom: `1px solid ${G.border}`,
          flexShrink: 0,
        }}>
          <button
            onClick={() => setSidebarOpen(false)}
            style={{
              background: "none", border: "none", color: G.textDim,
              fontSize: 16, cursor: "pointer", transition: "color 0.2s",
              fontFamily: "'Jost',sans-serif",
            }}
            onMouseEnter={e => e.currentTarget.style.color = G.goldBright}
            onMouseLeave={e => e.currentTarget.style.color = G.textDim}
          >
            &#x2715;
          </button>
        </div>

        {/* Analysis Tools */}
        <div style={{ padding: "20px 20px 8px", fontSize: 16, color: G.textDim, letterSpacing: "0.28em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
          Analysis Tools
        </div>
        {sidebarMain.map(item => (
          <SidebarBtn key={item.label} label={item.label} path={item.path} icon={item.icon} />
        ))}

        {/* Divider */}
        <div style={{ height: 1, background: G.border, margin: "12px 20px", flexShrink: 0 }} />

        {/* Quick Access */}
        <div style={{ padding: "0 20px 8px", fontSize: 16, color: G.textDim, letterSpacing: "0.28em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
          Quick Access
        </div>
        {sidebarQuick.map(item => (
          <SidebarBtn key={item.label} label={item.label} path={item.path} isQuick />
        ))}

        {/* Divider */}
        <div style={{ height: 1, background: G.border, margin: "12px 20px", flexShrink: 0 }} />

        {/* Support */}
        <div style={{ padding: "0 20px 8px", fontSize: 16, color: G.textDim, letterSpacing: "0.28em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
          Support
        </div>
        {sidebarSupport.map(item => (
          <SidebarBtn key={item.label} label={item.label} path={item.path} isSupport />
        ))}

      </div>

      {/* ── PAGE HEADER ── */}
      <div style={{ padding: "52px 40px 32px", borderBottom: `1px solid ${G.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
          <span style={{ color: G.text, fontSize: 12, letterSpacing: "0.32em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>
            Collision Monitoring
          </span>
        </div>
        <h1 style={{ fontSize: "clamp(36px,4.5vw,62px)", fontWeight: 300, lineHeight: 1.04, letterSpacing: "-0.02em", color: "#fff", fontFamily: "'Cormorant Garamond',serif", marginBottom: 12 }}>
          Conjunction{" "}
          <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.48)", fontWeight: 300 }}>Alerts</em>
        </h1>
        <p style={{ color: G.textMid, fontSize: 16, lineHeight: 1.85, fontFamily: "'Jost',sans-serif", fontWeight: 300, maxWidth: 520 }}>
          Real-time monitoring of close-approach events between tracked objects — identifying conjunction risks and collision probabilities.
        </p>
      </div>

      {/* ── SIMULATION TIME BAR ── */}
      <div style={{ backgroundColor: "rgba(0,0,0,0.92)", borderBottom: `1px solid ${G.goldBorder}`, padding: "11px 40px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: G.text, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.12em", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>Simulation Time</span>
          <span style={{ color: G.text, fontFamily: "monospace", fontSize: 12 }}>{formatTime(simTime)}</span>
          {playing && (
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#22c55e", animation: "blink 1s ease infinite" }} />
              <span style={{ color: "#22c55e", fontSize: 10, fontFamily: "'Jost',sans-serif", letterSpacing: "0.1em" }}>LIVE</span>
            </span>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <GlowBtn onClick={() => setSimTime(p => new Date(p.getTime() - 12 * 3600000))} style={{ padding: "6px 12px", fontSize: 10 }}>&#x23EE; &minus;12H</GlowBtn>
          <GlowBtn onClick={() => setPlaying(!playing)} primary style={{ padding: "6px 18px", fontSize: 10 }}>
            {playing ? "Pause" : "Play"}
          </GlowBtn>
          <GlowBtn onClick={() => setSimTime(p => new Date(p.getTime() + 12 * 3600000))} style={{ padding: "6px 12px", fontSize: 10 }}>+12H &#x23ED;</GlowBtn>
          <select value={speed} onChange={e => setSpeed(Number(e.target.value))} style={{
            background: G.goldBg, border: `1px solid ${G.goldBorder}`,
            color: G.goldBright, padding: "6px 10px", fontSize: 11,
            cursor: "pointer", fontFamily: "'Jost',sans-serif", outline: "none",
          }}>
            {[1, 5, 10, 60].map(s => <option key={s} value={s}>{s}x</option>)}
          </select>
        </div>
        <span style={{ color: G.textDim, fontSize: 10, letterSpacing: "0.12em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>
          {playing ? "Simulating" : "Real Time"}
        </span>
      </div>

      {/* ── BODY: CONTENT ── */}
      <div style={{ display: "flex", minHeight: "calc(100vh - 260px)" }}>

        {/* ── MAIN CONTENT ── */}
        <div style={{ flex: 1, padding: "28px 36px", display: "flex", flexDirection: "column", gap: 20, minWidth: 0 }}>

          {/* STAT CARDS */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
            {[
              { label: "Active Warnings",    value: riskCounts.HIGH + riskCounts.MEDIUM, color: "#ef4444",    glow: true  },
              { label: "Events This Week",   value: collisionData.length,                color: G.goldBright, glow: false },
              { label: "Requiring Maneuver", value: riskCounts.HIGH,                     color: "#f59e0b",    glow: false },
              { label: "Highest Pc",         value: maxPc,                               color: "#ef4444",    glow: false },
            ].map((s, i) => (
              <Card key={i} glow={s.glow} style={{ padding: "20px 22px" }}>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.95)", letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 400, marginBottom: 8 }}> {s.label}</div>
                <div style={{ fontSize: "clamp(20px,2.5vw,34px)", fontWeight: 300, color: s.color, fontFamily: "'Cormorant Garamond',serif", textShadow: `0 0 20px ${s.color}40` }}>
                  {s.value}
                </div>
              </Card>
            ))}
          </div>

          {/* CHARTS */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>

            {/* Pie */}
            <Card style={{ padding: "26px 28px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <span style={{ color: G.text, fontSize: 12, letterSpacing: "0.26em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>Risk Distribution</span>
              </div>
              <h3 style={{ color: G.text, fontSize: 20, fontWeight: 300, fontFamily: "'Cormorant Garamond',serif", marginBottom: 20 }}>
                Collision <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.45)" }}>Risk Levels</em>
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
                <ResponsiveContainer width={160} height={160}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={38} outerRadius={68} paddingAngle={2} dataKey="value">
                      {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
                  {pieData.map(r => (
                    <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 8, height: 8, borderRadius: 1, backgroundColor: r.color, flexShrink: 0, boxShadow: `0 0 8px ${r.color}80` }} />
                      <div>
                        <div style={{ fontSize: 9, color: G.textDim, letterSpacing: "0.14em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase", marginBottom: 1 }}>{r.name}</div>
                        <div style={{ fontSize: 17, fontWeight: 300, color: r.color, fontFamily: "'Cormorant Garamond',serif" }}>{r.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Bar */}
            <Card style={{ padding: "26px 28px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <span style={{ color: G.text, fontSize: 12, letterSpacing: "0.26em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>Weekly Activity</span>
              </div>
              <h3 style={{ color: G.text, fontSize: 20, fontWeight: 300, fontFamily: "'Cormorant Garamond',serif", marginBottom: 20 }}>
                Daily <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.45)" }}>Conjunctions</em>
              </h3>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={weeklyData} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="day" stroke="rgba(255,255,255,0.1)"
                    tick={{ fontSize: 11, fontFamily: "'Jost',sans-serif", fill: G.textMid }} axisLine={false} tickLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.1)"
                    tick={{ fontSize: 10, fontFamily: "'Jost',sans-serif", fill: G.textDim }} axisLine={false} tickLine={false} width={34} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                    {weeklyData.map((entry, i) => <Cell key={i} fill={entry.fill} fillOpacity={0.85} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* ALERTS TABLE */}
          <Card style={{ padding: "26px 28px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <FaBell style={{ color: "#ef4444", fontSize: 13 }} />
                <h3 style={{ fontSize: 19, fontWeight: 300, fontFamily: "'Cormorant Garamond',serif", color: G.text, margin: 0 }}>
                  Active Conjunction <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.45)" }}>Alerts</em>
                </h3>
                <span style={{ fontSize: 11, color: G.textDim, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                  {filteredAlerts.length} events
                </span>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                {["ALL","HIGH","MEDIUM","LOW"].map(f => (
                  <button key={f} onClick={() => setRiskFilter(f)} style={{
                    background:    riskFilter === f ? G.goldBg : "transparent",
                    color: "#fff",
                    border:        riskFilter === f ? `1px solid ${G.goldBorder}` : `1px solid ${G.border}`,
                    boxShadow:     riskFilter === f ? `0 0 12px ${G.goldGlow}` : "none",
                    padding: "7px 14px", fontSize: 11, fontWeight: 300,
                    letterSpacing: "0.14em", cursor: "pointer",
                    fontFamily: "'Jost',sans-serif", textTransform: "uppercase", transition: "all 0.2s",
                  }}
                  onMouseEnter={e => { if (riskFilter !== f) { e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"; }}}
                  onMouseLeave={e => { if (riskFilter !== f) { e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = G.border; }}}>
                    {f}
                  </button>
                ))}
                <GlowBtn style={{ padding: "7px 14px", fontSize: 11 }}>
                  <FaDownload size={9} /> Export
                </GlowBtn>
              </div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 750 }}>
                <thead>
                  <tr>
                    {["ID","Primary Object","Secondary","TCA","Miss Distance","Pc","Risk","Status",""].map(h => (
                      <th key={h} style={{ textAlign: "left", padding: "11px 14px", fontSize: 12, color: G.text, letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300, whiteSpace: "nowrap", borderBottom: `1px solid ${G.goldBorder}` }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredAlerts.length === 0 ? (
                    <tr><td colSpan={9} style={{ padding: "48px 16px", textAlign: "center", color: G.textDim, fontSize: 13, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>No conjunction events found</td></tr>
                  ) : filteredAlerts.map(alert => {
                    const rc = getRiskColors(alert.risk);
                    const sc = getStatusColors(alert.status);
                    return (
                      <tr key={alert.id} className="alert-row" style={{ borderBottom: "1px solid rgba(201,168,76,0.05)" }}>
                        <td style={{ padding:"11px 14px", fontSize:11, color:G.gold, fontFamily:"monospace" }}>{alert.id}</td>
                        <td style={{ padding:"11px 14px", fontSize:13, color:G.text, fontFamily:"'Cormorant Garamond',serif", fontWeight:300, maxWidth:130, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{alert.primary}</td>
                        <td style={{ padding:"11px 14px", fontSize:12, color:G.textMid, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{alert.secondary}</td>
                        <td style={{ padding:"11px 14px", fontSize:11, color:G.textDim, fontFamily:"monospace" }}>{alert.tca}</td>
                        <td style={{ padding:"11px 14px", fontSize:12, color:G.text, fontFamily:"monospace" }}>{alert.missDistance}</td>
                        <td style={{ padding:"11px 14px", fontSize:12, color:G.goldBright, fontFamily:"monospace" }}>{alert.pc}</td>
                        <td style={{ padding:"11px 14px" }}>
                          <span style={{ color:rc.color, backgroundColor:rc.bg, border:`1px solid ${rc.border}`, padding:"3px 10px", fontSize:10, fontWeight:400, letterSpacing:"0.08em", fontFamily:"'Jost',sans-serif", boxShadow:`0 0 8px ${rc.color}30` }}>{alert.risk}</span>
                        </td>
                        <td style={{ padding:"11px 14px" }}>
                          <span style={{ color:sc.color, backgroundColor:sc.bg, border:`1px solid ${sc.border}`, padding:"3px 10px", fontSize:10, fontWeight:400, letterSpacing:"0.06em", fontFamily:"'Jost',sans-serif" }}>{alert.status}</span>
                        </td>
                        <td style={{ padding:"11px 14px" }}>
                          <button onClick={() => setSelectedAlert(alert)} style={{ background:"none", border:"none", color:G.textDim, fontSize:10, fontWeight:300, letterSpacing:"0.16em", cursor:"pointer", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", transition:"color 0.2s" }}
                            onMouseEnter={e => e.currentTarget.style.color = G.goldBright}
                            onMouseLeave={e => e.currentTarget.style.color = G.textDim}>
                            Details &#x2192;
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Footer */}
          <div style={{ height: 1, background: "rgba(201,168,76,0.08)" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 24, flexWrap: "wrap", gap: 12 }}>
            <p style={{ color: "rgba(255,255,255,0.1)", fontSize: 10, letterSpacing: "0.2em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>
              Space Debris Tracker · Collision Monitoring · Data: Space-Track.org
            </p>
            <button onClick={() => navigate("/")} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.2)", cursor: "pointer", fontFamily: "'Jost',sans-serif", fontSize: 11, letterSpacing: "0.1em", transition: "color 0.2s", fontWeight: 300 }}
              onMouseEnter={e => e.currentTarget.style.color = G.goldBright}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.2)"}>
              &#x2190; Back to Home
            </button>
          </div>

        </div>{/* end main content */}
      </div>{/* end body */}

      {/* ── DETAILS MODAL ── */}
      {selectedAlert && (
        <div style={{ position:"fixed", inset:0, zIndex:60, display:"flex", alignItems:"center", justifyContent:"center", backgroundColor:"rgba(0,0,0,0.88)", backdropFilter:"blur(8px)" }}
          onClick={() => setSelectedAlert(null)}>
          <div onClick={e => e.stopPropagation()} style={{
            backgroundColor: "#050402",
            border: `1px solid ${G.goldBorder}`,
            boxShadow: `0 0 60px ${G.goldGlow}, 0 0 120px rgba(201,168,76,0.06)`,
            padding: 28, width: "100%", maxWidth: 480,
            margin: "0 16px", maxHeight: "90vh", overflowY: "auto",
          }}>
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:22, paddingBottom:18, borderBottom:`1px solid ${G.goldBorder}` }}>
              <div>
                <div style={{ fontFamily:"'Cormorant Garamond',serif", color:G.goldBright, fontSize:24, fontWeight:300, marginBottom:4 }}>{selectedAlert.id}</div>
                <div style={{ color:G.textDim, fontSize:10, fontFamily:"'Jost',sans-serif", fontWeight:300, letterSpacing:"0.18em", textTransform:"uppercase" }}>Conjunction Event Details</div>
              </div>
              <button onClick={() => setSelectedAlert(null)} style={{ background:"none", border:"none", color:G.textDim, fontSize:18, cursor:"pointer", transition:"color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.color = G.goldBright}
                onMouseLeave={e => e.currentTarget.style.color = G.textDim}>&#x2715;</button>
            </div>

            {(() => {
              const rc = getRiskColors(selectedAlert.risk);
              return (
                <div style={{ backgroundColor:rc.bg, border:`1px solid ${rc.border}`, padding:"14px 18px", marginBottom:22, display:"flex", justifyContent:"space-between", alignItems:"center", boxShadow:`0 0 16px ${rc.color}20` }}>
                  <span style={{ color:rc.color, fontSize:20, fontFamily:"'Cormorant Garamond',serif", fontWeight:300 }}>{selectedAlert.risk} Risk</span>
                  <span style={{ color:G.goldBright, fontFamily:"monospace", fontSize:15 }}>Pc: {selectedAlert.pc}</span>
                </div>
              );
            })()}

            <div style={{ marginBottom:24 }}>
              {[
                { label:"Primary Object",   value:selectedAlert.primary },
                { label:"Secondary Object", value:selectedAlert.secondary },
                { label:"Miss Distance",    value:selectedAlert.missDistance },
                { label:"Relative Speed",   value:selectedAlert.speed ? `${selectedAlert.speed} m/s` : "N/A" },
                { label:"Time to TCA",      value:selectedAlert.time_to_tca ? `${parseFloat(selectedAlert.time_to_tca).toFixed(2)} days` : "N/A" },
                { label:"Risk Score",       value:selectedAlert.risk_score?.toFixed(4) || "N/A" },
                { label:"Status",           value:selectedAlert.status },
              ].map(({ label, value }) => (
                <div key={label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"11px 0", borderBottom:`1px solid ${G.border}` }}>
                  <span style={{ fontSize:10, color:G.text, letterSpacing:"0.14em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{label}</span>
                  <span style={{ fontSize:14, color:G.text, fontFamily:"'Cormorant Garamond',serif", fontWeight:300 }}>{value || "N/A"}</span>
                </div>
              ))}
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              <GlowBtn primary onClick={() => { navigate("/maneuvers"); setSelectedAlert(null); }} style={{ padding:"12px 0", width:"100%", justifyContent:"center", fontSize:11 }}>
                Simulate CAM
              </GlowBtn>
              <GlowBtn onClick={() => { navigate("/prediction"); setSelectedAlert(null); }} style={{ padding:"12px 0", width:"100%", justifyContent:"center", fontSize:11 }}>
                View Prediction
              </GlowBtn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollisionsPage;