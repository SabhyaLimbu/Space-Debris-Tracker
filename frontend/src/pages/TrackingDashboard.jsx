import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import * as satellite from "satellite.js";
import { FaSearch, FaFilter, FaTimes, FaChartLine, FaFileAlt } from "react-icons/fa";
import CesiumEarth from "../Components/CesiumEarth";
import WelcomeTour, { useTour } from "../Components/WelcomeTour";

function parseTLE(obj) {
  const name = obj.name || "—";
  const type = (obj.type || obj.object_type || "UNKNOWN").toUpperCase();
  let altitude = "—", velocity = "—", inclination = "—", period = "—";
  if (obj.tle1 && obj.tle2) {
    try {
      const satrec = satellite.twoline2satrec(obj.tle1, obj.tle2);
      const now    = new Date();
      const pv     = satellite.propagate(satrec, now);
      if (pv?.position && pv?.velocity) {
        const r = Math.sqrt(pv.position.x**2 + pv.position.y**2 + pv.position.z**2);
        altitude = (r - 6371).toFixed(0);
        const v = Math.sqrt(pv.velocity.x**2 + pv.velocity.y**2 + pv.velocity.z**2);
        velocity = v.toFixed(2);
      }
      inclination = parseFloat(obj.tle2.substring(8, 16).trim()).toFixed(2);
      const meanMotion = parseFloat(obj.tle2.substring(52, 63).trim());
      if (meanMotion > 0) period = (1440 / meanMotion).toFixed(1);
    } catch (e) { console.warn("TLE parse error for", name, e); }
  }
  return {
    id: obj.id || obj.norad_id || "—", name, type,
    country: obj.country || "—", altitude, velocity,
    inc: inclination, period, size: obj.rcs_size || "—",
    status: obj.status || "—", risk: calculateRisk(altitude),
    tle1: obj.tle1, tle2: obj.tle2,
  };
}

function calculateRisk(altitudeKm) {
  const alt = parseFloat(altitudeKm);
  if (isNaN(alt))                return "low";
  if (alt < 600)                 return "high";
  if (alt >= 600 && alt <= 2000) return "medium";
  return "low";
}

// Tooltip component
const Tooltip = ({ text, children }) => {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
      <span onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)} style={{ cursor: "help" }}>
        {children}
      </span>
      {show && (
        <span style={{
          position: "absolute", bottom: "calc(100% + 6px)", left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "#1a1a1a", border: "1px solid rgba(255,221,89,0.4)",
          color: "#d1d5db", fontSize: 10, padding: "6px 10px", borderRadius: 6,
          whiteSpace: "nowrap", zIndex: 9999, pointerEvents: "none",
          boxShadow: "0 4px 20px rgba(0,0,0,0.6)",
          animation: "tooltipIn 0.15s ease",
        }}>
          {text}
          <span style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)", borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderTop: "4px solid rgba(255,221,89,0.4)" }} />
        </span>
      )}
    </span>
  );
};

// Animated stat counter
const StatCounter = ({ value }) => {
  const [display, setDisplay] = useState(0);
  const target = parseInt(String(value).replace(/,/g, "")) || 0;
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(target / 40);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setDisplay(target); clearInterval(timer); }
      else setDisplay(start);
    }, 30);
    return () => clearInterval(timer);
  }, [target]);
  return <div style={{ fontSize: 20, fontWeight: 900, color: "#fff", lineHeight: 1 }}>{display.toLocaleString()}</div>;
};

const TrackingDashboard = () => {
  const { showTour, setShowTour, resetTour } = useTour();
  const navigate = useNavigate();
  const [selectedObject,   setSelectedObject]   = useState(null);
  const [searchQuery,      setSearchQuery]       = useState("");
  const [filterRisk,       setFilterRisk]        = useState("all");
  const [sidebarCollapsed, setSidebarCollapsed]  = useState(false);
  const [selectedFilters,  setSelectedFilters]   = useState({
    activeSatellites: true, debris: true, rocketBodies: true, unknown: true,
  });
  const [objects,       setObjects]       = useState([]);
  const [totalCount,    setTotalCount]    = useState(0);
  const [assessing,     setAssessing]     = useState(false);
  const [assessResult,  setAssessResult]  = useState(null);
  const [exportMsg,     setExportMsg]     = useState("");
  const [showGlobeHint, setShowGlobeHint] = useState(true);
  const [panelVisible,  setPanelVisible]  = useState(false);
  const [statsVisible,  setStatsVisible]  = useState(false);
  const [globeLoading,  setGlobeLoading]  = useState(true);
  const [loadProgress,  setLoadProgress]  = useState(0);
  const [highRiskCount, setHighRiskCount] = useState(0);
  const [scanPos,       setScanPos]       = useState(0);

  // Globe loading progress
  useEffect(() => {
    let prog = 0;
    const timer = setInterval(() => {
      prog += Math.random() * 10 + 4;
      if (prog >= 100) {
        setLoadProgress(100);
        setTimeout(() => setGlobeLoading(false), 700);
        clearInterval(timer);
      } else {
        setLoadProgress(Math.min(prog, 94));
      }
    }, 280);
    return () => clearInterval(timer);
  }, []);

  // Scan line animation on globe
  useEffect(() => {
    const timer = setInterval(() => {
      setScanPos(p => (p + 0.4) % 100);
    }, 16);
    return () => clearInterval(timer);
  }, []);

  // Fetch total count for accurate display
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/satellites/?page_size=1")
      .then(r => r.json())
      .then(d => setTotalCount(d.count || 0))
      .catch(() => {});
  }, []);

  // Fetch high risk count for badge
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/collisions/")
      .then(r => r.json())
      .then(d => setHighRiskCount(d.risk_distribution?.HIGH || 0))
      .catch(() => {});
  }, []);

  // Stats visible
  useEffect(() => { setTimeout(() => setStatsVisible(true), 500); }, []);

  // Panel slide in
  useEffect(() => {
    if (selectedObject) {
      setPanelVisible(false);
      setTimeout(() => setPanelVisible(true), 50);
      setShowGlobeHint(false);
    }
  }, [selectedObject]);

  const fetchSatellites = useCallback(async (search = "") => {
    const url = search
      ? `http://127.0.0.1:8000/api/satellites/?search=${encodeURIComponent(search)}&page_size=20000`
      : `http://127.0.0.1:8000/api/satellites/?page_size=20000`;
    try {
      const res  = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      setObjects(data.results || data);
    } catch (err) { console.error("Fetch error:", err); }
  }, []);

  useEffect(() => { fetchSatellites(); }, [fetchSatellites]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("search");
    if (q) { setSearchQuery(q); fetchSatellites(q); }
  }, [fetchSatellites]);

  const stats = {
    total:        totalCount || objects.length,
    satellites:   objects.filter(o => (o.object_type||"").toLowerCase() === "payload").length,
    debris:       objects.filter(o => (o.object_type||"").toLowerCase() === "debris").length,
    rocketBodies: objects.filter(o => (o.object_type||"").toLowerCase() === "rocket body").length,
    unknown:      objects.filter(o => (o.object_type||"").toLowerCase() === "unknown").length,
  };

  const filteredObjects = objects.filter(obj => {
    const t = (obj.type || obj.object_type || "").trim().toLowerCase();
    const noneSelected = !selectedFilters.activeSatellites && !selectedFilters.debris && !selectedFilters.rocketBodies && !selectedFilters.unknown;
    const matchesType = noneSelected ||
      (selectedFilters.activeSatellites && t === "payload") ||
      (selectedFilters.debris           && t === "debris")  ||
      (selectedFilters.rocketBodies     && t === "rocket body") ||
      (selectedFilters.unknown          && (!t || t === "unknown"));
    const matchesRisk = filterRisk === "all" || (obj.risk || "low") === filterRisk;
    return matchesType && matchesRisk;
  });

  const runCollisionAssessment = async () => {
    if (!selectedObject) return;
    setAssessing(true); setAssessResult(null);
    try {
      const alt = parseFloat(selectedObject.altitude) || 500;
      const vel = parseFloat(selectedObject.velocity) || 7.5;
      const payload = {
        time_to_tca: 1.5,
        miss_distance: alt < 600 ? 200 + Math.random()*300 : 5000 + Math.random()*10000,
        relative_speed: vel * 1000,
        mahalanobis_distance: alt < 600 ? 3.5 : 1.2,
        relative_position_r: alt < 600 ? 50 : 500,   relative_position_t: alt < 600 ? 100 : 2000,  relative_position_n: alt < 600 ? 80 : 1500,
        relative_velocity_r: -1.2, relative_velocity_t: vel, relative_velocity_n: 0.3,
        t_sigma_r: alt < 600 ? 20 : 100, t_sigma_t: alt < 600 ? 30 : 150, t_sigma_n: alt < 600 ? 25 : 120,
        c_sigma_r: alt < 600 ? 40 : 200, c_sigma_t: alt < 600 ? 50 : 250, c_sigma_n: alt < 600 ? 35 : 180,
        object_count: 3,
      };
      const res    = await fetch("http://127.0.0.1:8000/api/assess/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      setAssessResult(await res.json());
    } catch { setAssessResult({ error: "Assessment failed — check Django server" }); }
    finally { setAssessing(false); }
  };

  const exportObjectData = () => {
    if (!selectedObject) return;
    const blob = new Blob([JSON.stringify(selectedObject, null, 2)], { type: "application/json" });
    const url  = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: `${selectedObject.name}_data.json` }).click();
    URL.revokeObjectURL(url);
    setExportMsg("Exported!"); setTimeout(() => setExportMsg(""), 2000);
  };

  const getRiskColor = r => r === "high" ? "#ef4444" : r === "medium" ? "#f59e0b" : "#00E5FF";
  const getTypeLabel = t => { const u=(t||"").toUpperCase(); if(u==="PAYLOAD"||u==="SATELLITE") return "SAT"; if(u==="ROCKET BODY") return "R/B"; if(u==="DEBRIS") return "DEB"; return "UNK"; };
  const getTypeBg    = t => { const u=(t||"").toUpperCase(); if(u==="PAYLOAD"||u==="SATELLITE") return {color:"#22d3ee",bg:"rgba(34,211,238,0.1)",border:"rgba(34,211,238,0.4)"}; if(u==="DEBRIS") return {color:"#f87171",bg:"rgba(248,113,113,0.1)",border:"rgba(248,113,113,0.4)"}; if(u==="ROCKET BODY") return {color:"#fb923c",bg:"rgba(251,146,60,0.1)",border:"rgba(251,146,60,0.4)"}; return {color:"#9ca3af",bg:"rgba(156,163,175,0.1)",border:"rgba(156,163,175,0.3)"}; };

  const handleGlobeSelect = useCallback((data) => {
    if (!data) { setSelectedObject(null); setAssessResult(null); return; }
    const parsed = parseTLE(data.sat);
    setSelectedObject(parsed); setAssessResult(null);
    try {
      const existing = JSON.parse(localStorage.getItem("trackedObjects") || "[]");
      if (!existing.find(o => String(o.id) === String(parsed.id))) {
        localStorage.setItem("trackedObjects", JSON.stringify([{ id:parsed.id, name:parsed.name, type:parsed.type, altitude:parsed.altitude, velocity:parsed.velocity, inc:parsed.inc, period:parsed.period, country:parsed.country, status:parsed.status, risk:parsed.risk, trackedAt:new Date().toISOString() }, ...existing].slice(0, 50)));
      }
    } catch (e) { console.warn("localStorage error:", e); }
  }, []);

  const handleStatsUpdate = useCallback(() => {}, []);

  const displayRisk = assessResult?.risk_level || (selectedObject?.risk || "low").toUpperCase();
  const displayPC   = assessResult ? (assessResult.collision_probability * 100).toFixed(4) + "%" : selectedObject?.risk === "high" ? "7.2%" : selectedObject?.risk === "medium" ? "2.1%" : "0.3%";
  const riskBorderColor = displayRisk === "HIGH" ? "rgba(239,68,68,0.5)" : displayRisk === "MEDIUM" ? "rgba(245,158,11,0.5)" : "rgba(0,229,255,0.5)";
  const riskBgColor     = displayRisk === "HIGH" ? "rgba(239,68,68,0.08)" : displayRisk === "MEDIUM" ? "rgba(245,158,11,0.08)" : "rgba(0,229,255,0.08)";
  const riskGlow        = displayRisk === "HIGH" ? "0 0 20px rgba(239,68,68,0.3)" : displayRisk === "MEDIUM" ? "0 0 20px rgba(245,158,11,0.3)" : "0 0 20px rgba(0,229,255,0.3)";

  const navTabs = [
    { name: "Dashboard",  sub: "Track Satellites",  path: "/tracking",   active: true,  badge: null },
    { name: "Objects",    sub: "Browse Catalog",     path: "/objects",    active: false, badge: null },
    { name: "Collisions", sub: "View Risk Alerts",   path: "/collisions", active: false, badge: highRiskCount > 0 ? highRiskCount : null },
    { name: "Maneuvers",  sub: "Simulate Burns",     path: "/maneuvers",  active: false, badge: null },
    { name: "Analytics",  sub: "Model Metrics",      path: "/analytics",  active: false, badge: null },
  ];

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh", backgroundColor: "#000", overflow: "hidden", fontFamily: "'Orbitron', sans-serif" }}>

      <style>{`
        @keyframes tooltipIn  { from { opacity:0; transform:translateX(-50%) translateY(4px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
        @keyframes slideInRight{ from { opacity:0; transform:translateX(40px); } to { opacity:1; transform:translateX(0); } }
        @keyframes slideInLeft { from { opacity:0; transform:translateX(-40px); } to { opacity:1; transform:translateX(0); } }
        @keyframes fadeInDown  { from { opacity:0; transform:translateY(-16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeInUp    { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulseGlow   { 0%,100% { box-shadow:0 0 8px rgba(255,221,89,0.2); } 50% { box-shadow:0 0 22px rgba(255,221,89,0.6); } }
        @keyframes hintPulse   { 0%,100% { opacity:0.85; transform:translateY(0); } 50% { opacity:1; transform:translateY(-3px); } }
        @keyframes blink       { 0%,100% { opacity:1; } 50% { opacity:0.3; } }
        @keyframes spin        { to { transform:rotate(360deg); } }
        @keyframes badgePop    { 0% { transform:scale(0); } 70% { transform:scale(1.2); } 100% { transform:scale(1); } }
        @keyframes riskFlash   { 0%,100% { opacity:1; } 50% { opacity:0.6; } }
        .nav-tab:hover .nav-sub { color: #ffdd59 !important; }
        .stat-card:hover { transform:translateY(-2px) !important; }
        .sidebar-item:hover { background:rgba(255,221,89,0.05) !important; }
        .action-btn:hover { filter:brightness(1.1); transform:translateY(-1px); }
      `}</style>

      {/* NAVBAR */}
      <nav style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 40, backgroundColor: "#0a0a0a", borderBottom: "1px solid rgba(255,221,89,0.25)", animation: "fadeInDown 0.5s ease" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 20px" }}>
          <div style={{ animation: "slideInLeft 0.5s ease" }}>
            <div style={{ color: "#ffdd59", fontWeight: 700, fontSize: 13, letterSpacing: "0.12em" }}>SPACE DEBRIS TRACKER</div>
            <div style={{ color: "#6b7280", fontSize: 9, letterSpacing: "0.15em" }}>ORBITAL MONITORING SYSTEM</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 4, animation: "slideInRight 0.5s ease" }}>
            {navTabs.map((tab, i) => (
              <button key={tab.name} className="nav-tab" onClick={() => navigate(tab.path)}
                style={{ backgroundColor: tab.active ? "#ffdd59" : "transparent", color: tab.active ? "#000" : "#9ca3af", border: tab.active ? "none" : "1px solid rgba(255,221,89,0.15)", borderRadius: 4, padding: "5px 12px", fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", boxShadow: tab.active ? "0 0 12px rgba(255,221,89,0.4)" : "none", display: "flex", flexDirection: "column", alignItems: "center", position: "relative", animation: `fadeInDown 0.5s ease ${i*0.05}s both` }}
                onMouseEnter={e => { if (!tab.active) { e.currentTarget.style.borderColor="rgba(255,221,89,0.5)"; e.currentTarget.style.color="#ffdd59"; } }}
                onMouseLeave={e => { if (!tab.active) { e.currentTarget.style.borderColor="rgba(255,221,89,0.15)"; e.currentTarget.style.color="#9ca3af"; } }}>
                <span style={{ position: "relative" }}>
                  {tab.name.toUpperCase()}
                  {tab.badge && (
                    <span style={{ position: "absolute", top: -8, right: -16, backgroundColor: "#ef4444", color: "#fff", fontSize: 8, fontWeight: 700, borderRadius: 8, padding: "1px 5px", minWidth: 14, textAlign: "center", boxShadow: "0 0 8px rgba(239,68,68,0.7)", animation: "badgePop 0.4s ease, riskFlash 2s ease 0.4s infinite" }}>
                      {tab.badge}
                    </span>
                  )}
                </span>
                <span className="nav-sub" style={{ fontSize: 7, fontWeight: 400, letterSpacing: "0.05em", color: tab.active ? "rgba(0,0,0,0.6)" : "#4b5563", marginTop: 1, transition: "color 0.2s" }}>
                  {tab.sub}
                </span>
              </button>
            ))}
            <button onClick={resetTour}
              style={{ background: "transparent", border: "1px solid rgba(255,221,89,0.3)", color: "#ffdd59", borderRadius: 4, padding: "6px 12px", fontSize: 10, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginLeft: 8, transition: "all 0.2s", animation: "pulseGlow 2s ease infinite" }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,221,89,0.1)"}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
              ? HELP
            </button>
          </div>
        </div>
      </nav>

      {/* STATS BAR */}
      <div style={{ position: "absolute", top: 52, left: 0, right: 0, zIndex: 30, backgroundColor: "#050505", borderBottom: "1px solid rgba(255,221,89,0.1)", padding: "8px 20px", display: "flex", alignItems: "center", gap: 24, overflowX: "auto", opacity: statsVisible ? 1 : 0, transition: "opacity 0.6s ease" }}>
        {[
          { value: stats.total,        label: "Tracked Objects",   sub: "From Space-Track API", color: "#ffdd59" },
          { value: stats.debris,        label: "Debris Objects",    sub: "Catalogued fragments", color: "#ef4444" },
          { value: stats.satellites,    label: "Active Satellites", sub: "Operational payloads", color: "#00E5FF" },
          { value: stats.rocketBodies,  label: "Rocket Bodies",     sub: "Spent upper stages",   color: "#f59e0b" },
        ].map((s, i) => (
          <div key={i} className="stat-card" style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0, transition: "transform 0.2s", borderRadius: 6, padding: "4px 8px", animation: `fadeInUp 0.5s ease ${i*0.1}s both` }}>
            {i > 0 && <div style={{ width: 1, height: 28, backgroundColor: "rgba(255,255,255,0.05)", marginRight: 12 }} />}
            <div>
              <StatCounter value={String(s.value)} />
              <div style={{ fontSize: 9, color: "#9ca3af", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600 }}>{s.label}</div>
              <div style={{ fontSize: 9, color: "#4b5563" }}>{s.sub}</div>
            </div>
          </div>
        ))}
        <div style={{ marginLeft: "auto", flexShrink: 0, display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "#22c55e", animation: "blink 1.5s ease infinite" }} />
          <span style={{ fontSize: 9, color: "#22c55e", letterSpacing: "0.1em" }}>LIVE</span>
        </div>
      </div>

      {/* MAIN AREA */}
      <div style={{ position: "absolute", top: 108, left: 0, right: 0, bottom: 0, display: "flex" }}>

        {/* LEFT SIDEBAR — full height, no cutting */}
        {!sidebarCollapsed && (
          <div style={{ width: 285, display: "flex", flexDirection: "column", backgroundColor: "#0a0a0a", borderRight: "1px solid rgba(255,221,89,0.15)", zIndex: 10, flexShrink: 0, animation: "slideInLeft 0.4s ease", overflow: "hidden",minHeight: 0, }}>

            {/* Filters section — fixed height so it never gets cut */}
            <div style={{ padding: "12px 12px 10px", borderBottom: "1px solid rgba(255,221,89,0.1)", flexShrink: 0 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#ffdd59" }}>
                  <FaFilter size={11} />
                  <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>Filters</span>
                </div>
                <button onClick={() => setSidebarCollapsed(true)}
                  style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", padding: 2, transition: "color 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.color = "#ef4444"}
                  onMouseLeave={e => e.currentTarget.style.color = "#6b7280"}>
                  <FaTimes size={11} />
                </button>
              </div>

              {/* Search */}
              <div style={{ position: "relative", marginBottom: 10 }}>
                <FaSearch style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#6b7280", fontSize: 11 }} />
                <input type="text" placeholder="Search objects (NORAD ID, name...)"
                  value={searchQuery}
                  onChange={e => { setSearchQuery(e.target.value); fetchSatellites(e.target.value); }}
                  style={{ width: "100%", backgroundColor: "#000", border: "1px solid rgba(255,221,89,0.15)", borderRadius: 6, color: "#fff", padding: "8px 8px 8px 30px", fontSize: 10, fontFamily: "inherit", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s" }}
                  onFocus={e => e.target.style.borderColor = "#ffdd59"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,221,89,0.15)"} />
              </div>

              {/* Type filters */}
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 9, color: "#6b7280", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Object Type</div>
                {[
                  { key: "activeSatellites", label: "Active Satellites", dot: "#22d3ee", count: stats.satellites   },
                  { key: "debris",           label: "Debris",            dot: "#ef4444", count: stats.debris        },
                  { key: "rocketBodies",     label: "Rocket Bodies",     dot: "#fb923c", count: stats.rocketBodies  },
                  { key: "unknown",          label: "Unknown",           dot: "#facc15", count: stats.unknown       },
                ].map(f => (
                  <div key={f.key} className="sidebar-item"
                    onClick={() => setSelectedFilters(prev => ({ ...prev, [f.key]: !prev[f.key] }))}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 6px", borderRadius: 4, cursor: "pointer", marginBottom: 2, transition: "background 0.15s" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: f.dot, flexShrink: 0, boxShadow: `0 0 5px ${f.dot}` }} />
                      <div style={{ width: 14, height: 14, borderRadius: 3, border: selectedFilters[f.key] ? "none" : "1px solid #4b5563", backgroundColor: selectedFilters[f.key] ? "#ffdd59" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s" }}>
                        {selectedFilters[f.key] && <span style={{ color: "#000", fontSize: 9, fontWeight: 700 }}>✓</span>}
                      </div>
                      <span style={{ fontSize: 11, color: "#d1d5db" }}>{f.label}</span>
                    </div>
                    <span style={{ fontSize: 10, color: "#6b7280" }}>{f.count.toLocaleString()}</span>
                  </div>
                ))}
              </div>

              {/* Risk filter */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 4 }}>
                {["all","high","medium","low"].map(r => (
                  <button key={r} onClick={() => setFilterRisk(r)}
                    style={{ padding: "5px 0", fontSize: 9, fontWeight: 700, textTransform: "uppercase", borderRadius: 4, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", backgroundColor: filterRisk === r ? "#ffdd59" : "#000", color: filterRisk === r ? "#000" : "#9ca3af", border: filterRisk === r ? "1px solid #ffdd59" : "1px solid rgba(255,221,89,0.15)" }}>
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Object list — scrollable */}
            <div style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px 4px", fontSize: 9, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                <span>Recent Objects</span>
                <span>{filteredObjects.length.toLocaleString()}</span>
              </div>
              {filteredObjects.slice(0, 200).map((obj, idx) => {
                const parsed = parseTLE(obj);
                const tb     = getTypeBg(obj.type || obj.object_type);
                const isSel  = selectedObject?.id === (obj.id || obj.norad_id);
                return (
                  <div key={obj.id || obj.norad_id || obj.name}
                    className="sidebar-item"
                    onClick={() => { setSelectedObject(parseTLE(obj)); setAssessResult(null); }}
                    style={{ padding: "8px 12px", borderBottom: "1px solid rgba(255,221,89,0.05)", cursor: "pointer", transition: "background 0.15s", backgroundColor: isSel ? "rgba(255,221,89,0.08)" : "transparent", borderLeft: isSel ? "2px solid #ffdd59" : "2px solid transparent", animation: `fadeInUp 0.3s ease ${Math.min(idx*0.02,0.4)}s both` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                      <div style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{obj.name}</div>
                        <div style={{ fontSize: 9, color: "#6b7280" }}>ID: {obj.id || obj.norad_id || "—"}</div>
                      </div>
                      <span style={{ color: tb.color, backgroundColor: tb.bg, border: `1px solid ${tb.border}`, padding: "1px 6px", borderRadius: 3, fontSize: 9, fontWeight: 700, flexShrink: 0 }}>
                        {getTypeLabel(obj.type || obj.object_type)}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 9, color: "#6b7280", textTransform: "uppercase", border: "1px solid rgba(75,75,75,0.4)", padding: "1px 5px", borderRadius: 3 }}>{obj.status || "UNKNOWN"}</span>
                      <span style={{ fontSize: 9, fontWeight: 700, color: getRiskColor(parsed.risk), textTransform: "uppercase" }}>{parsed.risk} risk</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Sidebar collapsed toggle */}
        {sidebarCollapsed && (
          <button onClick={() => setSidebarCollapsed(false)}
            style={{ position: "absolute", left: 16, top: 16, zIndex: 20, backgroundColor: "#ffdd59", color: "#000", border: "none", borderRadius: 6, padding: "8px 10px", cursor: "pointer", fontFamily: "inherit", animation: "pulseGlow 2s ease infinite" }}>
            <FaFilter size={13} />
          </button>
        )}

        {/* GLOBE */}
        <div style={{ flex: 1, position: "relative" }}>
          <CesiumEarth
            searchQuery={searchQuery}
            selectedFilters={selectedFilters}
            onSelect={handleGlobeSelect}
            onStatsUpdate={handleStatsUpdate}
          />

          {/* Globe loading overlay */}
          {globeLoading && (
            <div style={{ position: "absolute", inset: 0, zIndex: 15, backgroundColor: "rgba(0,0,0,0.88)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
              <div style={{ width: 64, height: 64, border: "2px solid rgba(255,221,89,0.2)", borderTop: "2px solid #ffdd59", borderRadius: "50%", marginBottom: 24, animation: "spin 1s linear infinite" }} />
              <div style={{ color: "#ffdd59", fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", marginBottom: 8 }}>LOADING ORBITAL DATA</div>
              <div style={{ color: "#6b7280", fontSize: 10, letterSpacing: "0.1em", marginBottom: 20 }}>
                Fetching {stats.total > 0 ? stats.total.toLocaleString() : "28,804"} objects from Space-Track...
              </div>
              <div style={{ width: 280, height: 3, backgroundColor: "rgba(255,221,89,0.15)", borderRadius: 2, overflow: "hidden" }}>
                <div style={{ height: "100%", backgroundColor: "#ffdd59", borderRadius: 2, width: `${loadProgress}%`, transition: "width 0.3s ease", boxShadow: "0 0 8px rgba(255,221,89,0.6)" }} />
              </div>
              <div style={{ color: "#4b5563", fontSize: 9, letterSpacing: "0.1em", marginTop: 8 }}>{Math.round(loadProgress)}%</div>
            </div>
          )}

          {/* Scan line animation across globe */}
          {!globeLoading && (
            <div style={{ position: "absolute", left: 0, right: 0, top: `${scanPos}%`, height: 1, background: "linear-gradient(to right, transparent, rgba(255,221,89,0.06), rgba(0,229,255,0.08), rgba(255,221,89,0.06), transparent)", pointerEvents: "none", zIndex: 5 }} />
          )}

          {/* Globe hint — LEFT SIDE, higher up */}
          {showGlobeHint && objects.length > 0 && !globeLoading && (
            <div style={{
              position: "absolute", bottom: 560, left: 20, zIndex: 20,
              pointerEvents: "none",
              backgroundColor: "rgba(10,10,10,0.92)",
              border: "1px solid rgba(255,221,89,0.4)",
              borderRadius: 8, padding: "8px 14px",
              display: "flex", alignItems: "center", gap: 8,
              animation: "hintPulse 2s ease infinite",
              boxShadow: "0 0 20px rgba(255,221,89,0.2)",
            }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#ffdd59", animation: "blink 1s ease infinite", flexShrink: 0 }} />
              <span style={{ fontSize: 10, color: "#ffdd59", fontWeight: 700, letterSpacing: "0.08em" }}>
                CLICK ANY SATELLITE DOT TO SELECT IT
              </span>
            </div>
          )}

          {/* Inclination legend */}
          <div style={{ position: "absolute", bottom: 25, left: 16, zIndex: 20, backgroundColor: "rgba(10,10,10,0.95)", border: "1px solid rgba(255,221,89,0.2)", borderRadius: 8, padding: "10px 12px", pointerEvents: "none", animation: "fadeInUp 0.6s ease 0.5s both" }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: "#ffdd59", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Inclination</div>
            {[
              { color: "#ef4444", label: "Equatorial", sub: "0–30°"    },
              { color: "#f97316", label: "Low",        sub: "30–60°"   },
              { color: "#facc15", label: "Medium",     sub: "60–90°"   },
              { color: "#4ade80", label: "High",       sub: "90–120°"  },
              { color: "#60a5fa", label: "Retrograde", sub: "120–180°" },
            ].map(({ color, label, sub }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: color, flexShrink: 0, boxShadow: `0 0 5px ${color}` }} />
                <span style={{ fontSize: 10, color: "#d1d5db" }}>{label}</span>
                <span style={{ fontSize: 10, color: "#6b7280", marginLeft: "auto", paddingLeft: 8 }}>{sub}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT DETAIL PANEL */}
        {selectedObject && (
          <div style={{ width: 340, overflowY: "auto", backgroundColor: "#0a0a0a", borderLeft: "1px solid rgba(255,221,89,0.2)", zIndex: 10, flexShrink: 0, opacity: panelVisible ? 1 : 0, transform: panelVisible ? "translateX(0)" : "translateX(40px)", transition: "opacity 0.3s ease, transform 0.3s ease" }}>
            <div style={{ padding: 20 }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18 }}>
                <div style={{ flex: 1, minWidth: 0, marginRight: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: 2, wordBreak: "break-word" }}>{selectedObject.name}</div>
                  <div style={{ fontSize: 10, color: "#6b7280" }}>NORAD ID: {selectedObject.id}</div>
                </div>
                <button onClick={() => { setSelectedObject(null); setAssessResult(null); }}
                  style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: 14, padding: 4, flexShrink: 0, transition: "color 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.color = "#ef4444"}
                  onMouseLeave={e => e.currentTarget.style.color = "#6b7280"}>
                  <FaTimes size={14} />
                </button>
              </div>

              {/* Risk card */}
              <div style={{ backgroundColor: riskBgColor, border: `2px solid ${riskBorderColor}`, borderRadius: 8, padding: 14, marginBottom: 18, boxShadow: assessResult && !assessResult.error ? riskGlow : "none", transition: "all 0.4s ease" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ color: "#fff", fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                    <Tooltip text="Risk level based on orbital altitude and ML prediction">
                      {displayRisk} Risk Level
                    </Tooltip>
                  </span>
                  {assessResult && !assessResult.error && (
                    <span style={{ color: "#22c55e", backgroundColor: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", padding: "2px 6px", borderRadius: 3, fontSize: 9, fontWeight: 700, animation: "fadeInUp 0.3s ease" }}>ML RESULT</span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: "#9ca3af" }}>
                  <Tooltip text="PC = Probability of Collision. Above 1×10⁻⁴ requires maneuver">
                    <span>Collision probability: </span>
                  </Tooltip>
                  <span style={{ color: "#ffdd59", fontFamily: "monospace", fontWeight: 700 }}>{displayPC}</span>
                </div>
                {assessResult && !assessResult.error && (
                  <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.08)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, fontSize: 10, animation: "fadeInUp 0.4s ease" }}>
                    <div><span style={{ color: "#6b7280" }}>Risk Score: </span><span style={{ color: "#fff", fontFamily: "monospace" }}>{assessResult.risk_score?.toFixed(3)}</span></div>
                    <div><span style={{ color: "#6b7280" }}>Flag: </span><span style={{ color: assessResult.collision_flag === 1 ? "#ef4444" : "#22c55e" }}>{assessResult.collision_flag === 1 ? "COLLISION" : "SAFE"}</span></div>
                  </div>
                )}
                {assessResult?.error && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 6 }}>{assessResult.error}</div>}
              </div>

              {/* Orbital parameters */}
              <div style={{ marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                  <FaChartLine style={{ color: "#ffdd59", fontSize: 10 }} />
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#ffdd59", letterSpacing: "0.1em", textTransform: "uppercase" }}>Orbital Parameters</span>
                </div>
                {[
                  { label: "Altitude",    value: selectedObject.altitude !== "—" ? `${Number(selectedObject.altitude).toLocaleString()} km` : "—", tip: "Height above Earth surface in km" },
                  { label: "Velocity",    value: selectedObject.velocity !== "—" ? `${selectedObject.velocity} km/s` : "—",                       tip: "Orbital speed in km/s" },
                  { label: "Inclination", value: selectedObject.inc !== "—" ? `${selectedObject.inc}°` : "—",                                     tip: "Angle of orbit relative to equator" },
                  { label: "Period",      value: selectedObject.period !== "—" ? `${selectedObject.period} min` : "—",                            tip: "Time to complete one full orbit" },
                  { label: "Country",     value: selectedObject.country, tip: null },
                  { label: "Status",      value: selectedObject.status,  tip: null },
                  { label: "Type",        value: selectedObject.type,    tip: null },
                  { label: "RCS Size",    value: selectedObject.size,    tip: "Radar Cross Section — approximate object size" },
                ].map((p, i) => (
                  <div key={p.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: "1px solid rgba(255,221,89,0.06)", animation: `fadeInUp 0.3s ease ${i*0.04}s both` }}>
                    <span style={{ fontSize: 10, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      {p.tip ? <Tooltip text={p.tip}><span style={{ borderBottom: "1px dashed rgba(107,114,128,0.4)", cursor: "help" }}>{p.label}</span></Tooltip> : p.label}
                    </span>
                    <span style={{ fontSize: 11, color: p.value && p.value !== "—" ? "#fff" : "#4b5563", fontFamily: "monospace" }}>{p.value || "—"}</span>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <button onClick={runCollisionAssessment} disabled={assessing} className="action-btn"
                  style={{ backgroundColor: assessing ? "rgba(75,75,75,0.5)" : "#ffdd59", color: assessing ? "#9ca3af" : "#000", border: "none", borderRadius: 6, padding: "10px 0", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", cursor: assessing ? "not-allowed" : "pointer", fontFamily: "inherit", transition: "all 0.2s", boxShadow: assessing ? "none" : "0 0 15px rgba(255,221,89,0.4)", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <FaChartLine size={11} />
                  {assessing ? "ASSESSING..." : "RUN COLLISION ASSESSMENT"}
                </button>
                <button onClick={() => navigate("/prediction")} className="action-btn"
                  style={{ background: "transparent", border: "1px solid rgba(255,221,89,0.3)", color: "#ffdd59", borderRadius: 6, padding: "10px 0", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,221,89,0.08)"}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
                  VIEW ORBITAL PREDICTION
                </button>
                <button onClick={exportObjectData} className="action-btn"
                  style={{ background: "transparent", border: "1px solid rgba(255,221,89,0.3)", color: exportMsg ? "#22c55e" : "#ffdd59", borderRadius: 6, padding: "10px 0", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,221,89,0.08)"}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
                  <FaFileAlt size={11} />
                  {exportMsg || "EXPORT OBJECT DATA"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* WELCOME TOUR */}
      {showTour && <WelcomeTour onClose={() => setShowTour(false)} />}
    </div>
  );
};

export default TrackingDashboard;