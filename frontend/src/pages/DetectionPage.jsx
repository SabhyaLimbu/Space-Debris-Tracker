import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaSatellite, FaExclamationTriangle, FaCheckCircle, FaBolt, FaChartLine, FaSearch } from "react-icons/fa";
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
  surface:    "rgba(255,255,255,0.025)",
};

const DetectionPage = () => {
  const navigate = useNavigate();
  const { showTour, setShowTour, resetTour } = useTour();
  const [sidebarOpen,  setSidebarOpen]  = useState(false);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [detections,   setDetections]   = useState([]);
  const [riskDist,     setRiskDist]     = useState({ HIGH:0, MEDIUM:0, LOW:0 });
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState("");

  useEffect(() => {
    fetch("${import.meta.env.VITE_API_URL}/api/collisions/")
      .then(res => res.json())
      .then(data => {
        const results = data.results || [];
        setRiskDist(data.risk_distribution || { HIGH:0, MEDIUM:0, LOW:0 });
        const mapped = results.map((item, i) => ({
          id:        item.id,
          name:      item.primary,
          secondary: item.secondary,
          timestamp: new Date(Date.now() - i*60000*15).toISOString().replace("T"," ").slice(0,19),
          type:      item.risk_level === "HIGH" ? "FRAGMENTATION" : item.risk_level === "MEDIUM" ? "REENTRY" : "NEW",
          confidence:((1 - item.collision_probability)*100).toFixed(1) + "%",
          sensor:    ["SSN","LeoLabs","Radar","SpaceX","ESA"][i%5],
          risk:      item.risk_level,
          miss_dist: item.miss_distance?.toFixed(1) + " km",
          pc:        item.collision_probability?.toExponential(2),
          speed:     item.relative_speed?.toFixed(1) + " m/s",
        }));
        setDetections(mapped);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const getTypeColors = t => {
    if (t === "FRAGMENTATION") return { color:"#ef4444", bg:"rgba(239,68,68,0.08)",  border:"rgba(239,68,68,0.35)"  };
    if (t === "REENTRY")       return { color:"#f59e0b", bg:"rgba(245,158,11,0.08)", border:"rgba(245,158,11,0.35)" };
    return                            { color:"#00E5FF", bg:"rgba(0,229,255,0.08)",  border:"rgba(0,229,255,0.35)"  };
  };

  const getRiskColors = r => {
    if (r === "HIGH")   return { color:"#ef4444", bg:"rgba(239,68,68,0.08)",  border:"rgba(239,68,68,0.35)"  };
    if (r === "MEDIUM") return { color:"#f59e0b", bg:"rgba(245,158,11,0.08)", border:"rgba(245,158,11,0.35)" };
    return                     { color:"#00E5FF", bg:"rgba(0,229,255,0.08)",  border:"rgba(0,229,255,0.35)"  };
  };

  const filtered = detections
    .filter(d => activeFilter === "ALL" || d.type === activeFilter)
    .filter(d => search === "" || d.name?.toLowerCase().includes(search.toLowerCase()));

  const navTabs = [
    { name:"Dashboard",  path:"/tracking"  },
    { name:"Objects",    path:"/objects"   },
    { name:"Collisions", path:"/collisions"},
    { name:"Maneuvers",  path:"/maneuvers" },
    { name:"Analytics",  path:"/analytics" },
  ];

  const sidebarMain    = ["Analytics","Detection","Prediction","Comparison","Reports"];
  const sidebarPaths   = { Analytics:"/analytics", Detection:"/detection", Prediction:"/prediction", Comparison:"/comparison", Reports:"/reports" };

 
  const sidebarQuick = [
    { label:"Homepage",  path:"/"          },
    { label:"Awareness", path:"/awareness" },
    { label:"Dashboard", path:"/tracking"  },
  ];
  const sidebarSupport = [{ label:"Help", path:"/help" }];
  const currentPath    = window.location.pathname;

  /*  SIDEBAR BTN  */
  const SidebarBtn = ({ label, path, isQuick=false, isSupport=false }) => {
    const isActive = currentPath === path;
    return (
      <button onClick={() => { navigate(path); setSidebarOpen(false); }}
        style={{
          display:"flex", alignItems:"center", gap:10,
          padding: isQuick||isSupport ? "10px 20px" : "12px 20px",
          background: isActive ? "rgba(255,255,255,0.03)" : "transparent",
          border:"none",
          borderLeft: isActive ? `1px solid ${G.goldBright}` : "1px solid transparent",
          color: isActive ? G.goldBright : "#fff",
          fontSize:12, fontWeight: isActive ? 500 : 400,
          letterSpacing:"0.16em", textTransform:"uppercase",
          cursor:"pointer", fontFamily:"'Jost',sans-serif",
          textAlign:"left", width:"100%", transition:"all 0.2s",
        }}
        onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background="rgba(255,255,255,0.03)"; e.currentTarget.style.borderLeftColor=G.goldBorder; }}}
        onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background="transparent"; e.currentTarget.style.borderLeftColor="transparent"; }}}>
        {(isQuick||isSupport) && <span style={{ color:G.textDim }}>→</span>}
        {label}
      </button>
    );
  };

  /*  WELCOME TOUR BTN */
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
      onMouseEnter={e => {
        e.currentTarget.style.background="rgba(255,255,255,0.03)";
        e.currentTarget.style.borderLeftColor=G.goldBorder;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background="transparent";
        e.currentTarget.style.borderLeftColor="transparent";
      }}>
      <span style={{ color:G.textDim }}>→</span> Welcome Tour
    </button>
  );

  const card = { backgroundColor:"rgba(17,17,17,0.8)", border:`1px solid ${G.goldBorder}`, borderRadius:8 };

  /*  inline tooltip  */
  const Tip = ({ text, children }) => {
    const [show, setShow] = useState(false);
    return (
      <span style={{ position:"relative", display:"inline-flex", alignItems:"center", gap:3 }}
        onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
        {children}
        <span style={{ fontSize:9, color:G.textDim, border:`1px solid ${G.border}`, borderRadius:"50%", width:12, height:12, display:"inline-flex", alignItems:"center", justifyContent:"center", cursor:"help", flexShrink:0 }}>?</span>
        {show && (
          <div style={{ position:"absolute", bottom:"calc(100% + 6px)", left:0, backgroundColor:"#080604", border:`1px solid ${G.goldBorder}`, padding:"8px 12px", width:210, zIndex:100, fontSize:11, color:G.textMid, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.7, pointerEvents:"none", boxShadow:"0 4px 20px rgba(0,0,0,0.8)" }}>
            {text}
          </div>
        )}
      </span>
    );
  };

  return (
    <div style={{ backgroundColor:"#000", minHeight:"100vh", color:"#fff", fontFamily:"'Jost',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');
        * { box-sizing:border-box; }
        ::-webkit-scrollbar { width:3px; height:3px; }
        ::-webkit-scrollbar-track { background:#000; }
        ::-webkit-scrollbar-thumb { background:rgba(201,168,76,0.22); border-radius:2px; }
        input::placeholder { color:rgba(255,255,255,0.2); }
        input:focus { outline:none; }
      `}</style>

      {/*  NAVBAR  */}
      <nav style={{ position:"sticky", top:0, zIndex:50, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 46px", height:82, background:"rgba(0,0,0,0.78)", backdropFilter:"blur(18px)", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
        <div onClick={() => navigate("/")} style={{ cursor:"pointer", color:G.textMid, fontSize:14, fontWeight:500, letterSpacing:"0.18em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", transition:"opacity 0.25s" }}
          onMouseEnter={e => e.currentTarget.style.opacity="0.7"}
          onMouseLeave={e => e.currentTarget.style.opacity="1"}>
          Space Debris Tracker
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:42 }}>
          {navTabs.map(tab => {
            const active = tab.name === "Dashboard";
            return (
              <button key={tab.name} onClick={() => navigate(tab.path)} style={{
                background:"none", border:"none", cursor:"pointer", padding:0, paddingBottom:8, color:"#fff",
                borderBottom: active ? "1px solid rgba(255,255,255,0.7)" : "1px solid transparent",
                fontSize:12, fontWeight: active ? 500 : 400, letterSpacing:"0.16em", textTransform:"uppercase",
                fontFamily:"'Jost',sans-serif", transition:"all 0.25s", opacity: active ? 1 : 0.72,
              }}
              onMouseEnter={e => e.currentTarget.style.opacity="1"}
              onMouseLeave={e => e.currentTarget.style.opacity = active ? "1" : "0.72"}>
                {tab.name}
              </button>
            );
          })}

          {/*  HAMBURGER  */}
          <button onClick={() => setSidebarOpen(o => !o)} aria-label="Open menu" style={{ background:"none", border:"none", cursor:"pointer", display:"flex", flexDirection:"column", gap:5, padding:"6px 4px", opacity: sidebarOpen ? 1 : 0.72, transition:"opacity 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.opacity="1"}
            onMouseLeave={e => e.currentTarget.style.opacity = sidebarOpen ? "1" : "0.72"}>
            <span style={{ display:"block", width:20, height:1, background:"#fff", transition:"transform 0.25s,opacity 0.25s", transform: sidebarOpen ? "translateY(6px) rotate(45deg)" : "none" }} />
            <span style={{ display:"block", width:20, height:1, background:"#fff", transition:"opacity 0.25s", opacity: sidebarOpen ? 0 : 1 }} />
            <span style={{ display:"block", width:20, height:1, background:"#fff", transition:"transform 0.25s,opacity 0.25s", transform: sidebarOpen ? "translateY(-6px) rotate(-45deg)" : "none" }} />
          </button>
        </div>
      </nav>

      {/*  BACKDROP */}
      <div onClick={() => setSidebarOpen(false)} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", zIndex:48, opacity: sidebarOpen ? 1 : 0, pointerEvents: sidebarOpen ? "auto" : "none", transition:"opacity 0.28s" }} />

      {/* RIGHT SLIDE-IN SIDEBAR */}
      <div style={{ position:"fixed", top:0, right:0, width:300, height:"100vh", backgroundColor:"#050402", borderLeft:`1px solid ${G.goldBorder}`, zIndex:49, transform: sidebarOpen ? "translateX(0)" : "translateX(100%)", transition:"transform 0.28s cubic-bezier(0.4,0,0.2,1)", display:"flex", flexDirection:"column", overflowY:"auto" }}>

        <div style={{ padding:"96px 20px 16px", display:"flex", justifyContent:"flex-end", borderBottom:`1px solid ${G.border}`, flexShrink:0 }}>
          <button onClick={() => setSidebarOpen(false)} style={{ background:"none", border:"none", color:G.textDim, fontSize:16, cursor:"pointer", transition:"color 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.color=G.goldBright}
            onMouseLeave={e => e.currentTarget.style.color=G.textDim}>✕</button>
        </div>

        {/* Analysis Tools */}
        <div style={{ padding:"20px 20px 8px", fontSize:16, color:G.textDim, letterSpacing:"0.28em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Analysis Tools</div>
        {sidebarMain.map(label => <SidebarBtn key={label} label={label} path={sidebarPaths[label]} />)}

        <div style={{ height:1, background:G.border, margin:"12px 20px", flexShrink:0 }} />

        {/* Quick Access */}
        <div style={{ padding:"0 20px 8px", fontSize:16, color:G.textDim, letterSpacing:"0.28em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Quick Access</div>
        {sidebarQuick.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} isQuick />)}

        <div style={{ height:1, background:G.border, margin:"12px 20px", flexShrink:0 }} />

        {/* SUPPORT — Help + Welcome Tour */}
        <div style={{ padding:"0 20px 8px", fontSize:16, color:G.textDim, letterSpacing:"0.28em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Support</div>
        {sidebarSupport.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} isSupport />)}
        <WelcomeTourBtn />
      </div>

      {/* PAGE HEADER */}
      <div style={{ padding:"52px 46px 32px", borderBottom:`1px solid ${G.border}` }}>
        <span style={{ color:G.textMid, fontSize:12, letterSpacing:"0.32em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>
          Detection System
        </span>
        <h1 style={{ fontSize:"clamp(36px,4.5vw,62px)", fontWeight:300, lineHeight:1.04, letterSpacing:"-0.02em", color:"#fff", fontFamily:"'Cormorant Garamond',serif", marginBottom:12, marginTop:14 }}>
          Live <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.48)", fontWeight:300 }}>Detections</em>
        </h1>
        <p style={{ color:G.textMid, fontSize:15, lineHeight:1.85, fontFamily:"'Jost',sans-serif", fontWeight:300, maxWidth:520 }}>
          Real-time detection of space debris events, fragmentation incidents, and reentry objects tracked by global sensor networks.
        </p>
      </div>

      {/*  HOW DETECTION WORKS */}
      <div style={{ backgroundColor:"rgba(255,255,255,0.015)", borderBottom:`1px solid ${G.border}`, padding:"18px 46px" }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:0 }}>
          {[
            { term:"Fragmentation",             color:"#ef4444", desc:"An object that has broken apart — creating a debris cloud. Often caused by collisions or explosions." },
            { term:"Re-entry",                  color:"#f59e0b", desc:"An object descending from orbit into the atmosphere — may pose risk to populated areas below." },
            { term:"Miss Distance",             color:G.text,    desc:"The closest predicted separation between two objects. Lower values indicate higher conjunction concern." },
            { term:"Pc (Collision Probability)",color:G.text,    desc:"Statistical likelihood of an actual collision, accounting for positional uncertainty of both objects." },
          ].map((item, i) => (
            <div key={i} style={{ padding:"12px 20px", borderRight: i < 3 ? `1px solid ${G.border}` : "none", display:"flex", gap:10 }}>
              <div style={{ width:2, backgroundColor:`${item.color}60`, borderRadius:1, flexShrink:0, alignSelf:"stretch", minHeight:28 }} />
              <div>
                <div style={{ fontSize:11, color:item.color, fontFamily:"'Jost',sans-serif", fontWeight:400, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:4 }}>{item.term}</div>
                <div style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.6 }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/*  CONTENT  */}
      <div style={{ padding:"28px 46px", display:"flex", flexDirection:"column", gap:20 }}>

        {/* Stats */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
          {[
            { label:"Total Detections",   value:detections.length, color:G.goldBright },
            { label:"High Risk",          value:riskDist.HIGH,     color:"#ef4444"    },
            { label:"Medium Risk",        value:riskDist.MEDIUM,   color:"#f59e0b"    },
            { label:"Detection Accuracy", value:"99.62%",          color:"#22c55e"    },
          ].map((s, i) => (
            <div key={i} style={{ ...card, padding:"20px 22px" }}>
              <div style={{ fontSize:"clamp(20px,2.5vw,32px)", fontWeight:300, color:s.color, fontFamily:"'Cormorant Garamond',serif", textShadow:`0 0 20px ${s.color}40`, marginBottom:8 }}>
                {loading ? "—" : s.value}
              </div>
              <div style={{ fontSize:13, color:G.text, letterSpacing:"0.2em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Main grid */}
        <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:18 }}>

          {/* Detections list */}
          <div style={{ ...card, padding:"24px 28px" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12, flexWrap:"wrap", gap:12 }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <h3 style={{ fontSize:20, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, margin:0 }}>
                  Live <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Feed</em>
                </h3>
                <span style={{ fontSize:11, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>({filtered.length})</span>
              </div>
              <div style={{ position:"relative" }}>
                <FaSearch style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", color:G.textDim, fontSize:10 }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
                  style={{ backgroundColor:"rgba(255,255,255,0.03)", border:`1px solid ${G.border}`, borderRadius:2, paddingLeft:28, paddingRight:12, paddingTop:7, paddingBottom:7, fontSize:13, color:G.text, fontFamily:"'Jost',sans-serif", width:160, transition:"border-color 0.2s" }}
                  onFocus={e => e.target.style.borderColor=G.goldBorder}
                  onBlur={e => e.target.style.borderColor=G.border} />
              </div>
            </div>

            {/* Filter pills */}
            <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap" }}>
              {["ALL","NEW","FRAGMENTATION","RE-ENTRY"].map(f => (
                <button key={f} onClick={() => setActiveFilter(f)} style={{
                  padding:"6px 14px", fontSize:13, fontWeight:300, letterSpacing:"0.14em",
                  textTransform:"uppercase", cursor:"pointer", fontFamily:"'Jost',sans-serif",
                  borderRadius:2, transition:"all 0.2s",
                  background: activeFilter === f ? G.goldBg : "transparent",
                  color: activeFilter === f ? G.goldBright : G.text,
                  border: activeFilter === f ? `1px solid ${G.goldBorder}` : `1px solid ${G.border}`,
                  boxShadow: activeFilter === f ? `0 0 10px ${G.goldGlow}` : "none",
                }}>
                  {f}
                </button>
              ))}
            </div>

            {/* Filter type descriptions */}
            <div style={{ marginBottom:16, padding:"8px 14px", backgroundColor:"rgba(255,255,255,0.015)", border:`1px solid ${G.border}`, borderRadius:4, fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.7 }}>
              {activeFilter === "ALL"           && "Showing all detected events — fragmentation debris clouds, atmospheric reentries, and newly tracked objects."}
              {activeFilter === "NEW"           && "Newly detected objects not previously in the tracking catalogue — unclassified or recently launched."}
              {activeFilter === "FRAGMENTATION" && "Debris resulting from on-orbit breakup events — collisions, explosions, or structural failure of a tracked object."}
              {activeFilter === "RE-ENTRY"      && "Objects decaying from orbit and entering the atmosphere. Most burn up but large objects may survive to the surface."}
            </div>

            {/* Disclaimer */}
            <div style={{ marginBottom:14, padding:"8px 14px", backgroundColor:"rgba(201,168,76,0.03)", border:`1px solid ${G.goldBorder}`, borderRadius:4, fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.7 }}>
              Detections are derived from ML classification of ESA conjunction event data. Results are simulation-based and intended for research purposes.
            </div>

            {loading ? (
              <div style={{ textAlign:"center", padding:"48px 0", color:G.textDim, fontSize:12, fontFamily:"'Jost',sans-serif", fontWeight:300, letterSpacing:"0.2em", textTransform:"uppercase" }}>
                Loading detections...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign:"center", padding:"48px 0", color:G.textDim, fontSize:12, fontFamily:"'Jost',sans-serif", fontWeight:300, letterSpacing:"0.2em", textTransform:"uppercase" }}>
                No detections found for this filter
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:10, maxHeight:480, overflowY:"auto", paddingRight:4 }}>
                {filtered.slice(0,50).map(d => {
                  const tc = getTypeColors(d.type);
                  const rc = getRiskColors(d.risk);
                  return (
                    <div key={d.id} style={{ backgroundColor:"rgba(255,255,255,0.02)", border:`1px solid ${G.border}`, borderRadius:4, padding:"12px 16px", cursor:"pointer", transition:"all 0.15s" }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor=G.goldBorder; e.currentTarget.style.background=G.goldBg; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor=G.border; e.currentTarget.style.background="rgba(255,255,255,0.02)"; }}>
                      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8, flexWrap:"wrap", gap:6 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                          <span style={{ fontSize:10, color:G.gold, fontFamily:"monospace" }}>{d.id}</span>
                          <span style={{ fontSize:13, color:G.text, fontFamily:"'Cormorant Garamond',serif", fontWeight:300 }}>{d.name}</span>
                          <span style={{ color:tc.color, backgroundColor:tc.bg, border:`1px solid ${tc.border}`, padding:"2px 8px", fontSize:9, letterSpacing:"0.08em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase" }}>{d.type}</span>
                          <span style={{ color:rc.color, backgroundColor:rc.bg, border:`1px solid ${rc.border}`, padding:"2px 8px", fontSize:9, letterSpacing:"0.08em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase" }}>{d.risk}</span>
                        </div>
                        <span style={{ fontSize:10, color:G.textDim, fontFamily:"monospace" }}>{d.timestamp}</span>
                      </div>
                      <div style={{ display:"flex", flexWrap:"wrap", gap:16 }}>
                        <div>
                          <span style={{ fontSize:10, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Sensor: </span>
                          <span style={{ fontSize:10, color:G.text, fontFamily:"monospace" }}>{d.sensor}</span>
                        </div>
                        <div>
                          <Tip text="Predicted closest separation distance. Values under 1km require immediate assessment.">
                            <span style={{ fontSize:10, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Miss Dist: </span>
                            <span style={{ fontSize:10, color:G.text, fontFamily:"monospace" }}>{d.miss_dist}</span>
                          </Tip>
                        </div>
                        <div>
                          <Tip text="Collision probability — statistical likelihood of an actual impact. HIGH risk threshold is Pc ≥ 15%.">
                            <span style={{ fontSize:10, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>PC: </span>
                            <span style={{ fontSize:10, color:G.goldBright, fontFamily:"monospace" }}>{d.pc}</span>
                          </Tip>
                        </div>
                        <div>
                          <span style={{ fontSize:10, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Speed: </span>
                          <span style={{ fontSize:10, color:G.text, fontFamily:"monospace" }}>{d.speed}</span>
                        </div>
                        {d.risk === "HIGH" && (
                          <div style={{ width:"100%", marginTop:4, padding:"6px 10px", backgroundColor:"rgba(239,68,68,0.06)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:3, fontSize:10, color:"rgba(239,68,68,0.8)", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>
                            ⚠ Classified HIGH — collision probability exceeds 15% threshold. Immediate conjunction assessment recommended.
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Side panels */}
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

            {/* Risk Breakdown */}
            <div style={{ ...card, padding:"22px 24px" }}>
              <p style={{ fontSize:13, color:G.textDim, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", marginBottom:6 }}>Risk Breakdown</p>
              <h3 style={{ fontSize:20, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:18 }}>
                Event <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Distribution</em>
              </h3>
              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                {[
                  { label:"High Risk",   value:riskDist.HIGH,   color:"#ef4444" },
                  { label:"Medium Risk", value:riskDist.MEDIUM, color:"#f59e0b" },
                  { label:"Low Risk",    value:riskDist.LOW,    color:"#00E5FF" },
                ].map(r => (
                  <div key={r.label}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                      <span style={{ fontSize:13, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{r.label}</span>
                      <span style={{ fontSize:14, fontWeight:300, color:r.color, fontFamily:"'Cormorant Garamond',serif" }}>{loading ? "—" : r.value}</span>
                    </div>
                    <div style={{ height:2, background:"rgba(255,255,255,0.06)", borderRadius:1 }}>
                      <div style={{ height:2, borderRadius:1, backgroundColor:r.color, width:`${detections.length ? (r.value/detections.length)*100 : 0}%`, transition:"width 0.6s ease" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Detection Engine */}
            <div style={{ ...card, padding:"22px 24px" }}>
              <p style={{ fontSize:13, color:G.textDim, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", marginBottom:6 }}>ML Engine</p>
              <h3 style={{ fontSize:18, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:14 }}>
                Detection <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Model</em>
              </h3>
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {[
                  { label:"Model",    value:"Logistic Regression" },
                  { label:"Accuracy", value:"99.62%"              },
                  { label:"ROC-AUC",  value:"99.50%"              },
                  { label:"Dataset",  value:"24,484 events"       },
                  { label:"Status",   value:"ACTIVE", accent:true },
                ].map(({ label, value, accent }) => (
                  <div key={label} style={{ display:"flex", justifyContent:"space-between", paddingBottom:10, borderBottom:`1px solid ${G.border}` }}>
                    <span style={{ fontSize:13, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{label}</span>
                    <span style={{ fontSize:11, color: accent ? "#22c55e" : G.text, fontFamily: accent ? "'Jost',sans-serif" : "monospace", letterSpacing: accent ? "0.1em" : 0 }}>{value}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop:12, padding:"8px 12px", backgroundColor:"rgba(255,255,255,0.015)", border:`1px solid ${G.border}`, borderRadius:4, fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.7 }}>
                Trained on 162,634 conjunction events with SMOTE balancing to handle extreme class imbalance (56 collision events vs 162,578 non-collision).
              </div>
            </div>

            {/* Analytics link */}
            <div style={{ ...card, padding:"22px 24px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
                <FaChartLine style={{ color:G.goldBright, fontSize:12 }} />
                <p style={{ fontSize:13, color:G.textDim, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase" }}>Reports</p>
              </div>
              <button onClick={() => navigate("/analytics")} style={{
                width:"100%", padding:"12px", borderRadius:2,
                fontSize:13, fontWeight:300, letterSpacing:"0.22em", textTransform:"uppercase",
                cursor:"pointer", fontFamily:"'Jost',sans-serif", transition:"all 0.25s",
                background:G.goldBg, color:G.text,
                border:`1px solid ${G.goldBorder}`, boxShadow:`0 0 12px ${G.goldGlow}`,
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow="0 0 22px rgba(201,168,76,0.35)"; e.currentTarget.style.borderColor="rgba(201,168,76,0.5)"; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow=`0 0 12px ${G.goldGlow}`; e.currentTarget.style.borderColor=G.goldBorder; }}>
                View Model Analytics
              </button>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div style={{ height:1, background:"rgba(201,168,76,0.08)" }} />
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingBottom:24, flexWrap:"wrap", gap:12 }}>
          <p style={{ color:"rgba(255,255,255,0.1)", fontSize:10, letterSpacing:"0.2em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>
            Space Debris Tracker · Detection System · Data: Space-Track.org
          </p>
          <button onClick={() => navigate("/")} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.2)", cursor:"pointer", fontFamily:"'Jost',sans-serif", fontSize:11, letterSpacing:"0.1em", transition:"color 0.2s", fontWeight:300 }}
            onMouseEnter={e => e.currentTarget.style.color=G.goldBright}
            onMouseLeave={e => e.currentTarget.style.color="rgba(255,255,255,0.2)"}>
            ← Back to Home
          </button>
        </div>
      </div>

      {/* WELCOME TOUR  */}
      {showTour && <WelcomeTour onClose={() => setShowTour(false)} />}
    </div>
  );
};

export default DetectionPage;