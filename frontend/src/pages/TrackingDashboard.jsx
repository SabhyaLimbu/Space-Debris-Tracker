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
          backgroundColor: "#0a0a0a",
          border: "1px solid rgba(255,255,255,0.18)",
          color: "rgba(255,255,255,0.78)",
          fontSize: 10, padding: "6px 10px",
          whiteSpace: "nowrap", zIndex: 9999, pointerEvents: "none",
          boxShadow: "0 4px 20px rgba(0,0,0,0.8)",
          fontFamily: "'Jost', sans-serif",
          fontWeight: 300,
          letterSpacing: "0.04em",
          animation: "tooltipIn 0.15s ease",
        }}>
          {text}
          <span style={{ position: "absolute", top: "100%", left: "50%", transform: "translateX(-50%)", borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderTop: "4px solid rgba(255,255,255,0.18)" }} />
        </span>
      )}
    </span>
  );
};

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
  return (
    <div style={{
      fontSize: 24, fontWeight: 300,
      color: "rgba(255,255,255,0.95)",
      lineHeight: 1,
      fontFamily: "'Cormorant Garamond', serif",
      letterSpacing: "-0.01em",
    }}>
      {display.toLocaleString()}
    </div>
  );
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

  useEffect(() => {
    let prog = 0;
    const timer = setInterval(() => {
      prog += Math.random() * 10 + 4;
      if (prog >= 100) {
        setLoadProgress(100);
        setTimeout(() => setGlobeLoading(false), 700);
        clearInterval(timer);
      } else setLoadProgress(Math.min(prog, 94));
    }, 280);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setScanPos(p => (p + 0.4) % 100), 16);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/satellites/?page_size=1")
      .then(r => r.json()).then(d => setTotalCount(d.count || 0)).catch(() => {});
  }, []);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/collisions/")
      .then(r => r.json()).then(d => setHighRiskCount(d.risk_distribution?.HIGH || 0)).catch(() => {});
  }, []);

  useEffect(() => { setTimeout(() => setStatsVisible(true), 500); }, []);

  useEffect(() => {
    if (selectedObject) { setPanelVisible(false); setTimeout(() => setPanelVisible(true), 50); setShowGlobeHint(false); }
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
      const res = await fetch("http://127.0.0.1:8000/api/assess/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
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
    setExportMsg("Exported"); setTimeout(() => setExportMsg(""), 2000);
  };

  const getRiskColor = r => r === "high" ? "rgba(239,68,68,0.9)" : r === "medium" ? "rgba(245,158,11,0.9)" : "rgba(255,255,255,0.4)";
  const getTypeLabel = t => { const u=(t||"").toUpperCase(); if(u==="PAYLOAD"||u==="SATELLITE") return "SAT"; if(u==="ROCKET BODY") return "R/B"; if(u==="DEBRIS") return "DEB"; return "UNK"; };
  const getTypeBg    = t => { const u=(t||"").toUpperCase(); if(u==="PAYLOAD"||u==="SATELLITE") return {color:"rgba(255,255,255,0.78)",border:"rgba(255,255,255,0.3)"}; if(u==="DEBRIS") return {color:"rgba(239,68,68,0.85)",border:"rgba(239,68,68,0.35)"}; if(u==="ROCKET BODY") return {color:"rgba(245,158,11,0.85)",border:"rgba(245,158,11,0.35)"}; return {color:"rgba(255,255,255,0.45)",border:"rgba(255,255,255,0.18)"}; };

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

  const riskBorderColor = displayRisk === "HIGH" ? "rgba(239,68,68,0.45)" : displayRisk === "MEDIUM" ? "rgba(245,158,11,0.45)" : "rgba(255,255,255,0.12)";
  const riskTextColor   = displayRisk === "HIGH" ? "rgba(239,68,68,0.95)" : displayRisk === "MEDIUM" ? "rgba(245,158,11,0.95)" : "rgba(255,255,255,0.65)";

  const navTabs = [
    { name: "Dashboard",  path: "/tracking",   active: true  },
    { name: "Objects",    path: "/objects",    active: false },
    { name: "Collisions", path: "/collisions", active: false, badge: highRiskCount > 0 ? highRiskCount : null },
    { name: "Maneuvers",  path: "/maneuvers",  active: false },
    { name: "Analytics",  path: "/analytics",  active: false },
  ];

  return (
    <div style={{
      position: "relative", width: "100vw", height: "100vh",
      backgroundColor: "#000", overflow: "hidden",
      fontFamily: "'Jost', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');

        @keyframes tooltipIn    { from{opacity:0;transform:translateX(-50%) translateY(4px);}to{opacity:1;transform:translateX(-50%) translateY(0);} }
        @keyframes slideInRight { from{opacity:0;transform:translateX(30px);}to{opacity:1;transform:translateX(0);} }
        @keyframes slideInLeft  { from{opacity:0;transform:translateX(-30px);}to{opacity:1;transform:translateX(0);} }
        @keyframes fadeInDown   { from{opacity:0;transform:translateY(-12px);}to{opacity:1;transform:translateY(0);} }
        @keyframes fadeInUp     { from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);} }
        @keyframes blink        { 0%,100%{opacity:1;}50%{opacity:0.25;} }
        @keyframes spin         { to{transform:rotate(360deg);} }
        @keyframes hintFloat    { 0%,100%{transform:translateY(0);}50%{transform:translateY(-3px);} }

        /* ── NAVBAR TABS — bigger, more visible ── */
        .nav-tab-btn {
          background: transparent;
          border: none;
          border-bottom: 1px solid transparent;
          color: rgba(255,255,255,0.5);
          padding: 24px 22px;
          font-size: 12px;          /* ↑ was 10px */
          font-weight: 400;         /* ↑ was 300 */
          letter-spacing: 0.18em;
          text-transform: uppercase;
          cursor: pointer;
          font-family: 'Jost', sans-serif;
          transition: all 0.22s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }
        .nav-tab-btn:hover {
          color: rgba(255,255,255,0.92);
          border-bottom-color: rgba(255,255,255,0.35);
        }
        .nav-tab-btn.active {
          color: rgba(255,255,255,1);
          border-bottom-color: rgba(255,255,255,0.6);
          font-weight: 500;
        }

        .sidebar-row:hover { background: rgba(255,255,255,0.05) !important; }
        .action-btn-primary { transition: all 0.22s ease; }
        .action-btn-primary:hover { background: rgba(255,255,255,0.1) !important; border-color: rgba(255,255,255,0.4) !important; color: rgba(255,255,255,0.95) !important; }
        .action-btn-ghost { transition: all 0.22s ease; }
        .action-btn-ghost:hover { background: rgba(255,255,255,0.06) !important; border-color: rgba(255,255,255,0.25) !important; color: rgba(255,255,255,0.82) !important; }

        ::-webkit-scrollbar { width: 2px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 2px; }

        input::placeholder { color: rgba(255,255,255,0.25); letter-spacing: 0.06em; }
      `}</style>

      {/* ── NAVBAR — fully transparent ── */}
      <nav style={{
        position: "absolute", top: 0, left: 0, right: 0, zIndex: 40,
        background: "transparent",
        border: "none",
        backdropFilter: "none",
        animation: "fadeInDown 0.5s ease",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 32px",
      }}>
        {/* Logo */}
        <div onClick={() => navigate("/")} style={{ cursor: "pointer", padding: "14px 0", animation: "slideInLeft 0.5s ease" }}>
          <span style={{
            fontFamily: "'Jost', sans-serif",
            color: "rgba(255,255,255,0.65)",
            fontSize: 13,           /* ↑ was 11px */
            fontWeight: 400,        /* ↑ was 300 */
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            transition: "color 0.2s",
          }}
            onMouseEnter={e => e.target.style.color = "rgba(255,255,255,0.95)"}
            onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.65)"}
          >
            Space Debris Tracker
          </span>
        </div>

        {/* Nav tabs */}
        <div style={{ display: "flex", alignItems: "stretch", gap: 0, animation: "slideInRight 0.5s ease" }}>
          {navTabs.map((tab, i) => (
            <button
              key={tab.name}
              className={`nav-tab-btn${tab.active ? " active" : ""}`}
              onClick={() => navigate(tab.path)}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <span style={{ position: "relative" }}>
                {tab.name}
                {tab.badge && (
                  <span style={{
                    position: "absolute", top: -6, right: -14,
                    backgroundColor: "rgba(239,68,68,0.9)",
                    color: "#fff", fontSize: 8, fontWeight: 500,
                    borderRadius: 6, padding: "1px 4px", minWidth: 14, textAlign: "center",
                  }}>
                    {tab.badge}
                  </span>
                )}
              </span>
            </button>
          ))}

          {/* Help */}
          <button
            onClick={resetTour}
            className="nav-tab-btn"
            style={{ borderLeft: "1px solid rgba(255,255,255,0.07)", marginLeft: 8, paddingLeft: 20 }}
          >
            Help
          </button>
        </div>
      </nav>

      {/* ── MAIN LAYOUT ── */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, display: "flex" }}>

        {/* ── LEFT SIDEBAR — frosted glass ── */}
        {!sidebarCollapsed && (
          <div style={{
            width: 272,
            display: "flex",
            flexDirection: "column",
            backgroundColor: "rgba(0,0,0,0.38)",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            borderRight: "1px solid rgba(255,255,255,0.07)",
            zIndex: 10,
            flexShrink: 0,
            animation: "slideInLeft 0.4s ease",
            overflow: "hidden",
            minHeight: 0,
            paddingTop: 72,   /* push content below navbar */
          }}>

            {/* Filters header */}
            <div style={{ padding: "16px 16px 12px", borderBottom: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <span style={{
                  fontFamily: "'Jost', sans-serif",
                  color: "rgba(255,255,255,0.45)",
                  fontSize: 9, letterSpacing: "0.3em", fontWeight: 400, textTransform: "uppercase",
                }}>
                  Filters
                </span>
                <button
                  onClick={() => setSidebarCollapsed(true)}
                  style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", cursor: "pointer", padding: 2, transition: "color 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.color = "rgba(255,255,255,0.75)"}
                  onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.3)"}
                >
                  <FaTimes size={10} />
                </button>
              </div>

              {/* Search */}
              <div style={{ position: "relative", marginBottom: 14 }}>
                <FaSearch style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)", fontSize: 10 }} />
                <input
                  type="text"
                  placeholder="Search by name or NORAD ID"
                  value={searchQuery}
                  onChange={e => { setSearchQuery(e.target.value); fetchSatellites(e.target.value); }}
                  style={{
                    width: "100%",
                    backgroundColor: "rgba(255,190,60,0.015)",
                    border: "1px solid rgba(255,190,60,0.16)",
                    boxShadow: "0 0 14px rgba(255,190,60,0.05)",
                    color: "rgba(255,255,255,0.88)",
                    padding: "9px 9px 9px 30px",
                    fontSize: 11, fontFamily: "'Jost', sans-serif", fontWeight: 300,
                    outline: "none", boxSizing: "border-box", letterSpacing: "0.04em",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                  }}
                  onFocus={e => { e.target.style.borderColor = "rgba(255,190,60,0.45)"; e.target.style.boxShadow = "0 0 18px rgba(255,190,60,0.14)"; }}
                  onBlur={e =>  { e.target.style.borderColor = "rgba(255,190,60,0.16)"; e.target.style.boxShadow = "0 0 14px rgba(255,190,60,0.05)"; }}
                />
              </div>

              {/* Object Type */}
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,0.35)", letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: 8, fontFamily: "'Jost',sans-serif", fontWeight: 400 }}>
                  Object Type
                </div>
                {[
                  { key: "activeSatellites", label: "Active Satellites", count: stats.satellites   },
                  { key: "debris",           label: "Debris",            count: stats.debris        },
                  { key: "rocketBodies",     label: "Rocket Bodies",     count: stats.rocketBodies  },
                  { key: "unknown",          label: "Unknown",           count: stats.unknown       },
                ].map(f => (
                  <div
                    key={f.key}
                    className="sidebar-row"
                    onClick={() => setSelectedFilters(prev => ({ ...prev, [f.key]: !prev[f.key] }))}
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      padding: "7px 8px", cursor: "pointer", marginBottom: 2, transition: "background 0.15s",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{
                        width: 13, height: 13,
                        border: selectedFilters[f.key] ? "none" : "1px solid rgba(255,255,255,0.22)",
                        backgroundColor: selectedFilters[f.key] ? "rgba(255,255,255,0.85)" : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0, transition: "all 0.2s",
                      }}>
                        {selectedFilters[f.key] && <span style={{ color: "#000", fontSize: 9, fontWeight: 700, lineHeight: 1 }}>✓</span>}
                      </div>
                      <span style={{ fontSize: 11, color: "rgba(255,255,255,0.68)", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                        {f.label}
                      </span>
                    </div>
                    <span style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                      {f.count.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              {/* Risk filter buttons */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 4 }}>
                {["all","high","medium","low"].map(r => (
                  <button key={r}
                    onClick={() => setFilterRisk(r)}
                    style={{
                      padding: "6px 0", fontSize: 9, fontWeight: 300,
                      textTransform: "uppercase", cursor: "pointer",
                      fontFamily: "'Jost', sans-serif", letterSpacing: "0.1em",
                      transition: "all 0.2s",
                      backgroundColor: filterRisk === r ? "rgba(255,190,60,0.08)" : "rgba(255,255,255,0.01)",
                      color:           filterRisk === r ? "rgba(255,220,160,0.96)" : "rgba(255,255,255,0.42)",
                      border:          filterRisk === r ? "1px solid rgba(255,190,60,0.38)" : "1px solid rgba(255,255,255,0.08)",
                      boxShadow:       filterRisk === r ? "0 0 16px rgba(255,190,60,0.12)" : "none",
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Object list */}
            <div style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 16px 6px", fontSize: 9, color: "rgba(255,255,255,0.32)", textTransform: "uppercase", letterSpacing: "0.18em", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                <span>Recent Objects</span>
                <span>{filteredObjects.length.toLocaleString()}</span>
              </div>

              {filteredObjects.slice(0, 200).map((obj, idx) => {
                const parsed = parseTLE(obj);
                const tb     = getTypeBg(obj.type || obj.object_type);
                const isSel  = selectedObject?.id === (obj.id || obj.norad_id);
                return (
                  <div
                    key={obj.id || obj.norad_id || obj.name}
                    className="sidebar-row"
                    onClick={() => { setSelectedObject(parseTLE(obj)); setAssessResult(null); }}
                    style={{
                      padding: "9px 16px",
                      borderBottom: "1px solid rgba(255,255,255,0.04)",
                      cursor: "pointer", transition: "background 0.15s",
                      backgroundColor: isSel ? "rgba(255,255,255,0.06)" : "transparent",
                      borderLeft: isSel ? "2px solid rgba(255,255,255,0.5)" : "2px solid transparent",
                      animation: `fadeInUp 0.3s ease ${Math.min(idx * 0.02, 0.4)}s both`,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                      <div style={{ flex: 1, minWidth: 0, marginRight: 8 }}>
                        <div style={{ fontSize: 11, fontWeight: 400, color: "rgba(255,255,255,0.88)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: "'Jost',sans-serif" }}>
                          {obj.name}
                        </div>
                        <div style={{ fontSize: 9, color: "rgba(255,255,255,0.35)", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                          {obj.id || obj.norad_id || "—"}
                        </div>
                      </div>
                      <span style={{ color: tb.color, border: `1px solid ${tb.border}`, padding: "1px 6px", fontSize: 9, fontWeight: 400, fontFamily: "'Jost',sans-serif", flexShrink: 0, letterSpacing: "0.06em" }}>
                        {getTypeLabel(obj.type || obj.object_type)}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 9, color: "rgba(255,255,255,0.32)", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                        {obj.status || "Unknown"}
                      </span>
                      <span style={{ fontSize: 9, fontWeight: 400, color: getRiskColor(parsed.risk), fontFamily: "'Jost',sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                        {parsed.risk}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Sidebar collapsed toggle */}
        {sidebarCollapsed && (
          <button
            onClick={() => setSidebarCollapsed(false)}
            style={{
              position: "absolute", left: 16, top: 80, zIndex: 20,
              background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.15)",
              backdropFilter: "blur(10px)",
              color: "rgba(255,255,255,0.55)", borderRadius: 0, padding: "8px 10px",
              cursor: "pointer", fontFamily: "'Jost',sans-serif", transition: "all 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "rgba(255,255,255,0.9)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,0,0,0.4)";       e.currentTarget.style.color = "rgba(255,255,255,0.55)"; }}
          >
            <FaFilter size={12} />
          </button>
        )}

        {/* ── GLOBE ── */}
        <div style={{ flex: 1, position: "relative" }}>
          <CesiumEarth
            searchQuery={searchQuery}
            selectedFilters={selectedFilters}
            onSelect={handleGlobeSelect}
            onStatsUpdate={handleStatsUpdate}
          />

          {/* Globe loading overlay */}
          {globeLoading && (
            <div style={{
              position: "absolute", inset: 0, zIndex: 15,
              backgroundColor: "rgba(0,0,0,0.92)",
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              backdropFilter: "blur(8px)",
            }}>
              <div style={{ width: 48, height: 48, border: "1px solid rgba(255,255,255,0.1)", borderTop: "1px solid rgba(255,255,255,0.55)", borderRadius: "50%", marginBottom: 28, animation: "spin 1.2s linear infinite" }} />
              <div style={{ fontFamily: "'Cormorant Garamond',serif", color: "rgba(255,255,255,0.82)", fontSize: 24, fontWeight: 300, letterSpacing: "-0.01em", marginBottom: 10 }}>
                Loading Orbital Data
              </div>
              <div style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.35)", fontSize: 11, fontWeight: 300, letterSpacing: "0.12em", marginBottom: 28 }}>
                Fetching {stats.total > 0 ? stats.total.toLocaleString() : "28,804"} tracked objects
              </div>
              <div style={{ width: 240, height: 1, backgroundColor: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                <div style={{ height: "100%", backgroundColor: "rgba(255,255,255,0.55)", width: `${loadProgress}%`, transition: "width 0.3s ease" }} />
              </div>
              <div style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.25)", fontSize: 9, fontWeight: 300, letterSpacing: "0.2em", marginTop: 10, textTransform: "uppercase" }}>
                {Math.round(loadProgress)}%
              </div>
            </div>
          )}

          {/* Scan line */}
          {!globeLoading && (
            <div style={{ position: "absolute", left: 0, right: 0, top: `${scanPos}%`, height: 1, background: "linear-gradient(to right, transparent, rgba(255,255,255,0.05), rgba(255,255,255,0.08), rgba(255,255,255,0.05), transparent)", pointerEvents: "none", zIndex: 5 }} />
          )}

          {/* Globe hint */}
          {showGlobeHint && objects.length > 0 && !globeLoading && (
            <div style={{
              position: "absolute", bottom: 120, left: 20, zIndex: 20,
              pointerEvents: "none",
              backgroundColor: "rgba(0,0,0,0.7)",
              border: "1px solid rgba(255,255,255,0.12)",
              padding: "9px 16px",
              display: "flex", alignItems: "center", gap: 10,
              animation: "hintFloat 2.5s ease infinite",
              backdropFilter: "blur(10px)",
            }}>
              <div style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.65)", animation: "blink 1.2s ease infinite", flexShrink: 0 }} />
              <span style={{ fontSize: 10, color: "rgba(255,255,255,0.58)", fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                Click any satellite to select it
              </span>
            </div>
          )}

          {/* Inclination legend */}
          <div style={{
            position: "absolute", bottom: 20, left: 16, zIndex: 20,
            backgroundColor: "rgba(0,0,0,0.55)",
            border: "1px solid rgba(255,255,255,0.08)",
            padding: "12px 14px",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
            animation: "fadeInUp 0.6s ease 0.5s both",
          }}>
            <div style={{ fontSize: 9, fontWeight: 400, color: "rgba(255,255,255,0.42)", letterSpacing: "0.24em", textTransform: "uppercase", marginBottom: 8, fontFamily: "'Jost',sans-serif" }}>
              Inclination
            </div>
            {[
              { color: "#ef4444", label: "Equatorial", sub: "0–30°"    },
              { color: "#f97316", label: "Low",         sub: "30–60°"   },
              { color: "#facc15", label: "Medium",      sub: "60–90°"   },
              { color: "#4ade80", label: "High",        sub: "90–120°"  },
              { color: "#60a5fa", label: "Retrograde",  sub: "120–180°" },
            ].map(({ color, label, sub }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: color, flexShrink: 0 }} />
                <span style={{ fontSize: 10, color: "rgba(255,255,255,0.62)", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{label}</span>
                <span style={{ fontSize: 10, color: "rgba(255,255,255,0.32)", marginLeft: "auto", paddingLeft: 12, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{sub}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT DETAIL PANEL — frosted glass ── */}
        {selectedObject && (
          <div style={{
            width: 320, overflowY: "auto",
            backgroundColor: "rgba(0,0,0,0.38)",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            borderLeft: "1px solid rgba(255,255,255,0.07)",
            zIndex: 10, flexShrink: 0,
            paddingTop: 72,   /* push content below navbar */
            opacity: panelVisible ? 1 : 0,
            transform: panelVisible ? "translateX(0)" : "translateX(30px)",
            transition: "opacity 0.3s ease, transform 0.3s ease",
          }}>
            <div style={{ padding: "24px 20px" }}>

              {/* Header */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24, paddingBottom: 20, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                <div style={{ flex: 1, minWidth: 0, marginRight: 12 }}>
                  <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 22, fontWeight: 300, color: "rgba(255,255,255,0.95)", marginBottom: 4, wordBreak: "break-word", lineHeight: 1.15, letterSpacing: "-0.01em" }}>
                    {selectedObject.name}
                  </div>
                  <div style={{ fontSize: 9, color: "rgba(255,255,255,0.35)", fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                    NORAD {selectedObject.id}
                  </div>
                </div>
                <button
                  onClick={() => { setSelectedObject(null); setAssessResult(null); }}
                  style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", cursor: "pointer", padding: 4, transition: "color 0.2s", flexShrink: 0 }}
                  onMouseEnter={e => e.currentTarget.style.color = "rgba(255,255,255,0.75)"}
                  onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.3)"}
                >
                  <FaTimes size={12} />
                </button>
              </div>

              {/* Risk card */}
              <div style={{
                border: `1px solid ${riskBorderColor}`,
                padding: "16px 18px", marginBottom: 22,
                transition: "all 0.4s ease",
                background: "rgba(255,255,255,0.02)",
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontFamily: "'Jost',sans-serif", color: riskTextColor, fontSize: 10, fontWeight: 400, letterSpacing: "0.2em", textTransform: "uppercase" }}>
                    <Tooltip text="Risk level based on orbital altitude and ML prediction">
                      {displayRisk} Risk
                    </Tooltip>
                  </span>
                  {assessResult && !assessResult.error && (
                    <span style={{ color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.15)", padding: "2px 7px", fontSize: 8, fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                      ML Result
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                  <Tooltip text="PC = Probability of Collision. Above 1×10⁻⁴ requires maneuver">
                    <span>Collision probability — </span>
                  </Tooltip>
                  <span style={{ color: "rgba(255,255,255,0.88)", fontFamily: "'Cormorant Garamond',serif", fontSize: 17, fontWeight: 400 }}>{displayPC}</span>
                </div>
                {assessResult && !assessResult.error && (
                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.07)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, animation: "fadeInUp 0.4s ease" }}>
                    <div>
                      <div style={{ fontSize: 8, color: "rgba(255,255,255,0.32)", letterSpacing: "0.18em", marginBottom: 2, textTransform: "uppercase", fontFamily: "'Jost',sans-serif" }}>Risk Score</div>
                      <div style={{ fontSize: 14, color: "rgba(255,255,255,0.82)", fontFamily: "'Cormorant Garamond',serif", fontWeight: 300 }}>{assessResult.risk_score?.toFixed(3)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 8, color: "rgba(255,255,255,0.32)", letterSpacing: "0.18em", marginBottom: 2, textTransform: "uppercase", fontFamily: "'Jost',sans-serif" }}>Flag</div>
                      <div style={{ fontSize: 14, color: assessResult.collision_flag === 1 ? "rgba(239,68,68,0.9)" : "rgba(34,197,94,0.85)", fontFamily: "'Jost',sans-serif", fontWeight: 400 }}>
                        {assessResult.collision_flag === 1 ? "Collision" : "Safe"}
                      </div>
                    </div>
                  </div>
                )}
                {assessResult?.error && (
                  <div style={{ fontSize: 11, color: "rgba(239,68,68,0.8)", marginTop: 8, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{assessResult.error}</div>
                )}
              </div>

              {/* Orbital parameters */}
              <div style={{ marginBottom: 22 }}>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,0.35)", letterSpacing: "0.28em", textTransform: "uppercase", marginBottom: 14, fontFamily: "'Jost',sans-serif", fontWeight: 400 }}>
                  Orbital Parameters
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
                  <div key={p.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", animation: `fadeInUp 0.3s ease ${i * 0.03}s both` }}>
                    <span style={{ fontSize: 10, color: "rgba(255,255,255,0.38)", textTransform: "uppercase", letterSpacing: "0.12em", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                      {p.tip
                        ? <Tooltip text={p.tip}><span style={{ borderBottom: "1px dashed rgba(255,255,255,0.18)", cursor: "help" }}>{p.label}</span></Tooltip>
                        : p.label}
                    </span>
                    <span style={{ fontSize: 13, color: p.value && p.value !== "—" ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.25)", fontFamily: "'Cormorant Garamond',serif", fontWeight: 300, letterSpacing: "0.02em" }}>
                      {p.value || "—"}
                    </span>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <button
                  onClick={runCollisionAssessment}
                  disabled={assessing}
                  className="action-btn-primary"
                  style={{
                    background: assessing ? "rgba(255,255,255,0.03)" : "transparent",
                    color: assessing ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.85)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    padding: "11px 0", fontSize: 10, fontWeight: 300,
                    letterSpacing: "0.2em", textTransform: "uppercase",
                    cursor: assessing ? "not-allowed" : "pointer",
                    fontFamily: "'Jost', sans-serif",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  }}
                >
                  <FaChartLine size={10} />
                  {assessing ? "Assessing..." : "Run Collision Assessment"}
                </button>

                <button
                  onClick={() => navigate("/prediction")}
                  className="action-btn-ghost"
                  style={{
                    background: "transparent", border: "1px solid rgba(255,255,255,0.12)",
                    color: "rgba(255,255,255,0.5)", padding: "11px 0",
                    fontSize: 10, fontWeight: 300, letterSpacing: "0.2em",
                    textTransform: "uppercase", cursor: "pointer",
                    fontFamily: "'Jost', sans-serif",
                  }}
                >
                  View Orbital Prediction
                </button>

                <button
                  onClick={exportObjectData}
                  className="action-btn-ghost"
                  style={{
                    background: "transparent",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: exportMsg ? "rgba(34,197,94,0.8)" : "rgba(255,255,255,0.5)",
                    padding: "11px 0", fontSize: 10, fontWeight: 300,
                    letterSpacing: "0.2em", textTransform: "uppercase",
                    cursor: "pointer", fontFamily: "'Jost', sans-serif",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    transition: "all 0.22s ease",
                  }}
                >
                  <FaFileAlt size={10} />
                  {exportMsg || "Export Object Data"}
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