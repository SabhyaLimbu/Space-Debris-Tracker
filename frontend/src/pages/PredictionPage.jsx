import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBrain, FaPlay, FaChartLine } from "react-icons/fa";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
// Added: WelcomeTour component and useTour hook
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

const PredictionPage = () => {
  const navigate = useNavigate();
  // Added: destructure tour controls from useTour
  const { showTour, setShowTour, resetTour } = useTour();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeModel, setActiveModel] = useState("logistic");
  const [loading, setLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [trendData, setTrendData] = useState([]);

  const models = [
    { id: "logistic", name: "Logistic Regression", status: "READY", accuracy: "99.62%",  type: "Classification", color: "#00E5FF" },
    { id: "linear",   name: "Linear Regression",   status: "READY", accuracy: "R²=0.337", type: "Regression",    color: "#FFD700" },
    { id: "llm",      name: "LLM Classifier",       status: "READY", accuracy: "83.3%",   type: "Zero-Shot",      color: "#9B59B6" },
  ];

  const [inputData, setInputData] = useState({
    time_to_tca: 5.0, miss_distance: 5000, relative_speed: 8000,
    mahalanobis_distance: 1.2, relative_position_r: 100, relative_position_t: 200,
    relative_position_n: 150, relative_velocity_r: -1.2, relative_velocity_t: 7.8,
    relative_velocity_n: 0.3, t_sigma_r: 50, t_sigma_t: 80, t_sigma_n: 60,
    c_sigma_r: 70, c_sigma_t: 90, c_sigma_n: 55, object_count: 3,
  });

  const getRiskColors = r => {
    if (r === "HIGH")   return { color: "#ef4444", bg: "rgba(239,68,68,0.08)",  border: "rgba(239,68,68,0.4)",  glow: "0 0 30px rgba(239,68,68,0.4)"  };
    if (r === "MEDIUM") return { color: "#f59e0b", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.4)", glow: "0 0 30px rgba(245,158,11,0.4)" };
    return                     { color: "#00E5FF", bg: "rgba(0,229,255,0.08)",  border: "rgba(0,229,255,0.4)",  glow: "0 0 30px rgba(0,229,255,0.4)"  };
  };

  const runPrediction = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/assess/`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inputData),
      });
      const result = await res.json();
      if (result.risk_score !== undefined) result.risk_score = Math.abs(result.risk_score);
      setPredictionResult(result);

      const trendRes = await fetch(`${import.meta.env.VITE_API_URL}/api/orbital-prediction/`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inputData),
      });
      const trendResult = await trendRes.json();
      if (trendResult.trend) {
        setTrendData(trendResult.trend.map(t => ({
          tca:  t.time_to_tca.toFixed(2),
          prob: (t.collision_probability * 100).toFixed(4),
          risk: t.risk_level,
        })));
      }
    } catch (err) {
      console.error("Prediction error:", err);
    } finally {
      setLoading(false);
    }
  };

  const navTabs = [
    { name: "Dashboard",  path: "/tracking"  },
    { name: "Objects",    path: "/objects"   },
    { name: "Collisions", path: "/collisions"},
    { name: "Maneuvers",  path: "/maneuvers" },
    { name: "Analytics",  path: "/analytics" },
  ];

  const sidebarMain    = ["Analytics","Detection","Prediction","Comparison","Reports"];
  const sidebarPaths   = { Analytics:"/analytics", Detection:"/detection", Prediction:"/prediction", Comparison:"/comparison", Reports:"/reports" };
  // Updated: expanded to match full quick access set across all pages
  const sidebarQuick   = [
    { label:"Homepage",  path:"/"          },
    { label:"Awareness", path:"/awareness" },
    { label:"Dashboard", path:"/tracking"  },
  ];
  const sidebarSupport = [{ label:"Help", path:"/help" }];
  const currentPath    = window.location.pathname;

  const SidebarBtn = ({ label, path, isQuick = false, isSupport = false }) => {
    const isActive = currentPath === path;
    return (
      <button onClick={() => { navigate(path); setSidebarOpen(false); }}
        style={{
          display:"flex", alignItems:"center", gap:10,
          padding: isQuick || isSupport ? "10px 20px" : "12px 20px",
          background: isActive ? "rgba(255,255,255,0.03)" : "transparent",
          border:"none",
          // Updated: active border uses gold to match all other pages
          borderLeft: isActive ? `1px solid ${G.goldBright}` : "1px solid transparent",
          color: isActive ? G.goldBright : "#fff",
          fontSize:12, fontWeight: isActive ? 500 : 400,
          letterSpacing:"0.16em", textTransform:"uppercase",
          cursor:"pointer", fontFamily:"'Jost',sans-serif",
          textAlign:"left", width:"100%", transition:"all 0.2s",
        }}
        onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background="rgba(255,255,255,0.03)"; e.currentTarget.style.borderLeftColor=G.goldBorder; }}}
        onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background="transparent"; e.currentTarget.style.borderLeftColor="transparent"; }}}>
        {(isQuick || isSupport) && <span style={{ color: G.textDim }}>→</span>}
        {label}
      </button>
    );
  };

  // Added: Welcome Tour button that resets and reopens the tour overlay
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

  const card = { backgroundColor: "rgba(17,17,17,0.8)", border: `1px solid ${G.goldBorder}`, borderRadius: 8 };

  const inputStyle = {
    width:"100%", backgroundColor:"rgba(255,255,255,0.03)",
    border:`1px solid ${G.border}`, borderRadius:2,
    padding:"8px 12px", color:G.text, fontSize:11,
    fontFamily:"monospace", outline:"none", transition:"border-color 0.2s",
  };

  const paramTips = {
    time_to_tca:         "Days until closest approach between the two objects.",
    miss_distance:       "Predicted minimum separation distance at closest approach (km).",
    relative_speed:      "Speed at which the two objects approach each other (m/s).",
    mahalanobis_distance:"Statistical distance accounting for positional uncertainty.",
    object_count:        "Number of objects involved in this conjunction event.",
  };

  const [activeTip, setActiveTip] = useState(null);

  return (
    <div style={{ backgroundColor: "#000", minHeight: "100vh", color: "#fff", fontFamily: "'Jost',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(201,168,76,0.22); border-radius: 2px; }
        input[type=number]::-webkit-inner-spin-button { opacity: 0.3; }
        input::placeholder { color: rgba(255,255,255,0.15); }
        details summary { list-style: none; }
        details summary::-webkit-details-marker { display: none; }
      `}</style>

      {/* NAVBAR */}
      <nav style={{
        position:"sticky", top:0, zIndex:50,
        display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"0 46px", height:82,
        background:"rgba(0,0,0,0.78)", backdropFilter:"blur(18px)",
        borderBottom:"1px solid rgba(255,255,255,0.05)",
      }}>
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

          <button onClick={() => setSidebarOpen(o => !o)} aria-label="Open menu" style={{
            background:"none", border:"none", cursor:"pointer",
            display:"flex", flexDirection:"column", gap:5,
            padding:"6px 4px", opacity: sidebarOpen ? 1 : 0.72, transition:"opacity 0.2s",
          }}
          onMouseEnter={e => e.currentTarget.style.opacity="1"}
          onMouseLeave={e => e.currentTarget.style.opacity = sidebarOpen ? "1" : "0.72"}>
            <span style={{ display:"block", width:20, height:1, background:"#fff", transition:"transform 0.25s, opacity 0.25s", transform: sidebarOpen ? "translateY(6px) rotate(45deg)" : "none" }} />
            <span style={{ display:"block", width:20, height:1, background:"#fff", transition:"opacity 0.25s", opacity: sidebarOpen ? 0 : 1 }} />
            <span style={{ display:"block", width:20, height:1, background:"#fff", transition:"transform 0.25s, opacity 0.25s", transform: sidebarOpen ? "translateY(-6px) rotate(-45deg)" : "none" }} />
          </button>
        </div>
      </nav>

      {/* Backdrop */}
      <div onClick={() => setSidebarOpen(false)} style={{
        position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", zIndex:48,
        opacity: sidebarOpen ? 1 : 0, pointerEvents: sidebarOpen ? "auto" : "none", transition:"opacity 0.28s",
      }} />

      {/* Sidebar */}
      <div style={{
        position:"fixed", top:0, right:0, width:300, height:"100vh",
        backgroundColor:"#050402", borderLeft:`1px solid ${G.goldBorder}`,
        zIndex:49, transform: sidebarOpen ? "translateX(0)" : "translateX(100%)",
        transition:"transform 0.28s cubic-bezier(0.4,0,0.2,1)",
        display:"flex", flexDirection:"column", overflowY:"auto",
      }}>
        {/* Updated: padding-top 96px so close button clears the navbar */}
        <div style={{ padding:"96px 20px 16px", display:"flex", justifyContent:"flex-end", borderBottom:`1px solid ${G.border}`, flexShrink:0 }}>
          <button onClick={() => setSidebarOpen(false)} style={{ background:"none", border:"none", color:G.textDim, fontSize:16, cursor:"pointer", transition:"color 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.color=G.goldBright}
            onMouseLeave={e => e.currentTarget.style.color=G.textDim}>✕</button>
        </div>

        <div style={{ padding:"20px 20px 8px", fontSize:16, color:G.textDim, letterSpacing:"0.28em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Analysis Tools</div>
        {sidebarMain.map(label => <SidebarBtn key={label} label={label} path={sidebarPaths[label]} />)}

        <div style={{ height:1, background:G.border, margin:"12px 20px", flexShrink:0 }} />

        <div style={{ padding:"0 20px 8px", fontSize:16, color:G.textDim, letterSpacing:"0.28em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Quick Access</div>
        {sidebarQuick.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} isQuick />)}

        <div style={{ height:1, background:G.border, margin:"12px 20px", flexShrink:0 }} />

        <div style={{ padding:"0 20px 8px", fontSize:16, color:G.textDim, letterSpacing:"0.28em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Support</div>
        {sidebarSupport.map(item => <SidebarBtn key={item.label} label={item.label} path={item.path} isSupport />)}
        {/* Added: Welcome Tour button sits under Help in the Support section */}
        <WelcomeTourBtn />
      </div>

      {/* PAGE HEADER */}
      <div style={{ padding:"52px 46px 32px", borderBottom:`1px solid ${G.border}` }}>
        <span style={{ color:G.text, fontSize:12, letterSpacing:"0.32em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>
          Prediction Models
        </span>
        <h1 style={{ fontSize:"clamp(36px,4.5vw,62px)", fontWeight:300, lineHeight:1.04, letterSpacing:"-0.02em", color:"#fff", fontFamily:"'Cormorant Garamond',serif", marginBottom:12, marginTop:14 }}>
          Collision Risk <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.48)", fontWeight:300 }}>Prediction</em>
        </h1>
        <p style={{ color:G.textMid, fontSize:15, lineHeight:1.85, fontFamily:"'Jost',sans-serif", fontWeight:300, maxWidth:520 }}>
          Run ML models against conjunction parameters to assess collision probability and risk level in real time.
        </p>
      </div>

      {/* CONTENT */}
      <div style={{ padding:"28px 46px", display:"flex", flexDirection:"column", gap:20 }}>

        {/* HOW IT WORKS */}
        <div style={{ backgroundColor:"rgba(255,255,255,0.015)", border:`1px solid ${G.border}`, borderRadius:8, padding:"20px 28px" }}>
          <p style={{ fontSize:13, color:G.textMid, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", marginBottom:6 }}>How It Works</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:0 }}>
            {[
              { step:"01", title:"Input Parameters",  desc:"Enter orbital conjunction data — miss distance, relative speed, time to closest approach." },
              { step:"02", title:"Select Model",      desc:"Choose between statistical classification, regression scoring, or LLM zero-shot reasoning." },
              { step:"03", title:"Run Assessment",    desc:"The selected model processes parameters and computes collision probability in real time." },
              { step:"04", title:"Interpret Results", desc:"Review risk level, probability score, and trend chart. Plan avoidance manoeuvre if needed." },
            ].map((s, i) => (
              <div key={i} style={{ padding:"14px 20px", borderRight: i < 3 ? `1px solid ${G.border}` : "none" }}>
                <div style={{ fontSize:22, fontWeight:300, color:"rgba(255,255,255,0.08)", fontFamily:"'Cormorant Garamond',serif", marginBottom:6 }}>{s.step}</div>
                <div style={{ fontSize:12, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:400, marginBottom:6 }}>{s.title}</div>
                <div style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.7 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Model selector cards */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
          {models.map(model => (
            <div key={model.id} onClick={() => setActiveModel(model.id)} style={{
              ...card,
              background: activeModel === model.id ? G.goldBg : "rgba(17,17,17,0.8)",
              border: activeModel === model.id ? `1px solid ${G.goldBorder}` : `1px solid ${G.border}`,
              boxShadow: activeModel === model.id ? `0 0 18px ${G.goldGlow}` : "none",
              padding:"20px 22px", cursor:"pointer", transition:"all 0.2s",
            }}>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
                <span style={{ fontSize:13, fontWeight:400, color: activeModel === model.id ? G.goldBright : G.text, fontFamily:"'Jost',sans-serif", letterSpacing:"0.08em" }}>{model.name}</span>
                <span style={{ color:"#5cd88a", backgroundColor:"rgba(34,197,94,0.08)", border:"1px solid rgba(89,230,141,0.3)", padding:"2px 8px", fontSize:9, fontFamily:"'Jost',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>{model.status}</span>
              </div>
              <div style={{ fontSize:13, color:G.text, fontFamily:"'Jost',sans-serif", marginBottom:10, letterSpacing:"0.1em", textTransform:"uppercase" }}>{model.type}</div>
              <div style={{ display:"flex", justifyContent:"space-between" }}>
                <span style={{ fontSize:13, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Accuracy</span>
                <span style={{ fontSize:14, fontWeight:300, color:model.color, fontFamily:"'Cormorant Garamond',serif" }}>{model.accuracy}</span>
              </div>
              {activeModel === model.id && (
                <div style={{ marginTop:10, fontSize:13, color:G.goldBright, fontFamily:"'Jost',sans-serif", letterSpacing:"0.18em", textTransform:"uppercase" }}>Selected</div>
              )}
            </div>
          ))}
        </div>

        {/* Input + Result */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>

          {/* Input panel */}
          <div style={{ ...card, padding:"24px 28px" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
              <p style={{ fontSize:13, color:G.textMid, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase" }}>Parameters</p>
            </div>
            <h3 style={{ fontSize:18, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:22 }}>
              Conjunction <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Input</em>
            </h3>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
              {[
                { key:"time_to_tca",          label:"Time to TCA (days)", step:0.1  },
                { key:"miss_distance",         label:"Miss Distance (km)", step:10   },
                { key:"relative_speed",        label:"Rel. Speed (m/s)",   step:100  },
                { key:"mahalanobis_distance",  label:"Mahalanobis Dist.",  step:0.1  },
                { key:"object_count",          label:"Object Count",       step:1    },
              ].map(({ key, label, step }) => (
                <div key={key} style={{ position:"relative" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:4, marginBottom:6 }}>
                    <label style={{ display:"block", fontSize:9, color:G.text, letterSpacing:"0.18em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{label}</label>
                    <span
                      onMouseEnter={() => setActiveTip(key)}
                      onMouseLeave={() => setActiveTip(null)}
                      style={{ fontSize:9, color:G.textDim, border:`1px solid ${G.border}`, borderRadius:"50%", width:13, height:13, display:"inline-flex", alignItems:"center", justifyContent:"center", cursor:"help", flexShrink:0 }}>
                      ?
                    </span>
                  </div>
                  {activeTip === key && (
                    <div style={{ position:"absolute", top:"-42px", left:0, zIndex:20, backgroundColor:"#080604", border:`1px solid ${G.goldBorder}`, padding:"8px 12px", width:200, fontSize:11, color:G.textMid, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.6, pointerEvents:"none", boxShadow:"0 4px 20px rgba(0,0,0,0.8)" }}>
                      {paramTips[key]}
                    </div>
                  )}
                  <input type="number" value={inputData[key]} step={step}
                    onChange={e => setInputData({ ...inputData, [key]: parseFloat(e.target.value) || 0 })}
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor=G.goldBorder}
                    onBlur={e => e.target.style.borderColor=G.border} />
                </div>
              ))}
            </div>

            <details style={{ marginBottom:20 }}>
              <summary style={{ fontSize:13, color:G.textDim, letterSpacing:"0.22em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", cursor:"pointer", marginBottom:12, transition:"color 0.2s" }}
                onMouseEnter={e => e.target.style.color=G.goldBright}
                onMouseLeave={e => e.target.style.color=G.text}>
                Advanced Parameters (sigma values)
              </summary>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginTop:10 }}>
                {[
                  { key:"relative_position_r", label:"Pos R" },
                  { key:"relative_position_t", label:"Pos T" },
                  { key:"relative_position_n", label:"Pos N" },
                  { key:"t_sigma_r",           label:"T Sig R" },
                  { key:"t_sigma_t",           label:"T Sig T" },
                  { key:"t_sigma_n",           label:"T Sig N" },
                  { key:"c_sigma_r",           label:"C Sig R" },
                  { key:"c_sigma_t",           label:"C Sig T" },
                  { key:"c_sigma_n",           label:"C Sig N" },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label style={{ display:"block", fontSize:9, color:G.textDim, letterSpacing:"0.12em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", marginBottom:4 }}>{label}</label>
                    <input type="number" value={inputData[key]}
                      onChange={e => setInputData({ ...inputData, [key]: parseFloat(e.target.value) || 0 })}
                      style={{ ...inputStyle, padding:"6px 10px" }}
                      onFocus={e => e.target.style.borderColor=G.goldBorder}
                      onBlur={e => e.target.style.borderColor=G.border} />
                  </div>
                ))}
              </div>
            </details>

            <button onClick={runPrediction} disabled={loading} style={{
              width:"100%", padding:"13px", borderRadius:2,
              fontSize:13, fontWeight:300, letterSpacing:"0.22em", textTransform:"uppercase",
              cursor: loading ? "not-allowed" : "pointer", fontFamily:"'Jost',sans-serif",
              display:"flex", alignItems:"center", justifyContent:"center", gap:8,
              background: loading ? "transparent" : G.goldBg,
              color: G.text,
              border: loading ? `1px solid ${G.border}` : `1px solid ${G.goldBorder}`,
              boxShadow: loading ? "none" : `0 0 12px ${G.goldGlow}`,
              transition:"all 0.25s",
            }}
            onMouseEnter={e => { if (!loading) { e.currentTarget.style.boxShadow="0 0 22px rgba(201,168,76,0.35)"; e.currentTarget.style.borderColor="rgba(201,168,76,0.5)"; }}}
            onMouseLeave={e => { if (!loading) { e.currentTarget.style.boxShadow=`0 0 12px ${G.goldGlow}`; e.currentTarget.style.borderColor=G.goldBorder; }}}>
              <FaPlay style={{ fontSize:8 }} />
              {loading ? "Running Model..." : "Run Prediction"}
            </button>

            <div style={{ marginTop:14, padding:"10px 14px", backgroundColor:"rgba(255,255,255,0.015)", border:`1px solid ${G.border}`, borderRadius:4, fontSize:10, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.7 }}>
              Results are based on ML models trained on ESA conjunction event data. This system is for research and simulation purposes — not operational flight safety.
            </div>
          </div>

          {/* Result panel */}
          <div style={{ ...card, padding:"24px 28px" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
              <p style={{ fontSize:13, color:G.textMid, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase" }}>Output</p>
            </div>
            <h3 style={{ fontSize:18, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:22 }}>
              Prediction <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Results</em>
            </h3>

            {predictionResult ? (() => {
              const rc = getRiskColors(predictionResult.risk_level);
              return (
                <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                  <div style={{ backgroundColor:rc.bg, border:`1px solid ${rc.border}`, borderRadius:4, padding:"20px", textAlign:"center" }}>
                    <div style={{ fontSize:"clamp(40px,5vw,60px)", fontWeight:300, color:rc.color, fontFamily:"'Cormorant Garamond',serif", textShadow:rc.glow, marginBottom:6 }}>
                      {predictionResult.risk_level}
                    </div>
                    <div style={{ fontSize:9, color:G.textDim, letterSpacing:"0.22em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif" }}>Risk Level</div>
                  </div>

                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                    {[
                      { label:"Collision Probability", value:`${(predictionResult.collision_probability * 100).toFixed(4)}%`, color: predictionResult.collision_probability >= 0.15 ? "#ef4444" : predictionResult.collision_probability >= 0.05 ? "#f59e0b" : "#00E5FF" },
                      { label:"Collision Flag",        value: predictionResult.collision_flag === 1 ? "COLLISION" : "SAFE",  color: predictionResult.collision_flag === 1 ? "#ef4444" : "#22c55e" },
                      { label:"Risk Score",            value: Math.abs(predictionResult.risk_score || 0).toFixed(3),         color: G.goldBright },
                      { label:"Classification",        value: predictionResult.risk_classification === 1 ? "HIGH RISK" : "LOW RISK", color: predictionResult.risk_classification === 1 ? "#ef6262" : "#52ea8a" },
                    ].map(({ label, value, color }) => (
                      <div key={label} style={{ backgroundColor:"rgba(255,255,255,0.02)", border:`1px solid ${G.border}`, borderRadius:4, padding:"12px 14px" }}>
                        <div style={{ fontSize:13, color:G.text, letterSpacing:"0.16em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", marginBottom:6 }}>{label}</div>
                        <div style={{ fontSize:16, fontWeight:300, color, fontFamily:"'Cormorant Garamond',serif" }}>{value}</div>
                      </div>
                    ))}
                  </div>

                  {trendData.length > 0 && (
                    <div>
                      <p style={{ fontSize:13, color:G.text, letterSpacing:"0.22em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", marginBottom:12 }}>Risk Trend → TCA</p>
                      <ResponsiveContainer width="100%" height={120}>
                        <LineChart data={trendData}>
                          <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                          <XAxis dataKey="tca" stroke="rgba(255,255,255,0.1)" tick={{ fontSize:11, fontFamily:"'Jost',sans-serif", fill:G.text }} axisLine={false} tickLine={false}
                            label={{ value:"Days to TCA", position:"insideBottom", fill:G.text, fontSize:11, offset:-2 }} />
                          <YAxis stroke="rgba(255,255,255,0.1)" tick={{ fontSize:9, fontFamily:"'Jost',sans-serif", fill:G.text }} axisLine={false} tickLine={false} unit="%" />
                          <Tooltip contentStyle={{ backgroundColor:"#080604", border:`1px solid ${G.goldBorder}`, fontFamily:"'Jost',sans-serif", fontSize:11 }}
                            formatter={v => [`${v}%`, "Probability"]} />
                          <Line type="monotone" dataKey="prob" stroke={G.goldBright} strokeWidth={1.5} dot={{ fill:G.goldBright, r:2 }} name="Probability %" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                    <button onClick={() => navigate("/maneuvers")} style={{
                      padding:"11px", borderRadius:2, fontSize:13, fontWeight:300,
                      letterSpacing:"0.18em", textTransform:"uppercase", cursor:"pointer",
                      fontFamily:"'Jost',sans-serif", transition:"all 0.22s",
                      background:G.goldBg, color:G.text,
                      border:`1px solid ${G.goldBorder}`, boxShadow:`0 0 12px ${G.goldGlow}`,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.boxShadow="0 0 22px rgba(201,168,76,0.35)"; e.currentTarget.style.borderColor="rgba(201,168,76,0.5)"; }}
                    onMouseLeave={e => { e.currentTarget.style.boxShadow=`0 0 12px ${G.goldGlow}`; e.currentTarget.style.borderColor=G.goldBorder; }}>
                      Simulate CAM
                    </button>
                    <button onClick={() => navigate("/collisions")} style={{
                      padding:"11px", borderRadius:2, fontSize:13, fontWeight:300,
                      letterSpacing:"0.18em", textTransform:"uppercase", cursor:"pointer",
                      fontFamily:"'Jost',sans-serif", transition:"all 0.22s",
                      background:"transparent", color:G.textMid, border:`1px solid ${G.border}`,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color=G.goldBright; e.currentTarget.style.borderColor=G.goldBorder; }}
                    onMouseLeave={e => { e.currentTarget.style.color=G.textMid; e.currentTarget.style.borderColor=G.border; }}>
                      View Collisions
                    </button>
                  </div>
                </div>
              );
            })() : (
              <div style={{ display:"flex", flexDirection:"column", gap:0 }}>
                <div style={{ backgroundColor:"rgba(255,255,255,0.015)", border:`1px solid ${G.border}`, borderRadius:4, padding:"28px 20px", textAlign:"center", marginBottom:16 }}>
                  <div style={{ width:60, height:60, borderRadius:"50%", backgroundColor:G.goldBg, border:`1px solid ${G.goldBorder}`, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 14px" }}>
                    <FaBrain style={{ fontSize:26, color:G.goldBright, opacity:0.5 }} />
                  </div>
                  <p style={{ fontSize:13, color:G.textMid, fontFamily:"'Jost',sans-serif", fontWeight:300, marginBottom:6 }}>No prediction run yet</p>
                  <p style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>Adjust parameters on the left and click Run Prediction</p>
                </div>

                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  <p style={{ fontSize:9, color:G.textDim, letterSpacing:"0.22em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", marginBottom:4 }}>Results will include</p>
                  {[
                    { icon:"◎", label:"Risk Level",            desc:"HIGH / MEDIUM / LOW classification" },
                    { icon:"◈", label:"Collision Probability", desc:"Statistical likelihood as a percentage" },
                    { icon:"◉", label:"Risk Score",            desc:"Continuous regression score value" },
                    { icon:"▸", label:"Risk Trend Chart",      desc:"Probability change over time to TCA" },
                  ].map((item, i) => (
                    <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", backgroundColor:"rgba(255,255,255,0.015)", border:`1px solid ${G.border}`, borderRadius:4 }}>
                      <span style={{ fontSize:14, color:G.textDim, flexShrink:0 }}>{item.icon}</span>
                      <div>
                        <div style={{ fontSize:11, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:400, marginBottom:2 }}>{item.label}</div>
                        <div style={{ fontSize:10, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Model Performance */}
        <div style={{ ...card, padding:"24px 28px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
            <p style={{ fontSize:13, color:G.textMid, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase" }}>Benchmarks</p>
          </div>
          <h3 style={{ fontSize:25, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:22 }}>
            Model Performance <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Comparison</em>
          </h3>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:28 }}>
            {[
              { model:"Logistic Regression", color:"#d3e05f", bars:[
                { label:"Accuracy", value:99.62 },
                { label:"Recall",   value:72.22 },
                { label:"ROC-AUC",  value:99.50 },
              ]},
              { model:"Linear Regression", color:"#7dd7e4b2", bars:[
                { label:"R² Score", value:33.7  },
                { label:"RMSE",     value:null, text:"8.71" },
                { label:"MAE",      value:null, text:"7.58" },
              ]},
              { model:"LLM Classifier (Llama-3.3-70B)", color:"#9B59B6", bars:[
                { label:"Accuracy",  value:83.3 },
                { label:"Precision", value:91.7 },
                { label:"Recall",    value:73.3 },
              ]},
            ].map(({ model, color, bars }) => (
              <div key={model}>
                <div style={{ fontSize:13, fontWeight:400, letterSpacing:"0.14em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", color, marginBottom:16 }}>{model}</div>
                <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                  {bars.map(b => (
                    <div key={b.label}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                        <span style={{ fontSize:11, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{b.label}</span>
                        <span style={{ fontSize:14, fontWeight:300, color, fontFamily:"'Cormorant Garamond',serif" }}>{b.text || `${b.value}%`}</span>
                      </div>
                      {b.value !== null && (
                        <div style={{ height:4, background:"rgba(255,255,255,0.06)", borderRadius:1 }}>
                          <div style={{ height:4, borderRadius:1, width:`${Math.min(b.value,100)}%`, backgroundColor:color, boxShadow:`0 0 6px ${color}40` }} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{ height:1, background:"rgba(201,168,76,0.08)" }} />
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingBottom:24, flexWrap:"wrap", gap:12 }}>
          <p style={{ color:"rgba(255,255,255,0.1)", fontSize:10, letterSpacing:"0.2em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>
            Space Debris Tracker · Prediction Models
          </p>
          <button onClick={() => navigate("/")} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.2)", cursor:"pointer", fontFamily:"'Jost',sans-serif", fontSize:11, letterSpacing:"0.1em", transition:"color 0.2s", fontWeight:300 }}
            onMouseEnter={e => e.currentTarget.style.color=G.goldBright}
            onMouseLeave={e => e.currentTarget.style.color="rgba(255,255,255,0.2)"}>
            ← Back to Home
          </button>
        </div>
      </div>

      {/* Added: renders the tour overlay when showTour is true */}
      {showTour && <WelcomeTour onClose={() => setShowTour(false)} />}
    </div>
  );
};

export default PredictionPage;