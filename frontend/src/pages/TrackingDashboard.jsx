import { useState, useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import * as satellite from "satellite.js";
import { FaSearch, FaFilter, FaTimes, FaChartLine, FaFileAlt } from "react-icons/fa";
import CesiumEarth from "../Components/CesiumEarth";
import WelcomeTour, { useTour } from "../Components/WelcomeTour";

/* ── THEME — matches all other pages ── */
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

/* ── TLE PARSER — fixes debris/rocket/country/rcs fields ── */
function parseTLE(obj) {
  const name    = obj.name || "—";
  const rawType = (obj.object_type || obj.type || "UNKNOWN").toUpperCase().trim();
  let altitude = "—", velocity = "—", inclination = "—", period = "—";
  if (obj.tle1 && obj.tle2) {
    try {
      const satrec = satellite.twoline2satrec(obj.tle1, obj.tle2);
      const pv     = satellite.propagate(satrec, new Date());
      if (pv?.position && pv?.velocity) {
        const r = Math.sqrt(pv.position.x**2 + pv.position.y**2 + pv.position.z**2);
        altitude = (r - 6371).toFixed(0);
        const v = Math.sqrt(pv.velocity.x**2 + pv.velocity.y**2 + pv.velocity.z**2);
        velocity = v.toFixed(2);
      }
      inclination = parseFloat(obj.tle2.substring(8,16).trim()).toFixed(2);
      const mm = parseFloat(obj.tle2.substring(52,63).trim());
      if (mm > 0) period = (1440/mm).toFixed(1);
    } catch {}
  }
  return {
    id:      obj.id || obj.norad_id || "—",
    name,
    type:    rawType,
    country: obj.country_code || obj.country || "—",
    rcs:     obj.rcs_size     || obj.size    || "—",
    status:  obj.ops_status_decoded || obj.status || (obj.is_active ? "ACTIVE" : "—"),
    altitude, velocity,
    inc: inclination, period,
    /* ── FIX: risk based on altitude ── */
    risk: calculateRisk(altitude),
    tle1: obj.tle1, tle2: obj.tle2,
  };
}

/* ── FIX: medium = 600-2000, high = <600 ── */
function calculateRisk(altKm) {
  const a = parseFloat(altKm);
  if (isNaN(a) || a <= 0) return "low";
  if (a < 600)            return "high";
  if (a <= 2000)          return "medium";
  return "low";
}

const Tooltip = ({ text, children }) => {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position:"relative", display:"inline-flex", alignItems:"center" }}>
      <span onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)} style={{ cursor:"help" }}>{children}</span>
      {show && (
        <span style={{ position:"absolute", bottom:"calc(100% + 6px)", left:"50%", transform:"translateX(-50%)", backgroundColor:"#0a0a0a", border:"1px solid rgba(255,255,255,0.18)", color:"rgba(255,255,255,0.78)", fontSize:10, padding:"6px 10px", whiteSpace:"nowrap", zIndex:9999, pointerEvents:"none", boxShadow:"0 4px 20px rgba(0,0,0,0.8)", fontFamily:"'Jost',sans-serif", fontWeight:300, letterSpacing:"0.04em", animation:"tooltipIn 0.15s ease" }}>
          {text}
          <span style={{ position:"absolute", top:"100%", left:"50%", transform:"translateX(-50%)", borderLeft:"4px solid transparent", borderRight:"4px solid transparent", borderTop:"4px solid rgba(255,255,255,0.18)" }} />
        </span>
      )}
    </span>
  );
};

const TrackingDashboard = () => {
  const { showTour, setShowTour, resetTour } = useTour();
  const navigate = useNavigate();

  const [selectedObject,   setSelectedObject]   = useState(null);
  const [searchQuery,      setSearchQuery]       = useState("");
  const [debouncedQuery,   setDebouncedQuery]    = useState("");
  const [filterRisk,       setFilterRisk]        = useState("all");
  const [sidebarCollapsed, setSidebarCollapsed]  = useState(false);
  const [sidebarOpen,      setSidebarOpen]       = useState(false);   // RIGHT slide-in sidebar
  const [selectedFilters,  setSelectedFilters]   = useState({ activeSatellites:true, debris:true, rocketBodies:true, unknown:true });
  const [objects,          setObjects]           = useState([]);
  const [totalCount,       setTotalCount]        = useState(0);
  const [assessing,        setAssessing]         = useState(false);
  const [assessResult,     setAssessResult]      = useState(null);
  const [exportMsg,        setExportMsg]         = useState("");
  const [showGlobeHint,    setShowGlobeHint]     = useState(true);
  const [panelVisible,     setPanelVisible]      = useState(false);
  const [globeLoading,     setGlobeLoading]      = useState(true);
  const [loadProgress,     setLoadProgress]      = useState(0);
  const [highRiskCount,    setHighRiskCount]     = useState(0);
  const [scanPos,          setScanPos]           = useState(0);
  const [simTime,          setSimTime]           = useState(new Date());
  const [simPlaying,       setSimPlaying]        = useState(false);
  const [simSpeed,         setSimSpeed]          = useState(1);

  /* ── debounce search ── */
  useEffect(() => {
    const t = setTimeout(() => fetchSatellites(debouncedQuery), 400);
    return () => clearTimeout(t);
  }, [debouncedQuery]);

  /* ── loading progress ── */
  useEffect(() => {
    let prog = 0;
    const timer = setInterval(() => {
      prog += Math.random()*10+4;
      if (prog >= 100) { setLoadProgress(100); setTimeout(() => setGlobeLoading(false),700); clearInterval(timer); }
      else setLoadProgress(Math.min(prog,94));
    }, 280);
    return () => clearInterval(timer);
  }, []);

  /* ── scan line ── */
  useEffect(() => {
    const t = setInterval(() => setScanPos(p => (p+0.4)%100), 16);
    return () => clearInterval(t);
  }, []);

  /* ── time simulation ── */
  useEffect(() => {
    if (!simPlaying) return;
    const t = setInterval(() => setSimTime(p => new Date(p.getTime() + simSpeed*60000)), 1000);
    return () => clearInterval(t);
  }, [simPlaying, simSpeed]);

  useEffect(() => {
    if (simPlaying) return;
    const t = setInterval(() => setSimTime(new Date()), 1000);
    return () => clearInterval(t);
  }, [simPlaying]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/satellites/?page_size=1")
      .then(r=>r.json()).then(d=>setTotalCount(d.count||0)).catch(()=>{});
  }, []);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/collisions/")
      .then(r=>r.json()).then(d=>setHighRiskCount(d.risk_distribution?.HIGH||0)).catch(()=>{});
  }, []);

  useEffect(() => {
    if (selectedObject) { setPanelVisible(false); setTimeout(()=>setPanelVisible(true),50); setShowGlobeHint(false); }
  }, [selectedObject]);

  const fetchSatellites = useCallback(async (search="") => {
    const url = search
      ? `http://127.0.0.1:8000/api/satellites/?search=${encodeURIComponent(search)}&page_size=20000`
      : `http://127.0.0.1:8000/api/satellites/?page_size=20000`;
    try {
      const res  = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      setObjects(data.results||data);
    } catch {}
  }, []);

  useEffect(() => { fetchSatellites(); }, [fetchSatellites]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("search");
    if (q) { setSearchQuery(q); setDebouncedQuery(q); }
  }, []);

  /* ── FIX: use includes() for type matching ── */
  const stats = {
    total:        totalCount || objects.length,
    satellites:   objects.filter(o => (o.object_type||o.type||"").toUpperCase().trim() === "PAYLOAD").length,
    debris:       objects.filter(o => (o.object_type||o.type||"").toUpperCase().trim().includes("DEBRIS")).length,
    rocketBodies: objects.filter(o => (o.object_type||o.type||"").toUpperCase().trim().includes("ROCKET")).length,
    unknown:      objects.filter(o => { const t=(o.object_type||o.type||"").toUpperCase().trim(); return !t||t==="UNKNOWN"; }).length,
  };

  /* ── FIX: use includes() in filter too ── */
  const filteredObjects = objects.filter(obj => {
    const t = (obj.object_type||obj.type||"").toUpperCase().trim();
    const none = !selectedFilters.activeSatellites && !selectedFilters.debris && !selectedFilters.rocketBodies && !selectedFilters.unknown;
    const matchType = none ||
      (selectedFilters.activeSatellites && t==="PAYLOAD")       ||
      (selectedFilters.debris           && t.includes("DEBRIS"))||
      (selectedFilters.rocketBodies     && t.includes("ROCKET"))||
      (selectedFilters.unknown          && (!t||t==="UNKNOWN"));
    /* risk filter — must compute risk per object */
    const parsed = parseTLE(obj);
    const matchRisk = filterRisk==="all" || parsed.risk===filterRisk;
    return matchType && matchRisk;
  });

  const runCollisionAssessment = async () => {
    if (!selectedObject) return;
    setAssessing(true); setAssessResult(null);
    try {
      const alt = parseFloat(selectedObject.altitude)||500;
      const vel = parseFloat(selectedObject.velocity)||7.5;
      const payload = {
        time_to_tca:1.5,
        miss_distance: alt<600?200+Math.random()*300:5000+Math.random()*10000,
        relative_speed:vel*1000,
        mahalanobis_distance:alt<600?3.5:1.2,
        relative_position_r:alt<600?50:500, relative_position_t:alt<600?100:2000, relative_position_n:alt<600?80:1500,
        relative_velocity_r:-1.2, relative_velocity_t:vel, relative_velocity_n:0.3,
        t_sigma_r:alt<600?20:100, t_sigma_t:alt<600?30:150, t_sigma_n:alt<600?25:120,
        c_sigma_r:alt<600?40:200, c_sigma_t:alt<600?50:250, c_sigma_n:alt<600?35:180,
        object_count:3,
      };
      const res = await fetch("http://127.0.0.1:8000/api/assess/",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      setAssessResult(await res.json());
    } catch { setAssessResult({error:"Assessment failed — check Django server"}); }
    finally { setAssessing(false); }
  };

  const exportObjectData = () => {
    if (!selectedObject) return;
    const blob = new Blob([JSON.stringify(selectedObject,null,2)],{type:"application/json"});
    const url  = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"),{href:url,download:`${selectedObject.name}_data.json`}).click();
    URL.revokeObjectURL(url);
    setExportMsg("Exported"); setTimeout(()=>setExportMsg(""),2000);
  };

  const getRiskColor = r => r==="high"?"rgba(239,68,68,0.9)":r==="medium"?"rgba(245,158,11,0.9)":"rgba(255,255,255,0.4)";
  const getTypeLabel = t => { const u=(t||"").toUpperCase().trim(); if(u==="PAYLOAD")return"SAT"; if(u.includes("ROCKET"))return"R/B"; if(u.includes("DEBRIS"))return"DEB"; return"UNK"; };
  const getTypeBg    = t => { const u=(t||"").toUpperCase().trim(); if(u==="PAYLOAD")return{color:"rgba(255,255,255,0.78)",border:"rgba(255,255,255,0.3)"}; if(u.includes("DEBRIS"))return{color:"rgba(239,68,68,0.85)",border:"rgba(239,68,68,0.35)"}; if(u.includes("ROCKET"))return{color:"rgba(245,158,11,0.85)",border:"rgba(245,158,11,0.35)"}; return{color:"rgba(255,255,255,0.45)",border:"rgba(255,255,255,0.18)"}; };

  const handleGlobeSelect = useCallback((data) => {
    if (!data) { setSelectedObject(null); setAssessResult(null); return; }
    const parsed = parseTLE(data.sat);
    setSelectedObject(parsed); setAssessResult(null);
    try {
      const existing = JSON.parse(localStorage.getItem("trackedObjects")||"[]");
      if (!existing.find(o=>String(o.id)===String(parsed.id))) {
        localStorage.setItem("trackedObjects",JSON.stringify([{id:parsed.id,name:parsed.name,type:parsed.type,altitude:parsed.altitude,velocity:parsed.velocity,inc:parsed.inc,period:parsed.period,country:parsed.country,status:parsed.status,risk:parsed.risk,trackedAt:new Date().toISOString()},...existing].slice(0,50)));
      }
    } catch {}
  }, []);

  const handleStatsUpdate = useCallback(()=>{},[]);

  const displayRisk = assessResult?.risk_level||(selectedObject?.risk||"low").toUpperCase();
  const displayPC   = assessResult?(assessResult.collision_probability*100).toFixed(4)+"%":selectedObject?.risk==="high"?"7.2%":selectedObject?.risk==="medium"?"2.1%":"0.3%";
  const riskBorderColor = displayRisk==="HIGH"?"rgba(239,68,68,0.45)":displayRisk==="MEDIUM"?"rgba(245,158,11,0.45)":"rgba(255,255,255,0.12)";
  const riskTextColor   = displayRisk==="HIGH"?"rgba(239,68,68,0.95)":displayRisk==="MEDIUM"?"rgba(245,158,11,0.95)":"rgba(255,255,255,0.65)";

  const navTabs = [
    {name:"Dashboard",  path:"/tracking",   active:true  },
    {name:"Objects",    path:"/objects",    active:false },
    {name:"Collisions", path:"/collisions", active:false, badge:highRiskCount>0?highRiskCount:null},
    {name:"Maneuvers",  path:"/maneuvers",  active:false },
    {name:"Analytics",  path:"/analytics",  active:false },
  ];

  const sidebarAnalysis = [{label:"Analytics",path:"/analytics"},{label:"Detection",path:"/detection"},{label:"Prediction",path:"/prediction"},{label:"Comparison",path:"/comparison"},{label:"Reports",path:"/reports"}];

  // UPDATED: added Homepage and Awareness to Quick Access ──
  const sidebarQuick = [
    {label:"Homepage",   path:"/"},
    {label:"Awareness",  path:"/awareness"},
    {label:"Maneuvers",  path:"/maneuvers"},
  ];

  // UPDATED: added Welcome Tour to Support ──
  const sidebarSupport = [
    {label:"Help", path:"/help"},
  ];

  const currentPath = window.location.pathname;

  const SidebarBtn = ({label,path,isQuick=false}) => {
    const active = currentPath===path;
    return (
      <button onClick={()=>{navigate(path);setSidebarOpen(false);}} style={{display:"flex",alignItems:"center",gap:10,padding:isQuick?"10px 20px":"12px 20px",background:active?"rgba(255,255,255,0.03)":"transparent",border:"none",borderLeft:active?`1px solid ${G.goldBright}`:"1px solid transparent",color:active?G.goldBright:"#fff",fontSize:12,fontWeight:active?500:400,letterSpacing:"0.16em",textTransform:"uppercase",cursor:"pointer",fontFamily:"'Jost',sans-serif",textAlign:"left",width:"100%",transition:"all 0.2s"}}
        onMouseEnter={e=>{if(!active){e.currentTarget.style.background="rgba(255,255,255,0.03)";e.currentTarget.style.borderLeftColor=G.goldBorder;}}}
        onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.borderLeftColor="transparent";}}}>
        {isQuick&&<span style={{color:G.textDim}}>→</span>}{label}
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

  const formatSimTime = d => d.toISOString().replace("T"," ").slice(0,19)+" UTC";

  return (
    <div style={{position:"relative",width:"100vw",height:"100vh",backgroundColor:"#000",overflow:"hidden",fontFamily:"'Jost',sans-serif"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');
        @keyframes tooltipIn    {from{opacity:0;transform:translateX(-50%) translateY(4px);}to{opacity:1;transform:translateX(-50%) translateY(0);}}
        @keyframes slideInRight {from{opacity:0;transform:translateX(30px);}to{opacity:1;transform:translateX(0);}}
        @keyframes slideInLeft  {from{opacity:0;transform:translateX(-30px);}to{opacity:1;transform:translateX(0);}}
        @keyframes fadeInDown   {from{opacity:0;transform:translateY(-12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes fadeInUp     {from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes blink        {0%,100%{opacity:1;}50%{opacity:0.25;}}
        @keyframes spin         {to{transform:rotate(360deg);}}
        @keyframes hintFloat    {0%,100%{transform:translateY(0);}50%{transform:translateY(-3px);}}
        @keyframes pulseRed     {0%,100%{box-shadow:0 0 6px rgba(239,68,68,0.4);}50%{box-shadow:0 0 18px rgba(239,68,68,0.8);}}
        .sidebar-row:hover{background:rgba(255,255,255,0.05)!important;}
        .action-btn-primary{transition:all 0.22s ease;}
        .action-btn-primary:hover{background:rgba(255,255,255,0.1)!important;border-color:rgba(255,255,255,0.4)!important;color:rgba(255,255,255,0.95)!important;}
        .action-btn-ghost{transition:all 0.22s ease;}
        .action-btn-ghost:hover{background:rgba(255,255,255,0.06)!important;border-color:rgba(255,255,255,0.25)!important;color:rgba(255,255,255,0.82)!important;}
        ::-webkit-scrollbar{width:2px;}
        ::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.12);border-radius:2px;}
        input::placeholder{color:rgba(255,255,255,0.25);letter-spacing:0.06em;}
        @media(max-width:768px){
          .left-sidebar{display:none!important;}
          .right-panel{width:260px!important;}
          .nav-tabs-row{gap:16px!important;}
        }
      `}</style>

      {/* ── NAVBAR — matches all other pages exactly ── */}
      <nav style={{position:"absolute",top:0,left:0,right:0,zIndex:40,background:"rgba(0,0,0,0.85)",backdropFilter:"blur(18px)",borderBottom:"1px solid rgba(255,255,255,0.05)",animation:"fadeInDown 0.5s ease",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 46px",height:82}}>
        <div onClick={()=>navigate("/")} style={{cursor:"pointer",color:G.textMid,fontSize:14,fontWeight:500,letterSpacing:"0.18em",textTransform:"uppercase",fontFamily:"'Jost',sans-serif",transition:"opacity 0.25s"}}
          onMouseEnter={e=>e.currentTarget.style.opacity="0.7"}
          onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
          Space Debris Tracker
        </div>

        <div className="nav-tabs-row" style={{display:"flex",alignItems:"center",gap:42,animation:"slideInRight 0.5s ease"}}>
          {navTabs.map(tab => (
            <button key={tab.name} onClick={()=>navigate(tab.path)} style={{background:"none",border:"none",cursor:"pointer",padding:0,paddingBottom:8,color:"#fff",borderBottom:tab.active?"1px solid rgba(255,255,255,0.7)":"1px solid transparent",fontSize:12,fontWeight:tab.active?500:400,letterSpacing:"0.16em",textTransform:"uppercase",fontFamily:"'Jost',sans-serif",transition:"all 0.25s",opacity:tab.active?1:0.72,position:"relative"}}
              onMouseEnter={e=>e.currentTarget.style.opacity="1"}
              onMouseLeave={e=>e.currentTarget.style.opacity=tab.active?"1":"0.72"}>
              {tab.name}
              {tab.badge&&(
                <span style={{position:"absolute",top:-4,right:-14,backgroundColor:"rgba(239,68,68,0.9)",color:"#fff",fontSize:8,fontWeight:500,borderRadius:6,padding:"1px 4px",minWidth:14,textAlign:"center",animation:"pulseRed 2s ease infinite"}}>
                  {tab.badge}
                </span>
              )}
            </button>
          ))}

          {/* Hamburger — same as all other pages */}
          <button onClick={()=>setSidebarOpen(o=>!o)} aria-label="Open menu" style={{background:"none",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",gap:5,padding:"6px 4px",opacity:sidebarOpen?1:0.72,transition:"opacity 0.2s"}}
            onMouseEnter={e=>e.currentTarget.style.opacity="1"}
            onMouseLeave={e=>e.currentTarget.style.opacity=sidebarOpen?"1":"0.72"}>
            <span style={{display:"block",width:20,height:1,background:"#fff",transition:"transform 0.25s,opacity 0.25s",transform:sidebarOpen?"translateY(6px) rotate(45deg)":"none"}}/>
            <span style={{display:"block",width:20,height:1,background:"#fff",transition:"opacity 0.25s",opacity:sidebarOpen?0:1}}/>
            <span style={{display:"block",width:20,height:1,background:"#fff",transition:"transform 0.25s,opacity 0.25s",transform:sidebarOpen?"translateY(-6px) rotate(-45deg)":"none"}}/>
          </button>
        </div>
      </nav>

      {/* ── RIGHT SLIDE-IN SIDEBAR — same as all other pages ── */}
      <div onClick={()=>setSidebarOpen(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",zIndex:48,opacity:sidebarOpen?1:0,pointerEvents:sidebarOpen?"auto":"none",transition:"opacity 0.28s"}}/>
      <div style={{position:"fixed",top:0,right:0,width:300,height:"100vh",backgroundColor:"#050402",borderLeft:`1px solid ${G.goldBorder}`,zIndex:49,transform:sidebarOpen?"translateX(0)":"translateX(100%)",transition:"transform 0.28s cubic-bezier(0.4,0,0.2,1)",display:"flex",flexDirection:"column",overflowY:"auto"}}>
        <div style={{padding:"60px 20px 10px",display:"flex",justifyContent:"flex-end",borderBottom:`1px solid ${G.border}`,flexShrink:0}}>
          <button onClick={()=>setSidebarOpen(false)} style={{background:"none",border:"none",color:G.textDim,fontSize:16,cursor:"pointer",transition:"color 0.2s"}}
            onMouseEnter={e=>e.currentTarget.style.color=G.goldBright}
            onMouseLeave={e=>e.currentTarget.style.color=G.textDim}>✕</button>
        </div>

        {/* Analysis Tools section — unchanged */}
        <div style={{padding:"20px 20px 8px",fontSize:16,color:G.textDim,letterSpacing:"0.28em",textTransform:"uppercase",fontFamily:"'Jost',sans-serif",fontWeight:300}}>Analysis Tools</div>
        {sidebarAnalysis.map(item=><SidebarBtn key={item.label} label={item.label} path={item.path}/>)}

        <div style={{height:1,background:G.border,margin:"12px 20px",flexShrink:0}}/>

        {/* ── UPDATED Quick Access — now includes Homepage + Awareness ── */}
        <div style={{padding:"0 20px 8px",fontSize:16,color:G.textDim,letterSpacing:"0.28em",textTransform:"uppercase",fontFamily:"'Jost',sans-serif",fontWeight:300}}>Quick Access</div>
        {sidebarQuick.map(item=><SidebarBtn key={item.label} label={item.label} path={item.path} isQuick/>)}

        <div style={{height:1,background:G.border,margin:"12px 20px",flexShrink:0}}/>

        {/* ── UPDATED Support — now includes Welcome Tour button ── */}
        <div style={{padding:"0 20px 8px",fontSize:16,color:G.textDim,letterSpacing:"0.28em",textTransform:"uppercase",fontFamily:"'Jost',sans-serif",fontWeight:300}}>Support</div>
        {sidebarSupport.map(item=><SidebarBtn key={item.label} label={item.label} path={item.path} isQuick/>)}
        <WelcomeTourBtn />
      </div>

      {/* ── MAIN LAYOUT ── */}
      <div style={{position:"absolute",top:82,left:0,right:0,bottom:0,display:"flex"}}>

        {/* ── LEFT FILTER SIDEBAR ── */}
        {!sidebarCollapsed&&(
          <div className="left-sidebar" style={{width:272,display:"flex",flexDirection:"column",backgroundColor:"rgba(0,0,0,0.45)",backdropFilter:"blur(18px)",WebkitBackdropFilter:"blur(18px)",borderRight:"1px solid rgba(255,255,255,0.07)",zIndex:10,flexShrink:0,animation:"slideInLeft 0.4s ease",overflow:"hidden",minHeight:0}}>

            <div style={{padding:"16px 16px 12px",borderBottom:"1px solid rgba(255,255,255,0.06)",flexShrink:0}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                <span style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.45)",fontSize:9,letterSpacing:"0.3em",fontWeight:400,textTransform:"uppercase"}}>Filters</span>
                <button onClick={()=>setSidebarCollapsed(true)} style={{background:"none",border:"none",color:"rgba(255,255,255,0.3)",cursor:"pointer",padding:2,transition:"color 0.2s"}}
                  onMouseEnter={e=>e.currentTarget.style.color="rgba(255,255,255,0.75)"}
                  onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.3)"}>
                  <FaTimes size={10}/>
                </button>
              </div>

              {/* Search */}
              <div style={{position:"relative",marginBottom:14}}>
                <FaSearch style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:"rgba(255,255,255,0.3)",fontSize:10}}/>
                <input type="text" placeholder="Search by name or NORAD ID" value={searchQuery}
                  onChange={e=>{setSearchQuery(e.target.value);setDebouncedQuery(e.target.value);}}
                  style={{width:"100%",backgroundColor:"rgba(201,168,76,0.02)",border:`1px solid ${G.goldBorder}`,boxShadow:`0 0 14px ${G.goldGlow}`,color:"rgba(255,255,255,0.88)",padding:"9px 9px 9px 30px",fontSize:11,fontFamily:"'Jost',sans-serif",fontWeight:300,outline:"none",boxSizing:"border-box",letterSpacing:"0.04em",transition:"border-color 0.2s"}}
                  onFocus={e=>{e.target.style.borderColor="rgba(201,168,76,0.5)";}}
                  onBlur={e=>{e.target.style.borderColor=G.goldBorder;}}/>
              </div>

              {/* Object Type */}
              <div style={{marginBottom:8}}>
                <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",letterSpacing:"0.22em",textTransform:"uppercase",marginBottom:8,fontFamily:"'Jost',sans-serif",fontWeight:400}}>Object Type</div>
                {[
                  {key:"activeSatellites",label:"Active Satellites",count:stats.satellites},
                  {key:"debris",          label:"Debris",           count:stats.debris},
                  {key:"rocketBodies",    label:"Rocket Bodies",    count:stats.rocketBodies},
                  {key:"unknown",         label:"Unknown",          count:stats.unknown},
                ].map(f=>(
                  <div key={f.key} className="sidebar-row"
                    onClick={()=>setSelectedFilters(prev=>({...prev,[f.key]:!prev[f.key]}))}
                    style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"7px 8px",cursor:"pointer",marginBottom:2,transition:"background 0.15s"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{width:13,height:13,border:selectedFilters[f.key]?"none":"1px solid rgba(255,255,255,0.22)",backgroundColor:selectedFilters[f.key]?"rgba(255,255,255,0.85)":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all 0.2s"}}>
                        {selectedFilters[f.key]&&<span style={{color:"#000",fontSize:9,fontWeight:700,lineHeight:1}}>✓</span>}
                      </div>
                      <span style={{fontSize:11,color:"rgba(255,255,255,0.68)",fontFamily:"'Jost',sans-serif",fontWeight:300}}>{f.label}</span>
                    </div>
                    <span style={{fontSize:10,color:"rgba(255,255,255,0.35)",fontFamily:"'Jost',sans-serif",fontWeight:300}}>{f.count.toLocaleString()}</span>
                  </div>
                ))}
              </div>

              {/* Risk filter */}
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:4}}>
                {["all","high","medium","low"].map(r=>(
                  <button key={r} onClick={()=>setFilterRisk(r)} style={{padding:"6px 0",fontSize:9,fontWeight:300,textTransform:"uppercase",cursor:"pointer",fontFamily:"'Jost',sans-serif",letterSpacing:"0.1em",transition:"all 0.2s",backgroundColor:filterRisk===r?"rgba(201,168,76,0.08)":"rgba(255,255,255,0.01)",color:filterRisk===r?"rgba(255,220,160,0.96)":"rgba(255,255,255,0.42)",border:filterRisk===r?`1px solid ${G.goldBorder}`:"1px solid rgba(255,255,255,0.08)",boxShadow:filterRisk===r?`0 0 16px ${G.goldGlow}`:"none"}}>
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Object list */}
            <div style={{flex:1,overflowY:"auto",minHeight:0}}>
              <div style={{display:"flex",justifyContent:"space-between",padding:"10px 16px 6px",fontSize:9,color:"rgba(255,255,255,0.32)",textTransform:"uppercase",letterSpacing:"0.18em",fontFamily:"'Jost',sans-serif",fontWeight:300}}>
                <span>Objects</span>
                <span>{filteredObjects.length.toLocaleString()}</span>
              </div>

              {filteredObjects.slice(0,100).map((obj,idx)=>{
                const parsed = parseTLE(obj);
                const tb     = getTypeBg(obj.object_type||obj.type);
                const isSel  = selectedObject?.id===(obj.id||obj.norad_id);
                const isHigh = parsed.risk==="high";
                return (
                  <div key={obj.id||obj.norad_id||obj.name} className="sidebar-row"
                    onClick={()=>{setSelectedObject(parseTLE(obj));setAssessResult(null);}}
                    style={{padding:"9px 16px",borderBottom:"1px solid rgba(255,255,255,0.04)",cursor:"pointer",transition:"background 0.15s",backgroundColor:isSel?"rgba(255,255,255,0.06)":"transparent",borderLeft:isSel?"2px solid rgba(255,255,255,0.5)":isHigh?"2px solid rgba(239,68,68,0.4)":"2px solid transparent",animation:`fadeInUp 0.3s ease ${Math.min(idx*0.02,0.4)}s both`}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
                      <div style={{flex:1,minWidth:0,marginRight:8}}>
                        <div style={{fontSize:11,fontWeight:400,color:"rgba(255,255,255,0.88)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontFamily:"'Jost',sans-serif"}}>{obj.name}</div>
                        <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",fontFamily:"'Jost',sans-serif",fontWeight:300}}>{obj.id||obj.norad_id||"—"}</div>
                      </div>
                      <span style={{color:tb.color,border:`1px solid ${tb.border}`,padding:"1px 6px",fontSize:9,fontWeight:400,fontFamily:"'Jost',sans-serif",flexShrink:0,letterSpacing:"0.06em"}}>
                        {getTypeLabel(obj.object_type||obj.type)}
                      </span>
                    </div>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <span style={{fontSize:9,color:"rgba(255,255,255,0.32)",fontFamily:"'Jost',sans-serif",fontWeight:300}}>{obj.ops_status_decoded||obj.status||"—"}</span>
                      <span style={{fontSize:9,fontWeight:400,color:getRiskColor(parsed.risk),fontFamily:"'Jost',sans-serif",textTransform:"uppercase",letterSpacing:"0.08em",animation:isHigh?"blink 2s ease infinite":undefined}}>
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
        {sidebarCollapsed&&(
          <button onClick={()=>setSidebarCollapsed(false)} style={{position:"absolute",left:16,top:16,zIndex:20,background:"rgba(0,0,0,0.4)",border:"1px solid rgba(255,255,255,0.15)",backdropFilter:"blur(10px)",color:"rgba(255,255,255,0.55)",borderRadius:0,padding:"8px 10px",cursor:"pointer",fontFamily:"'Jost',sans-serif",transition:"all 0.2s"}}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.1)";e.currentTarget.style.color="rgba(255,255,255,0.9)";}}
            onMouseLeave={e=>{e.currentTarget.style.background="rgba(0,0,0,0.4)";e.currentTarget.style.color="rgba(255,255,255,0.55)";}}>
            <FaFilter size={12}/>
          </button>
        )}

        {/* ── GLOBE ── */}
        <div style={{flex:1,position:"relative"}}>
          <CesiumEarth searchQuery={searchQuery} selectedFilters={selectedFilters} onSelect={handleGlobeSelect} onStatsUpdate={handleStatsUpdate}/>

          {/* Loading overlay */}
          {globeLoading&&(
            <div style={{position:"absolute",inset:0,zIndex:15,backgroundColor:"rgba(0,0,0,0.92)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",backdropFilter:"blur(8px)"}}>
              <div style={{width:48,height:48,border:"1px solid rgba(255,255,255,0.1)",borderTop:"1px solid rgba(255,255,255,0.55)",borderRadius:"50%",marginBottom:28,animation:"spin 1.2s linear infinite"}}/>
              <div style={{fontFamily:"'Cormorant Garamond',serif",color:"rgba(255,255,255,0.82)",fontSize:24,fontWeight:300,letterSpacing:"-0.01em",marginBottom:10}}>Loading Orbital Data</div>
              <div style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.35)",fontSize:11,fontWeight:300,letterSpacing:"0.12em",marginBottom:28}}>
                Fetching {stats.total>0?stats.total.toLocaleString():"30,124"} tracked objects
              </div>
              <div style={{width:240,height:1,backgroundColor:"rgba(255,255,255,0.08)",overflow:"hidden"}}>
                <div style={{height:"100%",backgroundColor:"rgba(255,255,255,0.55)",width:`${loadProgress}%`,transition:"width 0.3s ease"}}/>
              </div>
              <div style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.25)",fontSize:9,fontWeight:300,letterSpacing:"0.2em",marginTop:10,textTransform:"uppercase"}}>{Math.round(loadProgress)}%</div>
            </div>
          )}

          {/* Scan line */}
          {!globeLoading&&(
            <div style={{position:"absolute",left:0,right:0,top:`${scanPos}%`,height:1,background:"linear-gradient(to right,transparent,rgba(255,255,255,0.05),rgba(255,255,255,0.08),rgba(255,255,255,0.05),transparent)",pointerEvents:"none",zIndex:5}}/>
          )}

          {/* HIGH RISK alert banner */}
          {highRiskCount>0&&!globeLoading&&(
            <div style={{position:"absolute",top:16,left:"50%",transform:"translateX(-50%)",zIndex:20,backgroundColor:"rgba(239,68,68,0.12)",border:"1px solid rgba(239,68,68,0.4)",padding:"8px 20px",display:"flex",alignItems:"center",gap:10,animation:"pulseRed 2.5s ease infinite",backdropFilter:"blur(10px)",pointerEvents:"none"}}>
              <div style={{width:6,height:6,borderRadius:"50%",backgroundColor:"#ef4444",animation:"blink 1s ease infinite",flexShrink:0}}/>
              <span style={{fontSize:11,color:"rgba(239,68,68,0.9)",fontFamily:"'Jost',sans-serif",fontWeight:400,letterSpacing:"0.1em",textTransform:"uppercase"}}>{highRiskCount} HIGH RISK CONJUNCTION {highRiskCount===1?"EVENT":"EVENTS"}</span>
            </div>
          )}

          {/* Globe hint — positioned bottom right to avoid overlap */}
          {showGlobeHint&&objects.length>0&&!globeLoading&&(
            <div style={{position:"absolute",bottom:160,right:selectedObject?336:16,zIndex:20,pointerEvents:"none",backgroundColor:"rgba(0,0,0,0.7)",border:"1px solid rgba(255,255,255,0.12)",padding:"9px 16px",display:"flex",alignItems:"center",gap:10,animation:"hintFloat 2.5s ease infinite",backdropFilter:"blur(10px)"}}>
              <div style={{width:5,height:5,borderRadius:"50%",backgroundColor:"rgba(255,255,255,0.65)",animation:"blink 1.2s ease infinite",flexShrink:0}}/>
              <span style={{fontSize:10,color:"rgba(255,255,255,0.58)",fontFamily:"'Jost',sans-serif",fontWeight:300,letterSpacing:"0.12em",textTransform:"uppercase"}}>Click any satellite to select it</span>
            </div>
          )}

          {/* TIME SIMULATION BAR */}
          {!globeLoading&&(
            <div style={{position:"absolute",bottom:0,left:0,right:0,zIndex:20,backgroundColor:"rgba(0,0,0,0.72)",borderTop:`1px solid ${G.goldBorder}`,padding:"8px 20px",display:"flex",flexWrap:"wrap",alignItems:"center",justifyContent:"space-between",gap:10,backdropFilter:"blur(14px)"}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:9,color:G.textDim,letterSpacing:"0.22em",textTransform:"uppercase",fontFamily:"'Jost',sans-serif",fontWeight:300}}>Sim Time</span>
                <span style={{color:G.text,fontFamily:"monospace",fontSize:11}}>{formatSimTime(simTime)}</span>
                {simPlaying&&(
                  <span style={{display:"flex",alignItems:"center",gap:4}}>
                    <div style={{width:5,height:5,borderRadius:"50%",background:"#22c55e",animation:"blink 1s ease infinite"}}/>
                    <span style={{color:"#22c55e",fontSize:9,fontFamily:"'Jost',sans-serif",letterSpacing:"0.1em"}}>LIVE</span>
                  </span>
                )}
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <button onClick={()=>setSimTime(p=>new Date(p.getTime()-3600000*6))} style={{background:"transparent",border:`1px solid ${G.border}`,color:G.textMid,padding:"4px 10px",fontSize:9,cursor:"pointer",fontFamily:"'Jost',sans-serif",letterSpacing:"0.1em",transition:"all 0.2s"}}
                  onMouseEnter={e=>{e.currentTarget.style.color=G.goldBright;e.currentTarget.style.borderColor=G.goldBorder;}}
                  onMouseLeave={e=>{e.currentTarget.style.color=G.textMid;e.currentTarget.style.borderColor=G.border;}}>−6H</button>
                <button onClick={()=>setSimPlaying(p=>!p)} style={{background:simPlaying?G.goldBg:"transparent",border:`1px solid ${simPlaying?G.goldBorder:G.border}`,color:simPlaying?G.goldBright:G.textMid,padding:"4px 14px",fontSize:9,cursor:"pointer",fontFamily:"'Jost',sans-serif",letterSpacing:"0.12em",textTransform:"uppercase",transition:"all 0.2s",boxShadow:simPlaying?`0 0 10px ${G.goldGlow}`:"none"}}>
                  {simPlaying?"Pause":"Play"}
                </button>
                <button onClick={()=>setSimTime(p=>new Date(p.getTime()+3600000*6))} style={{background:"transparent",border:`1px solid ${G.border}`,color:G.textMid,padding:"4px 10px",fontSize:9,cursor:"pointer",fontFamily:"'Jost',sans-serif",letterSpacing:"0.1em",transition:"all 0.2s"}}
                  onMouseEnter={e=>{e.currentTarget.style.color=G.goldBright;e.currentTarget.style.borderColor=G.goldBorder;}}
                  onMouseLeave={e=>{e.currentTarget.style.color=G.textMid;e.currentTarget.style.borderColor=G.border;}}>+6H</button>
                <select value={simSpeed} onChange={e=>setSimSpeed(Number(e.target.value))} style={{background:G.goldBg,border:`1px solid ${G.goldBorder}`,color:G.goldBright,padding:"4px 8px",fontSize:9,cursor:"pointer",fontFamily:"'Jost',sans-serif",outline:"none"}}>
                  {[1,5,10,60].map(s=><option key={s} value={s}>{s}x</option>)}
                </select>
              </div>
              {/* Inclination legend — moved here to avoid overlap */}
              <div style={{display:"flex",gap:14,alignItems:"center",flexWrap:"wrap"}}>
                <span style={{fontSize:9,color:G.textDim,letterSpacing:"0.22em",textTransform:"uppercase",fontFamily:"'Jost',sans-serif",fontWeight:300}}>Inclination:</span>
                {[{color:"#ef4444",label:"Equatorial"},{color:"#f97316",label:"Low"},{color:"#facc15",label:"Medium"},{color:"#4ade80",label:"High"},{color:"#60a5fa",label:"Retrograde"}].map(({color,label})=>(
                  <div key={label} style={{display:"flex",alignItems:"center",gap:4}}>
                    <div style={{width:6,height:6,borderRadius:"50%",backgroundColor:color,flexShrink:0}}/>
                    <span style={{fontSize:9,color:"rgba(255,255,255,0.55)",fontFamily:"'Jost',sans-serif",fontWeight:300}}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT DETAIL PANEL ── */}
        {selectedObject&&(
          <div className="right-panel" style={{width:300,overflowY:"auto",backgroundColor:"rgba(0,0,0,0.45)",backdropFilter:"blur(18px)",WebkitBackdropFilter:"blur(18px)",borderLeft:"1px solid rgba(255,255,255,0.07)",zIndex:10,flexShrink:0,opacity:panelVisible?1:0,transform:panelVisible?"translateX(0)":"translateX(30px)",transition:"opacity 0.3s ease,transform 0.3s ease",paddingBottom:60}}>
            <div style={{padding:"20px 18px"}}>

              {/* Header */}
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:20,paddingBottom:16,borderBottom:"1px solid rgba(255,255,255,0.08)"}}>
                <div style={{flex:1,minWidth:0,marginRight:12}}>
                  <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:20,fontWeight:300,color:"rgba(255,255,255,0.95)",marginBottom:4,wordBreak:"break-word",lineHeight:1.15,letterSpacing:"-0.01em"}}>{selectedObject.name}</div>
                  <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",fontFamily:"'Jost',sans-serif",fontWeight:300,letterSpacing:"0.12em",textTransform:"uppercase"}}>NORAD {selectedObject.id}</div>
                </div>
                <button onClick={()=>{setSelectedObject(null);setAssessResult(null);}} style={{background:"none",border:"none",color:"rgba(255,255,255,0.3)",cursor:"pointer",padding:4,transition:"color 0.2s",flexShrink:0}}
                  onMouseEnter={e=>e.currentTarget.style.color="rgba(255,255,255,0.75)"}
                  onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.3)"}>
                  <FaTimes size={12}/>
                </button>
              </div>

              {/* Risk card */}
              <div style={{border:`1px solid ${riskBorderColor}`,padding:"14px 16px",marginBottom:18,transition:"all 0.4s ease",background:"rgba(255,255,255,0.02)",animation:selectedObject.risk==="high"?"pulseRed 2.5s ease infinite":undefined}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
                  <span style={{fontFamily:"'Jost',sans-serif",color:riskTextColor,fontSize:10,fontWeight:400,letterSpacing:"0.2em",textTransform:"uppercase"}}>
                    <Tooltip text="Risk level based on orbital altitude. Below 600km = HIGH risk zone.">{displayRisk} Risk</Tooltip>
                  </span>
                  {assessResult&&!assessResult.error&&(
                    <span style={{color:"rgba(255,255,255,0.5)",border:"1px solid rgba(255,255,255,0.15)",padding:"2px 7px",fontSize:8,fontFamily:"'Jost',sans-serif",fontWeight:300,letterSpacing:"0.12em",textTransform:"uppercase"}}>ML Result</span>
                  )}
                </div>
                <div style={{fontSize:11,color:"rgba(255,255,255,0.45)",fontFamily:"'Jost',sans-serif",fontWeight:300}}>
                  <Tooltip text="PC = Probability of Collision. Above 1×10⁻⁴ requires maneuver planning."><span>Collision probability — </span></Tooltip>
                  <span style={{color:"rgba(255,255,255,0.88)",fontFamily:"'Cormorant Garamond',serif",fontSize:17,fontWeight:400}}>{displayPC}</span>
                </div>
                {assessResult&&!assessResult.error&&(
                  <div style={{marginTop:10,paddingTop:10,borderTop:"1px solid rgba(255,255,255,0.07)",display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,animation:"fadeInUp 0.4s ease"}}>
                    <div>
                      <div style={{fontSize:8,color:"rgba(255,255,255,0.32)",letterSpacing:"0.18em",marginBottom:2,textTransform:"uppercase",fontFamily:"'Jost',sans-serif"}}>Risk Score</div>
                      <div style={{fontSize:14,color:"rgba(255,255,255,0.82)",fontFamily:"'Cormorant Garamond',serif",fontWeight:300}}>{assessResult.risk_score?.toFixed(3)}</div>
                    </div>
                    <div>
                      <div style={{fontSize:8,color:"rgba(255,255,255,0.32)",letterSpacing:"0.18em",marginBottom:2,textTransform:"uppercase",fontFamily:"'Jost',sans-serif"}}>Flag</div>
                      <div style={{fontSize:14,color:assessResult.collision_flag===1?"rgba(239,68,68,0.9)":"rgba(34,197,94,0.85)",fontFamily:"'Jost',sans-serif",fontWeight:400}}>{assessResult.collision_flag===1?"Collision":"Safe"}</div>
                    </div>
                  </div>
                )}
                {assessResult?.error&&<div style={{fontSize:11,color:"rgba(239,68,68,0.8)",marginTop:8,fontFamily:"'Jost',sans-serif",fontWeight:300}}>{assessResult.error}</div>}
              </div>

              {/* Orbital parameters */}
              <div style={{marginBottom:18}}>
                <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",letterSpacing:"0.28em",textTransform:"uppercase",marginBottom:12,fontFamily:"'Jost',sans-serif",fontWeight:400}}>Orbital Parameters</div>
                {[
                  {label:"Altitude",    value:selectedObject.altitude!=="—"?`${Number(selectedObject.altitude).toLocaleString()} km`:"—", tip:"Height above Earth's surface. Objects below 600km are in the high-risk zone."},
                  {label:"Velocity",    value:selectedObject.velocity!=="—"?`${selectedObject.velocity} km/s`:"—", tip:"Orbital speed in km/s. LEO objects travel ~7.8 km/s completing an orbit every 90 min."},
                  {label:"Inclination", value:selectedObject.inc!=="—"?`${selectedObject.inc}°`:"—", tip:"Angle of orbit relative to Earth's equator. 90° = polar orbit."},
                  {label:"Period",      value:selectedObject.period!=="—"?`${selectedObject.period} min`:"—", tip:"Time to complete one full orbit around Earth."},
                  {label:"Country",     value:selectedObject.country||"—", tip:null},
                  {label:"Status",      value:selectedObject.status||"—",  tip:null},
                  {label:"Type",        value:selectedObject.type||"—",    tip:null},
                  {label:"RCS Size",    value:selectedObject.rcs||"—",     tip:"Radar Cross Section — approximate physical size of the object."},
                ].map((p,i)=>(
                  <div key={p.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid rgba(255,255,255,0.05)",animation:`fadeInUp 0.3s ease ${i*0.03}s both`}}>
                    <span style={{fontSize:10,color:"rgba(255,255,255,0.38)",textTransform:"uppercase",letterSpacing:"0.12em",fontFamily:"'Jost',sans-serif",fontWeight:300}}>
                      {p.tip?<Tooltip text={p.tip}><span style={{borderBottom:"1px dashed rgba(255,255,255,0.18)",cursor:"help"}}>{p.label}</span></Tooltip>:p.label}
                    </span>
                    <span style={{fontSize:13,color:p.value&&p.value!=="—"?"rgba(255,255,255,0.85)":"rgba(255,255,255,0.25)",fontFamily:"'Cormorant Garamond',serif",fontWeight:300,letterSpacing:"0.02em"}}>{p.value||"—"}</span>
                  </div>
                ))}
              </div>

              {/* Risk context note */}
              <div style={{marginBottom:14,padding:"9px 12px",backgroundColor:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.06)",fontSize:10,color:"rgba(255,255,255,0.28)",fontFamily:"'Jost',sans-serif",fontWeight:300,lineHeight:1.7}}>
                {selectedObject.risk==="high"
                  ?"⚠ Object in LEO below 600km — high conjunction density zone. Recommend running collision assessment."
                  :selectedObject.risk==="medium"
                  ?"Object in 600–2,000km zone. Standard monitoring — review conjunction events."
                  :"Object in low-risk zone above 2,000km. Standard monitoring applies."}
              </div>

              {/* Actions */}
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                <button onClick={runCollisionAssessment} disabled={assessing} className="action-btn-primary" style={{background:assessing?"rgba(255,255,255,0.03)":"transparent",color:assessing?"rgba(255,255,255,0.3)":"rgba(255,255,255,0.85)",border:"1px solid rgba(255,255,255,0.2)",padding:"11px 0",fontSize:10,fontWeight:300,letterSpacing:"0.2em",textTransform:"uppercase",cursor:assessing?"not-allowed":"pointer",fontFamily:"'Jost',sans-serif",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                  <FaChartLine size={10}/>{assessing?"Assessing...":"Run Collision Assessment"}
                </button>
                <button onClick={()=>navigate("/prediction")} className="action-btn-ghost" style={{background:"transparent",border:"1px solid rgba(255,255,255,0.12)",color:"rgba(255,255,255,0.5)",padding:"11px 0",fontSize:10,fontWeight:300,letterSpacing:"0.2em",textTransform:"uppercase",cursor:"pointer",fontFamily:"'Jost',sans-serif"}}>
                  View Orbital Prediction
                </button>
                <button onClick={exportObjectData} className="action-btn-ghost" style={{background:"transparent",border:"1px solid rgba(255,255,255,0.12)",color:exportMsg?"rgba(34,197,94,0.8)":"rgba(255,255,255,0.5)",padding:"11px 0",fontSize:10,fontWeight:300,letterSpacing:"0.2em",textTransform:"uppercase",cursor:"pointer",fontFamily:"'Jost',sans-serif",display:"flex",alignItems:"center",justifyContent:"center",gap:8,transition:"all 0.22s ease"}}>
                  <FaFileAlt size={10}/>{exportMsg||"Export Object Data"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {showTour&&<WelcomeTour onClose={()=>setShowTour(false)}/>}
    </div>
  );
};

export default TrackingDashboard;