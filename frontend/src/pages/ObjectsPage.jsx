import { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaSatellite, FaSearch, FaDownload, FaSort, FaSortUp, FaSortDown } from "react-icons/fa";
import * as satelliteJs from "satellite.js";
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

/* ── THEME — matches TrackingDashboard exactly ── */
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
  if (t === "PAYLOAD")     return { color:"#22c55e", bg:"rgba(34,197,94,0.1)",   border:"rgba(34,197,94,0.3)"   };
  if (t === "DEBRIS")      return { color:"#f59e0b", bg:"rgba(245,158,11,0.1)",  border:"rgba(245,158,11,0.3)"  };
  if (t === "ROCKET BODY") return { color:"#60a5fa", bg:"rgba(96,165,250,0.1)",  border:"rgba(96,165,250,0.3)"  };
  return                          { color:"#a78bfa", bg:"rgba(167,139,250,0.1)", border:"rgba(167,139,250,0.3)" };
}

function getStatusColor(s) {
  const v = (s || "").toUpperCase();
  if (v === "ACTIVE")   return { color:"#22c55e", bg:"rgba(34,197,94,0.1)",   border:"rgba(34,197,94,0.3)"   };
  if (v === "DECAYING") return { color:"#ef4444", bg:"rgba(239,68,68,0.1)",   border:"rgba(239,68,68,0.3)"   };
  if (v === "HIGH")     return { color:"#ef4444", bg:"rgba(239,68,68,0.1)",   border:"rgba(239,68,68,0.3)"   };
  if (v === "MEDIUM")   return { color:"#f59e0b", bg:"rgba(245,158,11,0.1)",  border:"rgba(245,158,11,0.3)"  };
  return                       { color:"#a78bfa", bg:"rgba(167,139,250,0.1)", border:"rgba(167,139,250,0.3)" };
}

const ORBIT_COLORS = { LEO:"#00E5FF", MEO:"#60a5fa", GEO:"#a78bfa", HEO:"#f472b6" };
function getOrbitColor(orbit) { return ORBIT_COLORS[orbit] || "#e8d5b7"; }

function Badge({ label, colors }) {
  return (
    <span style={{ color:colors.color, backgroundColor:colors.bg, border:`1px solid ${colors.border}`, padding:"3px 10px", fontSize:10, fontWeight:400, letterSpacing:"0.08em", whiteSpace:"nowrap", fontFamily:"'Jost',sans-serif" }}>
      {label}
    </span>
  );
}

function FilterBtn({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      background:    active ? "rgba(201,168,76,0.1)"          : "transparent",
      color:         active ? "#e8b84b"                        : "rgba(255,255,255,0.5)",
      border:        active ? "1px solid rgba(201,168,76,0.5)" : "1px solid rgba(255,255,255,0.1)",
      boxShadow:     active ? "0 0 16px rgba(201,168,76,0.2), inset 0 0 12px rgba(201,168,76,0.05)" : "none",
      padding:"7px 16px", fontSize:11, fontWeight:300,
      letterSpacing:"0.14em", cursor:"pointer",
      fontFamily:"'Jost',sans-serif", whiteSpace:"nowrap",
      textTransform:"uppercase", transition:"all 0.2s ease",
    }}
    onMouseEnter={e => { if (!active) { e.currentTarget.style.color="rgba(255,255,255,0.82)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.22)"; }}}
    onMouseLeave={e => { if (!active) { e.currentTarget.style.color="rgba(255,255,255,0.5)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"; }}}>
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
    <div style={{ backgroundColor:"#080604", border:"1px solid rgba(255,255,255,0.12)", padding:"10px 16px", fontFamily:"'Jost',sans-serif", fontSize:11 }}>
      <span style={{ color:"rgba(255,255,255,0.45)" }}>{payload[0].name || payload[0].dataKey}: </span>
      <span style={{ color:"#fff", fontFamily:"'Cormorant Garamond',serif", fontSize:16 }}>{payload[0].value?.toLocaleString()}</span>
    </div>
  );
};

function StatCard({ label, value, highlight, color }) {
  const c = color || (highlight ? "#e8b84b" : "rgba(255,255,255,0.9)");
  return (
    <div style={{
      backgroundColor: highlight ? "rgba(201,168,76,0.06)" : "rgba(255,255,255,0.025)",
      border: highlight ? "1px solid rgba(201,168,76,0.35)" : "1px solid rgba(255,255,255,0.08)",
      borderRadius:4, padding:"24px 26px",
      boxShadow: highlight ? "0 0 24px rgba(201,168,76,0.1)" : "none",
      transition:"border-color 0.2s, box-shadow 0.2s",
    }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = highlight ? "rgba(201,168,76,0.55)" : "rgba(255,255,255,0.15)"; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = highlight ? "rgba(201,168,76,0.35)" : "rgba(255,255,255,0.08)"; }}>
      <div style={{ fontSize:"clamp(26px,3vw,42px)", fontWeight:300, color:c, marginBottom:8, fontFamily:"'Cormorant Garamond',serif", letterSpacing:"0.02em", textShadow: highlight ? "0 0 24px rgba(201,168,76,0.3)" : "none" }}>
        {value}
      </div>
      <div style={{ fontSize:10, color:"rgba(255,255,255,0.38)", letterSpacing:"0.2em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>
        {label}
      </div>
    </div>
  );
}

/* ── ORBIT TOOLTIP ── */
const ORBIT_INFO = {
  LEO: { full:"Low Earth Orbit", alt:"160 – 2,000 km", desc:"Most satellites and debris. Home to ISS, Starlink, and the majority of tracked objects. Highest conjunction risk due to density." },
  MEO: { full:"Medium Earth Orbit", alt:"2,000 – 35,786 km", desc:"GPS, Galileo, and navigation satellites operate here. Less congested but objects have long orbital lifetimes." },
  GEO: { full:"Geostationary Orbit", alt:"~35,786 km", desc:"Communications and weather satellites in a fixed position relative to Earth. Objects here stay for decades." },
  HEO: { full:"High Earth Orbit", alt:"> 35,786 km", desc:"Highly elliptical orbits used for scientific and surveillance missions. Objects can travel between LEO and deep space." },
};

function OrbitBadge({ orbit }) {
  const [show, setShow] = useState(false);
  const color = getOrbitColor(orbit);
  const info  = ORBIT_INFO[orbit] || {};
  return (
    <span style={{ position:"relative", display:"inline-flex", alignItems:"center", gap:4 }}
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <span style={{ fontSize:12, fontWeight:500, color, fontFamily:"'Jost',sans-serif", letterSpacing:"0.06em", textShadow:`0 0 10px ${color}60`, cursor:"help" }}>{orbit}</span>
      {show && (
        <div style={{ position:"absolute", bottom:"calc(100% + 8px)", left:0, backgroundColor:"#080604", border:"1px solid rgba(201,168,76,0.22)", padding:"12px 16px", width:240, zIndex:100, fontSize:11, color:"rgba(255,255,255,0.52)", fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.7, pointerEvents:"none", boxShadow:"0 4px 20px rgba(0,0,0,0.8)" }}>
          <div style={{ fontSize:12, color:"rgba(255,255,255,0.88)", fontFamily:"'Jost',sans-serif", fontWeight:400, marginBottom:2 }}>{info.full}</div>
          <div style={{ fontSize:10, color, marginBottom:6, fontFamily:"'Jost',sans-serif" }}>{info.alt}</div>
          <div>{info.desc}</div>
        </div>
      )}
    </span>
  );
}

/* ── OBJECT DETAIL MODAL ── */
function ObjectModal({ obj, onClose, navigate }) {
  if (!obj) return null;
  const orbit  = getOrbit(obj.apogee || obj.altitude);
  const vel    = getVelocityFromTLE(obj) || obj.velocity || "—";
  const status = obj.is_active ? "ACTIVE" : obj.decay_date ? "DECAYING" : obj.status || "INACTIVE";
  const tc     = getTypeColor(obj.object_type || obj.type || "");
  const sc     = getStatusColor(status);
  const oc     = getOrbitColor(orbit);

  const fields = [
    { label:"NORAD ID",          value: obj.norad_id || obj.id || "—",                                  tip: null },
    { label:"Object Type",       value: getTypeLabel(obj.object_type || obj.type || ""),                 tip: null },
    { label:"Orbit Type",        value: orbit,                                                            tip: ORBIT_INFO[orbit]?.desc },
    { label:"Altitude (Apogee)", value: obj.apogee ? `${obj.apogee} km` : obj.altitude ? `${obj.altitude} km` : "—", tip:"Highest point in the object's elliptical orbit above Earth's surface." },
    { label:"Altitude (Perigee)",value: obj.perigee ? `${obj.perigee} km` : "—",                        tip:"Lowest point in the orbit — where atmospheric drag is greatest." },
    { label:"Orbital Velocity",  value: vel,                                                              tip:"Speed of the object in orbit. LEO objects travel at ~7-8 km/s — fast enough to circle Earth in 90 minutes." },
    { label:"Inclination",       value: obj.inclination ? `${parseFloat(obj.inclination).toFixed(1)}°` : obj.inc ? `${obj.inc}°` : "—", tip:"Angle of the orbit relative to Earth's equator. 0° = equatorial, 90° = polar orbit." },
    { label:"Status",            value: status,                                                           tip: null },
  ];

  return (
    <div style={{ position:"fixed", inset:0, zIndex:60, display:"flex", alignItems:"center", justifyContent:"center", backgroundColor:"rgba(0,0,0,0.88)", backdropFilter:"blur(8px)" }}
      onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ backgroundColor:"#050402", border:"1px solid rgba(201,168,76,0.22)", boxShadow:"0 0 60px rgba(201,168,76,0.1)", padding:28, width:"100%", maxWidth:480, margin:"0 16px", maxHeight:"90vh", overflowY:"auto" }}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:20, paddingBottom:16, borderBottom:"1px solid rgba(201,168,76,0.15)" }}>
          <div>
            <div style={{ fontFamily:"'Cormorant Garamond',serif", color:"rgba(255,255,255,0.88)", fontSize:22, fontWeight:300, marginBottom:4 }}>{obj.name || "Unknown Object"}</div>
            <div style={{ color:"rgba(255,255,255,0.3)", fontSize:10, fontFamily:"'Jost',sans-serif", fontWeight:300, letterSpacing:"0.18em", textTransform:"uppercase" }}>Orbital Object Profile</div>
          </div>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.3)", fontSize:18, cursor:"pointer", transition:"color 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.color="#e8b84b"}
            onMouseLeave={e => e.currentTarget.style.color="rgba(255,255,255,0.3)"}>✕</button>
        </div>

        <div style={{ backgroundColor:`${oc}15`, border:`1px solid ${oc}40`, padding:"12px 16px", marginBottom:18, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ color:oc, fontSize:18, fontFamily:"'Cormorant Garamond',serif", fontWeight:300 }}>{ORBIT_INFO[orbit]?.full || orbit}</span>
          <span style={{ color:"rgba(255,255,255,0.45)", fontSize:11, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{ORBIT_INFO[orbit]?.alt}</span>
        </div>

        <div style={{ marginBottom:20 }}>
          {fields.map(({ label, value, tip }) => (
            <div key={label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
              <span style={{ fontSize:10, color:"rgba(255,255,255,0.38)", letterSpacing:"0.14em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>
                {label}
                {tip && <span title={tip} style={{ marginLeft:4, fontSize:9, color:"rgba(255,255,255,0.2)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:"50%", width:11, height:11, display:"inline-flex", alignItems:"center", justifyContent:"center", cursor:"help" }}>?</span>}
              </span>
              <span style={{ fontSize:13, color:"rgba(255,255,255,0.88)", fontFamily:"'Cormorant Garamond',serif", fontWeight:300 }}>{value}</span>
            </div>
          ))}
        </div>

        <div style={{ backgroundColor:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:4, padding:"12px 16px", marginBottom:18, fontSize:11, color:"rgba(255,255,255,0.38)", fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.7 }}>
          {ORBIT_INFO[orbit]?.desc}
        </div>

        <button onClick={() => { navigate(`/tracking?search=${encodeURIComponent(obj.name||String(obj.norad_id||obj.id))}`); onClose(); }}
          style={{ width:"100%", padding:"12px", borderRadius:2, fontSize:13, fontWeight:300, letterSpacing:"0.18em", textTransform:"uppercase", cursor:"pointer", fontFamily:"'Jost',sans-serif", transition:"all 0.22s", background:"rgba(201,168,76,0.06)", color:"rgba(255,255,255,0.88)", border:"1px solid rgba(201,168,76,0.22)", boxShadow:"0 0 12px rgba(201,168,76,0.1)" }}
          onMouseEnter={e => { e.currentTarget.style.boxShadow="0 0 22px rgba(201,168,76,0.25)"; e.currentTarget.style.borderColor="rgba(201,168,76,0.5)"; }}
          onMouseLeave={e => { e.currentTarget.style.boxShadow="0 0 12px rgba(201,168,76,0.1)"; e.currentTarget.style.borderColor="rgba(201,168,76,0.22)"; }}>
          Track on Globe →
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════ */
const ObjectsPage = () => {
  const navigate  = useNavigate();
  const location  = useLocation();

  /* ── SIDEBAR STATE — matches TrackingDashboard ── */
  const [sidebarOpen,      setSidebarOpen]      = useState(false);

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
  const [selectedObj,    setSelectedObj]    = useState(null);
  const [sortKey,        setSortKey]        = useState(null);
  const [sortDir,        setSortDir]        = useState("asc");
  const [page,           setPage]           = useState(1);
  const PAGE_SIZE = 25;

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

  const sortedObjects = useMemo(() => {
    if (!sortKey) return filteredObjects;
    return [...filteredObjects].sort((a, b) => {
      let av, bv;
      if (sortKey === "name")        { av = (a.name||"").toLowerCase();     bv = (b.name||"").toLowerCase(); }
      else if (sortKey === "orbit")  { av = getOrbit(a.apogee);              bv = getOrbit(b.apogee); }
      else if (sortKey === "alt")    { av = parseFloat(a.apogee)||0;         bv = parseFloat(b.apogee)||0; }
      else if (sortKey === "status") { av = a.is_active?"ACTIVE":"INACTIVE"; bv = b.is_active?"ACTIVE":"INACTIVE"; }
      else                           { av = a[sortKey]||"";                  bv = b[sortKey]||""; }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ?  1 : -1;
      return 0;
    });
  }, [filteredObjects, sortKey, sortDir]);

  const totalPages   = Math.ceil(sortedObjects.length / PAGE_SIZE);
  const pagedObjects = sortedObjects.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
    setPage(1);
  };

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return <FaSort style={{ fontSize:8, opacity:0.3, marginLeft:3 }} />;
    return sortDir === "asc"
      ? <FaSortUp   style={{ fontSize:8, color:"#e8b84b", marginLeft:3 }} />
      : <FaSortDown style={{ fontSize:8, color:"#e8b84b", marginLeft:3 }} />;
  };

  const exportCSV = () => {
    const list = showTracked ? trackedObjects : filteredObjects;
    const rows = ["NORAD ID,Name,Type,Orbit,Altitude,Velocity,Inclination,Status",
      ...list.map(o => showTracked
        ? `${o.id},${o.name},${o.type},${getOrbit(o.altitude)},${o.altitude} km,${o.velocity} km/s,${o.inc}°,${o.status}`
        : `${o.norad_id||o.id},"${o.name}",${getTypeLabel(o.object_type)},${getOrbit(o.apogee)},${o.apogee||""} km,${getVelocityFromTLE(o)},${o.inclination?.toFixed(1)||""}°,${o.is_active?"ACTIVE":"INACTIVE"}`)
    ].join("\n");
    Object.assign(document.createElement("a"), { href:URL.createObjectURL(new Blob([rows],{type:"text/csv"})), download:"objects.csv" }).click();
  };

  const pieData = [
    { name:"Satellites",    value:satelliteCount||6431,  color:"#22c55e" },
    { name:"Debris",        value:debrisCount||20000,    color:"#f59e0b" },
    { name:"Rocket Bodies", value:rocketCount||2847,     color:"#60a5fa" },
    { name:"Unknown",       value:3458,                  color:"#a78bfa" },
  ];

  const orbitData = [
    { orbit:"LEO", count:26500, fill:"#00E5FF" },
    { orbit:"MEO", count:4200,  fill:"#60a5fa" },
    { orbit:"GEO", count:2800,  fill:"#a78bfa" },
    { orbit:"HEO", count:1392,  fill:"#f472b6" },
  ];

  const navTabs = [
    { name:"Dashboard",  path:"/tracking"   },
    { name:"Objects",    path:"/objects"    },
    { name:"Collisions", path:"/collisions" },
    { name:"Maneuvers",  path:"/maneuvers"  },
    { name:"Analytics",  path:"/analytics"  },
  ];

  /* ── SIDEBAR SECTIONS — matches TrackingDashboard exactly ── */
  const sidebarAnalysis = [
    {label:"Analytics",  path:"/analytics"},
    {label:"Detection",  path:"/detection"},
    {label:"Prediction", path:"/prediction"},
    {label:"Comparison", path:"/comparison"},
    {label:"Reports",    path:"/reports"},
  ];
  const sidebarQuick = [
    {label:"Homepage",   path:"/"},
    {label:"Awareness",  path:"/awareness"},
    {label:"Dashboard",  path:"/tracking"},
  ];
  const sidebarSupport = [
    {label:"Help", path:"/help"},
  ];

  const currentPath = window.location.pathname;

  const SidebarBtn = ({label, path, isQuick=false}) => {
    const active = currentPath === path;
    return (
      <button
        onClick={() => { navigate(path); setSidebarOpen(false); }}
        style={{
          display:"flex", alignItems:"center", gap:10,
          padding: isQuick ? "10px 20px" : "12px 20px",
          background: active ? "rgba(255,255,255,0.03)" : "transparent",
          border:"none",
          borderLeft: active ? `1px solid ${G.goldBright}` : "1px solid transparent",
          color: active ? G.goldBright : "#fff",
          fontSize:12, fontWeight: active ? 500 : 400,
          letterSpacing:"0.16em", textTransform:"uppercase",
          cursor:"pointer", fontFamily:"'Jost',sans-serif",
          textAlign:"left", width:"100%", transition:"all 0.2s",
        }}
        onMouseEnter={e => { if (!active) { e.currentTarget.style.background="rgba(255,255,255,0.03)"; e.currentTarget.style.borderLeftColor=G.goldBorder; }}}
        onMouseLeave={e => { if (!active) { e.currentTarget.style.background="transparent"; e.currentTarget.style.borderLeftColor="transparent"; }}}>
        {isQuick && <span style={{color:G.textDim}}>→</span>}{label}
      </button>
    );
  };

  // ── NEW: Welcome Tour button styled identically to SidebarBtn (isQuick style) ──
  const WelcomeTourBtn = () => (
    <button
      onClick={() => { resetTour(); setShowTour(true); setSidebarOpen(false); }}
      style={{
        display:"flex", alignItems:"center", gap:10,
        padding:"10px 20px",
        background:"transparent", border:"none",
        borderLeft:"1px solid transparent",
        color:"#fff", fontSize:12, fontWeight:400,
        letterSpacing:"0.16em", textTransform:"uppercase",
        cursor:"pointer", fontFamily:"'Jost',sans-serif",
        textAlign:"left", width:"100%", transition:"all 0.2s",
      }}
      onMouseEnter={e=>{
        e.currentTarget.style.background="rgba(255,255,255,0.03)";
        e.currentTarget.style.borderLeftColor=G.goldBorder;
      }}
      onMouseLeave={e=>{
        e.currentTarget.style.background="transparent";
        e.currentTarget.style.borderLeftColor="transparent";
      }}>
      <span style={{color:G.textDim}}>→</span> Welcome Tour
    </button>
  );


  const displayList = showTracked ? trackedObjects : pagedObjects;
  const card = { backgroundColor:"rgba(255,255,255,0.025)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:4 };
  const th   = { textAlign:"left", padding:"12px 16px", fontSize:10, color:"rgba(255,255,255,0.38)", letterSpacing:"0.2em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300, whiteSpace:"nowrap", borderBottom:"1px solid rgba(255,255,255,0.07)", cursor:"pointer", userSelect:"none" };

  return (
    <div style={{ backgroundColor:"#000", minHeight:"100vh", color:"#fff", fontFamily:"'Jost',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');
        * { box-sizing:border-box; }
        @keyframes spin { to { transform:rotate(360deg); } }
        @keyframes fadeInDown { from{opacity:0;transform:translateY(-12px);}to{opacity:1;transform:translateY(0);} }
        ::-webkit-scrollbar { width:3px; height:3px; }
        ::-webkit-scrollbar-track { background:#000; }
        ::-webkit-scrollbar-thumb { background:rgba(201,168,76,0.2); border-radius:2px; }
        input::placeholder { color:rgba(255,255,255,0.22); }
        .obj-row { transition:background 0.15s; cursor:pointer; }
        .obj-row:hover { background:rgba(255,255,255,0.03) !important; }
        .glow-btn { transition:all 0.22s ease; }
        .glow-btn:hover { box-shadow:0 0 18px rgba(201,168,76,0.25) !important; border-color:rgba(201,168,76,0.5) !important; color:#e8b84b !important; }
        .sort-th:hover { color:rgba(255,255,255,0.7) !important; }
        @media (max-width:768px) {
          .stats-grid { grid-template-columns:1fr 1fr !important; }
          .charts-grid { grid-template-columns:1fr !important; }
          .filters-row { flex-direction:column !important; }
          .nav-tabs { display:none !important; }
          .page-header { padding:40px 20px 28px !important; }
          .page-content { padding:20px !important; }
        }
      `}</style>

      {/* ── NAVBAR — matches TrackingDashboard exactly ── */}
      <nav style={{
        background:"rgba(0,0,0,0.85)", borderBottom:"1px solid rgba(255,255,255,0.05)",
        position:"sticky", top:0, zIndex:50, backdropFilter:"blur(18px)",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"0 46px", height:82, animation:"fadeInDown 0.5s ease",
      }}>
        <div onClick={() => navigate("/")} style={{ cursor:"pointer", color:G.textMid, fontSize:14, fontWeight:500, letterSpacing:"0.18em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", transition:"opacity 0.25s" }}
          onMouseEnter={e => e.currentTarget.style.opacity="0.7"}
          onMouseLeave={e => e.currentTarget.style.opacity="1"}>
          Space Debris Tracker
        </div>

        <div className="nav-tabs" style={{ display:"flex", alignItems:"center", gap:42 }}>
          {navTabs.map(tab => {
            const active = tab.name === "Objects";
            return (
              <button key={tab.name} onClick={() => navigate(tab.path)} style={{
                background:"none", border:"none", cursor:"pointer", padding:0, paddingBottom:8,
                color:"#fff",
                borderBottom: active ? "1px solid rgba(255,255,255,0.7)" : "1px solid transparent",
                fontSize:12, fontWeight: active ? 500 : 400,
                letterSpacing:"0.16em", textTransform:"uppercase",
                fontFamily:"'Jost',sans-serif", transition:"all 0.25s",
                opacity: active ? 1 : 0.72,
              }}
              onMouseEnter={e => e.currentTarget.style.opacity="1"}
              onMouseLeave={e => e.currentTarget.style.opacity = active ? "1" : "0.72"}>
                {tab.name}
              </button>
            );
          })}

          {/* ── HAMBURGER — identical to TrackingDashboard ── */}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            aria-label="Open menu"
            style={{ background:"none", border:"none", cursor:"pointer", display:"flex", flexDirection:"column", gap:5, padding:"6px 4px", opacity: sidebarOpen ? 1 : 0.72, transition:"opacity 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.opacity="1"}
            onMouseLeave={e => e.currentTarget.style.opacity = sidebarOpen ? "1" : "0.72"}>
            <span style={{ display:"block", width:20, height:1, background:"#fff", transition:"transform 0.25s,opacity 0.25s", transform: sidebarOpen ? "translateY(6px) rotate(45deg)" : "none" }}/>
            <span style={{ display:"block", width:20, height:1, background:"#fff", transition:"opacity 0.25s", opacity: sidebarOpen ? 0 : 1 }}/>
            <span style={{ display:"block", width:20, height:1, background:"#fff", transition:"transform 0.25s,opacity 0.25s", transform: sidebarOpen ? "translateY(-6px) rotate(-45deg)" : "none" }}/>
          </button>
        </div>
      </nav>

      {/* ── RIGHT SLIDE-IN SIDEBAR — identical to TrackingDashboard ── */}
      <div
        onClick={() => setSidebarOpen(false)}
        style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", zIndex:48, opacity: sidebarOpen ? 1 : 0, pointerEvents: sidebarOpen ? "auto" : "none", transition:"opacity 0.28s" }}
      />
      <div style={{
        position:"fixed", top:0, right:0, width:300, height:"100vh",
        backgroundColor:"#050402", borderLeft:`1px solid ${G.goldBorder}`,
        zIndex:49,
        transform: sidebarOpen ? "translateX(0)" : "translateX(100%)",
        transition:"transform 0.28s cubic-bezier(0.4,0,0.2,1)",
        display:"flex", flexDirection:"column", overflowY:"auto",
      }}>
        <div style={{ padding:"60px 20px 10px", display:"flex", justifyContent:"flex-end", borderBottom:`1px solid ${G.border}`, flexShrink:0 }}>
          <button onClick={() => setSidebarOpen(false)} style={{ background:"none", border:"none", color:G.textDim, fontSize:16, cursor:"pointer", transition:"color 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.color=G.goldBright}
            onMouseLeave={e => e.currentTarget.style.color=G.textDim}>✕</button>
        </div>

        <div style={{ padding:"20px 20px 8px", fontSize:16, color:G.textDim, letterSpacing:"0.28em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Analysis Tools</div>
        {sidebarAnalysis.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} />)}

        <div style={{ height:1, background:G.border, margin:"12px 20px", flexShrink:0 }} />

        <div style={{ padding:"0 20px 8px", fontSize:16, color:G.textDim, letterSpacing:"0.28em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Quick Access</div>
        {sidebarQuick.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} isQuick />)}

        <div style={{ height:1, background:G.border, margin:"12px 20px", flexShrink:0 }} />

        <div style={{ padding:"0 20px 8px", fontSize:16, color:G.textDim, letterSpacing:"0.28em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Support</div>
        {sidebarSupport.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} isQuick />)}
      </div>

      {/* ── PAGE HEADER ── */}
      <div className="page-header" style={{ padding:"72px 40px 44px", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
        <span style={{ color:"rgba(255,255,255,0.38)", fontSize:13, letterSpacing:"0.32em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>
          Orbital Awareness Platform
        </span>
        <h1 style={{ fontSize:"clamp(40px,5vw,72px)", fontWeight:300, lineHeight:1.04, letterSpacing:"-0.02em", color:"#fff", fontFamily:"'Cormorant Garamond',serif", margin:"14px 0 16px" }}>
          Object{" "}
          <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.52)", fontWeight:300 }}>Catalog</em>
        </h1>
        <p style={{ color:"rgba(255,255,255,0.45)", fontSize:15, lineHeight:1.85, fontFamily:"'Jost',sans-serif", fontWeight:300, maxWidth:540 }}>
          Browse and filter all tracked orbital objects — satellites, debris, and rocket bodies — derived from Space-Track TLE datasets. Click any row to view the full object profile.
        </p>
        <div style={{ marginTop:14, fontSize:11, color:"rgba(255,255,255,0.22)", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>
          Last updated: {new Date().toLocaleDateString("en-GB", { day:"numeric", month:"long", year:"numeric" })} · Source: Space-Track.org / NASA ODPO
        </div>
      </div>

      <div className="page-content" style={{ padding:"36px 40px", display:"flex", flexDirection:"column", gap:24 }}>

        {/* ── STAT CARDS ── */}
        <div className="stats-grid" style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16 }}>
          <StatCard label="Total Objects"     value={totalCount.toLocaleString()} />
          <StatCard label="Active Satellites" value={satelliteCount.toLocaleString()} color="#22c55e" />
          <StatCard label="Debris Pieces"     value={debrisCount.toLocaleString()}    color="#f59e0b" />
          <StatCard label="Tracked by You"    value={trackedObjects.length.toString()} highlight />
        </div>

        {/* ── CHARTS ── */}
        <div className="charts-grid" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
          <div style={{ ...card, padding:"32px" }}>
            <span style={{ color:"rgba(255,255,255,0.38)", fontSize:13, letterSpacing:"0.28em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>Object Types</span>
            <h3 style={{ color:"rgba(255,255,255,0.88)", fontSize:20, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", margin:"8px 0 24px" }}>
              Catalog <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.5)" }}>Breakdown</em>
            </h3>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.28)", fontFamily:"'Jost',sans-serif", fontWeight:300, marginBottom:16, lineHeight:1.6, fontStyle:"italic" }}>
              The orbital catalog consists of active payloads, decommissioned debris, and spent rocket bodies — each with distinct risk profiles.
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:24, flexWrap:"wrap" }}>
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={78} paddingAngle={2} dataKey="value">
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display:"flex", flexDirection:"column", gap:14, flex:1 }}>
                {pieData.map(d => (
                  <div key={d.name} style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:8, height:8, borderRadius:1, backgroundColor:d.color, flexShrink:0, boxShadow:`0 0 8px ${d.color}80` }} />
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:11, color:"rgba(255,255,255,0.38)", letterSpacing:"0.14em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase", marginBottom:1 }}>{d.name}</div>
                      <div style={{ fontSize:20, fontWeight:300, color:d.color, fontFamily:"'Cormorant Garamond',serif" }}>{d.value.toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ ...card, padding:"32px" }}>
            <span style={{ color:"rgba(255,255,255,0.38)", fontSize:13, letterSpacing:"0.28em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>Orbit Distribution</span>
            <h3 style={{ color:"rgba(255,255,255,0.88)", fontSize:20, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", margin:"8px 0 8px" }}>
              Objects by <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.5)" }}>Altitude Band</em>
            </h3>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.28)", fontFamily:"'Jost',sans-serif", fontWeight:300, marginBottom:16, lineHeight:1.6, fontStyle:"italic" }}>
              LEO hosts the vast majority of tracked objects — hover the orbit labels below for altitude and description.
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={orbitData} barCategoryGap="35%">
                <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="orbit" stroke="rgba(255,255,255,0.1)"
                  tick={{ fontSize:13, fontFamily:"'Jost',sans-serif", fill:"rgba(255,255,255,0.55)", letterSpacing:"0.12em" }}
                  axisLine={false} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.1)"
                  tick={{ fontSize:11, fontFamily:"'Jost',sans-serif", fill:"rgba(255,255,255,0.35)" }}
                  axisLine={false} tickLine={false} width={44} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[3,3,0,0]}>
                  {orbitData.map((entry, i) => <Cell key={i} fill={entry.fill} fillOpacity={0.85} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div style={{ display:"flex", gap:20, marginTop:16, flexWrap:"wrap" }}>
              {orbitData.map(d => (
                <div key={d.orbit} style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <div style={{ width:10, height:10, borderRadius:2, backgroundColor:d.fill, boxShadow:`0 0 8px ${d.fill}60` }} />
                  <OrbitBadge orbit={d.orbit} />
                  <span style={{ fontSize:13, color:"rgba(255,255,255,0.35)", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{d.count.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── CONTROLS ── */}
        <div style={{ ...card, padding:"22px 26px" }}>
          <div className="filters-row" style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:showTracked?0:20, paddingBottom:showTracked?0:20, borderBottom:showTracked?"none":"1px solid rgba(255,255,255,0.06)" }}>
            {[
              { label:"All Catalog",                           active:!showTracked, onClick:() => setShowTracked(false) },
              { label:`My Tracked (${trackedObjects.length})`, active: showTracked, onClick:() => setShowTracked(true)  },
            ].map(btn => (
              <button key={btn.label} onClick={btn.onClick} className="glow-btn" style={{
                background:    btn.active ? "rgba(255,255,255,0.06)" : "transparent",
                color:         btn.active ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.42)",
                border:        btn.active ? "1px solid rgba(255,255,255,0.22)" : "1px solid rgba(255,255,255,0.08)",
                padding:"9px 20px", fontSize:12, fontWeight:300,
                letterSpacing:"0.16em", cursor:"pointer",
                fontFamily:"'Jost',sans-serif", textTransform:"uppercase",
              }}>
                {btn.label}
              </button>
            ))}
            {showTracked && trackedObjects.length > 0 && (
              <button onClick={() => { localStorage.removeItem("trackedObjects"); setTrackedObjects([]); }} style={{
                background:"transparent", border:"1px solid rgba(239,68,68,0.25)", color:"rgba(239,68,68,0.7)",
                padding:"9px 16px", fontSize:11, fontWeight:300, cursor:"pointer",
                fontFamily:"'Jost',sans-serif", letterSpacing:"0.16em", textTransform:"uppercase", transition:"all 0.2s",
              }}
              onMouseEnter={e => { e.currentTarget.style.color="#ef4444"; e.currentTarget.style.borderColor="rgba(239,68,68,0.5)"; }}
              onMouseLeave={e => { e.currentTarget.style.color="rgba(239,68,68,0.7)"; e.currentTarget.style.borderColor="rgba(239,68,68,0.25)"; }}>
                Clear All
              </button>
            )}
          </div>

          {!showTracked && (
            <div className="filters-row" style={{ display:"flex", flexWrap:"wrap", gap:10, alignItems:"center" }}>
              <div style={{ flex:1, minWidth:220, position:"relative" }}>
                <FaSearch style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"rgba(255,255,255,0.28)", fontSize:11 }} />
                <input type="text" placeholder="Search by NORAD ID or name..." value={searchQuery}
                  onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
                  style={{ width:"100%", backgroundColor:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.88)", padding:"10px 14px 10px 36px", fontSize:12, fontFamily:"'Jost',sans-serif", fontWeight:300, outline:"none", letterSpacing:"0.03em", transition:"border-color 0.2s" }}
                  onFocus={e => e.target.style.borderColor="rgba(255,255,255,0.3)"}
                  onBlur={e => e.target.style.borderColor="rgba(255,255,255,0.1)"} />
              </div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, alignItems:"center" }}>
                {["ALL","SATELLITE","DEBRIS","ROCKET BODY"].map(t => (
                  <FilterBtn key={t} label={t} active={filterType===t} onClick={() => { setFilterType(t); setPage(1); }} />
                ))}
                <div style={{ width:1, height:16, backgroundColor:"rgba(255,255,255,0.1)" }} />
                {["ALL","LEO","MEO","GEO","HEO"].map(o => (
                  <FilterBtn key={o} label={o} active={filterOrbit===o} onClick={() => { setFilterOrbit(o); setPage(1); }} />
                ))}
                <button onClick={exportCSV} className="glow-btn" style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.48)", padding:"7px 16px", fontSize:11, fontWeight:300, letterSpacing:"0.14em", cursor:"pointer", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", display:"flex", alignItems:"center", gap:6 }}>
                  <FaDownload size={10} /> Export
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── TABLE ── */}
        <div style={{ ...card, padding:"28px 32px" }}>
          <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", marginBottom:16, flexWrap:"wrap", gap:8 }}>
            <div>
              <p style={{ color:"rgba(255,255,255,0.3)", fontSize:10, letterSpacing:"0.28em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase", marginBottom:6 }}>
                {showTracked ? "My Tracked" : "Catalog"}
              </p>
              <h2 style={{ fontSize:26, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:"rgba(255,255,255,0.88)", margin:0, letterSpacing:"-0.01em" }}>
                {showTracked ? "Tracked Objects" : "All Objects"}{" "}
                <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.38)", fontSize:20 }}>({showTracked ? trackedObjects.length : sortedObjects.length})</em>
              </h2>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              {!showTracked && (
                <span style={{ fontSize:11, color:"rgba(255,255,255,0.25)", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>
                  Click any row for object details
                </span>
              )}
              {loading && !showTracked && (
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:14, height:14, border:"1px solid rgba(255,255,255,0.1)", borderTopColor:"rgba(255,255,255,0.55)", borderRadius:"50%", animation:"spin 0.8s linear infinite" }} />
                  <span style={{ fontSize:10, color:"rgba(255,255,255,0.35)", letterSpacing:"0.18em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>Loading</span>
                </div>
              )}
            </div>
          </div>

          {showTracked && trackedObjects.length === 0 && (
            <div style={{ padding:"80px 0", textAlign:"center" }}>
              <div style={{ width:52, height:52, border:"1px solid rgba(255,255,255,0.08)", borderRadius:"50%", margin:"0 auto 20px", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <FaSatellite style={{ fontSize:22, color:"rgba(255,255,255,0.15)" }} />
              </div>
              <p style={{ color:"rgba(255,255,255,0.35)", fontSize:11, letterSpacing:"0.28em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase", marginBottom:12 }}>No tracked objects yet</p>
              <p style={{ color:"rgba(255,255,255,0.22)", fontSize:14, fontFamily:"'Jost',sans-serif", fontWeight:300, marginBottom:28 }}>Click on any satellite on the Dashboard globe to begin tracking</p>
              <button onClick={() => navigate("/tracking")} className="glow-btn" style={{ background:"transparent", color:"rgba(255,255,255,0.62)", border:"1px solid rgba(255,255,255,0.18)", padding:"13px 36px", fontSize:11, fontWeight:300, letterSpacing:"0.2em", cursor:"pointer", fontFamily:"'Jost',sans-serif", textTransform:"uppercase" }}>
                Go to Dashboard →
              </button>
            </div>
          )}

          {displayList.length > 0 && (
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse", minWidth:750 }}>
                <thead>
                  <tr>
                    {showTracked
                      ? ["ID","Name","Type","Altitude","Velocity","Inc","Risk","Tracked At",""].map((h,i) => <th key={i} style={th}>{h}</th>)
                      : [
                          { label:"NORAD ID", key:null      },
                          { label:"Name",     key:"name"    },
                          { label:"Type",     key:null      },
                          { label:"Orbit",    key:"orbit"   },
                          { label:"Altitude", key:"alt"     },
                          { label:"Velocity", key:null      },
                          { label:"Inc",      key:null      },
                          { label:"Apogee",   key:"alt"     },
                          { label:"Perigee",  key:null      },
                          { label:"Status",   key:"status"  },
                          { label:"",         key:null      },
                        ].map((col, i) => (
                          <th key={i} className={col.key ? "sort-th" : ""} onClick={col.key ? () => handleSort(col.key) : undefined}
                            style={{ ...th, color: sortKey === col.key ? "#e8b84b" : "rgba(255,255,255,0.38)" }}>
                            <span style={{ display:"inline-flex", alignItems:"center" }}>
                              {col.label}
                              {col.key && <SortIcon col={col.key} />}
                            </span>
                          </th>
                        ))
                    }
                  </tr>
                </thead>
                <tbody>
                  {showTracked ? trackedObjects.map((obj,i) => {
                    const rc = getStatusColor(obj.risk||"low");
                    const tc = getTypeColor((obj.type||"").toUpperCase().includes("PAYLOAD")?"PAYLOAD":(obj.type||"").toUpperCase().includes("DEBRIS")?"DEBRIS":(obj.type||"").toUpperCase().includes("ROCKET")?"ROCKET BODY":"");
                    return (
                      <tr key={obj.id||i} className="obj-row" style={{ borderBottom:"1px solid rgba(255,255,255,0.04)" }} onClick={() => setSelectedObj(obj)}>
                        <td style={{ padding:"12px 16px", fontSize:11, color:"rgba(255,255,255,0.45)", fontFamily:"monospace" }}>{obj.id}</td>
                        <td style={{ padding:"12px 16px", fontSize:14, color:"rgba(255,255,255,0.88)", fontFamily:"'Cormorant Garamond',serif", fontWeight:300, maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{obj.name}</td>
                        <td style={{ padding:"12px 16px" }}><Badge label={getTypeLabel(obj.type)} colors={tc}/></td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.55)", fontFamily:"monospace" }}>{obj.altitude!=="—"?`${obj.altitude} km`:"—"}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.55)", fontFamily:"monospace" }}>{obj.velocity!=="—"?`${obj.velocity} km/s`:"—"}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.55)", fontFamily:"monospace" }}>{obj.inc!=="—"?`${obj.inc}°`:"—"}</td>
                        <td style={{ padding:"12px 16px" }}><Badge label={(obj.risk||"low").toUpperCase()} colors={rc}/></td>
                        <td style={{ padding:"12px 16px", fontSize:11, color:"rgba(255,255,255,0.28)", fontFamily:"monospace" }}>{obj.trackedAt?new Date(obj.trackedAt).toLocaleString():"—"}</td>
                        <td style={{ padding:"12px 16px" }}>
                          <button onClick={e => { e.stopPropagation(); navigate(`/tracking?search=${encodeURIComponent(obj.name||String(obj.id))}`); }}
                            style={{ background:"none", border:"none", color:"rgba(255,255,255,0.35)", fontSize:10, fontWeight:300, letterSpacing:"0.16em", cursor:"pointer", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", transition:"color 0.2s" }}
                            onMouseEnter={e=>e.currentTarget.style.color="#fff"}
                            onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.35)"}>View →</button>
                        </td>
                      </tr>
                    );
                  }) : pagedObjects.map((obj,i) => {
                    const orbit  = getOrbit(obj.apogee);
                    const vel    = getVelocityFromTLE(obj);
                    const inc    = obj.inclination?`${parseFloat(obj.inclination).toFixed(1)}°`:"—";
                    const status = obj.is_active?"ACTIVE":obj.decay_date?"DECAYING":"INACTIVE";
                    const tc = getTypeColor(obj.object_type);
                    const sc = getStatusColor(status);
                    return (
                      <tr key={obj.norad_id||obj.id||i} className="obj-row" style={{ borderBottom:"1px solid rgba(255,255,255,0.04)" }} onClick={() => setSelectedObj(obj)}>
                        <td style={{ padding:"12px 16px", fontSize:11, color:"rgba(255,255,255,0.42)", fontFamily:"monospace" }}>{obj.norad_id||obj.id||"—"}</td>
                        <td style={{ padding:"12px 16px", fontSize:14, color:"rgba(255,255,255,0.88)", fontFamily:"'Cormorant Garamond',serif", fontWeight:300, maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{obj.name||"—"}</td>
                        <td style={{ padding:"12px 16px" }}><Badge label={getTypeLabel(obj.object_type)} colors={tc}/></td>
                        <td style={{ padding:"12px 16px" }}><OrbitBadge orbit={orbit} /></td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.52)", fontFamily:"monospace" }}>{obj.apogee?`${obj.apogee} km`:"—"}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.52)", fontFamily:"monospace" }}>{vel}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.52)", fontFamily:"monospace" }}>{inc}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.35)", fontFamily:"monospace" }}>{obj.apogee?`${obj.apogee} km`:"—"}</td>
                        <td style={{ padding:"12px 16px", fontSize:12, color:"rgba(255,255,255,0.35)", fontFamily:"monospace" }}>{obj.perigee?`${obj.perigee} km`:"—"}</td>
                        <td style={{ padding:"12px 16px" }}><Badge label={status} colors={sc}/></td>
                        <td style={{ padding:"12px 16px" }}>
                          <button onClick={e => { e.stopPropagation(); navigate(`/tracking?search=${encodeURIComponent(obj.name||String(obj.norad_id))}`); }}
                            style={{ background:"none", border:"none", color:"rgba(255,255,255,0.35)", fontSize:10, fontWeight:300, letterSpacing:"0.16em", cursor:"pointer", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", transition:"color 0.2s" }}
                            onMouseEnter={e=>e.currentTarget.style.color="#fff"}
                            onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.35)"}>View →</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* ── PAGINATION ── */}
              {!showTracked && totalPages > 1 && (
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginTop:18, paddingTop:16, borderTop:"1px solid rgba(255,255,255,0.06)", flexWrap:"wrap", gap:10 }}>
                  <span style={{ fontSize:11, color:"rgba(255,255,255,0.28)", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>
                    Page {page} of {totalPages} · {sortedObjects.length} objects
                  </span>
                  <div style={{ display:"flex", gap:6 }}>
                    <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1} style={{ padding:"6px 14px", background:"transparent", border:"1px solid rgba(255,255,255,0.1)", color: page===1 ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.55)", fontSize:11, fontFamily:"'Jost',sans-serif", cursor: page===1 ? "not-allowed" : "pointer", letterSpacing:"0.12em", textTransform:"uppercase", transition:"all 0.2s" }}
                      onMouseEnter={e => { if(page>1) { e.currentTarget.style.color="#e8b84b"; e.currentTarget.style.borderColor="rgba(201,168,76,0.4)"; }}}
                      onMouseLeave={e => { e.currentTarget.style.color=page===1?"rgba(255,255,255,0.2)":"rgba(255,255,255,0.55)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"; }}>
                      ← Prev
                    </button>
                    {Array.from({ length:Math.min(5,totalPages) }, (_,i) => {
                      const p = Math.max(1, Math.min(page-2,totalPages-4)) + i;
                      return (
                        <button key={p} onClick={() => setPage(p)} style={{ padding:"6px 12px", background: p===page ? "rgba(201,168,76,0.1)" : "transparent", border: p===page ? "1px solid rgba(201,168,76,0.4)" : "1px solid rgba(255,255,255,0.1)", color: p===page ? "#e8b84b" : "rgba(255,255,255,0.45)", fontSize:11, fontFamily:"'Jost',sans-serif", cursor:"pointer", letterSpacing:"0.08em", transition:"all 0.2s" }}>
                          {p}
                        </button>
                      );
                    })}
                    <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages} style={{ padding:"6px 14px", background:"transparent", border:"1px solid rgba(255,255,255,0.1)", color: page===totalPages ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.55)", fontSize:11, fontFamily:"'Jost',sans-serif", cursor: page===totalPages ? "not-allowed" : "pointer", letterSpacing:"0.12em", textTransform:"uppercase", transition:"all 0.2s" }}
                      onMouseEnter={e => { if(page<totalPages) { e.currentTarget.style.color="#e8b84b"; e.currentTarget.style.borderColor="rgba(201,168,76,0.4)"; }}}
                      onMouseLeave={e => { e.currentTarget.style.color=page===totalPages?"rgba(255,255,255,0.2)":"rgba(255,255,255,0.55)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"; }}>
                      Next →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── FOOTER ── */}
        <div style={{ height:1, background:"rgba(255,255,255,0.05)" }} />
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingBottom:28, flexWrap:"wrap", gap:12 }}>
          <p style={{ color:"rgba(255,255,255,0.12)", fontSize:10, letterSpacing:"0.2em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>
            Space Debris Tracker · Data: Space-Track.org · NASA ODPO
          </p>
          <button onClick={() => navigate("/")} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.22)", cursor:"pointer", fontFamily:"'Jost',sans-serif", fontSize:12, letterSpacing:"0.1em", transition:"color 0.2s", fontWeight:300 }}
            onMouseEnter={e => e.currentTarget.style.color="rgba(255,255,255,0.65)"}
            onMouseLeave={e => e.currentTarget.style.color="rgba(255,255,255,0.22)"}>
            ← Back to Home
          </button>
        </div>
      </div>

      {/* ── OBJECT DETAIL MODAL ── */}
      {selectedObj && (
        <ObjectModal
          obj={selectedObj}
          onClose={() => setSelectedObj(null)}
          navigate={navigate}
        />
      )}
    </div>
  );
};

export default ObjectsPage;