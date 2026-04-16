import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaSatellite, FaSearch, FaDownload, FaGlobe } from "react-icons/fa";
import * as satelliteJs from "satellite.js";
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

const BASE = "http://127.0.0.1:8000/api/satellites";

// ── Velocity from TLE ─────────────────────────────────────────────────────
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
  if (t === "PAYLOAD")     return { color: "#22c55e", bg: "rgba(34,197,94,0.1)",   border: "rgba(34,197,94,0.4)"   };
  if (t === "DEBRIS")      return { color: "#ffdd59", bg: "rgba(255,221,89,0.1)",  border: "rgba(255,221,89,0.4)"  };
  if (t === "ROCKET BODY") return { color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.4)"  };
  return                          { color: "#9ca3af", bg: "rgba(156,163,175,0.1)", border: "rgba(156,163,175,0.3)" };
}

function getStatusColor(s) {
  const v = (s || "").toUpperCase();
  if (v === "ACTIVE")   return { color: "#22c55e", bg: "rgba(34,197,94,0.1)",   border: "rgba(34,197,94,0.3)"   };
  if (v === "DECAYING") return { color: "#ef4444", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.3)"   };
  if (v === "HIGH")     return { color: "#ef4444", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.3)"   };
  if (v === "MEDIUM")   return { color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.3)"  };
  return                       { color: "#9ca3af", bg: "rgba(156,163,175,0.1)", border: "rgba(156,163,175,0.3)" };
}

function getOrbitColor(orbit) {
  switch (orbit) {
    case "LEO": return "#00E5FF";
    case "MEO": return "#60a5fa";
    case "GEO": return "#a78bfa";
    case "HEO": return "#f472b6";
    default:    return "#9ca3af";
  }
}

function Badge({ label, colors }) {
  return (
    <span style={{
      color: colors.color, backgroundColor: colors.bg,
      border: `1px solid ${colors.border}`,
      padding: "2px 8px", borderRadius: 4,
      fontSize: 10, fontWeight: 700,
      letterSpacing: "0.06em", whiteSpace: "nowrap",
    }}>
      {label}
    </span>
  );
}

function FilterBtn({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      background:   active ? "#ffdd59" : "rgba(30,30,30,0.8)",
      color:        active ? "#000"    : "#9ca3af",
      border:       active ? "1px solid #ffdd59" : "1px solid rgba(75,75,75,0.5)",
      borderRadius: 4, padding: "6px 10px", fontSize: 10,
      fontWeight: 700, letterSpacing: "0.08em",
      cursor: "pointer", fontFamily: "inherit",
      whiteSpace: "nowrap", transition: "all 0.2s",
    }}>
      {label}
    </button>
  );
}

// deduplicate by norad_id
function dedupe(arr) {
  const seen = new Set();
  return arr.filter(o => {
    const k = o.norad_id || o.id;
    if (seen.has(k)) return false;
    seen.add(k); return true;
  });
}

// ── Component ─────────────────────────────────────────────────────────────
const ObjectsPage = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [menuOpen,       setMenuOpen]       = useState(false);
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

  // Load tracked
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("trackedObjects") || "[]");
    setTrackedObjects(saved);
  }, []);

  // Pre-fill from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("search");
    if (q) { setSearchQuery(q); setShowTracked(false); }
  }, [location.search]);

  // ── Fetch all types in parallel so every filter has data ─────────────
  useEffect(() => {
    if (showTracked) return;
    setLoading(true);

    if (searchQuery) {
      fetch(`${BASE}/?search=${encodeURIComponent(searchQuery)}&page_size=100`)
        .then(r => r.json())
        .then(data => {
          setAllObjects(data.results || []);
          setTotalCount(data.count || 0);
          setLoading(false);
        })
        .catch(() => setLoading(false));
      return;
    }

    // Fetch satellites (STARLINK, ISS etc), debris, rocket bodies in parallel
    Promise.all([
      // Total count
      fetch(`${BASE}/?page_size=1`).then(r => r.json()),
      // Satellites — search by common satellite names
      fetch(`${BASE}/?search=STARLINK&page_size=40`).then(r => r.json()),
      fetch(`${BASE}/?search=ISS&page_size=5`).then(r => r.json()),
      fetch(`${BASE}/?search=ONEWEB&page_size=10`).then(r => r.json()),
      // Debris
      fetch(`${BASE}/?search=DEB&page_size=30`).then(r => r.json()),
      // Rocket bodies
      fetch(`${BASE}/?search=R%2FB&page_size=20`).then(r => r.json()),
      // Unknown/general
      fetch(`${BASE}/?page_size=20`).then(r => r.json()),
    ])
    .then(([total, starlinks, iss, oneweb, deb, rb, general]) => {
      const combined = dedupe([
        ...(starlinks.results || []),
        ...(iss.results       || []),
        ...(oneweb.results    || []),
        ...(deb.results       || []),
        ...(rb.results        || []),
        ...(general.results   || []),
      ]);
      setAllObjects(combined);
      setTotalCount(total.count || combined.length);
      setLoading(false);

      // Set type counts
      setSatelliteCount(
        (starlinks.results||[]).filter(o => (o.object_type||"").toUpperCase() === "PAYLOAD").length +
        (iss.results||[]).filter(o => (o.object_type||"").toUpperCase() === "PAYLOAD").length +
        (oneweb.results||[]).filter(o => (o.object_type||"").toUpperCase() === "PAYLOAD").length
      );
      setDebrisCount((deb.results||[]).filter(o => (o.object_type||"").toUpperCase() === "DEBRIS").length);
      setRocketCount((rb.results||[]).filter(o => (o.object_type||"").toUpperCase() === "ROCKET BODY").length);
    })
    .catch(() => setLoading(false));

    // Get accurate total counts from API
    fetch(`${BASE}/?search=STARLINK&page_size=1`).then(r => r.json()).then(d => setSatelliteCount(d.count || 0)).catch(() => {});
    fetch(`${BASE}/?search=DEB&page_size=1`).then(r => r.json()).then(d => setDebrisCount(d.count || 0)).catch(() => {});
    fetch(`${BASE}/?search=R%2FB&page_size=1`).then(r => r.json()).then(d => setRocketCount(d.count || 0)).catch(() => {});

  }, [searchQuery, showTracked]);

  // ── Client-side filter ────────────────────────────────────────────────
  const filteredObjects = allObjects.filter(obj => {
    const t    = (obj.object_type || "").toUpperCase();
    const name = (obj.name || "").toUpperCase();
    const orbit = getOrbit(obj.apogee);

    const matchType =
      filterType === "ALL" ||
      (filterType === "SATELLITE"   && (t === "PAYLOAD"     || name.includes("STARLINK") || name.includes("ISS") || name.includes("ONEWEB"))) ||
      (filterType === "DEBRIS"      && (t === "DEBRIS"      || name.includes("DEB"))) ||
      (filterType === "ROCKET BODY" && (t === "ROCKET BODY" || name.includes("R/B")));

    const matchOrbit = filterOrbit === "ALL" || orbit === filterOrbit;
    return matchType && matchOrbit;
  });

  const clearTracked = () => {
    localStorage.removeItem("trackedObjects");
    setTrackedObjects([]);
  };

  const exportCSV = () => {
    const list = showTracked ? trackedObjects : filteredObjects;
    const rows = [
      "NORAD ID,Name,Type,Orbit,Altitude,Velocity,Inclination,Status",
      ...list.map(o => showTracked
        ? `${o.id},${o.name},${o.type},${getOrbit(o.altitude)},${o.altitude} km,${o.velocity} km/s,${o.inc}°,${o.status}`
        : `${o.norad_id||o.id},"${o.name}",${getTypeLabel(o.object_type)},${getOrbit(o.apogee)},${o.apogee||""} km,${getVelocityFromTLE(o)},${o.inclination?.toFixed(1)||""}°,${o.is_active?"ACTIVE":"INACTIVE"}`
      ),
    ].join("\n");
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(new Blob([rows], { type: "text/csv" })),
      download: showTracked ? "tracked_objects.csv" : "catalog_objects.csv",
    });
    a.click();
  };

  const pieData = [
    { name: "Satellites",    value: satelliteCount || 6431,  color: "#22c55e" },
    { name: "Debris",        value: debrisCount    || 20000, color: "#ffdd59" },
    { name: "Rocket Bodies", value: rocketCount    || 2847,  color: "#f59e0b" },
    { name: "Unknown",       value: 3458,                    color: "#6b7280" },
  ];

  const orbitData = [
    { orbit: "LEO", count: 26500 },
    { orbit: "MEO", count: 4200  },
    { orbit: "GEO", count: 2800  },
    { orbit: "HEO", count: 1392  },
  ];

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
  const displayList = showTracked ? trackedObjects : filteredObjects;

  return (
    <div style={{ backgroundColor: "#000", minHeight: "100vh", color: "#fff", fontFamily: "'Orbitron', sans-serif" }}>

      {/* ── NAVBAR ── */}
      <nav style={{ backgroundColor: "#0a0a0a", borderBottom: "1px solid rgba(255,221,89,0.2)", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 24px" }}>
          <div>
            <div style={{ color: "#ffdd59", fontWeight: 700, fontSize: 14, letterSpacing: "0.12em" }}>SPACE DEBRIS TRACKER</div>
            <div style={{ color: "#6b7280", fontSize: 9, letterSpacing: "0.15em" }} className="hidden md:block">OBJECT CATALOG</div>
          </div>
          <div className="hidden md:flex" style={{ gap: 4 }}>
            {navTabs.map(tab => (
              <button key={tab.name} onClick={() => navigate(tab.path)}
                style={{
                  background: "none", border: "none",
                  borderBottom: tab.name === "Objects" ? "2px solid #ffdd59" : "2px solid transparent",
                  color: tab.name === "Objects" ? "#ffdd59" : "#6b7280",
                  padding: "8px 12px", fontSize: 11, fontWeight: 600,
                  letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit", transition: "color 0.2s",
                }}
                onMouseEnter={e => { if (tab.name !== "Objects") e.target.style.color = "#ffdd59"; }}
                onMouseLeave={e => { if (tab.name !== "Objects") e.target.style.color = "#6b7280"; }}>
                {tab.name.toUpperCase()}
              </button>
            ))}
          </div>
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden"
            style={{ background: "none", border: "none", color: "#ffdd59", fontSize: 20, cursor: "pointer", padding: 8, fontFamily: "inherit" }}>
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
        {menuOpen && (
          <div style={{ backgroundColor: "#0a0a0a", borderTop: "1px solid rgba(255,221,89,0.15)", padding: "12px 24px" }}>
            {navTabs.map(tab => (
              <button key={tab.name} onClick={() => { navigate(tab.path); setMenuOpen(false); }}
                style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", color: tab.name === "Objects" ? "#ffdd59" : "#6b7280", padding: "10px 12px", fontSize: 12, cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.1em" }}>
                {tab.name.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* ── SECONDARY TABS ── */}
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

      {/* ── CONTENT ── */}
      <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total Objects",     value: totalCount.toLocaleString()      },
            { label: "Active Satellites", value: satelliteCount.toLocaleString()  },
            { label: "Debris Pieces",     value: debrisCount.toLocaleString()     },
            { label: "Tracked by You",    value: trackedObjects.length.toString() },
          ].map((s, i) => (
            <div key={i} style={{ ...box, padding: "16px 20px", ...(i === 3 ? { border: "1px solid rgba(255,221,89,0.5)", boxShadow: "0 0 20px rgba(255,221,89,0.1)" } : {}) }}>
              <div style={{ fontSize: "clamp(20px,3vw,28px)", fontWeight: 900, color: "#ffdd59", marginBottom: 4 }}>{s.value}</div>
              <div style={{ fontSize: 10, color: "#6b7280", letterSpacing: "0.12em", textTransform: "uppercase" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div style={{ ...box, padding: "20px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <FaSatellite style={{ color: "#ffdd59" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "#fff", letterSpacing: "0.08em" }}>OBJECT TYPES</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <ResponsiveContainer width="55%" height={170}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={35} outerRadius={68} paddingAngle={2} dataKey="value">
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "#111", border: "1px solid #ffdd59", fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {pieData.map(d => (
                  <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: d.color, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 10, color: "#9ca3af" }}>{d.name}</div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#fff" }}>{d.value.toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ ...box, padding: "20px 24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <FaGlobe style={{ color: "#ffdd59" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "#fff", letterSpacing: "0.08em" }}>ORBIT DISTRIBUTION</span>
            </div>
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={orbitData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <XAxis dataKey="orbit" stroke="#555" style={{ fontSize: 10 }} />
                <YAxis stroke="#555" style={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: "#111", border: "1px solid #ffdd59", fontSize: 11 }} />
                <Bar dataKey="count" fill="#00E5FF" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Toggle + Search + Filters */}
        <div style={{ ...box, padding: "16px 20px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
            <button onClick={() => setShowTracked(false)}
              style={{ background: !showTracked ? "#ffdd59" : "transparent", color: !showTracked ? "#000" : "#9ca3af", border: !showTracked ? "1px solid #ffdd59" : "1px solid rgba(75,75,75,0.5)", borderRadius: 4, padding: "7px 16px", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
              ALL CATALOG
            </button>
            <button onClick={() => setShowTracked(true)}
              style={{ background: showTracked ? "#ffdd59" : "transparent", color: showTracked ? "#000" : "#ffdd59", border: "1px solid rgba(255,221,89,0.4)", borderRadius: 4, padding: "7px 16px", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", cursor: "pointer", fontFamily: "inherit", boxShadow: showTracked ? "0 0 12px rgba(255,221,89,0.3)" : "none", transition: "all 0.2s" }}>
              MY TRACKED ({trackedObjects.length})
            </button>
            {showTracked && trackedObjects.length > 0 && (
              <button onClick={clearTracked}
                style={{ background: "transparent", border: "1px solid rgba(239,68,68,0.4)", color: "#ef4444", borderRadius: 4, padding: "7px 14px", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                CLEAR ALL
              </button>
            )}
          </div>

          {!showTracked && (
            <div className="flex flex-col md:flex-row gap-3">
              <div style={{ flex: 1, position: "relative" }}>
                <FaSearch style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6b7280", fontSize: 12 }} />
                <input type="text" placeholder="Search by NORAD ID or name..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{ width: "100%", backgroundColor: "#000", border: "1px solid rgba(255,221,89,0.2)", borderRadius: 6, color: "#fff", padding: "10px 16px 10px 36px", fontSize: 11, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }}
                  onFocus={e => e.target.style.borderColor = "#ffdd59"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,221,89,0.2)"} />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                {["ALL","SATELLITE","DEBRIS","ROCKET BODY"].map(t => (
                  <FilterBtn key={t} label={t} active={filterType === t} onClick={() => setFilterType(t)} />
                ))}
                <div style={{ width: 1, height: 20, backgroundColor: "rgba(75,75,75,0.5)" }} className="hidden md:block" />
                {["ALL","LEO","MEO","GEO","HEO"].map(o => (
                  <FilterBtn key={o} label={o} active={filterOrbit === o} onClick={() => setFilterOrbit(o)} />
                ))}
                <button onClick={exportCSV}
                  style={{ background: "transparent", border: "1px solid rgba(255,221,89,0.3)", color: "#ffdd59", borderRadius: 4, padding: "6px 12px", fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,221,89,0.08)"}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
                  <FaDownload size={10} /> EXPORT
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Table */}
        <div style={{ ...box, padding: "20px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <FaSatellite style={{ color: "#ffdd59" }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "#fff", letterSpacing: "0.08em" }}>
                {showTracked ? "MY TRACKED OBJECTS" : "CATALOG OBJECTS"}
              </span>
              <span style={{ fontSize: 11, color: "#6b7280" }}>{displayList.length} objects</span>
            </div>
            {loading && !showTracked && <span style={{ fontSize: 10, color: "#ffdd59", letterSpacing: "0.1em" }}>LOADING...</span>}
          </div>

          {showTracked && trackedObjects.length === 0 && (
            <div style={{ padding: "60px 0", textAlign: "center" }}>
              <FaSatellite style={{ fontSize: 48, color: "#ffdd59", opacity: 0.2, marginBottom: 16 }} />
              <div style={{ color: "#6b7280", fontSize: 12, letterSpacing: "0.1em", marginBottom: 8 }}>NO TRACKED OBJECTS YET</div>
              <div style={{ color: "#4b5563", fontSize: 11, marginBottom: 20 }}>Click on any satellite on the Dashboard globe to track it</div>
              <button onClick={() => navigate("/tracking")}
                style={{ background: "#ffdd59", color: "#000", border: "none", borderRadius: 4, padding: "10px 24px", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.1em", boxShadow: "0 0 16px rgba(255,221,89,0.4)" }}>
                GO TO DASHBOARD
              </button>
            </div>
          )}

          {displayList.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 750 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,221,89,0.2)" }}>
                    {(showTracked
                      ? ["ID","NAME","TYPE","ALTITUDE","VELOCITY","INC","RISK","TRACKED AT","ACTION"]
                      : ["NORAD ID","NAME","TYPE","ORBIT","ALTITUDE","VELOCITY","INC","APOGEE","PERIGEE","STATUS","ACTION"]
                    ).map(h => (
                      <th key={h} style={{ textAlign: "left", padding: "10px 12px", fontSize: 10, color: "#6b7280", letterSpacing: "0.1em", whiteSpace: "nowrap", fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {showTracked ? (
                    trackedObjects.map((obj, i) => {
                      const rc = getStatusColor(obj.risk || "low");
                      const tc = getTypeColor(
                        (obj.type||"").toUpperCase().includes("PAYLOAD") ? "PAYLOAD" :
                        (obj.type||"").toUpperCase().includes("DEBRIS")  ? "DEBRIS"  :
                        (obj.type||"").toUpperCase().includes("ROCKET")  ? "ROCKET BODY" : ""
                      );
                      return (
                        <tr key={obj.id || i}
                          style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.15s" }}
                          onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,221,89,0.03)"}
                          onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
                          <td style={{ padding: "10px 12px", fontSize: 11, color: "#ffdd59", fontFamily: "monospace" }}>{obj.id}</td>
                          <td style={{ padding: "10px 12px", fontSize: 11, color: "#fff", fontWeight: 600, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{obj.name}</td>
                          <td style={{ padding: "10px 12px" }}><Badge label={getTypeLabel(obj.type)} colors={tc} /></td>
                          <td style={{ padding: "10px 12px", fontSize: 11, color: "#d1d5db", fontFamily: "monospace" }}>{obj.altitude !== "—" ? `${obj.altitude} km` : "—"}</td>
                          <td style={{ padding: "10px 12px", fontSize: 11, color: "#d1d5db", fontFamily: "monospace" }}>{obj.velocity !== "—" ? `${obj.velocity} km/s` : "—"}</td>
                          <td style={{ padding: "10px 12px", fontSize: 11, color: "#d1d5db", fontFamily: "monospace" }}>{obj.inc !== "—" ? `${obj.inc}°` : "—"}</td>
                          <td style={{ padding: "10px 12px" }}><Badge label={(obj.risk||"low").toUpperCase()} colors={rc} /></td>
                          <td style={{ padding: "10px 12px", fontSize: 10, color: "#6b7280", fontFamily: "monospace" }}>{obj.trackedAt ? new Date(obj.trackedAt).toLocaleString() : "—"}</td>
                          <td style={{ padding: "10px 12px" }}>
                            <button onClick={() => navigate(`/tracking?search=${encodeURIComponent(obj.name || String(obj.id))}`)}
                              style={{ background: "none", border: "none", color: "#ffdd59", fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit" }}
                              onMouseEnter={e => e.target.style.color = "#fff"}
                              onMouseLeave={e => e.target.style.color = "#ffdd59"}>VIEW</button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    filteredObjects.slice(0, 100).map((obj, i) => {
                      const orbit  = getOrbit(obj.apogee);
                      const alt    = obj.apogee     ? `${obj.apogee} km`                           : "—";
                      const vel    = getVelocityFromTLE(obj);
                      const inc    = obj.inclination ? `${parseFloat(obj.inclination).toFixed(1)}°` : "—";
                      const status = obj.is_active   ? "ACTIVE" : obj.decay_date ? "DECAYING" : "INACTIVE";
                      const tc = getTypeColor(obj.object_type);
                      const sc = getStatusColor(status);
                      const oc = getOrbitColor(orbit);
                      return (
                        <tr key={obj.norad_id || obj.id || i}
                          style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.15s" }}
                          onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,221,89,0.03)"}
                          onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
                          <td style={{ padding: "10px 12px", fontSize: 11, color: "#ffdd59", fontFamily: "monospace" }}>{obj.norad_id || obj.id || "—"}</td>
                          <td style={{ padding: "10px 12px", fontSize: 11, color: "#fff", fontWeight: 600, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{obj.name || "—"}</td>
                          <td style={{ padding: "10px 12px" }}><Badge label={getTypeLabel(obj.object_type)} colors={tc} /></td>
                          <td style={{ padding: "10px 12px", fontSize: 11, fontWeight: 700, color: oc }}>{orbit}</td>
                          <td style={{ padding: "10px 12px", fontSize: 11, color: "#d1d5db", fontFamily: "monospace" }}>{alt}</td>
                          <td style={{ padding: "10px 12px", fontSize: 11, color: "#d1d5db", fontFamily: "monospace" }}>{vel}</td>
                          <td style={{ padding: "10px 12px", fontSize: 11, color: "#d1d5db", fontFamily: "monospace" }}>{inc}</td>
                          <td style={{ padding: "10px 12px", fontSize: 11, color: "#9ca3af", fontFamily: "monospace" }}>{obj.apogee  ? `${obj.apogee} km`  : "—"}</td>
                          <td style={{ padding: "10px 12px", fontSize: 11, color: "#9ca3af", fontFamily: "monospace" }}>{obj.perigee ? `${obj.perigee} km` : "—"}</td>
                          <td style={{ padding: "10px 12px" }}><Badge label={status} colors={sc} /></td>
                          <td style={{ padding: "10px 12px" }}>
                            <button onClick={() => navigate(`/tracking?search=${encodeURIComponent(obj.name || String(obj.norad_id))}`)}
                              style={{ background: "none", border: "none", color: "#ffdd59", fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit" }}
                              onMouseEnter={e => e.target.style.color = "#fff"}
                              onMouseLeave={e => e.target.style.color = "#ffdd59"}>VIEW</button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ObjectsPage;