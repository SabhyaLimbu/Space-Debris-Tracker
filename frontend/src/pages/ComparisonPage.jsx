import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaBalanceScale, FaBrain, FaSatellite, FaFileCsv, FaFilePdf, FaFileCode } from "react-icons/fa";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";

/* ── THEME — identical to all other pages ── */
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

/* ── TOOLTIP ── */
const Tip = ({ text, children }) => {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position:"relative", display:"inline-flex", alignItems:"center", gap:3 }}
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      <span style={{ fontSize:9, color:G.textDim, border:`1px solid ${G.border}`, borderRadius:"50%", width:12, height:12, display:"inline-flex", alignItems:"center", justifyContent:"center", cursor:"help", flexShrink:0 }}>?</span>
      {show && (
        <div style={{ position:"absolute", bottom:"calc(100% + 6px)", left:0, backgroundColor:"#080604", border:`1px solid ${G.goldBorder}`, padding:"8px 12px", width:220, zIndex:100, fontSize:11, color:G.textMid, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.7, pointerEvents:"none", boxShadow:"0 4px 20px rgba(0,0,0,0.8)" }}>
          {text}
        </div>
      )}
    </span>
  );
};

/* ── INTEL BAR ── */
const IntelBar = ({ text }) => (
  <div style={{ borderLeft:"2px solid rgba(201,168,76,0.35)", padding:"9px 16px", margin:"4px 0 14px", backgroundColor:"rgba(201,168,76,0.03)", borderRadius:"0 4px 4px 0" }}>
    <span style={{ fontSize:12, color:G.textMid, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.7, fontStyle:"italic" }}>{text}</span>
  </div>
);

const ComparisonPage = () => {
  const navigate = useNavigate();
  const [sidebarOpen,    setSidebarOpen]    = useState(false);
  const [activeTab,      setActiveTab]      = useState("objects");
  const [analyticsData,  setAnalyticsData]  = useState(null);
  const [collisionData,  setCollisionData]  = useState([]);
  const [objA,           setObjA]           = useState(null);
  const [objB,           setObjB]           = useState(null);

  useEffect(() => {
    fetch("http://localhost:8000/api/analytics/")
      .then(res => res.json())
      .then(data => setAnalyticsData(data))
      .catch(err => console.error(err));

    fetch("http://localhost:8000/api/collisions/")
      .then(res => res.json())
      .then(data => {
        const results = data.results || [];
        setCollisionData(results);
        if (results.length >= 2) { setObjA(results[0]); setObjB(results[1]); }
      })
      .catch(err => console.error(err));
  }, []);

  /* ── CORRECTED MODEL NUMBERS ── */
  const models = [
    {
      name:"Logistic Regression", short:"LogReg", color:"#00E5FF", type:"Classification",
      accuracy:99.62, precision:12.87, recall:72.22, f1:21.85, auc:99.50,
      pros:["Near-perfect ROC-AUC (99.50%)", "High accuracy (99.62%)", "Fast inference", "Interpretable coefficients", "Trained on 162,634 events"],
      cons:["Low F1 due to class imbalance", "Low precision (12.87%)", "Sensitive to threshold selection"],
    },
    {
      name:"Linear Regression", short:"LinReg", color:"#FFD700", type:"Regression",
      rmse:8.71, mae:7.58, r2:0.337,
      pros:["Continuous risk score output", "Simple and interpretable", "Fast training and inference"],
      cons:["R²=0.337 — captures 33.7% variance", "High RMSE (8.71)", "Not suited for binary classification"],
    },
    {
      name:"LLM Classifier", short:"LLM", color:"#9B59B6", type:"Zero-Shot",
      accuracy:83.3, precision:91.7, recall:73.3, f1:81.5, auc:83.3,
      pros:["High precision (91.7%) — few false alarms", "Zero-shot — no task-specific training", "Natural language reasoning", "Evaluated on 30 balanced samples"],
      cons:["Lower recall (73.3%)", "Requires API connectivity", "Slower than statistical models"],
    },
  ];

  /* ── CORRECTED CHART DATA ── */
  const barData = [
    { metric:"Accuracy",  LogReg:99.62, LLM:83.3  },
    { metric:"Precision", LogReg:12.87, LLM:91.7  },
    { metric:"Recall",    LogReg:72.22, LLM:73.3  },
    { metric:"F1",        LogReg:21.85, LLM:81.5  },
    { metric:"ROC-AUC",   LogReg:99.50, LLM:83.3  },
  ];

  const radarData = [
    { metric:"Accuracy",  LogReg:99, LLM:83 },
    { metric:"Precision", LogReg:13, LLM:92 },
    { metric:"Recall",    LogReg:72, LLM:73 },
    { metric:"F1",        LogReg:22, LLM:82 },
    { metric:"ROC-AUC",   LogReg:99, LLM:83 },
  ];

  const objFields = [
    { label:"ID",                    keyA:"id",                    keyB:"id"                    },
    { label:"Primary Object",        keyA:"primary",               keyB:"primary"               },
    { label:"Secondary Object",      keyA:"secondary",             keyB:"secondary"             },
    { label:"Miss Distance (km)",    keyA:"miss_distance",         keyB:"miss_distance"         },
    { label:"Relative Speed (m/s)",  keyA:"relative_speed",        keyB:"relative_speed"        },
    { label:"Time to TCA (days)",    keyA:"time_to_tca",           keyB:"time_to_tca"           },
    { label:"Collision Probability", keyA:"collision_probability",  keyB:"collision_probability" },
    { label:"Risk Level",            keyA:"risk_level",            keyB:"risk_level"            },
    { label:"Risk Score",            keyA:"risk_score",            keyB:"risk_score"            },
    { label:"Status",                keyA:"status",                keyB:"status"                },
  ];

  /* ── tooltip definitions for table headers ── */
  const fieldTips = {
    "Primary Object":        "The main satellite or tracked object involved in the conjunction event.",
    "Secondary Object":      "The second object — typically debris — passing close to the primary.",
    "Miss Distance (km)":    "Predicted closest separation distance at TCA. Lower = higher concern.",
    "Relative Speed (m/s)":  "Speed at which the two objects approach each other at closest approach.",
    "Time to TCA (days)":    "Days remaining until Time of Closest Approach.",
    "Collision Probability": "Statistical likelihood of an actual collision, accounting for positional uncertainty.",
    "Risk Level":            "Classified as HIGH (Pc≥15%), MEDIUM (5-15%), or LOW (<5%).",
    "Risk Score":            "Continuous regression score estimating risk magnitude.",
    "Status":                "Current operational monitoring status of this conjunction event.",
  };

  const getRiskColors = r => {
    if (r === "HIGH")   return "#ef4444";
    if (r === "MEDIUM") return "#f59e0b";
    return "#00E5FF";
  };

  const download = (filename, content, type) => {
    const blob = new Blob([content], { type });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    if (activeTab === "objects" && objA && objB) {
      const rows = [["Metric","Object A","Object B"], ...objFields.map(f => [f.label, objA[f.keyA] ?? "N/A", objB[f.keyB] ?? "N/A"])];
      download("object_comparison.csv", rows.map(r => r.join(",")).join("\n"), "text/csv");
    } else {
      const rows = [
        ["Model","Type","Accuracy","Precision","Recall","F1","ROC-AUC","RMSE","MAE","R2"],
        ["Logistic Regression","Classification",99.62,12.87,72.22,21.85,99.50,"N/A","N/A","N/A"],
        ["Linear Regression","Regression","N/A","N/A","N/A","N/A","N/A",8.71,7.58,0.337],
        ["LLM Classifier","Zero-Shot",83.3,91.7,73.3,81.5,83.3,"N/A","N/A","N/A"],
      ];
      download("model_comparison.csv", rows.map(r => r.join(",")).join("\n"), "text/csv");
    }
  };

  const exportJSON = () => {
    if (activeTab === "objects" && objA && objB) {
      download("object_comparison.json", JSON.stringify({ object_a:objA, object_b:objB, comparison_date:new Date().toISOString() }, null, 2), "application/json");
    } else {
      download("model_comparison.json", JSON.stringify({ models:models.map(m => ({ name:m.name, type:m.type, metrics:m })), export_date:new Date().toISOString() }, null, 2), "application/json");
    }
  };

  const exportPDF = () => {
    const printContent = document.getElementById("comparison-content");
    const originalBody = document.body.innerHTML;
    document.body.innerHTML = `<style>body{font-family:Arial,sans-serif;background:white;color:black;padding:20px;}table{width:100%;border-collapse:collapse;margin:20px 0;}th,td{border:1px solid #ccc;padding:8px 12px;text-align:left;font-size:12px;}th{background:#f0f0f0;font-weight:bold;}</style>${printContent?.innerHTML || ""}`;
    window.print();
    document.body.innerHTML = originalBody;
    window.location.reload();
  };

  const navTabs = [
    { name:"Dashboard",  path:"/tracking"   },
    { name:"Objects",    path:"/objects"    },
    { name:"Collisions", path:"/collisions" },
    { name:"Maneuvers",  path:"/maneuvers"  },
    { name:"Analytics",  path:"/analytics"  },
  ];

  const sidebarMain    = ["Analytics","Detection","Prediction","Comparison","Reports"];
  const sidebarPaths   = { Analytics:"/analytics", Detection:"/detection", Prediction:"/prediction", Comparison:"/comparison", Reports:"/reports" };
  const sidebarQuick   = [{ label:"Dashboard", path:"/tracking" }, { label:"Objects", path:"/objects" }, { label:"Maneuvers", path:"/maneuvers" }];
  const sidebarSupport = [{ label:"Help", path:"/help" }];
  const currentPath    = window.location.pathname;

  const SidebarBtn = ({ label, path, isQuick=false, isSupport=false }) => {
    const isActive = currentPath === path;
    return (
      <button onClick={() => { navigate(path); setSidebarOpen(false); }}
        style={{
          display:"flex", alignItems:"center", gap:10,
          padding: isQuick||isSupport ? "10px 20px" : "12px 20px",
          background: isActive ? "rgba(255,255,255,0.03)" : "transparent",
          border:"none", borderLeft: isActive ? "1px solid rgba(255,255,255,0.7)" : "1px solid transparent",
          color:"#fff", fontSize:12, fontWeight: isActive ? 500 : 400,
          letterSpacing:"0.16em", textTransform:"uppercase",
          cursor:"pointer", fontFamily:"'Jost',sans-serif", textAlign:"left", width:"100%", transition:"all 0.2s",
        }}
        onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background="rgba(255,255,255,0.03)"; e.currentTarget.style.borderLeftColor=G.goldBorder; }}}
        onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background="transparent"; e.currentTarget.style.borderLeftColor="transparent"; }}}>
        {(isQuick||isSupport) && <span style={{ color:G.textDim }}>&#x2192;</span>}
        {label}
      </button>
    );
  };

  const card = { backgroundColor:"rgba(17,17,17,0.8)", border:`1px solid ${G.goldBorder}`, borderRadius:8 };

  const tabBtn = (id, label) => (
    <button onClick={() => setActiveTab(id)} style={{
      display:"flex", alignItems:"center", gap:8, padding:"9px 18px",
      borderRadius:2, fontSize:13, fontWeight:300, letterSpacing:"0.16em",
      textTransform:"uppercase", cursor:"pointer", fontFamily:"'Jost',sans-serif", transition:"all 0.2s",
      background: activeTab === id ? G.goldBg : "transparent",
      color: activeTab === id ? G.text : G.textMid,
      border: activeTab === id ? `1px solid ${G.goldBorder}` : `1px solid ${G.border}`,
      boxShadow: activeTab === id ? `0 0 12px ${G.goldGlow}` : "none",
    }}>
      {label}
    </button>
  );

  const exportBtn = (onClick, icon, label, color) => (
    <button onClick={onClick} style={{
      display:"flex", alignItems:"center", gap:6, padding:"8px 14px",
      borderRadius:2, fontSize:13, fontWeight:300, letterSpacing:"0.14em",
      textTransform:"uppercase", cursor:"pointer", fontFamily:"'Jost',sans-serif",
      background:"transparent", color, border:`1px solid rgba(255,255,255,0.08)`, transition:"all 0.2s",
    }}
    onMouseEnter={e => { e.currentTarget.style.borderColor=color; e.currentTarget.style.background=`${color}12`; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.08)"; e.currentTarget.style.background="transparent"; }}>
      {icon}{label}
    </button>
  );

  return (
    <div style={{ backgroundColor:"#000", minHeight:"100vh", color:"#fff", fontFamily:"'Jost',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');
        * { box-sizing:border-box; }
        ::-webkit-scrollbar { width:3px; height:3px; }
        ::-webkit-scrollbar-track { background:#000; }
        ::-webkit-scrollbar-thumb { background:rgba(201,168,76,0.22); border-radius:2px; }
        select option { background:#0a0804; color:#fff; }
        .row-hover:hover td { background:rgba(201,168,76,0.04) !important; }
        .model-card { transition:border-color 0.2s, box-shadow 0.2s !important; }
        .model-card:hover { border-color:rgba(255,255,255,0.18) !important; box-shadow:0 0 20px rgba(255,255,255,0.04) !important; }
      `}</style>

      {/* ── NAVBAR ── */}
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
          <button onClick={() => setSidebarOpen(o => !o)} aria-label="Open menu" style={{ background:"none", border:"none", cursor:"pointer", display:"flex", flexDirection:"column", gap:5, padding:"6px 4px", opacity: sidebarOpen ? 1 : 0.72, transition:"opacity 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.opacity="1"}
            onMouseLeave={e => e.currentTarget.style.opacity = sidebarOpen ? "1" : "0.72"}>
            <span style={{ display:"block", width:20, height:1, background:"#fff", transition:"transform 0.25s,opacity 0.25s", transform: sidebarOpen ? "translateY(6px) rotate(45deg)" : "none" }} />
            <span style={{ display:"block", width:20, height:1, background:"#fff", transition:"opacity 0.25s", opacity: sidebarOpen ? 0 : 1 }} />
            <span style={{ display:"block", width:20, height:1, background:"#fff", transition:"transform 0.25s,opacity 0.25s", transform: sidebarOpen ? "translateY(-6px) rotate(-45deg)" : "none" }} />
          </button>
        </div>
      </nav>

      {/* Backdrop */}
      <div onClick={() => setSidebarOpen(false)} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", zIndex:48, opacity: sidebarOpen ? 1 : 0, pointerEvents: sidebarOpen ? "auto" : "none", transition:"opacity 0.28s" }} />

      {/* Sidebar */}
      <div style={{ position:"fixed", top:0, right:0, width:300, height:"100vh", backgroundColor:"#050402", borderLeft:`1px solid ${G.goldBorder}`, zIndex:49, transform: sidebarOpen ? "translateX(0)" : "translateX(100%)", transition:"transform 0.28s cubic-bezier(0.4,0,0.2,1)", display:"flex", flexDirection:"column", overflowY:"auto" }}>
        <div style={{ padding:"96px 20px 16px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:`1px solid ${G.border}`, flexShrink:0 }}>
          <button onClick={() => setSidebarOpen(false)} style={{ background:"none", border:"none", color:G.textDim, fontSize:16, cursor:"pointer", transition:"color 0.2s", fontFamily:"'Jost',sans-serif" }}
            onMouseEnter={e => e.currentTarget.style.color=G.goldBright}
            onMouseLeave={e => e.currentTarget.style.color=G.textDim}>&#x2715;</button>
        </div>
        <div style={{ padding:"20px 20px 8px", fontSize:16, color:G.textDim, letterSpacing:"0.28em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Analysis Tools</div>
        {sidebarMain.map(label => <SidebarBtn key={label} label={label} path={sidebarPaths[label]} />)}
        <div style={{ height:1, background:G.border, margin:"12px 20px", flexShrink:0 }} />
        <div style={{ padding:"0 20px 8px", fontSize:16, color:G.textDim, letterSpacing:"0.28em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Quick Access</div>
        {sidebarQuick.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} isQuick />)}
        <div style={{ height:1, background:G.border, margin:"12px 20px", flexShrink:0 }} />
        <div style={{ padding:"0 20px 8px", fontSize:16, color:G.textDim, letterSpacing:"0.28em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Support</div>
        {sidebarSupport.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} isSupport />)}
      </div>

      {/* ── PAGE HEADER ── */}
      <div style={{ padding:"52px 46px 32px", borderBottom:`1px solid ${G.border}` }}>
        <span style={{ color:G.text, fontSize:13, letterSpacing:"0.32em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>
          Comparison Tool
        </span>
        <h1 style={{ fontSize:"clamp(36px,4.5vw,62px)", fontWeight:300, lineHeight:1.04, letterSpacing:"-0.02em", color:"#fff", fontFamily:"'Cormorant Garamond',serif", marginBottom:12, marginTop:14 }}>
          Side-by-Side <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.48)", fontWeight:300 }}>Analysis</em>
        </h1>
        <p style={{ color:G.textMid, fontSize:15, lineHeight:1.85, fontFamily:"'Jost',sans-serif", fontWeight:300, maxWidth:520 }}>
          Compare conjunction objects and ML model metrics side by side to identify orbital risks and performance trade-offs.
        </p>
      </div>

      {/* ── CONTENT ── */}
      <div style={{ padding:"28px 46px", display:"flex", flexDirection:"column", gap:20 }}>

        {/* Controls row */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
          <div style={{ display:"flex", gap:8 }}>
            {tabBtn("objects", "Object Comparison")}
            {tabBtn("models",  "Model Comparison" )}
          </div>
          <div style={{ display:"flex", gap:8 }}>
            {exportBtn(exportCSV,  <FaFileCsv  style={{ fontSize:10 }} />, " CSV",  "#22c55e")}
            {exportBtn(exportJSON, <FaFileCode style={{ fontSize:10 }} />, " JSON", "#60a5fa")}
            {exportBtn(exportPDF,  <FaFilePdf  style={{ fontSize:10 }} />, " PDF",  "#ef4444")}
          </div>
        </div>

        {/* ── OBJECT COMPARISON ── */}
        {activeTab === "objects" && (
          <div id="comparison-content" style={{ display:"flex", flexDirection:"column", gap:18 }}>

            {/* Educational note */}
            <div style={{ backgroundColor:"rgba(255,255,255,0.015)", border:`1px solid ${G.border}`, borderRadius:8, padding:"16px 22px" }}>
              <div style={{ display:"flex", gap:32, flexWrap:"wrap" }}>
                <div style={{ display:"flex", gap:10, flex:1, minWidth:240 }}>
                  <div style={{ width:2, backgroundColor:"rgba(201,168,76,0.35)", borderRadius:1, flexShrink:0 }} />
                  <div>
                    <div style={{ fontSize:11, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:400, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:3 }}>Primary Object</div>
                    <div style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.6 }}>The main satellite or active spacecraft involved in the conjunction event — the object whose orbit is being monitored for collision risk.</div>
                  </div>
                </div>
                <div style={{ display:"flex", gap:10, flex:1, minWidth:240 }}>
                  <div style={{ width:2, backgroundColor:"rgba(201,168,76,0.35)", borderRadius:1, flexShrink:0 }} />
                  <div>
                    <div style={{ fontSize:11, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:400, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:3 }}>Secondary Object</div>
                    <div style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.6 }}>The second orbital object — typically space debris, a defunct satellite, or rocket body — passing close to the primary and triggering the conjunction alert.</div>
                  </div>
                </div>
                <div style={{ display:"flex", gap:10, flex:1, minWidth:240 }}>
                  <div style={{ width:2, backgroundColor:"rgba(201,168,76,0.35)", borderRadius:1, flexShrink:0 }} />
                  <div>
                    <div style={{ fontSize:11, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:400, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:3 }}>Conjunction Risk</div>
                    <div style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.6 }}>When two objects pass within a defined proximity threshold, the event is logged and assessed for collision probability using ML models.</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Selectors — now shows all 200 objects */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
              {[
                { label:"Object A", obj:objA, setter:setObjA },
                { label:"Object B", obj:objB, setter:setObjB },
              ].map(({ label, obj, setter }) => (
                <div key={label} style={{ ...card, padding:"20px 22px" }}>
                  <label style={{ display:"block", fontSize:13, color:G.goldBright, letterSpacing:"0.22em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", marginBottom:10 }}>{label}</label>
                  <select value={obj?.id || ""} onChange={e => setter(collisionData.find(d => d.id === e.target.value))}
                    style={{ width:"100%", backgroundColor:G.goldBg, border:`1px solid ${G.goldBorder}`, borderRadius:2, padding:"9px 12px", color:G.goldBright, fontSize:11, fontFamily:"'Jost',sans-serif", outline:"none", cursor:"pointer" }}>
                    {/* Show ALL 200 objects not just 50 */}
                    {collisionData.map(d => (
                      <option key={d.id} value={d.id}>{d.id} — {d.primary} ({d.risk_level})</option>
                    ))}
                  </select>
                  {obj && (
                    <div style={{ marginTop:14, display:"flex", flexDirection:"column", gap:8 }}>
                      {[
                        { label:"Risk Level",       value:obj.risk_level,                              color:getRiskColors(obj.risk_level) },
                        { label:"Collision Prob",   value:obj.collision_probability?.toExponential(2), color:G.text  },
                        { label:"Miss Distance",    value:`${obj.miss_distance?.toFixed(1)} km`,       color:G.text  },
                        { label:"Relative Speed",   value:`${obj.relative_speed?.toFixed(1)} m/s`,    color:G.text  },
                      ].map(({ label:l, value:v, color:c }) => (
                        <div key={l} style={{ display:"flex", justifyContent:"space-between" }}>
                          <span style={{ fontSize:13, color:G.textMid, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{l}</span>
                          <span style={{ fontSize:12, color:c, fontFamily:"monospace" }}>{v}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Comparison table */}
            {objA && objB && (
              <div style={{ ...card, padding:"24px 28px", overflowX:"auto" }}>
                <p style={{ fontSize:13, color:G.textDim, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", marginBottom:6 }}>Side-by-Side</p>
                <h3 style={{ fontSize:20, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:8 }}>
                  Object <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Comparison</em>
                </h3>
                <IntelBar text="Select any two conjunction events to compare their orbital parameters side by side. Risk level, miss distance, and collision probability are the key indicators to compare." />
                <table style={{ width:"100%", borderCollapse:"collapse", minWidth:560 }}>
                  <thead>
                    <tr>
                      {["Metric", objA.id, objB.id].map((h, i) => (
                        <th key={h} style={{
                          textAlign: i === 0 ? "left" : "center", padding:"10px 14px",
                          fontSize:10, letterSpacing:"0.2em", textTransform:"uppercase",
                          fontFamily:"'Jost',sans-serif", fontWeight:300, whiteSpace:"nowrap",
                          color: i === 0 ? G.text : G.text,
                          borderBottom:`1px solid ${G.goldBorder}`,
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {objFields.map(f => {
                      const valA = objA[f.keyA];
                      const valB = objB[f.keyB];
                      return (
                        <tr key={f.label} className="row-hover" style={{ borderBottom:`1px solid rgba(255,255,255,0.03)` }}>
                          <td style={{ padding:"10px 14px", fontSize:11, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>
                            {fieldTips[f.label] ? <Tip text={fieldTips[f.label]}>{f.label}</Tip> : f.label}
                          </td>
                          <td style={{ padding:"10px 14px", fontSize:11, textAlign:"center", fontFamily:"monospace", color: f.keyA === "risk_level" ? getRiskColors(valA) : G.text }}>
                            {typeof valA === "number" ? valA.toFixed(4) : valA ?? "N/A"}
                          </td>
                          <td style={{ padding:"10px 14px", fontSize:11, textAlign:"center", fontFamily:"monospace", color: f.keyB === "risk_level" ? getRiskColors(valB) : G.text }}>
                            {typeof valB === "number" ? valB.toFixed(4) : valB ?? "N/A"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── MODEL COMPARISON ── */}
        {activeTab === "models" && (
          <div id="comparison-content" style={{ display:"flex", flexDirection:"column", gap:18 }}>

            {/* Educational context */}
            <div style={{ backgroundColor:"rgba(255,255,255,0.015)", border:`1px solid ${G.border}`, borderRadius:8, padding:"16px 22px" }}>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:0 }}>
                {[
                  { term:"Precision", desc:"Of all events the model flagged as HIGH risk, how many were actually high risk. High precision = fewer false alarms." },
                  { term:"Recall",    desc:"Of all actual HIGH risk events, how many did the model correctly identify. High recall = fewer missed dangers." },
                  { term:"F1 Score",  desc:"Harmonic mean of Precision and Recall. Useful when data is imbalanced — a single balanced measure of classification quality." },
                ].map((item, i) => (
                  <div key={i} style={{ padding:"10px 18px", borderRight: i < 2 ? `1px solid ${G.border}` : "none", display:"flex", gap:10 }}>
                    <div style={{ width:2, backgroundColor:"rgba(201,168,76,0.35)", borderRadius:1, flexShrink:0 }} />
                    <div>
                      <div style={{ fontSize:11, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:400, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:3 }}>{item.term}</div>
                      <div style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.6 }}>{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Model cards */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
              {models.map(m => (
                <div key={m.name} className="model-card" style={{ backgroundColor:"rgba(17,17,17,0.8)", border:`1px solid rgba(255,255,255,0.07)`, borderRadius:8, padding:"22px" }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
                    <span style={{ fontSize:13, fontWeight:400, color:G.text, fontFamily:"'Jost',sans-serif", letterSpacing:"0.08em" }}>{m.name}</span>
                    <span style={{ fontSize:9, color:G.textDim, border:`1px solid ${G.border}`, padding:"2px 8px", fontFamily:"'Jost',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>{m.type}</span>
                  </div>

                  {m.type === "Regression" ? (
                    <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:16 }}>
                      {[
                        { l:"RMSE", v:m.rmse, tip:"Root Mean Square Error — average prediction error. Lower is better." },
                        { l:"MAE",  v:m.mae,  tip:"Mean Absolute Error — average magnitude of errors. Lower is better."  },
                        { l:"R²",   v:m.r2,   tip:"Coefficient of determination — proportion of variance explained. Higher is better." },
                      ].map(({ l, v, tip }) => (
                        <div key={l} style={{ display:"flex", justifyContent:"space-between" }}>
                          <span style={{ fontSize:13, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>
                            <Tip text={tip}>{l}</Tip>
                          </span>
                          <span style={{ fontSize:13, color:G.text, fontFamily:"monospace" }}>{v}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:16 }}>
                      {[
                        { l:"Accuracy",  v:m.accuracy,  tip:"Overall correct predictions out of all predictions." },
                        { l:"Precision", v:m.precision, tip:"Of flagged HIGH risk events, how many were truly high risk." },
                        { l:"Recall",    v:m.recall,    tip:"Of all actual HIGH risk events, how many were correctly detected." },
                        { l:"F1 Score",  v:m.f1,        tip:"Harmonic mean of Precision and Recall." },
                        { l:"ROC-AUC",   v:m.auc,       tip:"Area under the ROC curve — discrimination ability between classes." },
                      ].map(({ l, v, tip }) => (
                        <div key={l}>
                          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                            <span style={{ fontSize:13, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>
                              <Tip text={tip}>{l}</Tip>
                            </span>
                            <span style={{ fontSize:13, color:G.text, fontFamily:"monospace" }}>{v?.toFixed(1)}%</span>
                          </div>
                          <div style={{ height:2, background:"rgba(255,255,255,0.06)", borderRadius:1 }}>
                            <div style={{ height:2, borderRadius:1, width:`${Math.min(v,100)}%`, backgroundColor:m.color, opacity:0.7 }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ display:"flex", flexDirection:"column", gap:10, fontSize:11 }}>
                    <div>
                      <div style={{ color:"#22c55e", marginBottom:4, fontFamily:"'Jost',sans-serif", fontSize:9, letterSpacing:"0.14em", textTransform:"uppercase" }}>Strengths</div>
                      {m.pros.map((p,i) => <div key={i} style={{ color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, fontSize:13, marginBottom:2, paddingLeft:8 }}>• {p}</div>)}
                    </div>
                    <div>
                      <div style={{ color:"#ef4444", marginBottom:4, fontFamily:"'Jost',sans-serif", fontSize:9, letterSpacing:"0.14em", textTransform:"uppercase" }}>Limitations</div>
                      {m.cons.map((c,i) => <div key={i} style={{ color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, fontSize:13, marginBottom:2, paddingLeft:8 }}>• {c}</div>)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
              <div style={{ ...card, padding:"24px 28px" }}>
                <p style={{ fontSize:13, color:G.textDim, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", marginBottom:6 }}>Classification Metrics</p>
                <h3 style={{ fontSize:20, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:8 }}>
                  Model <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Benchmarks</em>
                </h3>
                <IntelBar text="Logistic Regression leads on accuracy and ROC-AUC. LLM leads on precision and F1 — making it better for minority class detection with fewer false alarms." />
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={barData} margin={{ left:-10, right:10 }}>
                    <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="metric" stroke="rgba(255,255,255,0.1)" tick={{ fontSize:11, fontFamily:"'Jost',sans-serif", fill:G.textDim }} axisLine={false} tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.1)" tick={{ fontSize:11, fontFamily:"'Jost',sans-serif", fill:G.textDim }} axisLine={false} tickLine={false} domain={[0,100]} unit="%" />
                    <Tooltip contentStyle={{ backgroundColor:"#080604", border:`1px solid ${G.goldBorder}`, fontFamily:"'Jost',sans-serif", fontSize:11 }} formatter={v=>`${v.toFixed(2)}%`} />
                    <Legend wrapperStyle={{ fontSize:13, fontFamily:"'Jost',sans-serif" }} />
                    <Bar dataKey="LogReg" name="Logistic Regression" fill="#00E5FF" radius={[2,2,0,0]} />
                    <Bar dataKey="LLM"    name="LLM Classifier"       fill="#9B59B6" radius={[2,2,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ ...card, padding:"24px 28px" }}>
                <p style={{ fontSize:13, color:G.textDim, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", marginBottom:6 }}>Capability Radar</p>
                <h3 style={{ fontSize:20, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:8 }}>
                  Model <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Coverage</em>
                </h3>
                <IntelBar text="Each model contributes different strengths — together they form a complementary system for orbital risk intelligence." />
                <ResponsiveContainer width="100%" height={200}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.06)" />
                    <PolarAngleAxis dataKey="metric" stroke="rgba(255,255,255,0.2)" tick={{ fontSize:11, fontFamily:"'Jost',sans-serif", fill:G.textDim }} />
                    <PolarRadiusAxis domain={[0,100]} stroke="rgba(255,255,255,0.06)" tick={{ fontSize:11, fill:G.textDim }} />
                    <Radar name="Logistic Regression" dataKey="LogReg" stroke="#00E5FF" fill="#00E5FF" fillOpacity={0.15} />
                    <Radar name="LLM Classifier"      dataKey="LLM"    stroke="#9B59B6" fill="#9B59B6" fillOpacity={0.15} />
                    <Legend wrapperStyle={{ fontSize:13, fontFamily:"'Jost',sans-serif" }} />
                    <Tooltip contentStyle={{ backgroundColor:"#080604", border:`1px solid ${G.goldBorder}`, fontFamily:"'Jost',sans-serif", fontSize:11 }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Key findings */}
            <div style={{ ...card, padding:"24px 28px" }}>
              <p style={{ fontSize:13, color:G.textDim, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", marginBottom:6 }}>Summary</p>
              <h3 style={{ fontSize:20, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:8 }}>
                Key <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Findings</em>
              </h3>
              <IntelBar text="No single model is perfect for orbital collision analysis. The combination of all three provides the most complete risk picture — statistical accuracy, continuous scoring, and AI reasoning." />
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
                {[
                  { title:"Logistic Regression", color:"#00E5FF", text:"Best for high-volume screening. 99.62% accuracy and 99.50% ROC-AUC show near-perfect risk discrimination. Low F1 (21.85%) reflects class imbalance — only 56 collision events in 162,634 total." },
                  { title:"Linear Regression",   color:"#FFD700", text:"Provides continuous risk scores rather than binary outcomes. R²=0.337 explains 33.7% of variance — orbital collision risk is stochastic and influenced by unmodelled perturbations." },
                  { title:"LLM Classifier",       color:"#9B59B6", text:"Most balanced for minority class detection. 91.7% precision means very few false alarms. Zero-shot reasoning via Llama-3.3-70B — no task-specific training required." },
                ].map(({ title, color, text }) => (
                  <div key={title} style={{ border:`1px solid rgba(255,255,255,0.07)`, borderRadius:4, padding:"16px 18px" }}>
                    <div style={{ fontSize:13, fontWeight:400, color:G.text, fontFamily:"'Jost',sans-serif", letterSpacing:"0.1em", marginBottom:8, borderBottom:`1px solid ${G.border}`, paddingBottom:8 }}>{title}</div>
                    <p style={{ fontSize:13, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.75 }}>{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{ height:1, background:"rgba(201,168,76,0.08)" }} />
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingBottom:24, flexWrap:"wrap", gap:12 }}>
          <p style={{ color:"rgba(255,255,255,0.1)", fontSize:10, letterSpacing:"0.2em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>
            Space Debris Tracker · Comparison Tool
          </p>
          <button onClick={() => navigate("/")} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.2)", cursor:"pointer", fontFamily:"'Jost',sans-serif", fontSize:11, letterSpacing:"0.1em", transition:"color 0.2s", fontWeight:300 }}
            onMouseEnter={e => e.currentTarget.style.color=G.goldBright}
            onMouseLeave={e => e.currentTarget.style.color="rgba(255,255,255,0.2)"}>
            &#x2190; Back to Home
          </button>
        </div>

      </div>
    </div>
  );
};

export default ComparisonPage;