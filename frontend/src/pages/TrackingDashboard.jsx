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
  const [objects,      setObjects]      = useState([]);
  const [assessing,    setAssessing]    = useState(false);
  const [assessResult, setAssessResult] = useState(null);
  const [exportMsg,    setExportMsg]    = useState("");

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

  // Read search param from Objects page VIEW button
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("search");
    if (q) { setSearchQuery(q); fetchSatellites(q); }
  }, [fetchSatellites]);

  const stats = {
    total:        objects.length,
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
    setAssessing(true);
    setAssessResult(null);
    try {
      const alt = parseFloat(selectedObject.altitude) || 500;
      const vel = parseFloat(selectedObject.velocity) || 7.5;
      const payload = {
        time_to_tca: 1.5,
        miss_distance: alt < 600 ? 200 + Math.random()*300 : 5000 + Math.random()*10000,
        relative_speed: vel * 1000,
        mahalanobis_distance: alt < 600 ? 3.5 : 1.2,
        relative_position_r: alt < 600 ? 50 : 500,
        relative_position_t: alt < 600 ? 100 : 2000,
        relative_position_n: alt < 600 ? 80 : 1500,
        relative_velocity_r: -1.2, relative_velocity_t: vel, relative_velocity_n: 0.3,
        t_sigma_r: alt < 600 ? 20 : 100, t_sigma_t: alt < 600 ? 30 : 150, t_sigma_n: alt < 600 ? 25 : 120,
        c_sigma_r: alt < 600 ? 40 : 200, c_sigma_t: alt < 600 ? 50 : 250, c_sigma_n: alt < 600 ? 35 : 180,
        object_count: 3,
      };
      const res    = await fetch("http://127.0.0.1:8000/api/assess/", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      setAssessResult(result);
    } catch {
      setAssessResult({ error: "Assessment failed — check Django server" });
    } finally {
      setAssessing(false);
    }
  };

  const exportObjectData = () => {
    if (!selectedObject) return;
    const blob = new Blob([JSON.stringify(selectedObject, null, 2)], { type: "application/json" });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement("a"), { href: url, download: `${selectedObject.name}_data.json` });
    a.click(); URL.revokeObjectURL(url);
    setExportMsg("Exported!");
    setTimeout(() => setExportMsg(""), 2000);
  };

  const getRiskColor = r => r === "high" ? "#ef4444" : r === "medium" ? "#f59e0b" : "#00E5FF";

  const getTypeLabel = t => {
    const u = (t||"").toUpperCase();
    if (u === "PAYLOAD" || u === "SATELLITE") return "SAT";
    if (u === "ROCKET BODY") return "R/B";
    if (u === "DEBRIS")      return "DEB";
    return "UNK";
  };

  const getTypeBg = t => {
    const u = (t||"").toUpperCase();
    if (u === "PAYLOAD" || u === "SATELLITE") return { color: "#22d3ee", bg: "rgba(34,211,238,0.1)", border: "rgba(34,211,238,0.4)" };
    if (u === "DEBRIS")      return { color: "#f87171", bg: "rgba(248,113,113,0.1)", border: "rgba(248,113,113,0.4)" };
    if (u === "ROCKET BODY") return { color: "#fb923c", bg: "rgba(251,146,60,0.1)",  border: "rgba(251,146,60,0.4)"  };
    return                          { color: "#9ca3af", bg: "rgba(156,163,175,0.1)", border: "rgba(156,163,175,0.3)" };
  };

  const handleGlobeSelect = useCallback((data) => {
    if (!data) { setSelectedObject(null); setAssessResult(null); return; }
    const parsed = parseTLE(data.sat);
    setSelectedObject(parsed);
    setAssessResult(null);
    try {
      const existing = JSON.parse(localStorage.getItem("trackedObjects") || "[]");
      const already  = existing.find(o => String(o.id) === String(parsed.id));
      if (!already) {
        const updated = [{
          id: parsed.id, name: parsed.name, type: parsed.type,
          altitude: parsed.altitude, velocity: parsed.velocity,
          inc: parsed.inc, period: parsed.period, country: parsed.country,
          status: parsed.status, risk: parsed.risk, trackedAt: new Date().toISOString(),
        }, ...existing].slice(0, 50);
        localStorage.setItem("trackedObjects", JSON.stringify(updated));
      }
    } catch (e) { console.warn("localStorage error:", e); }
  }, []);

  const handleStatsUpdate = useCallback(() => {}, []);

  const displayRisk = assessResult?.risk_level || (selectedObject?.risk || "low").toUpperCase();
  const displayPC   = assessResult
    ? (assessResult.collision_probability * 100).toFixed(4) + "%"
    : selectedObject?.risk === "high" ? "7.2%" : selectedObject?.risk === "medium" ? "2.1%" : "0.3%";

  const riskBorderColor = displayRisk === "HIGH" ? "rgba(239,68,68,0.5)"   : displayRisk === "MEDIUM" ? "rgba(245,158,11,0.5)" : "rgba(0,229,255,0.5)";
  const riskBgColor     = displayRisk === "HIGH" ? "rgba(239,68,68,0.08)"  : displayRisk === "MEDIUM" ? "rgba(245,158,11,0.08)" : "rgba(0,229,255,0.08)";

  const navTabs = [
    { name: "Dashboard",  path: "/tracking",   active: true  },
    { name: "Objects",    path: "/objects",    active: false },
    { name: "Collisions", path: "/collisions", active: false },
    { name: "Maneuvers",  path: "/maneuvers",  active: false },
    { name: "Analytics",  path: "/analytics",  active: false },
  ];

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh", backgroundColor: "#000", overflow: "hidden", fontFamily: "'Orbitron', sans-serif" }}>

      {/* NAVBAR — text only, no icons */}
      <nav style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 40, backgroundColor: "#0a0a0a", borderBottom: "1px solid rgba(255,221,89,0.25)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 20px" }}>
          <div>
            <div style={{ color: "#ffdd59", fontWeight: 700, fontSize: 13, letterSpacing: "0.12em" }}>SPACE DEBRIS TRACKER</div>
            <div style={{ color: "#6b7280", fontSize: 9, letterSpacing: "0.15em" }}>ORBITAL MONITORING SYSTEM</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            {navTabs.map(tab => (
              <button key={tab.name} onClick={() => navigate(tab.path)}
                style={{
                  backgroundColor: tab.active ? "#ffdd59" : "transparent",
                  color:           tab.active ? "#000"    : "#9ca3af",
                  border:          tab.active ? "none"    : "1px solid rgba(255,221,89,0.15)",
                  borderRadius: 4, padding: "6px 12px",
                  fontSize: 10, fontWeight: 700, letterSpacing: "0.1em",
                  cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s",
                  boxShadow: tab.active ? "0 0 12px rgba(255,221,89,0.4)" : "none",
                }}
                onMouseEnter={e => { if (!tab.active) { e.currentTarget.style.borderColor = "rgba(255,221,89,0.5)"; e.currentTarget.style.color = "#ffdd59"; } }}
                onMouseLeave={e => { if (!tab.active) { e.currentTarget.style.borderColor = "rgba(255,221,89,0.15)"; e.currentTarget.style.color = "#9ca3af"; } }}>
                {tab.name.toUpperCase()}
              </button>
            ))}
            {/* Single help button */}
            <button onClick={resetTour}
              style={{ background: "transparent", border: "1px solid rgba(255,221,89,0.3)", color: "#ffdd59", borderRadius: 4, padding: "6px 12px", fontSize: 10, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginLeft: 8 }}
              title="Show help tour">
              ? HELP
            </button>
          </div>
        </div>
      </nav>

      {/* STATS BAR */}
      <div style={{ position: "absolute", top: 48, left: 0, right: 0, zIndex: 30, backgroundColor: "#050505", borderBottom: "1px solid rgba(255,221,89,0.1)", padding: "8px 20px", display: "flex", alignItems: "center", gap: 24, overflowX: "auto" }}>
        {[
          { value: stats.total.toLocaleString(),       label: "Tracked Objects",   sub: "From Space-Track API", color: "#ffdd59" },
          { value: stats.debris.toLocaleString(),       label: "Debris Objects",    sub: "Catalogued fragments", color: "#ef4444" },
          { value: stats.satellites.toLocaleString(),   label: "Active Satellites", sub: "Operational payloads", color: "#00E5FF" },
          { value: stats.rocketBodies.toLocaleString(), label: "Rocket Bodies",     sub: "Spent upper stages",   color: "#f59e0b" },
        ].map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            {i > 0 && <div style={{ width: 1, height: 28, backgroundColor: "rgba(255,255,255,0.05)", marginRight: 12 }} />}
            <div>
              <div style={{ fontSize: 20, fontWeight: 900, color: "#fff", lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 9, color: "#9ca3af", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600 }}>{s.label}</div>
              <div style={{ fontSize: 9, color: "#4b5563" }}>{s.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* MAIN AREA */}
      <div style={{ position: "absolute", top: 108, left: 0, right: 0, bottom: 0, display: "flex" }}>

        {/* LEFT SIDEBAR */}
        {!sidebarCollapsed && (
          <div style={{ width: 280, display: "flex", flexDirection: "column", backgroundColor: "#0a0a0a", borderRight: "1px solid rgba(255,221,89,0.15)", zIndex: 10, flexShrink: 0 }}>

            <div style={{ padding: 12, borderBottom: "1px solid rgba(255,221,89,0.1)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#ffdd59" }}>
                  <FaFilter size={11} />
                  <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>Filters</span>
                </div>
                <button onClick={() => setSidebarCollapsed(true)}
                  style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", padding: 2 }}>
                  <FaTimes size={11} />
                </button>
              </div>

              <div style={{ position: "relative", marginBottom: 10 }}>
                <FaSearch style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#6b7280", fontSize: 11 }} />
                <input type="text" placeholder="Search objects (NORAD ID, name...)"
                  value={searchQuery}
                  onChange={e => { setSearchQuery(e.target.value); fetchSatellites(e.target.value); }}
                  style={{ width: "100%", backgroundColor: "#000", border: "1px solid rgba(255,221,89,0.15)", borderRadius: 6, color: "#fff", padding: "8px 8px 8px 30px", fontSize: 10, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }}
                  onFocus={e => e.target.style.borderColor = "#ffdd59"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,221,89,0.15)"} />
              </div>

              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 9, color: "#6b7280", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Object Type</div>
                {[
                  { key: "activeSatellites", label: "Active Satellites", dot: "#22d3ee", count: stats.satellites   },
                  { key: "debris",           label: "Debris",            dot: "#ef4444", count: stats.debris        },
                  { key: "rocketBodies",     label: "Rocket Bodies",     dot: "#fb923c", count: stats.rocketBodies  },
                  { key: "unknown",          label: "Unknown",           dot: "#facc15", count: stats.unknown       },
                ].map(f => (
                  <div key={f.key} onClick={() => setSelectedFilters(prev => ({ ...prev, [f.key]: !prev[f.key] }))}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 6px", borderRadius: 4, cursor: "pointer", marginBottom: 2 }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,221,89,0.05)"}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: f.dot, flexShrink: 0 }} />
                      <div style={{ width: 14, height: 14, borderRadius: 3, border: selectedFilters[f.key] ? "none" : "1px solid #4b5563", backgroundColor: selectedFilters[f.key] ? "#ffdd59" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        {selectedFilters[f.key] && <span style={{ color: "#000", fontSize: 9, fontWeight: 700 }}>✓</span>}
                      </div>
                      <span style={{ fontSize: 11, color: "#d1d5db" }}>{f.label}</span>
                    </div>
                    <span style={{ fontSize: 10, color: "#6b7280" }}>{f.count.toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 4 }}>
                {["all","high","medium","low"].map(r => (
                  <button key={r} onClick={() => setFilterRisk(r)}
                    style={{ padding: "5px 0", fontSize: 9, fontWeight: 700, textTransform: "uppercase", borderRadius: 4, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", backgroundColor: filterRisk === r ? "#ffdd59" : "#000", color: filterRisk === r ? "#000" : "#9ca3af", border: filterRisk === r ? "1px solid #ffdd59" : "1px solid rgba(255,221,89,0.15)" }}>
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ flex: 1, overflowY: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px 4px", fontSize: 9, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                <span>Recent Objects</span>
                <span>{filteredObjects.length.toLocaleString()}</span>
              </div>
              {filteredObjects.slice(0, 200).map(obj => {
                const parsed  = parseTLE(obj);
                const tb      = getTypeBg(obj.type || obj.object_type);
                const isSel   = selectedObject?.id === (obj.id || obj.norad_id);
                return (
                  <div key={obj.id || obj.norad_id || obj.name}
                    onClick={() => { setSelectedObject(parseTLE(obj)); setAssessResult(null); }}
                    style={{ padding: "8px 12px", borderBottom: "1px solid rgba(255,221,89,0.05)", cursor: "pointer", transition: "background 0.15s", backgroundColor: isSel ? "rgba(255,221,89,0.08)" : "transparent", borderLeft: isSel ? "2px solid #ffdd59" : "2px solid transparent" }}
                    onMouseEnter={e => { if (!isSel) e.currentTarget.style.backgroundColor = "rgba(255,221,89,0.04)"; }}
                    onMouseLeave={e => { if (!isSel) e.currentTarget.style.backgroundColor = "transparent"; }}>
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

        {sidebarCollapsed && (
          <button onClick={() => setSidebarCollapsed(false)}
            style={{ position: "absolute", left: 16, top: 16, zIndex: 20, backgroundColor: "#ffdd59", color: "#000", border: "none", borderRadius: 6, padding: "8px 10px", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 0 12px rgba(255,221,89,0.4)" }}>
            <FaFilter size={13} />
          </button>
        )}

        {/* CESIUM GLOBE — original with all toolbar buttons */}
        <div style={{ flex: 1, position: "relative" }}>
          <CesiumEarth
            searchQuery={searchQuery}
            selectedFilters={selectedFilters}
            onSelect={handleGlobeSelect}
            onStatsUpdate={handleStatsUpdate}
          />

          {/* Inclination legend */}
          <div style={{ position: "absolute", bottom: 80, left: 16, zIndex: 20, backgroundColor: "rgba(10,10,10,0.95)", border: "1px solid rgba(255,221,89,0.2)", borderRadius: 8, padding: "10px 12px", pointerEvents: "none" }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: "#ffdd59", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Inclination</div>
            {[
              { color: "#ef4444", label: "Equatorial", sub: "0–30°"    },
              { color: "#f97316", label: "Low",        sub: "30–60°"   },
              { color: "#facc15", label: "Medium",     sub: "60–90°"   },
              { color: "#4ade80", label: "High",       sub: "90–120°"  },
              { color: "#60a5fa", label: "Retrograde", sub: "120–180°" },
            ].map(({ color, label, sub }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: color, flexShrink: 0 }} />
                <span style={{ fontSize: 10, color: "#d1d5db" }}>{label}</span>
                <span style={{ fontSize: 10, color: "#6b7280", marginLeft: "auto", paddingLeft: 8 }}>{sub}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT DETAIL PANEL */}
        {selectedObject && (
          <div style={{ width: 340, overflowY: "auto", backgroundColor: "#0a0a0a", borderLeft: "1px solid rgba(255,221,89,0.2)", zIndex: 10, flexShrink: 0 }}>
            <div style={{ padding: 20 }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18 }}>
                <div style={{ flex: 1, minWidth: 0, marginRight: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: 2, wordBreak: "break-word" }}>{selectedObject.name}</div>
                  <div style={{ fontSize: 10, color: "#6b7280" }}>NORAD ID: {selectedObject.id}</div>
                </div>
                <button onClick={() => { setSelectedObject(null); setAssessResult(null); }}
                  style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: 14, padding: 4, flexShrink: 0 }}>
                  <FaTimes size={14} />
                </button>
              </div>

              <div style={{ backgroundColor: riskBgColor, border: `2px solid ${riskBorderColor}`, borderRadius: 8, padding: 14, marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ color: "#fff", fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em" }}>{displayRisk} Risk Level</span>
                  {assessResult && !assessResult.error && (
                    <span style={{ color: "#22c55e", backgroundColor: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", padding: "2px 6px", borderRadius: 3, fontSize: 9, fontWeight: 700 }}>ML RESULT</span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: "#9ca3af" }}>
                  Collision probability: <span style={{ color: "#ffdd59", fontFamily: "monospace", fontWeight: 700 }}>{displayPC}</span>
                </div>
                {assessResult && !assessResult.error && (
                  <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.08)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, fontSize: 10 }}>
                    <div><span style={{ color: "#6b7280" }}>Risk Score: </span><span style={{ color: "#fff", fontFamily: "monospace" }}>{assessResult.risk_score?.toFixed(3)}</span></div>
                    <div><span style={{ color: "#6b7280" }}>Flag: </span><span style={{ color: assessResult.collision_flag === 1 ? "#ef4444" : "#22c55e" }}>{assessResult.collision_flag === 1 ? "COLLISION" : "SAFE"}</span></div>
                  </div>
                )}
                {assessResult?.error && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 6 }}>{assessResult.error}</div>}
              </div>

              <div style={{ marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                  <FaChartLine style={{ color: "#ffdd59", fontSize: 10 }} />
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#ffdd59", letterSpacing: "0.1em", textTransform: "uppercase" }}>Orbital Parameters</span>
                </div>
                {[
                  { label: "Altitude",    value: selectedObject.altitude !== "—" ? `${Number(selectedObject.altitude).toLocaleString()} km` : "—" },
                  { label: "Velocity",    value: selectedObject.velocity !== "—" ? `${selectedObject.velocity} km/s` : "—" },
                  { label: "Inclination", value: selectedObject.inc !== "—" ? `${selectedObject.inc}°` : "—" },
                  { label: "Period",      value: selectedObject.period !== "—" ? `${selectedObject.period} min` : "—" },
                  { label: "Country",     value: selectedObject.country },
                  { label: "Status",      value: selectedObject.status },
                  { label: "Type",        value: selectedObject.type },
                  { label: "RCS Size",    value: selectedObject.size },
                ].map(p => (
                  <div key={p.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: "1px solid rgba(255,221,89,0.06)" }}>
                    <span style={{ fontSize: 10, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.08em" }}>{p.label}</span>
                    <span style={{ fontSize: 11, color: p.value && p.value !== "—" ? "#fff" : "#4b5563", fontFamily: "monospace" }}>{p.value || "—"}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <button onClick={runCollisionAssessment} disabled={assessing}
                  style={{ backgroundColor: assessing ? "rgba(75,75,75,0.5)" : "#ffdd59", color: assessing ? "#9ca3af" : "#000", border: "none", borderRadius: 6, padding: "10px 0", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", cursor: assessing ? "not-allowed" : "pointer", fontFamily: "inherit", transition: "all 0.2s", boxShadow: assessing ? "none" : "0 0 15px rgba(255,221,89,0.4)", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  <FaChartLine size={11} />
                  {assessing ? "ASSESSING..." : "RUN COLLISION ASSESSMENT"}
                </button>

                <button onClick={() => navigate("/prediction")}
                  style={{ background: "transparent", border: "1px solid rgba(255,221,89,0.3)", color: "#ffdd59", borderRadius: 6, padding: "10px 0", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,221,89,0.08)"}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
                  VIEW ORBITAL PREDICTION
                </button>

                <button onClick={exportObjectData}
                  style={{ background: "transparent", border: "1px solid rgba(255,221,89,0.3)", color: "#ffdd59", borderRadius: 6, padding: "10px 0", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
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