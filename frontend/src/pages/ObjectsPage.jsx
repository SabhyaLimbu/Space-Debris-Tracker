import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaSatellite, FaSearch, FaDownload } from "react-icons/fa";
import * as satelliteJs from "satellite.js";
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

const BASE = "http://127.0.0.1:8000/api/satellites";

const velocityCache = {};
function getVelocityFromTLE(obj) {
  const key = String(obj.norad_id || obj.id);
  if (velocityCache[key]) return velocityCache[key];
  if (!obj.tle1 || !obj.tle2) return "—";
  try {
    const satrec = satelliteJs.twoline2satrec(obj.tle1, obj.tle2);
    const pv     = satelliteJs.propagate(satrec, new Date());
    if (!pv?.velocity) return "—";
    const v = Math.sqrt(pv.velocity.x**2 + pv.velocity.y**2 + pv.velocity.z**2);
    const r = `${v.toFixed(2)} km/s`;
    velocityCache[key] = r;
    return r;
  } catch { return "—"; }
}

function getOrbit(apogee) {
  const a = parseFloat(apogee);
  if (!a || isNaN(a)) return "LEO";
  if (a < 2000)  return "LEO";
  if (a < 35000) return "MEO";
  if (a < 36000) return "GEO";
  return "HEO";
}

function getTypeLabel(type) {
  const t = (type || "").toUpperCase();
  if (t === "PAYLOAD")     return "SATELLITE";
  if (t === "ROCKET BODY") return "R/BODY";
  if (t === "DEBRIS")      return "DEBRIS";
  return "UNKNOWN";
}

function getTypeColor(type) {
  const t = (type || "").toUpperCase();
  if (t === "PAYLOAD")     return { color: "#22c55e", bg: "rgba(34,197,94,0.1)",   border: "rgba(34,197,94,0.3)"   };
  if (t === "DEBRIS")      return { color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.3)"  };
  if (t === "ROCKET BODY") return { color: "#60a5fa", bg: "rgba(96,165,250,0.1)",  border: "rgba(96,165,250,0.3)"  };
  return                          { color: "#a78bfa", bg: "rgba(167,139,250,0.1)", border: "rgba(167,139,250,0.3)" };
}

function getStatusColor(s) {
  const v = (s || "").toUpperCase();
  if (v === "ACTIVE")   return { color: "#22c55e", bg: "rgba(34,197,94,0.1)",   border: "rgba(34,197,94,0.3)"   };
  if (v === "DECAYING") return { color: "#ef4444", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.3)"   };
  if (v === "HIGH")     return { color: "#ef4444", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.3)"   };
  if (v === "MEDIUM")   return { color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.3)"  };
  return                       { color: "#a78bfa", bg: "rgba(167,139,250,0.1)", border: "rgba(167,139,250,0.3)" };
}

const ORBIT_COLORS = { LEO: "#00E5FF", MEO: "#60a5fa", GEO: "#a78bfa", HEO: "#f472b6" };
function getOrbitColor(orbit) { return ORBIT_COLORS[orbit] || "#e8d5b7"; }

function Badge({ label, colors }) {
  return (
    <span style={{
      color: colors.color, backgroundColor: colors.bg, border: `1px solid ${colors.border}`,
      padding: "3px 10px", fontSize: 10, fontWeight: 400, letterSpacing: "0.08em",
      whiteSpace: "nowrap", fontFamily: "'Jost',sans-serif",
    }}>
      {label}
    </span>
  );
}

/* Golden glow filter button */
function FilterBtn({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      background:    active ? "rgba(201,168,76,0.1)"          : "transparent",
      color:         active ? "#e8b84b"                        : "rgba(255,255,255,0.5)",
      border:        active ? "1px solid rgba(201,168,76,0.5)" : "1px solid rgba(255,255,255,0.1)",
      boxShadow:     active ? "0 0 16px rgba(201,168,76,0.2), inset 0 0 12px rgba(201,168,76,0.05)" : "none",
      padding:       "7px 16px", fontSize: 11, fontWeight: 300,
      letterSpacing: "0.14em", cursor: "pointer",
      fontFamily:    "'Jost',sans-serif", whiteSpace: "nowrap",
      textTransform: "uppercase", transition: "all 0.2s ease",
    }}
    onMouseEnter={e => { if (!active) { e.currentTarget.style.color = "rgba(255,255,255,0.82)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.22)"; }}}
    onMouseLeave={e => { if (!active) { e.currentTarget.style.color = "rgba(255,255,255,0.5)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}}
    >
      {label}
    </button>
  );
}

function dedupe(arr) {
  const seen = new Set();
  return arr.filter(o => { const k = o.norad_id || o.id; if (seen.has(k)) return false; seen.add(k); return true; });
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ backgroundColor: "#080604", border: "1px solid rgba(255,255,255,0.12)", padding: "10px 16px", fontFamily: "'Jost',sans-serif", fontSize: 11 }}>
      <span style={{ color: "rgba(255,255,255,0.45)" }}>{payload[0].name || payload[0].dataKey}: </span>
      <span style={{ color: "#fff", fontFamily: "'Cormorant Garamond',serif", fontSize: 16 }}>{payload[0].value?.toLocaleString()}</span>
    </div>
  );
};

function StatCard({ label, value, highlight, color }) {
  const c = color || (highlight ? "#e8b84b" : "rgba(255,255,255,0.9)");
  return (
    <div style={{
      backgroundColor: highlight ? "rgba(201,168,76,0.06)" : "rgba(255,255,255,0.025)",
      border: highlight ? "1px solid rgba(201,168,76,0.35)" : "1px solid rgba(255,255,255,0.08)",
      borderRadius: 4, padding: "24px 26px",
      boxShadow: highlight ? "0 0 24px rgba(201,168,76,0.1)" : "none",
      transition: "border-color 0.2s, box-shadow 0.2s",
    }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = highlight ? "rgba(201,168,76,0.55)" : "rgba(255,255,255,0.15)"; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = highlight ? "rgba(201,168,76,0.35)" : "rgba(255,255,255,0.08)"; }}>
      <div style={{ fontSize: "clamp(26px,3vw,42px)", fontWeight: 300, color: c, marginBottom: 8, fontFamily: "'Cormorant Garamond',serif", letterSpacing: "0.02em", textShadow: highlight ? "0 0 24px rgba(201,168,76,0.3)" : "none" }}>
        {value}
      </div>
      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.38)", letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
        {label}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════ */
const ObjectsPage = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [searchQuery,    setSearchQuery]    = useState("");
  const [filterType,     setFilterType]     = useState("ALL");
  const [filterOrbit,    setFilterOrbit]    = useState("ALL");
  const [allObjects,     setAllObjects]     = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [totalCount,     setTotalCount]     = useState(0);
  const [satelliteCount, setSatelliteCount] = useState(0);
  const [debrisCount,    setDebrisCount]    = useState(0);
  const [rocketCount,    setRocketCount]    = useState(0);
  const [showTracked,    setShowTracked]    = useState(false);
  const [trackedObjects, setTrackedObjects] = useState([]);

  useEffect(() => { setTrackedObjects(JSON.parse(localStorage.getItem("trackedObjects") || "[]")); }, []);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("search");
    if (q) { setSearchQuery(q); setShowTracked(false); }
  }, [location.search]);

  useEffect(() => {
    if (showTracked) return;
    setLoading(true);
    if (searchQuery) {
      fetch(`${BASE}/?search=${encodeURIComponent(searchQuery)}&page_size=100`).then(r => r.json())
        .then(d => { setAllObjects(d.results || []); setTotalCount(d.count || 0); setLoading(false); })
        .catch(() => setLoading(false));
      return;
    }
    Promise.all([
      fetch(`${BASE}/?page_size=1`).then(r => r.json()),
      fetch(`${BASE}/?search=STARLINK&page_size=40`).then(r => r.json()),
      fetch(`${BASE}/?search=ISS&page_size=5`).then(r => r.json()),
      fetch(`${BASE}/?search=ONEWEB&page_size=10`).then(r => r.json()),
      fetch(`${BASE}/?search=DEB&page_size=30`).then(r => r.json()),
      fetch(`${BASE}/?search=R%2FB&page_size=20`).then(r => r.json()),
      fetch(`${BASE}/?page_size=20`).then(r => r.json()),
    ]).then(([total, ...rest]) => {
      setAllObjects(dedupe(rest.flatMap(d => d.results || [])));
      setTotalCount(total.count || 0);
      setLoading(false);
    }).catch(() => setLoading(false));
    fetch(`${BASE}/?search=STARLINK&page_size=1`).then(r=>r.json()).then(d=>setSatelliteCount(d.count||0)).catch(()=>{});
    fetch(`${BASE}/?search=DEB&page_size=1`).then(r=>r.json()).then(d=>setDebrisCount(d.count||0)).catch(()=>{});
    fetch(`${BASE}/?search=R%2FB&page_size=1`).then(r=>r.json()).then(d=>setRocketCount(d.count||0)).catch(()=>{});
  }, [searchQuery, showTracked]);

  const filteredObjects = allObjects.filter(obj => {
    const t = (obj.object_type||"").toUpperCase(), name = (obj.name||"").toUpperCase(), orbit = getOrbit(obj.apogee);
    const matchType = filterType === "ALL" ||
      (filterType === "SATELLITE"   && (t==="PAYLOAD" || name.includes("STARLINK") || name.includes("ISS") || name.includes("ONEWEB"))) ||
      (filterType === "DEBRIS"      && (t==="DEBRIS"  || name.includes("DEB"))) ||
      (filterType === "ROCKET BODY" && (t==="ROCKET BODY" || name.includes("R/B")));
    return matchType && (filterOrbit === "ALL" || orbit === filterOrbit);
  });

  const exportCSV = () => {
    const list = showTracked ? trackedObjects : filteredObjects;
    const rows = ["NORAD ID,Name,Type,Orbit,Altitude,Velocity,Inclination,Status",
      ...list.map(o => showTracked
        ? `${o.id},${o.name},${o.type},${getOrbit(o.altitude)},${o.altitude} km,${o.velocity} km/s,${o.inc}°,${o.status}`
        : `${o.norad_id||o.id},"${o.name}",${getTypeLabel(o.object_type)},${getOrbit(o.apogee)},${o.apogee||""} km,${getVelocityFromTLE(o)},${o.inclination?.toFixed(1)||""}°,${o.is_active?"ACTIVE":"INACTIVE"}`)
    ].join("\n");
    Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([rows],{type:"text/csv"})), download:"objects.csv" }).click();
  };

  /* ── Chart data — all colored, no grey ── */
  const pieData = [
    { name: "Satellites",    value: satelliteCount || 6431,  color: "#22c55e" },
    { name: "Debris",        value: debrisCount    || 20000, color: "#f59e0b" },
    { name: "Rocket Bodies", value: rocketCount    || 2847,  color: "#60a5fa" },
    { name: "Unknown",       value: 3458,                    color: "#a78bfa" },
  ];

  /* Colored bars per orbit */
  const orbitData = [
    { orbit: "LEO", count: 26500, fill: "#00E5FF" },
    { orbit: "MEO", count: 4200,  fill: "#60a5fa" },
    { orbit: "GEO", count: 2800,  fill: "#a78bfa" },
    { orbit: "HEO", count: 1392,  fill: "#f472b6" },
  ];

  const navTabs = [
    { name: "Dashboard",  path: "/tracking"   },
    { name: "Objects",    path: "/objects"    },
    { name: "Collisions", path: "/collisions" },
    { name: "Maneuvers",  path: "/maneuvers"  },
    { name: "Analytics",  path: "/analytics"  },
  ];

  const displayList = showTracked ? trackedObjects : filteredObjects;

  const card = { backgroundColor: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 4 };
  const th   = { textAlign:"left", padding:"12px 16px", fontSize:10, color:"rgba(255,255,255,0.38)", letterSpacing:"0.2em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300, whiteSpace:"nowrap", borderBottom:"1px solid rgba(255,255,255,0.07)" };

  return (
    <div style={{ backgroundColor: "#000", minHeight: "100vh", color: "#fff", fontFamily: "'Jost',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(201,168,76,0.2); border-radius: 2px; }
        input::placeholder { color: rgba(255,255,255,0.22); }
        .obj-row { transition: background 0.15s; }
        .obj-row:hover { background: rgba(255,255,255,0.03) !important; }
        .glow-btn {
          transition: all 0.22s ease;
        }
        .glow-btn:hover {
          box-shadow: 0 0 18px rgba(201,168,76,0.25) !important;
          border-color: rgba(201,168,76,0.5) !important;
          color: #e8b84b !important;
        }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ background:"rgba(0,0,0,0.82)", borderBottom:"1px solid rgba(255,255,255,0.06)", position:"sticky", top:0, zIndex:50, backdropFilter:"blur(18px)", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 42px", height:82 }}>

        <div onClick={() => navigate("/")} style={{ cursor:"pointer", color:"rgba(255,255,255,0.55)", fontSize:14, fontWeight:500, letterSpacing:"0.18em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", transition:"opacity 0.25s ease" }}
        onMouseEnter={e => e.currentTarget.style.opacity = "0.7"}
        onMouseLeave={e => e.currentTarget.style.opacity = "1"}>
        Space Debris Tracker
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:42 }}>

          {navTabs.map(tab => {
            const active = tab.name === "Objects";
            return (
              <button
                key={tab.name}
                onClick={() => navigate(tab.path)}
                style={{ background:"none", border:"none", cursor:"pointer", padding:0, paddingBottom:8, color:"#fff", borderBottom:active ? "1px solid rgba(255,255,255,0.75)" : "1px solid transparent", fontSize:12, fontWeight:active ? 500 : 400, letterSpacing:"0.16em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", transition:"all 0.25s ease", opacity:active ? 1 : 0.7 }}
                onMouseEnter={e => e.currentTarget.style.opacity = "1"}
                onMouseLeave={e => e.currentTarget.style.opacity = active ? "1" : "0.7"}
              >
                {tab.name}
              </button>
            );
          })}

          <button
            onClick={() => navigate("/help")}
            style={{ background:"none", border:"none", cursor:"pointer", padding:0, color:"#fff", fontSize:12, fontWeight:400, letterSpacing:"0.16em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", transition:"all 0.25s ease", opacity:0.7 }}
            onMouseEnter={e => e.currentTarget.style.opacity = "1"}
            onMouseLeave={e => e.currentTarget.style.opacity = "0.7"}
          >
            Help
          </button>

        </div>

      </nav>

      {/* ── PAGE HEADER ── */}
      <div style={{ padding: "72px 40px 44px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
          <div style={{ width: 28, height: 1, background: "rgba(255,255,255,0.25)" }} />
          <span style={{ color: "rgba(255,255,255,0.38)", fontSize: 10, letterSpacing: "0.32em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>
            Orbital Awareness Platform
          </span>
        </div>
        <h1 style={{ fontSize: "clamp(40px,5vw,72px)", fontWeight: 300, lineHeight: 1.04, letterSpacing: "-0.02em", color: "#fff", fontFamily: "'Cormorant Garamond',serif", marginBottom: 16 }}>
          Object{" "}
          <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.52)", fontWeight: 300 }}>Catalog</em>
        </h1>
        <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 15, lineHeight: 1.85, fontFamily: "'Jost',sans-serif", fontWeight: 300, maxWidth: 540 }}>
          Browse and filter all tracked orbital objects — satellites, debris, and rocket bodies — derived from Space-Track TLE datasets.
        </p>
      </div>

      <div style={{ padding: "36px 40px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* ── STAT CARDS ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
          <StatCard label="Total Objects"     value={totalCount.toLocaleString()} />
          <StatCard label="Active Satellites" value={satelliteCount.toLocaleString()} color="#22c55e" />
          <StatCard label="Debris Pieces"     value={debrisCount.toLocaleString()}    color="#f59e0b" />
          <StatCard label="Tracked by You"    value={trackedObjects.length.toString()} highlight />
        </div>

        {/* ── CHARTS ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

          {/* Pie chart */}
          <div style={{ ...card, padding: "32px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <div style={{ width: 20, height: 1, background: "rgba(255,255,255,0.18)" }} />
              <span style={{ color: "rgba(255,255,255,0.38)", fontSize: 10, letterSpacing: "0.28em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>Object Types</span>
            </div>
            <h3 style={{ color: "rgba(255,255,255,0.88)", fontSize: 22, fontWeight: 300, fontFamily: "'Cormorant Garamond',serif", marginBottom: 24 }}>
              Catalog <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.5)" }}>Breakdown</em>
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={78} paddingAngle={2} dataKey="value">
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
                {pieData.map(d => (
                  <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 1, backgroundColor: d.color, flexShrink: 0, boxShadow: `0 0 8px ${d.color}80` }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.38)", letterSpacing: "0.14em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase", marginBottom: 1 }}>{d.name}</div>
                      <div style={{ fontSize: 16, fontWeight: 300, color: d.color, fontFamily: "'Cormorant Garamond',serif" }}>{d.value.toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bar chart — each bar colored */}
          <div style={{ ...card, padding: "32px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <div style={{ width: 20, height: 1, background: "rgba(255,255,255,0.18)" }} />
              <span style={{ color: "rgba(255,255,255,0.38)", fontSize: 10, letterSpacing: "0.28em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>Orbit Distribution</span>
            </div>
            <h3 style={{ color: "rgba(255,255,255,0.88)", fontSize: 22, fontWeight: 300, fontFamily: "'Cormorant Garamond',serif", marginBottom: 24 }}>
              Objects by <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.5)" }}>Altitude Band</em>
            </h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={orbitData} barCategoryGap="35%">
                <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="orbit" stroke="rgba(255,255,255,0.1)"
                  tick={{ fontSize: 11, fontFamily: "'Jost',sans-serif", fill: "rgba(255,255,255,0.55)", letterSpacing: "0.12em" }}
                  axisLine={false} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.1)"
                  tick={{ fontSize: 10, fontFamily: "'Jost',sans-serif", fill: "rgba(255,255,255,0.35)" }}
                  axisLine={false} tickLine={false} width={44} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[3,3,0,0]}>
                  {orbitData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            {/* Orbit legend */}
            <div style={{ display: "flex", gap: 20, marginTop: 16, flexWrap: "wrap" }}>
              {orbitData.map(d => (
                <div key={d.orbit} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: d.fill, boxShadow: `0 0 8px ${d.fill}60` }} />
                  <span style={{ fontSize: 10, color: d.fill, fontFamily: "'Jost',sans-serif", fontWeight: 400, letterSpacing: "0.08em" }}>{d.orbit}</span>
                  <span style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{d.count.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── CONTROLS ── */}
        <div style={{ ...card, padding: "22px 26px" }}>

          {/* Toggle */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: showTracked ? 0 : 20, paddingBottom: showTracked ? 0 : 20, borderBottom: showTracked ? "none" : "1px solid rgba(255,255,255,0.06)" }}>
            {[
              { label: "All Catalog",                           active: !showTracked, onClick: () => setShowTracked(false) },
              { label: `My Tracked (${trackedObjects.length})`, active:  showTracked, onClick: () => setShowTracked(true)  },
            ].map(btn => (
              <button key={btn.label} onClick={btn.onClick} className="glow-btn" style={{
                background:    btn.active ? "rgba(255,255,255,0.06)" : "transparent",
                color:         btn.active ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.42)",
                border:        btn.active ? "1px solid rgba(255,255,255,0.22)" : "1px solid rgba(255,255,255,0.08)",
                padding:       "9px 20px", fontSize: 12, fontWeight: 300,
                letterSpacing: "0.16em", cursor: "pointer",
                fontFamily:    "'Jost',sans-serif", textTransform: "uppercase",
              }}>
                {btn.label}
              </button>
            ))}
            {showTracked && trackedObjects.length > 0 && (
              <button onClick={() => { localStorage.removeItem("trackedObjects"); setTrackedObjects([]); }} style={{
                background: "transparent", border: "1px solid rgba(239,68,68,0.25)",
                color: "rgba(239,68,68,0.7)", padding: "9px 16px",
                fontSize: 11, fontWeight: 300, cursor: "pointer",
                fontFamily: "'Jost',sans-serif", letterSpacing: "0.16em", textTransform: "uppercase", transition: "all 0.2s",
              }}
              onMouseEnter={e => { e.currentTarget.style.color = "#ef4444"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.5)"; }}
              onMouseLeave={e => { e.currentTarget.style.color = "rgba(239,68,68,0.7)"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.25)"; }}>
                Clear All
              </button>
            )}
          </div>

          {/* Search + filters */}
          {!showTracked && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <div style={{ flex: 1, minWidth: 220, position: "relative" }}>
                <FaSearch style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.28)", fontSize: 11 }} />
                <input type="text" placeholder="Search by NORAD ID or name..." value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{
                    width: "100%", backgroundColor: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "rgba(255,255,255,0.88)", padding: "10px 14px 10px 36px",
                    fontSize: 12, fontFamily: "'Jost',sans-serif", fontWeight: 300,
                    outline: "none", letterSpacing: "0.03em", transition: "border-color 0.2s",
                  }}
                  onFocus={e => e.target.style.borderColor = "rgba(255,255,255,0.3)"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"} />
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                {["ALL","SATELLITE","DEBRIS","ROCKET BODY"].map(t => (
                  <FilterBtn key={t} label={t} active={filterType === t} onClick={() => setFilterType(t)} />
                ))}
                <div style={{ width: 1, height: 16, backgroundColor: "rgba(255,255,255,0.1)" }} />
                {["ALL","LEO","MEO","GEO","HEO"].map(o => (
                  <FilterBtn key={o} label={o} active={filterOrbit === o} onClick={() => setFilterOrbit(o)}/>
                ))}
                <button onClick={exportCSV} className="glow-btn" style={{
                  background: "transparent", border: "1px solid rgba(255,255,255,0.1)",
                  color: "rgba(255,255,255,0.48)", padding: "7px 16px",
                  fontSize: 11, fontWeight: 300, letterSpacing: "0.14em",
                  cursor: "pointer", fontFamily: "'Jost',sans-serif", textTransform: "uppercase",
                  display: "flex", alignItems: "center", gap: 6,
                }}>
                  <FaDownload size={10} /> Export
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── TABLE ── */}
        <div style={{ ...card, padding: "28px 32px" }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 8 }}>
            <div>
              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 10, letterSpacing: "0.28em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase", marginBottom: 6 }}>
                {showTracked ? "My Tracked" : "Catalog"}
              </p>
              <h2 style={{ fontSize: 26, fontWeight: 300, fontFamily: "'Cormorant Garamond',serif", color: "rgba(255,255,255,0.88)", margin: 0, letterSpacing: "-0.01em" }}>
                {showTracked ? "Tracked Objects" : "All Objects"}{" "}
                <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.38)", fontSize: 20 }}>({displayList.length})</em>
              </h2>
            </div>
            {loading && !showTracked && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 14, height: 14, border: "1px solid rgba(255,255,255,0.1)", borderTopColor: "rgba(255,255,255,0.55)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                <span style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", letterSpacing: "0.18em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>Loading</span>
              </div>
            )}
          </div>

          {/* Empty state */}
          {showTracked && trackedObjects.length === 0 && (
            <div style={{ padding: "80px 0", textAlign: "center" }}>
              <div style={{ width: 52, height: 52, border: "1px solid rgba(255,255,255,0.08)", borderRadius: "50%", margin: "0 auto 20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <FaSatellite style={{ fontSize: 22, color: "rgba(255,255,255,0.15)" }} />
              </div>
              <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, letterSpacing: "0.28em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase", marginBottom: 12 }}>
                No tracked objects yet
              </p>
              <p style={{ color: "rgba(255,255,255,0.22)", fontSize: 14, fontFamily: "'Jost',sans-serif", fontWeight: 300, marginBottom: 28 }}>
                Click on any satellite on the Dashboard globe to begin tracking
              </p>
              <button onClick={() => navigate("/tracking")} className="glow-btn" style={{
                background: "transparent", color: "rgba(255,255,255,0.62)",
                border: "1px solid rgba(255,255,255,0.18)",
                padding: "13px 36px", fontSize: 11, fontWeight: 300,
                letterSpacing: "0.2em", cursor: "pointer",
                fontFamily: "'Jost',sans-serif", textTransform: "uppercase",
              }}>
                Go to Dashboard →
              </button>
            </div>
          )}

          {displayList.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 750 }}>
                <thead>
                  <tr>
                    {(showTracked
                      ? ["ID","Name","Type","Altitude","Velocity","Inc","Risk","Tracked At",""]
                      : ["NORAD ID","Name","Type","Orbit","Altitude","Velocity","Inc","Apogee","Perigee","Status",""]
                    ).map((h,i) => <th key={i} style={th}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {showTracked ? trackedObjects.map((obj,i) => {
                    const rc = getStatusColor(obj.risk||"low");
                    const tc = getTypeColor((obj.type||"").toUpperCase().includes("PAYLOAD")?"PAYLOAD":(obj.type||"").toUpperCase().includes("DEBRIS")?"DEBRIS":(obj.type||"").toUpperCase().includes("ROCKET")?"ROCKET BODY":"");
                    return (
                      <tr key={obj.id||i} className="obj-row" style={{ borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                        <td style={{ padding:"12px 16px", fontSize:11, color:"rgba(255,255,255,0.45)", fontFamily:"monospace" }}>{obj.id}</td>
                        <td style={{ padding:"12px 16px", fontSize:14, color:"rgba(255,255,255,0.88)", fontFamily:"'Cormorant Garamond',serif", fontWeight:300, maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{obj.name}</td>
                        <td style={{ padding:"12px 16px" }}><Badge label={getTypeLabel(obj.type)} colors={tc}/></td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.55)", fontFamily:"monospace" }}>{obj.altitude!=="—"?`${obj.altitude} km`:"—"}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.55)", fontFamily:"monospace" }}>{obj.velocity!=="—"?`${obj.velocity} km/s`:"—"}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.55)", fontFamily:"monospace" }}>{obj.inc!=="—"?`${obj.inc}°`:"—"}</td>
                        <td style={{ padding:"12px 16px" }}><Badge label={(obj.risk||"low").toUpperCase()} colors={rc}/></td>
                        <td style={{ padding:"12px 16px", fontSize:11, color:"rgba(255,255,255,0.28)", fontFamily:"monospace" }}>{obj.trackedAt?new Date(obj.trackedAt).toLocaleString():"—"}</td>
                        <td style={{ padding:"12px 16px" }}>
                          <button onClick={()=>navigate(`/tracking?search=${encodeURIComponent(obj.name||String(obj.id))}`)}
                            style={{ background:"none", border:"none", color:"rgba(255,255,255,0.35)", fontSize:10, fontWeight:300, letterSpacing:"0.16em", cursor:"pointer", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", transition:"color 0.2s" }}
                            onMouseEnter={e=>e.currentTarget.style.color="#fff"}
                            onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.35)"}>View →</button>
                        </td>
                      </tr>
                    );
                  }) : filteredObjects.slice(0,100).map((obj,i) => {
                    const orbit  = getOrbit(obj.apogee);
                    const vel    = getVelocityFromTLE(obj);
                    const inc    = obj.inclination?`${parseFloat(obj.inclination).toFixed(1)}°`:"—";
                    const status = obj.is_active?"ACTIVE":obj.decay_date?"DECAYING":"INACTIVE";
                    const tc = getTypeColor(obj.object_type);
                    const sc = getStatusColor(status);
                    const oc = getOrbitColor(orbit);
                    return (
                      <tr key={obj.norad_id||obj.id||i} className="obj-row" style={{ borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                        <td style={{ padding:"12px 16px", fontSize:11, color:"rgba(255,255,255,0.42)", fontFamily:"monospace" }}>{obj.norad_id||obj.id||"—"}</td>
                        <td style={{ padding:"12px 16px", fontSize:14, color:"rgba(255,255,255,0.88)", fontFamily:"'Cormorant Garamond',serif", fontWeight:300, maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{obj.name||"—"}</td>
                        <td style={{ padding:"12px 16px" }}><Badge label={getTypeLabel(obj.object_type)} colors={tc}/></td>
                        <td style={{ padding:"12px 16px", fontSize:12, fontWeight:500, color:oc, fontFamily:"'Jost',sans-serif", letterSpacing:"0.06em", textShadow:`0 0 10px ${oc}60` }}>{orbit}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.52)", fontFamily:"monospace" }}>{obj.apogee?`${obj.apogee} km`:"—"}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.52)", fontFamily:"monospace" }}>{vel}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.52)", fontFamily:"monospace" }}>{inc}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.35)", fontFamily:"monospace" }}>{obj.apogee?`${obj.apogee} km`:"—"}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.35)", fontFamily:"monospace" }}>{obj.perigee?`${obj.perigee} km`:"—"}</td>
                        <td style={{ padding:"12px 16px" }}><Badge label={status} colors={sc}/></td>
                        <td style={{ padding:"12px 16px" }}>
                          <button onClick={()=>navigate(`/tracking?search=${encodeURIComponent(obj.name||String(obj.norad_id))}`)}
                            style={{ background:"none", border:"none", color:"rgba(255,255,255,0.35)", fontSize:10, fontWeight:300, letterSpacing:"0.16em", cursor:"pointer", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", transition:"color 0.2s" }}
                            onMouseEnter={e=>e.currentTarget.style.color="#fff"}
                            onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.35)"}>View →</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── FOOTER ── */}
        <div style={{ height: 1, background: "rgba(255,255,255,0.05)" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 28, flexWrap: "wrap", gap: 12 }}>
          <p style={{ color: "rgba(255,255,255,0.12)", fontSize: 10, letterSpacing: "0.2em", fontFamily: "'Jost',sans-serif", fontWeight: 300, textTransform: "uppercase" }}>
            Space Debris Tracker · Data: Space-Track.org · NASA ODPO
          </p>
          <button onClick={() => navigate("/")} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.22)", cursor: "pointer", fontFamily: "'Jost',sans-serif", fontSize: 12, letterSpacing: "0.1em", transition: "color 0.2s", fontWeight: 300 }}
            onMouseEnter={e => e.currentTarget.style.color = "rgba(255,255,255,0.65)"}
            onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.22)"}>
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default ObjectsPage;