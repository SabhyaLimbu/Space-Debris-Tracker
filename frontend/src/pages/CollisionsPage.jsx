import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaCalendar, FaChartPie, FaFilter, FaDownload, FaBell } from "react-icons/fa";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const CollisionsPage = () => {
  const navigate = useNavigate();
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [collisionData, setCollisionData] = useState([]);
  const [riskFilter, setRiskFilter] = useState("ALL");
  const [menuOpen, setMenuOpen] = useState(false);
  const [simTime, setSimTime] = useState(new Date());
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setSimTime(prev => new Date(prev.getTime() + speed * 60000));
    }, 1000);
    return () => clearInterval(interval);
  }, [playing, speed]);

  useEffect(() => {
    if (playing) return;
    const interval = setInterval(() => setSimTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, [playing]);

  useEffect(() => {
    fetch("http://localhost:8000/api/collisions/")
      .then(res => res.json())
      .then(data => setCollisionData(data.results || []));
  }, []);

  const riskCounts = { HIGH: 0, MEDIUM: 0, LOW: 0 };
  collisionData.forEach(item => {
    const p = item.collision_probability || 0;
    if (p >= 0.15)      riskCounts.HIGH++;
    else if (p >= 0.05) riskCounts.MEDIUM++;
    else                riskCounts.LOW++;
  });

  const riskDistributionData = [
    { name: "HIGH",   value: riskCounts.HIGH,   color: "#ef4444" },
    { name: "MEDIUM", value: riskCounts.MEDIUM, color: "#f59e0b" },
    { name: "LOW",    value: riskCounts.LOW,    color: "#00E5FF" },
  ];

  const weeklyConjunctionsData = [
    { day: "Mon", count: Math.round(collisionData.length * 0.15) },
    { day: "Tue", count: Math.round(collisionData.length * 0.12) },
    { day: "Wed", count: Math.round(collisionData.length * 0.18) },
    { day: "Thu", count: Math.round(collisionData.length * 0.20) },
    { day: "Fri", count: Math.round(collisionData.length * 0.14) },
    { day: "Sat", count: Math.round(collisionData.length * 0.10) },
    { day: "Sun", count: Math.round(collisionData.length * 0.11) },
  ];

  const activeAlerts = collisionData.map((item, index) => ({
    id:           `CONJ-${index + 1}`,
    primary:      item.primary      || `SAT-${index}`,
    secondary:    item.secondary    || "DEBRIS",
    tca:          "N/A",
    missDistance: (item.miss_distance?.toFixed(3) || "0") + " km",
    pc:           item.collision_probability?.toExponential(2),
    risk:         item.risk_level,
    status:       item.status       || "MONITORING",
    speed:        item.relative_speed?.toFixed(1),
    time_to_tca:  item.time_to_tca,
    risk_score:   item.risk_score,
  }));

  const stats = [
    { label: "Active Warnings",    value: riskCounts.HIGH + riskCounts.MEDIUM, color: "#ef4444"  },
    { label: "Events This Week",   value: collisionData.length,                 color: "#ffdd59"  },
    { label: "Requiring Maneuver", value: riskCounts.HIGH,                      color: "#f59e0b"  },
    { label: "Highest Pc",         value: collisionData.length > 0 ? Math.max(...collisionData.map(d => d.collision_probability || 0)).toExponential(2) : "N/A", color: "#ef4444" },
  ];

  const getRiskColors = risk => {
    if (risk === "HIGH")   return { color: "#ef4444", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.5)"   };
    if (risk === "MEDIUM") return { color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.5)"  };
    return                        { color: "#00E5FF", bg: "rgba(0,229,255,0.1)",   border: "rgba(0,229,255,0.5)"   };
  };

  const getStatusColors = status => {
    if (status === "WARNING")          return { color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.3)"  };
    if (status === "ACTIVE")           return { color: "#ef4444", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.3)"   };
    if (status === "RESOLVED")         return { color: "#22c55e", bg: "rgba(34,197,94,0.1)",   border: "rgba(34,197,94,0.3)"   };
    if (status === "MANEUVER PLANNED") return { color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.3)"  };
    return                                    { color: "#ffdd59", bg: "rgba(255,221,89,0.1)",  border: "rgba(255,221,89,0.3)"  };
  };

  const filteredAlerts = riskFilter === "ALL"
    ? activeAlerts
    : activeAlerts.filter(a => a.risk === riskFilter);

  const formatTime = date =>
    date.toISOString().replace("T", " ").slice(0, 19) + " UTC";

  const navTabs = [
    { name: "Dashboard",  path: "/tracking"   },
    { name: "Objects",    path: "/objects"    },
    { name: "Collisions", path: "/collisions" },
    { name: "Maneuvers",  path: "/maneuvers"  },
    { name: "Analytics",  path: "/analytics"  },
  ];

  const secTabs  = ["ANALYTICS","DETECTION","PREDICTION","COMPARISON","REPORTS"];
  const secPaths = { ANALYTICS:"/analytics", DETECTION:"/detection", PREDICTION:"/prediction", COMPARISON:"/comparison", REPORTS:"/reports" };
  const box      = { backgroundColor: "rgba(17,17,17,0.8)", border: "1px solid rgba(255,221,89,0.2)", borderRadius: 12 };

  return (
    <div style={{ backgroundColor: "#000", minHeight: "100vh", color: "#fff", fontFamily: "'Orbitron', sans-serif" }}>

      {/* NAVBAR — no icon, just text */}
      <nav style={{ backgroundColor: "#0a0a0a", borderBottom: "1px solid rgba(255,221,89,0.2)", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 24px" }}>
          <div>
            <div style={{ color: "#ffdd59", fontWeight: 700, fontSize: 14, letterSpacing: "0.12em" }}>SPACE DEBRIS TRACKER</div>
            <div style={{ color: "#6b7280", fontSize: 9, letterSpacing: "0.15em" }} className="hidden md:block">COLLISION MONITORING</div>
          </div>

          {/* Desktop nav — plain text, no borders */}
          <div className="hidden md:flex" style={{ gap: 4 }}>
            {navTabs.map(tab => (
              <button key={tab.name} onClick={() => navigate(tab.path)}
                style={{
                  background: "none", border: "none",
                  borderBottom: tab.name === "Collisions" ? "2px solid #ffdd59" : "2px solid transparent",
                  color: tab.name === "Collisions" ? "#ffdd59" : "#6b7280",
                  padding: "8px 12px", fontSize: 11, fontWeight: 600,
                  letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit", transition: "color 0.2s",
                }}
                onMouseEnter={e => { if (tab.name !== "Collisions") e.target.style.color = "#ffdd59"; }}
                onMouseLeave={e => { if (tab.name !== "Collisions") e.target.style.color = "#6b7280"; }}>
                {tab.name.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Hamburger */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden"
            style={{ background: "none", border: "none", color: "#ffdd59", fontSize: 20, cursor: "pointer", padding: 8, fontFamily: "inherit" }}>
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile dropdown */}
        {menuOpen && (
          <div style={{ backgroundColor: "#0a0a0a", borderTop: "1px solid rgba(255,221,89,0.15)", padding: "12px 24px" }}>
            {navTabs.map(tab => (
              <button key={tab.name} onClick={() => { navigate(tab.path); setMenuOpen(false); }}
                style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", color: tab.name === "Collisions" ? "#ffdd59" : "#6b7280", padding: "10px 12px", fontSize: 12, cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.1em" }}>
                {tab.name.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* SIMULATION TIME BAR — responsive, stacks on mobile */}
      <div style={{ backgroundColor: "rgba(10,10,10,0.9)", borderBottom: "1px solid rgba(255,221,89,0.1)", padding: "10px 24px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#9ca3af", fontSize: 11 }}>
          <FaCalendar style={{ color: "#ffdd59", flexShrink: 0 }} />
          <span style={{ textTransform: "uppercase", letterSpacing: "0.1em" }} className="hidden md:inline">Simulation Time</span>
          <span style={{ color: "#fff", fontFamily: "monospace", fontSize: 11 }}>{formatTime(simTime)}</span>
          {playing && <span style={{ color: "#22c55e", fontSize: 10 }} className="animate-pulse">● LIVE</span>}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={() => setSimTime(prev => new Date(prev.getTime() - 12 * 3600000))}
            style={{ background: "rgba(30,30,30,0.8)", border: "1px solid rgba(75,75,75,0.5)", color: "#ffdd59", borderRadius: 4, padding: "6px 10px", fontSize: 10, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
            ⏮ -12H
          </button>
          <button onClick={() => setPlaying(!playing)}
            style={{ backgroundColor: playing ? "#ef4444" : "#ffdd59", color: "#000", borderRadius: 4, padding: "6px 14px", fontSize: 10, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", border: "none", boxShadow: playing ? "0 0 12px rgba(239,68,68,0.4)" : "0 0 12px rgba(255,221,89,0.4)" }}>
            {playing ? "⏸ PAUSE" : "▶ PLAY"}
          </button>
          <button onClick={() => setSimTime(prev => new Date(prev.getTime() + 12 * 3600000))}
            style={{ background: "rgba(30,30,30,0.8)", border: "1px solid rgba(75,75,75,0.5)", color: "#ffdd59", borderRadius: 4, padding: "6px 10px", fontSize: 10, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
            +12H ⏭
          </button>
          <select value={speed} onChange={e => setSpeed(Number(e.target.value))}
            style={{ background: "rgba(30,30,30,0.8)", border: "1px solid rgba(75,75,75,0.5)", color: "#ffdd59", borderRadius: 4, padding: "6px 8px", fontSize: 10, cursor: "pointer", fontFamily: "inherit", outline: "none" }}>
            <option value={1}>1x</option>
            <option value={5}>5x</option>
            <option value={10}>10x</option>
            <option value={60}>60x</option>
          </select>
        </div>

        <div style={{ color: "#6b7280", fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase" }} className="hidden md:block">
          {playing ? "SIMULATING" : "NOW"}
        </div>
      </div>

      {/* SECONDARY TABS — scrollable on mobile */}
      <div style={{ backgroundColor: "#000", borderBottom: "1px solid rgba(255,221,89,0.1)", overflowX: "auto" }}>
        <div style={{ display: "flex", minWidth: "max-content", padding: "0 24px" }}>
          {secTabs.map(tab => (
            <button key={tab} onClick={() => navigate(secPaths[tab])}
              style={{ background: "none", border: "none", borderBottom: "2px solid transparent", color: "#6b7280", padding: "12px 20px", fontSize: 11, cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.1em", fontWeight: 600, whiteSpace: "nowrap", transition: "color 0.2s" }}
              onMouseEnter={e => e.target.style.color = "#d1d5db"}
              onMouseLeave={e => e.target.style.color = "#6b7280"}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Stats — 2 cols on mobile, 4 on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {stats.map((s, i) => (
            <div key={i} style={{ ...box, padding: "16px 20px" }}>
              <div style={{ fontSize: 10, color: "#6b7280", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontSize: "clamp(20px,3vw,28px)", fontWeight: 900, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Charts — stacked on mobile, side by side on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          <div style={{ ...box, padding: "20px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <FaChartPie style={{ color: "#ffdd59" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "#fff", letterSpacing: "0.08em" }}>RISK DISTRIBUTION</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <ResponsiveContainer width="60%" height={180}>
                <PieChart>
                  <Pie data={riskDistributionData} cx="50%" cy="50%" innerRadius={40} outerRadius={75} paddingAngle={2} dataKey="value">
                    {riskDistributionData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #ffdd59", fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {riskDistributionData.map(r => (
                  <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: r.color, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 10, color: "#9ca3af" }}>{r.name}</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: "#fff" }}>{r.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ ...box, padding: "20px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <FaCalendar style={{ color: "#ffdd59" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "#fff", letterSpacing: "0.08em" }}>WEEKLY CONJUNCTIONS</span>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={weeklyConjunctionsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <XAxis dataKey="day" stroke="#555" style={{ fontSize: 10 }} />
                <YAxis stroke="#555" style={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #ffdd59", fontSize: 11 }} />
                <Bar dataKey="count" fill="#00E5FF" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts table */}
        <div style={{ ...box, padding: "20px 24px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <FaBell style={{ color: "#ef4444" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "#fff", letterSpacing: "0.08em" }}>ACTIVE CONJUNCTION ALERTS</span>
              <span style={{ fontSize: 11, color: "#6b7280" }}>{filteredAlerts.length} events</span>
            </div>

            {/* Filter buttons — scrollable row on mobile */}
            <div style={{ display: "flex", gap: 6, overflowX: "auto", flexWrap: "wrap" }}>
              {["ALL","HIGH","MEDIUM","LOW"].map(f => (
                <button key={f} onClick={() => setRiskFilter(f)}
                  style={{
                    background:   riskFilter === f ? "#ffdd59" : "rgba(30,30,30,0.8)",
                    color:        riskFilter === f ? "#000"    : "#9ca3af",
                    border:       riskFilter === f ? "1px solid #ffdd59" : "1px solid rgba(75,75,75,0.5)",
                    borderRadius: 4, padding: "5px 10px", fontSize: 10,
                    fontWeight: 700, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap",
                  }}>
                  {f}
                </button>
              ))}
              <button style={{ background: "rgba(30,30,30,0.8)", border: "1px solid rgba(75,75,75,0.5)", color: "#ffdd59", borderRadius: 4, padding: "5px 10px", fontSize: 10, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 4 }}>
                <FaFilter size={9} /> FILTER
              </button>
              <button style={{ background: "rgba(30,30,30,0.8)", border: "1px solid rgba(75,75,75,0.5)", color: "#ffdd59", borderRadius: 4, padding: "5px 10px", fontSize: 10, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 4 }}>
                <FaDownload size={9} /> EXPORT
              </button>
            </div>
          </div>

          {/* Table scrolls horizontally on mobile */}
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 750 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,221,89,0.2)" }}>
                  {["ID","PRIMARY","SECONDARY","TCA","MISS DIST","PC","RISK","STATUS","ACTION"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 12px", fontSize: 10, color: "#6b7280", letterSpacing: "0.1em", whiteSpace: "nowrap", fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredAlerts.map(alert => {
                  const rc = getRiskColors(alert.risk);
                  const sc = getStatusColors(alert.status);
                  return (
                    <tr key={alert.id}
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.15s" }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,221,89,0.03)"}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
                      <td style={{ padding: "10px 12px", fontSize: 11, color: "#ffdd59", fontFamily: "monospace" }}>{alert.id}</td>
                      <td style={{ padding: "10px 12px", fontSize: 11, color: "#fff", fontWeight: 600 }}>{alert.primary}</td>
                      <td style={{ padding: "10px 12px", fontSize: 11, color: "#9ca3af" }}>{alert.secondary}</td>
                      <td style={{ padding: "10px 12px", fontSize: 11, color: "#9ca3af", fontFamily: "monospace" }}>{alert.tca}</td>
                      <td style={{ padding: "10px 12px", fontSize: 11, color: "#d1d5db", fontFamily: "monospace" }}>{alert.missDistance}</td>
                      <td style={{ padding: "10px 12px", fontSize: 11, color: "#d1d5db", fontFamily: "monospace" }}>{alert.pc}</td>
                      <td style={{ padding: "10px 12px" }}>
                        <span style={{ color: rc.color, backgroundColor: rc.bg, border: `1px solid ${rc.border}`, padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 700, letterSpacing: "0.06em" }}>
                          {alert.risk}
                        </span>
                      </td>
                      <td style={{ padding: "10px 12px" }}>
                        <span style={{ color: sc.color, backgroundColor: sc.bg, border: `1px solid ${sc.border}`, padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 700, letterSpacing: "0.06em" }}>
                          {alert.status}
                        </span>
                      </td>
                      <td style={{ padding: "10px 12px" }}>
                        <button onClick={() => setSelectedAlert(alert)}
                          style={{ background: "none", border: "none", color: "#ffdd59", fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit" }}
                          onMouseEnter={e => e.target.style.color = "#fff"}
                          onMouseLeave={e => e.target.style.color = "#ffdd59"}>
                          DETAILS
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* DETAILS MODAL */}
      {selectedAlert && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.85)", backdropFilter: "blur(6px)" }}
          onClick={() => setSelectedAlert(null)}>
          <div onClick={e => e.stopPropagation()}
            style={{ backgroundColor: "#0a0a0a", border: "1px solid rgba(255,221,89,0.3)", borderRadius: 16, padding: 24, width: "100%", maxWidth: 480, margin: "0 16px", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 0 80px rgba(255,221,89,0.12)" }}>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <div style={{ color: "#ffdd59", fontWeight: 700, fontSize: 16, letterSpacing: "0.1em" }}>{selectedAlert.id}</div>
                <div style={{ color: "#6b7280", fontSize: 10, marginTop: 2 }}>Conjunction Event Details</div>
              </div>
              <button onClick={() => setSelectedAlert(null)}
                style={{ background: "none", border: "none", color: "#9ca3af", fontSize: 18, cursor: "pointer", fontFamily: "inherit", padding: "4px 8px", borderRadius: 4 }}>
                ✕
              </button>
            </div>

            {/* Risk badge */}
            {(() => {
              const rc = getRiskColors(selectedAlert.risk);
              return (
                <div style={{ backgroundColor: rc.bg, border: `1px solid ${rc.border}`, borderRadius: 8, padding: "12px 16px", marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: rc.color, fontSize: 18, fontWeight: 700, letterSpacing: "0.1em" }}>{selectedAlert.risk} RISK</span>
                  <span style={{ color: "#ffdd59", fontFamily: "monospace", fontWeight: 700, fontSize: 14 }}>PC: {selectedAlert.pc}</span>
                </div>
              );
            })()}

            {/* Details rows */}
            <div style={{ marginBottom: 20 }}>
              {[
                { label: "Primary Object",   value: selectedAlert.primary },
                { label: "Secondary Object", value: selectedAlert.secondary },
                { label: "Miss Distance",    value: selectedAlert.missDistance },
                { label: "Relative Speed",   value: selectedAlert.speed ? `${selectedAlert.speed} m/s` : "N/A" },
                { label: "Time to TCA",      value: selectedAlert.time_to_tca ? `${parseFloat(selectedAlert.time_to_tca).toFixed(2)} days` : "N/A" },
                { label: "Risk Score",       value: selectedAlert.risk_score?.toFixed(4) || "N/A" },
                { label: "Status",           value: selectedAlert.status },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <span style={{ fontSize: 10, color: "#6b7280", letterSpacing: "0.1em", textTransform: "uppercase" }}>{label}</span>
                  <span style={{ fontSize: 12, color: "#fff", fontFamily: "monospace" }}>{value || "N/A"}</span>
                </div>
              ))}
            </div>

            {/* Action buttons */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <button onClick={() => { navigate("/maneuvers"); setSelectedAlert(null); }}
                style={{ backgroundColor: "#ffdd59", color: "#000", border: "none", borderRadius: 6, padding: "10px 0", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 0 15px rgba(255,221,89,0.3)" }}>
                SIMULATE CAM
              </button>
              <button onClick={() => { navigate("/prediction"); setSelectedAlert(null); }}
                style={{ background: "transparent", border: "1px solid rgba(255,221,89,0.3)", color: "#ffdd59", borderRadius: 6, padding: "10px 0", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit" }}>
                VIEW PREDICTION
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollisionsPage;