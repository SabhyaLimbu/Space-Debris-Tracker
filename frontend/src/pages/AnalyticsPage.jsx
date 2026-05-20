import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaChartLine, FaGlobe } from "react-icons/fa";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";

/* ── THEME ── */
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

const AnalyticsPage = () => {
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [activeModel, setActiveModel] = useState("all");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetch("http://localhost:8000/api/analytics/")
      .then(res => res.json())
      .then(data => setAnalyticsData(data))
      .catch(err => console.error("Analytics fetch error:", err));
  }, []);

  const api = analyticsData?.model_metrics;
  const lr  = api?.logistic_regression;
  const llm = api?.llm_classifier;

  const modelMetrics = [
    {
      name: "Logistic Regression", short: "LogReg", color: "#00E5FF",
      accuracy:  lr  ? +(lr.accuracy  * 100).toFixed(2) : 87.0,
      precision: lr  ? +(lr.precision * 100).toFixed(2) : 84.0,
      recall:    lr  ? +(lr.recall    * 100).toFixed(2) : 81.0,
      f1:        lr  ? +(lr.f1        * 100).toFixed(2) : 82.0,
      auc: 99.50, type: "Classification",
    },
    {
      name: "Linear Regression", short: "LinReg", color: "#FFD700",
      accuracy: 21.76, precision: 0, recall: 0, f1: 0, auc: 0,
      rmse: 8.71, mae: 7.58, r2: 0.218, type: "Regression",
    },
    {
      name: "LLM Classifier", short: "LLM", color: "#9B59B6",
      accuracy:  llm ? +(llm.accuracy  * 100).toFixed(2) : 91.0,
      precision: llm ? +(llm.precision * 100).toFixed(2) : 89.0,
      recall:    llm ? +(llm.recall    * 100).toFixed(2) : 88.0,
      f1:        llm ? +(llm.f1        * 100).toFixed(2) : 88.0,
      auc: 92.0, type: "Classification",
    },
  ];

  const comparisonData = [
    { metric: "Accuracy",  "Logistic Regression": modelMetrics[0].accuracy,  "LLM Classifier": modelMetrics[2].accuracy  },
    { metric: "Precision", "Logistic Regression": modelMetrics[0].precision, "LLM Classifier": modelMetrics[2].precision },
    { metric: "Recall",    "Logistic Regression": modelMetrics[0].recall,    "LLM Classifier": modelMetrics[2].recall    },
    { metric: "F1 Score",  "Logistic Regression": modelMetrics[0].f1,        "LLM Classifier": modelMetrics[2].f1        },
    { metric: "ROC-AUC",   "Logistic Regression": modelMetrics[0].auc,       "LLM Classifier": modelMetrics[2].auc       },
  ];

  const radarData = [
    { metric: "Accuracy",  LogReg: Math.round(modelMetrics[0].accuracy),  LLM: Math.round(modelMetrics[2].accuracy)  },
    { metric: "Precision", LogReg: Math.round(modelMetrics[0].precision), LLM: Math.round(modelMetrics[2].precision) },
    { metric: "Recall",    LogReg: Math.round(modelMetrics[0].recall),    LLM: Math.round(modelMetrics[2].recall)    },
    { metric: "F1",        LogReg: Math.round(modelMetrics[0].f1),        LLM: Math.round(modelMetrics[2].f1)        },
    { metric: "ROC-AUC",   LogReg: Math.round(modelMetrics[0].auc),       LLM: Math.round(modelMetrics[2].auc)       },
  ];

  const regressionData = [
    { metric: "RMSE", value: 8.71,  note: "Lower is better" },
    { metric: "MAE",  value: 7.58,  note: "Lower is better" },
    { metric: "R²",   value: 0.218, note: "Higher is better" },
  ];

  const debrisGrowthData = [
    { year: "2000", count: 8500  },
    { year: "2005", count: 10200 },
    { year: "2007", count: 12800 },
    { year: "2009", count: 15400 },
    { year: "2012", count: 18900 },
    { year: "2015", count: 22100 },
    { year: "2018", count: 26300 },
    { year: "2020", count: 29800 },
    { year: "2022", count: 32400 },
    { year: "2024", count: 34892 },
  ];

  const orbitDistributionData = [
    { name: "LEO", value: 26500, color: "#00E5FF" },
    { name: "MEO", value: 4200,  color: "#FFD700" },
    { name: "GEO", value: 2800,  color: "#FF6B6B" },
    { name: "HEO", value: 1392,  color: "#9B59B6" },
  ];

  const datasetStats = analyticsData?.dataset_stats || {
    total_events: 0, high_risk: 0, medium_risk: 0, low_risk: 0,
  };

  const navTabs = [
    { name: "Dashboard",  path: "/tracking"   },
    { name: "Objects",    path: "/objects"    },
    { name: "Collisions", path: "/collisions" },
    { name: "Maneuvers",  path: "/maneuvers"  },
    { name: "Analytics",  path: "/analytics"  },
  ];

  const sidebarMain    = ["Analytics","Detection","Prediction","Comparison","Reports"];
  const sidebarPaths   = { Analytics:"/analytics", Detection:"/detection", Prediction:"/prediction", Comparison:"/comparison", Reports:"/reports" };
  const sidebarQuick   = [{ label:"Dashboard", path:"/tracking" }, { label:"Objects", path:"/objects" }, { label:"Maneuvers", path:"/maneuvers" }];
  const sidebarSupport = [{ label:"Help", path:"/help" }];

  const currentPath = window.location.pathname;

  const SidebarBtn = ({ label, path, isQuick = false, isSupport = false }) => {
    const isActive = currentPath === path;
    return (
      <button onClick={() => { navigate(path); setSidebarOpen(false); }}
        style={{
          display:"flex", alignItems:"center", gap:10,
          padding: isQuick || isSupport ? "10px 20px" : "12px 20px",
          background: isActive ? "rgba(255,255,255,0.03)" : "transparent",
          border:"none",
          borderLeft: isActive ? "1px solid rgba(255,255,255,0.7)" : "1px solid transparent",
          color:"#fff", fontSize:12, fontWeight: isActive ? 500 : 400,
          letterSpacing:"0.16em", textTransform:"uppercase",
          cursor:"pointer", fontFamily:"'Jost',sans-serif",
          textAlign:"left", width:"100%", transition:"all 0.2s",
        }}
        onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background="rgba(255,255,255,0.03)"; e.currentTarget.style.borderLeftColor=G.goldBorder; }}}
        onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background="transparent"; e.currentTarget.style.borderLeftColor="transparent"; }}}>
        {(isQuick || isSupport) && <span style={{ color: G.textDim }}>&#x2192;</span>}
        {label}
      </button>
    );
  };

  const card = { backgroundColor: "rgba(17,17,17,0.8)", border: `1px solid ${G.goldBorder}`, borderRadius: 8 };

  return (
    <div style={{ backgroundColor: "#000", minHeight: "100vh", color: "#fff", fontFamily: "'Jost',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(201,168,76,0.22); border-radius: 2px; }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{
        position:"sticky", top:0, zIndex:50,
        display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"0 46px", height:82,
        background:"rgba(0,0,0,0.78)", backdropFilter:"blur(18px)",
        borderBottom:"1px solid rgba(255,255,255,0.05)",
      }}>
        <div onClick={() => navigate("/")} style={{ cursor:"pointer", color:"#fff", fontSize:14, fontWeight:500, letterSpacing:"0.18em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", transition:"opacity 0.25s" }}
          onMouseEnter={e => e.currentTarget.style.opacity="0.7"}
          onMouseLeave={e => e.currentTarget.style.opacity="1"}>
          Space Debris Tracker
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:42 }}>
          {navTabs.map(tab => {
            const active = tab.name === "Analytics";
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

          {/* Hamburger */}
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
        <span style={{ color:G.text, fontSize:12, letterSpacing:"0.32em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>
          Analytics Dashboard
        </span>
        <h1 style={{ fontSize:"clamp(36px,4.5vw,62px)", fontWeight:300, lineHeight:1.04, letterSpacing:"-0.02em", color:"#fff", fontFamily:"'Cormorant Garamond',serif", marginBottom:12, marginTop:14 }}>
          Model <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.48)", fontWeight:300 }}>Performance</em>
        </h1>
        <p style={{ color:G.textMid, fontSize:15, lineHeight:1.85, fontFamily:"'Jost',sans-serif", fontWeight:300, maxWidth:520 }}>
          ML model evaluation and space debris analytics — evaluated with SMOTE balancing.
        </p>
      </div>

      {/* ── CONTENT ── */}
      <div style={{ padding:"28px 46px", display:"flex", flexDirection:"column", gap:20 }}>

        {/* Dataset stats */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
          {[
            { label:"Total Events", value: datasetStats.total_events || 24484, color: G.goldBright },
            { label:"High Risk",    value: datasetStats.high_risk    || 0,     color:"#ef4444"    },
            { label:"Medium Risk",  value: datasetStats.medium_risk  || 0,     color:"#f59e0b"    },
            { label:"Low Risk",     value: datasetStats.low_risk     || 24484, color:"#00E5FF"    },
          ].map(s => (
            <div key={s.label} style={{ ...card, padding:"20px 22px" }}>
              <div style={{ fontSize:13, color:G.text, letterSpacing:"0.2em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", fontWeight:300, marginBottom:8 }}>{s.label}</div>
              <div style={{ fontSize:"clamp(20px,2.5vw,32px)", fontWeight:300, color:s.color, fontFamily:"'Cormorant Garamond',serif", textShadow:`0 0 20px ${s.color}40` }}>
                {s.value.toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        {/* Model cards */}
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
            <div style={{ width:20, height:1, background:G.goldBorder }} />
            <p style={{ color:G.text, fontSize:13, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>ML Model Performance</p>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16 }}>
            {modelMetrics.map(m => (
              <div key={m.name} onClick={() => setActiveModel(m.short)} style={{
                backgroundColor: activeModel === m.short ? G.goldBg : "rgba(17,17,17,0.8)",
                border: activeModel === m.short ? `1px solid ${G.goldBorder}` : `1px solid rgba(255,255,255,0.07)`,
                boxShadow: activeModel === m.short ? `0 0 18px ${G.goldGlow}` : "none",
                borderRadius:8, padding:20, cursor:"pointer", transition:"all 0.2s",
              }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
                  <span style={{ fontSize:13, fontWeight:400, textTransform:"uppercase", letterSpacing:"0.12em", color:m.color, fontFamily:"'Jost',sans-serif" }}>{m.name}</span>
                  <span style={{ border:`1px solid rgba(255,255,255,0.1)`, color:G.textDim, padding:"2px 8px", borderRadius:3, fontSize:9, fontFamily:"'Jost',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>{m.type}</span>
                </div>
                {m.type === "Regression" ? (
                  <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                    {[{ l:"RMSE", v:m.rmse }, { l:"MAE", v:m.mae }, { l:"R²", v:m.r2 }].map(x => (
                      <div key={x.l} style={{ display:"flex", justifyContent:"space-between" }}>
                        <span style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{x.l}</span>
                        <span style={{ fontSize:11, color:G.text, fontFamily:"monospace" }}>{x.v}</span>
                      </div>
                    ))}
                    <div style={{ marginTop:8 }}>
                      <div style={{ fontSize:9, color:G.textDim, marginBottom:4, fontFamily:"'Jost',sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>R² Score</div>
                      <div style={{ height:3, background:"rgba(255,255,255,0.08)", borderRadius:2 }}>
                        <div style={{ height:3, borderRadius:2, width:`${m.r2*100}%`, backgroundColor:m.color }} />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                    {[
                      { label:"Accuracy",  value:m.accuracy  },
                      { label:"Precision", value:m.precision },
                      { label:"Recall",    value:m.recall    },
                      { label:"F1 Score",  value:m.f1        },
                      { label:"ROC-AUC",   value:m.auc       },
                    ].map(metric => (
                      <div key={metric.label}>
                        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                          <span style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{metric.label}</span>
                          <span style={{ fontSize:11, color:G.text, fontFamily:"monospace" }}>{metric.value.toFixed(2)}%</span>
                        </div>
                        <div style={{ height:2, background:"rgba(255,255,255,0.06)", borderRadius:1 }}>
                          <div style={{ height:2, borderRadius:1, width:`${metric.value}%`, backgroundColor:m.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Charts */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
          <div style={{ ...card, padding:"24px 28px" }}>
            <p style={{ fontSize:13, color:G.text, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", marginBottom:6 }}>Classification Comparison</p>
            <h3 style={{ fontSize:18, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:20 }}>
              Model <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Metrics</em>
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={comparisonData} margin={{ top:5, right:10, left:-10, bottom:5 }}>
                <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="metric" stroke="rgba(255,255,255,0.1)" tick={{ fontSize:9, fontFamily:"'Jost',sans-serif", fill:G.textDim }} axisLine={false} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.1)" tick={{ fontSize:9, fontFamily:"'Jost',sans-serif", fill:G.textDim }} axisLine={false} tickLine={false} domain={[0,100]} unit="%" />
                <Tooltip contentStyle={{ backgroundColor:"#080604", border:`1px solid ${G.goldBorder}`, fontFamily:"'Jost',sans-serif", fontSize:11 }} formatter={v => `${v.toFixed(2)}%`} />
                <Legend wrapperStyle={{ fontSize:10, fontFamily:"'Jost',sans-serif" }} />
                <Bar dataKey="Logistic Regression" fill="#00E5FF" radius={[2,2,0,0]} />
                <Bar dataKey="LLM Classifier"      fill="#9B59B6" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ ...card, padding:"24px 28px" }}>
            <p style={{ fontSize:13, color:G.text, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", marginBottom:6 }}>Capability Radar</p>
            <h3 style={{ fontSize:18, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:20 }}>
              Model <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Coverage</em>
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="metric" stroke="rgba(255,255,255,0.2)" tick={{ fontSize:10, fontFamily:"'Jost',sans-serif", fill:G.text }} />
                <PolarRadiusAxis angle={30} domain={[0,100]} stroke="rgba(255,255,255,0.06)" tick={{ fontSize:8, fill:G.textDim }} />
                <Radar name="Logistic Regression" dataKey="LogReg" stroke="#00E5FF" fill="#00E5FF" fillOpacity={0.15} />
                <Radar name="LLM Classifier"      dataKey="LLM"    stroke="#9B59B6" fill="#9B59B6" fillOpacity={0.15} />
                <Legend wrapperStyle={{ fontSize:10, fontFamily:"'Jost',sans-serif" }} />
                <Tooltip contentStyle={{ backgroundColor:"#080604", border:`1px solid ${G.goldBorder}`, fontFamily:"'Jost',sans-serif", fontSize:11 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regression metrics */}
        <div style={{ ...card, padding:"24px 28px" }}>
          <p style={{ fontSize:13, color:G.text, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", marginBottom:6 }}>Regression Analysis</p>
          <h3 style={{ fontSize:18, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:20 }}>
            Linear Regression <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Metrics</em>
          </h3>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:16 }}>
            {regressionData.map(r => (
              <div key={r.metric} style={{ backgroundColor:"rgba(255,255,255,0.02)", border:`1px solid ${G.border}`, borderRadius:4, padding:"16px 20px", textAlign:"center" }}>
                <div style={{ fontSize:9, color:G.textDim, letterSpacing:"0.2em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", marginBottom:8 }}>{r.metric}</div>
                <div style={{ fontSize:28, fontWeight:300, color:G.goldBright, fontFamily:"'Cormorant Garamond',serif" }}>{r.value}</div>
                <div style={{ fontSize:9, color:G.textDim, marginTop:6, fontFamily:"'Jost',sans-serif" }}>{r.note}</div>
              </div>
            ))}
          </div>
          <div style={{ backgroundColor:"rgba(201,168,76,0.04)", border:`1px solid ${G.goldBorder}`, borderRadius:4, padding:"12px 16px", fontSize:12, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.7 }}>
            <span style={{ color:G.text }}>Analysis: </span>
            The linear regression model achieves an R² of 0.218, explaining ~22% of variance in risk scores. The logistic regression and LLM classifiers are better suited for binary collision risk prediction.
          </div>
        </div>

        {/* Debris growth + orbit */}
        <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:18 }}>
          <div style={{ ...card, padding:"24px 28px" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
              <p style={{ fontSize:13, color:G.text, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase" }}>Historical Data</p>
            </div>
            <h3 style={{ fontSize:18, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:20 }}>
              Debris Growth <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Trend</em>
            </h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={debrisGrowthData}>
                <CartesianGrid strokeDasharray="1 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="year" stroke="rgba(255,255,255,0.1)" tick={{ fontSize:9, fontFamily:"'Jost',sans-serif", fill:G.text}} axisLine={false} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.1)" tick={{ fontSize:9, fontFamily:"'Jost',sans-serif", fill:G.text }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor:"#080604", border:`1px solid ${G.goldBorder}`, fontFamily:"'Jost',sans-serif", fontSize:11 }} />
                <Line type="monotone" dataKey="count" stroke="#00E5FF" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
            <div style={{ display:"flex", justifyContent:"space-between", marginTop:12 }}>
              <span style={{ fontSize:13, color:G.text, fontFamily:"'Jost',sans-serif" }}>2000 – 2024</span>
              <span style={{ fontSize:14, fontWeight:300, color:G.goldBright, fontFamily:"'Cormorant Garamond',serif" }}>+288% Growth</span>
            </div>
          </div>

          <div style={{ ...card, padding:"24px 28px" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
              <FaGlobe style={{ color:G.goldBright, fontSize:12 }} />
              <p style={{ fontSize:13, color:G.text, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase" }}>Orbit Distribution</p>
            </div>
            <h3 style={{ fontSize:18, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:16 }}>
              By <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Orbit Type</em>
            </h3>
            <ResponsiveContainer width="100%" height={140}>
              <PieChart>
                <Pie data={orbitDistributionData} cx="50%" cy="50%" innerRadius={32} outerRadius={58} paddingAngle={2} dataKey="value">
                  {orbitDistributionData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor:"#080604", border:`1px solid ${G.goldBorder}`, fontFamily:"'Jost',sans-serif", fontSize:11 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display:"flex", flexDirection:"column", gap:8, marginTop:10 }}>
              {orbitDistributionData.map(o => (
                <div key={o.name} style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <div style={{ width:7, height:7, borderRadius:1, backgroundColor:o.color }} />
                    <span style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{o.name}</span>
                  </div>
                  <span style={{ fontSize:11, color:G.text, fontFamily:"monospace" }}>{o.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ height:1, background:"rgba(201,168,76,0.08)" }} />
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingBottom:24, flexWrap:"wrap", gap:12 }}>
          <p style={{ color:"rgba(255,255,255,0.1)", fontSize:10, letterSpacing:"0.2em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>
            Space Debris Tracker · Analytics Dashboard · Data: Space-Track.org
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

export default AnalyticsPage;