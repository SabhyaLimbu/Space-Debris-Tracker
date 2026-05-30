import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaFileAlt, FaFilePdf, FaFileCsv, FaFileCode, FaDownload, FaClock } from "react-icons/fa";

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

const ReportsPage = () => {
  const navigate = useNavigate();
  const [sidebarOpen,       setSidebarOpen]       = useState(false);
  const [selectedReport,    setSelectedReport]    = useState("conjunction");
  const [selectedDateRange, setSelectedDateRange] = useState("last-7");
  const [generating,        setGenerating]        = useState(false);
  const [collisionData,     setCollisionData]     = useState([]);
  const [analyticsData,     setAnalyticsData]     = useState(null);
  const [exportFormat,      setExportFormat]      = useState("csv");
  const [recentReports,     setRecentReports]     = useState([]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/collisions/")
      .then(res => res.json())
      .then(data => setCollisionData(data.results || []))
      .catch(err => console.error(err));
    fetch(`${import.meta.env.VITE_API_URL}/api/analytics/")
      .then(res => res.json())
      .then(data => setAnalyticsData(data))
      .catch(err => console.error(err));
  }, []);

  const reportTypes = [
    { id:"conjunction", name:"Conjunction Summary",  desc:"All close approaches with ML risk predictions — the core operational dataset." },
    { id:"risk",        name:"Risk Assessment",       desc:"Collision probability analysis from ML models — HIGH/MEDIUM/LOW breakdown." },
    { id:"model",       name:"Model Comparison",      desc:"LogReg vs Linear Regression vs LLM metrics — all three AI systems compared." },
    { id:"debris",      name:"Debris Analysis",       desc:"Debris population statistics — distribution by orbit type and risk level." },
  ];

  const previewData = {
    totalEvents: collisionData.length || 0,
    highRisk:    collisionData.filter(d => d.risk_level === "HIGH").length,
    mediumRisk:  collisionData.filter(d => d.risk_level === "MEDIUM").length,
    lowRisk:     collisionData.filter(d => d.risk_level === "LOW").length,
    avgPC: collisionData.length > 0
      ? (collisionData.reduce((s, d) => s + (d.collision_probability || 0), 0) / collisionData.length).toExponential(2)
      : "N/A",
    maxPC: collisionData.length > 0
      ? Math.max(...collisionData.map(d => d.collision_probability || 0)).toExponential(2)
      : "N/A",
  };

  const download = (filename, content, type) => {
    const blob = new Blob([content], { type });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  /* ── CORRECTED MODEL NUMBERS ── */
  const modelCSVRows = [
    "Logistic Regression,Classification,99.62,12.87,72.22,21.85,99.50,N/A,N/A,N/A",
    "Linear Regression,Regression,N/A,N/A,N/A,N/A,N/A,8.71,7.58,0.337",
    "LLM Classifier (Llama-3.3-70B),Zero-Shot,83.3,91.7,73.3,81.5,83.3,N/A,N/A,N/A",
  ];

  const modelJSONData = [
    { name:"Logistic Regression",        type:"Classification", accuracy:99.62, precision:12.87, recall:72.22, f1:21.85, auc:99.50 },
    { name:"Linear Regression",          type:"Regression",     rmse:8.71, mae:7.58, r2:0.337 },
    { name:"LLM Classifier Llama-3.3-70B", type:"Zero-Shot",   accuracy:83.3, precision:91.7, recall:73.3, f1:81.5, auc:83.3 },
  ];

  const modelPDFRows = `
    <table border="1" cellpadding="6" style="width:100%;border-collapse:collapse;font-size:12px;">
      <tr style="background:#f0f0f0">
        <th>Model</th><th>Type</th><th>Accuracy</th><th>Precision</th><th>Recall</th><th>F1</th><th>ROC-AUC</th>
      </tr>
      <tr><td>Logistic Regression</td><td>Classification</td><td>99.62%</td><td>12.87%</td><td>72.22%</td><td>21.85%</td><td>99.50%</td></tr>
      <tr><td>Linear Regression</td><td>Regression</td><td colspan="5">RMSE: 8.71 | MAE: 7.58 | R²: 0.337</td></tr>
      <tr><td>LLM (Llama-3.3-70B)</td><td>Zero-Shot</td><td>83.3%</td><td>91.7%</td><td>73.3%</td><td>81.5%</td><td>83.3%</td></tr>
    </table>`;

  const generateReport = (fmt) => {
    setGenerating(true);
    setTimeout(() => {
      const timestamp  = new Date().toISOString().slice(0, 10);
      const reportName = reportTypes.find(r => r.id === selectedReport)?.name || "Report";

      if (fmt === "csv") {
        let csv = "";
        if (selectedReport === "conjunction" || selectedReport === "risk") {
          csv = "ID,Primary,Secondary,Miss Distance (km),Relative Speed (m/s),Time to TCA,Collision Probability,Risk Level,Risk Score,Status\n";
          csv += collisionData.map(d => `${d.id},${d.primary},${d.secondary},${d.miss_distance},${d.relative_speed},${d.time_to_tca},${d.collision_probability},${d.risk_level},${d.risk_score},${d.status}`).join("\n");
        } else if (selectedReport === "model") {
          csv = "Model,Type,Accuracy,Precision,Recall,F1 Score,ROC-AUC,RMSE,MAE,R2\n";
          csv += modelCSVRows.join("\n");
        } else {
          csv = `Metric,Value\nTotal Events,${previewData.totalEvents}\nHigh Risk,${previewData.highRisk}\nMedium Risk,${previewData.mediumRisk}\nLow Risk,${previewData.lowRisk}\nAverage PC,${previewData.avgPC}\nMax PC,${previewData.maxPC}\n`;
        }
        download(`${reportName}_${timestamp}.csv`, csv, "text/csv");

      } else if (fmt === "json") {
        let data = {};
        if (selectedReport === "conjunction" || selectedReport === "risk") {
          data = { report:reportName, generated:new Date().toISOString(), total:collisionData.length, results:collisionData };
        } else if (selectedReport === "model") {
          data = { report:"Model Comparison", generated:new Date().toISOString(), models:modelJSONData, dataset_stats:analyticsData?.dataset_stats };
        } else {
          data = { report:reportName, generated:new Date().toISOString(), stats:previewData };
        }
        download(`${reportName}_${timestamp}.json`, JSON.stringify(data, null, 2), "application/json");

      } else if (fmt === "pdf") {
        const rows = selectedReport === "model"
          ? modelPDFRows
          : `<table border="1" cellpadding="6" style="width:100%;border-collapse:collapse;font-size:11px;"><tr style="background:#f0f0f0"><th>ID</th><th>Primary</th><th>Secondary</th><th>Miss Dist (km)</th><th>Coll. Prob</th><th>Risk Level</th></tr>${collisionData.slice(0,50).map(d=>`<tr><td>${d.id}</td><td>${d.primary}</td><td>${d.secondary}</td><td>${d.miss_distance?.toFixed(1)}</td><td>${d.collision_probability?.toExponential(2)}</td><td>${d.risk_level}</td></tr>`).join("")}</table>`;
        const html = `<!DOCTYPE html><html><head><title>${reportName}</title><style>body{font-family:Arial,sans-serif;padding:20px;}h1{font-size:20px;}h2{font-size:15px;margin-top:20px;}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:16px 0;}.stat{border:1px solid #ccc;padding:10px;border-radius:6px;text-align:center;}.label{font-size:11px;color:#666;}.value{font-size:20px;font-weight:bold;}</style></head><body><h1>Space Debris Tracker — ${reportName}</h1><p style="color:#666;font-size:12px;">Generated: ${new Date().toLocaleString()} | Data: ESA Space-Track.org | Total Events: ${previewData.totalEvents}</p><p style="color:#888;font-size:11px;margin-top:4px;">⚠ This report is generated from ML model predictions on ESA conjunction event data. Results are for research and simulation purposes.</p><div class="stats"><div class="stat"><div class="label">Total Events</div><div class="value">${previewData.totalEvents}</div></div><div class="stat"><div class="label">High Risk</div><div class="value" style="color:red">${previewData.highRisk}</div></div><div class="stat"><div class="label">Max PC</div><div class="value">${previewData.maxPC}</div></div></div><h2>Data</h2>${rows}</body></html>`;
        const w = window.open("", "_blank");
        w.document.write(html);
        w.document.close();
        w.print();
      }

      const newReport = {
        name:   `${reportName} — ${selectedDateRange}`,
        date:   timestamp,
        format: fmt.toUpperCase(),
        status: "Complete",
        size:   `${(collisionData.length * 0.05 + 1).toFixed(1)} KB`,
        type:   selectedReport,
      };
      setRecentReports(prev => [newReport, ...prev.slice(0, 4)]);
      setGenerating(false);
    }, 1000);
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

  return (
    <div style={{ backgroundColor:"#000", minHeight:"100vh", color:"#fff", fontFamily:"'Jost',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');
        * { box-sizing:border-box; }
        ::-webkit-scrollbar { width:3px; height:3px; }
        ::-webkit-scrollbar-track { background:#000; }
        ::-webkit-scrollbar-thumb { background:rgba(201,168,76,0.22); border-radius:2px; }
        input[type=date] { color-scheme:dark; }
        input::placeholder { color:rgba(255,255,255,0.15); }
        input:focus { outline:none; }
        @keyframes spin { to { transform:rotate(360deg); } }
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
        <span style={{ color:G.text, fontSize:12, letterSpacing:"0.32em", fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"uppercase" }}>
          Reports &amp; Export
        </span>
        <h1 style={{ fontSize:"clamp(36px,4.5vw,62px)", fontWeight:300, lineHeight:1.04, letterSpacing:"-0.02em", color:"#fff", fontFamily:"'Cormorant Garamond',serif", marginBottom:12, marginTop:14 }}>
          Generate <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.48)", fontWeight:300 }}>Reports</em>
        </h1>
        <p style={{ color:G.textMid, fontSize:16, lineHeight:1.85, fontFamily:"'Jost',sans-serif", fontWeight:300, maxWidth:520 }}>
          Export conjunction data, risk assessments, and ML model metrics in PDF, CSV, or JSON format for research and documentation.
        </p>
      </div>

      {/* ── DISCLAIMER BANNER ── */}
      <div style={{ backgroundColor:"rgba(255,255,255,0.015)", borderBottom:`1px solid ${G.border}`, padding:"12px 46px", display:"flex", alignItems:"center", gap:12 }}>
        <div style={{ width:2, height:28, backgroundColor:"rgba(201,168,76,0.35)", borderRadius:1, flexShrink:0 }} />
        <p style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.7 }}>
          Reports are generated from ML model predictions on ESA conjunction event data (test set: 24,484 events). All exports are for research and simulation purposes — not operational flight safety use.
        </p>
      </div>

      {/* ── CONTENT ── */}
      <div style={{ padding:"28px 46px 48px", display:"grid", gridTemplateColumns:"2fr 1fr", gap:24 }}>

        {/* LEFT — Generator */}
        <div style={{ ...card, padding:"28px 32px", display:"flex", flexDirection:"column", gap:24 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <p style={{ fontSize:13, color:G.textDim, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase" }}>
              Report Generator
            </p>
            <span style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>({collisionData.length} events loaded)</span>
          </div>
          <h3 style={{ fontSize:22, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, margin:0 }}>
            Configure <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Export</em>
          </h3>

          {/* Report Type */}
          <div>
            <label style={{ display:"block", fontSize:13, color:G.goldBright, letterSpacing:"0.22em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", marginBottom:12 }}>Report Type</label>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              {reportTypes.map(report => (
                <button key={report.id} onClick={() => setSelectedReport(report.id)} style={{
                  backgroundColor: selectedReport === report.id ? G.goldBg : "rgba(255,255,255,0.02)",
                  border: selectedReport === report.id ? `1px solid ${G.goldBorder}` : `1px solid ${G.border}`,
                  boxShadow: selectedReport === report.id ? `0 0 12px ${G.goldGlow}` : "none",
                  borderRadius:4, padding:"14px 16px", textAlign:"left", cursor:"pointer", transition:"all 0.2s",
                }}>
                  <div style={{ fontSize:12, fontWeight: selectedReport === report.id ? 400 : 300, color: selectedReport === report.id ? G.goldBright : G.text, fontFamily:"'Jost',sans-serif", marginBottom:6 }}>{report.name}</div>
                  <div style={{ fontSize:10, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.5 }}>{report.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label style={{ display:"block", fontSize:13, color:G.goldBright, letterSpacing:"0.22em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", marginBottom:12 }}>Date Range</label>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
              {[
                { id:"last-24h", label:"Last 24h"    },
                { id:"last-7",   label:"Last 7 Days" },
                { id:"last-30",  label:"Last 30 Days"},
                { id:"custom",   label:"Custom"      },
              ].map(range => (
                <button key={range.id} onClick={() => setSelectedDateRange(range.id)} style={{
                  padding:"8px 6px", borderRadius:2, fontSize:11, fontWeight:300,
                  letterSpacing:"0.1em", textTransform:"uppercase", cursor:"pointer",
                  fontFamily:"'Jost',sans-serif", transition:"all 0.2s",
                  background: selectedDateRange === range.id ? G.goldBg : "transparent",
                  color: selectedDateRange === range.id ? G.goldBright : G.textDim,
                  border: selectedDateRange === range.id ? `1px solid ${G.goldBorder}` : `1px solid ${G.border}`,
                  boxShadow: selectedDateRange === range.id ? `0 0 10px ${G.goldGlow}` : "none",
                }}>
                  {range.label}
                </button>
              ))}
            </div>
            {selectedDateRange === "custom" && (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginTop:12 }}>
                {[{ label:"Start Date", def:"2024-01-01" }, { label:"End Date", def:"2024-01-31" }].map(({ label, def }) => (
                  <div key={label}>
                    <label style={{ display:"block", fontSize:9, color:G.textDim, letterSpacing:"0.16em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", marginBottom:6 }}>{label}</label>
                    <input type="date" defaultValue={def} style={{ width:"100%", backgroundColor:"rgba(255,255,255,0.03)", border:`1px solid ${G.border}`, borderRadius:2, padding:"8px 12px", color:G.text, fontSize:11, fontFamily:"monospace" }}
                      onFocus={e => e.target.style.borderColor=G.goldBorder}
                      onBlur={e => e.target.style.borderColor=G.border} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Preview */}
          <div style={{ backgroundColor:G.goldBg, border:`1px solid ${G.goldBorder}`, borderRadius:4, padding:"16px 20px" }}>
            <p style={{ fontSize:13, color:G.goldBright, letterSpacing:"0.22em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", marginBottom:6 }}>Data Preview</p>
            <p style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, marginBottom:14, lineHeight:1.6 }}>
              Live summary of the dataset that will be included in your export — sourced from real ML predictions on ESA test data.
            </p>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 }}>
              {[
                { label:"Total Events", value:previewData.totalEvents, color:G.text       },
                { label:"High Risk",    value:previewData.highRisk,    color:"#ef4444"    },
                { label:"Medium Risk",  value:previewData.mediumRisk,  color:"#f59e0b"    },
                { label:"Low Risk",     value:previewData.lowRisk,     color:"#00E5FF"    },
                { label:"Average Pc",   value:previewData.avgPC,       color:G.goldBright },
                { label:"Max Pc",       value:previewData.maxPC,       color:"#ef4444"    },
              ].map((s, i) => (
                <div key={i}>
                  <div style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, marginBottom:4, letterSpacing:"0.1em", textTransform:"uppercase" }}>{s.label}</div>
                  <div style={{ fontSize:16, fontWeight:300, color:s.color, fontFamily:"'Cormorant Garamond',serif" }}>{s.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* What each report contains */}
          <div style={{ backgroundColor:"rgba(255,255,255,0.015)", border:`1px solid ${G.border}`, borderRadius:4, padding:"14px 18px" }}>
            <p style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, marginBottom:10, letterSpacing:"0.16em", textTransform:"uppercase" }}>
              {reportTypes.find(r => r.id === selectedReport)?.name} — What's included
            </p>
            <div style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.8 }}>
              {selectedReport === "conjunction" && "All 200 conjunction events with miss distance, relative speed, time to TCA, ML-predicted collision probability, risk level, and monitoring status."}
              {selectedReport === "risk"        && "Risk distribution breakdown (HIGH/MEDIUM/LOW), collision probability range, average and maximum Pc values, and per-event risk scores."}
              {selectedReport === "model"       && "Full metrics for all 3 ML models — Logistic Regression (99.62% accuracy, 99.50% ROC-AUC), Linear Regression (R²=0.337), and LLM Llama-3.3-70B (83.3% accuracy, 91.7% precision)."}
              {selectedReport === "debris"      && "Debris population statistics — total tracked objects, orbit type distribution (LEO/MEO/GEO/HEO), and risk level breakdown across the full test dataset."}
            </div>
          </div>

          {/* Export Format */}
          <div>
            <label style={{ display:"block", fontSize:13, color:G.goldBright, letterSpacing:"0.22em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", marginBottom:12 }}>Export Format</label>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:10 }}>
              {[
                { fmt:"pdf",  icon:FaFilePdf,  color:"#ef4444", label:"PDF",  desc:"Printable formatted report" },
                { fmt:"csv",  icon:FaFileCsv,  color:"#22c55e", label:"CSV",  desc:"Spreadsheet compatible"     },
                { fmt:"json", icon:FaFileCode, color:"#60a5fa", label:"JSON", desc:"Machine readable data"      },
              ].map(({ fmt, icon:Icon, color, label, desc }) => (
                <button key={fmt} onClick={() => setExportFormat(fmt)} style={{
                  backgroundColor: exportFormat === fmt ? G.goldBg : "rgba(255,255,255,0.02)",
                  border: exportFormat === fmt ? `1px solid ${G.goldBorder}` : `1px solid ${G.border}`,
                  boxShadow: exportFormat === fmt ? `0 0 10px ${G.goldGlow}` : "none",
                  borderRadius:2, padding:"12px 8px", cursor:"pointer", transition:"all 0.2s",
                  display:"flex", flexDirection:"column", alignItems:"center", gap:6,
                }}>
                  <Icon style={{ color, fontSize:13 }} />
                  <span style={{ fontSize:11, fontWeight:300, letterSpacing:"0.14em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", color: exportFormat === fmt ? G.goldBright : G.text }}>{label}</span>
                  <span style={{ fontSize:9, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Generate button */}
          <button onClick={() => generateReport(exportFormat)} disabled={generating} style={{
            width:"100%", padding:"13px", borderRadius:2,
            fontSize:13, fontWeight:300, letterSpacing:"0.22em", textTransform:"uppercase",
            cursor: generating ? "not-allowed" : "pointer", fontFamily:"'Jost',sans-serif",
            display:"flex", alignItems:"center", justifyContent:"center", gap:8,
            background: generating ? "transparent" : G.goldBg,
            color: generating ? G.textDim : G.goldBright,
            border: generating ? `1px solid ${G.border}` : `1px solid ${G.goldBorder}`,
            boxShadow: generating ? "none" : `0 0 12px ${G.goldGlow}`,
            transition:"all 0.25s",
          }}
          onMouseEnter={e => { if (!generating) { e.currentTarget.style.boxShadow="0 0 22px rgba(201,168,76,0.35)"; e.currentTarget.style.borderColor="rgba(201,168,76,0.5)"; }}}
          onMouseLeave={e => { if (!generating) { e.currentTarget.style.boxShadow=`0 0 12px ${G.goldGlow}`; e.currentTarget.style.borderColor=G.goldBorder; }}}>
            <FaDownload style={{ fontSize:9 }} />
            {generating ? "Generating..." : `Generate & Export ${exportFormat.toUpperCase()} →`}
          </button>

          <button style={{
            width:"100%", padding:"10px", borderRadius:2, fontSize:13, fontWeight:300,
            letterSpacing:"0.22em", textTransform:"uppercase", cursor:"pointer",
            fontFamily:"'Jost',sans-serif", display:"flex", alignItems:"center", justifyContent:"center", gap:8,
            background:"transparent", color:G.textDim, border:`1px solid ${G.border}`, transition:"all 0.2s",
          }}
          onMouseEnter={e => { e.currentTarget.style.color=G.goldBright; e.currentTarget.style.borderColor=G.goldBorder; }}
          onMouseLeave={e => { e.currentTarget.style.color=G.textDim; e.currentTarget.style.borderColor=G.border; }}>
            <FaClock style={{ fontSize:9 }} /> Schedule Report
          </button>
        </div>

        {/* RIGHT — Recent Reports */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <div style={{ ...card, padding:"24px 22px" }}>
            <p style={{ fontSize:13, color:G.goldBright, letterSpacing:"0.3em", fontFamily:"'Jost',sans-serif", textTransform:"uppercase", marginBottom:6 }}>History</p>
            <h3 style={{ fontSize:22, fontWeight:300, fontFamily:"'Cormorant Garamond',serif", color:G.text, marginBottom:6 }}>
              Recent <em style={{ fontStyle:"italic", color:"rgba(255,255,255,0.45)" }}>Reports</em>
            </h3>
            <p style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, marginBottom:16, lineHeight:1.6 }}>
              Reports generated this session. Re-export any previous report in a different format.
            </p>

            {recentReports.length === 0 ? (
              <div style={{ textAlign:"center", padding:"32px 0", color:G.textDim, fontSize:13, fontFamily:"'Jost',sans-serif", fontWeight:300, lineHeight:1.8, border:`1px solid ${G.border}`, borderRadius:4 }}>
                No reports generated yet.<br />
                <span style={{ fontSize:11, color:"rgba(255,255,255,0.18)" }}>Configure and generate your first export above.</span>
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {recentReports.map((report, i) => (
                  <div key={i} style={{ backgroundColor:"rgba(255,255,255,0.02)", border:`1px solid ${G.border}`, borderRadius:4, padding:"12px 14px", transition:"all 0.15s", cursor:"pointer" }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor=G.goldBorder; e.currentTarget.style.background=G.goldBg; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor=G.border; e.currentTarget.style.background="rgba(255,255,255,0.02)"; }}>
                    <div style={{ fontSize:13, color:G.text, fontFamily:"'Jost',sans-serif", fontWeight:300, marginBottom:6 }}>{report.name}</div>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                      <span style={{ fontSize:10, color:G.textDim, fontFamily:"monospace" }}>{report.date}</span>
                      <span style={{ fontSize:10, color:"#22c55e", fontFamily:"'Jost',sans-serif" }}>{report.status}</span>
                    </div>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                      <span style={{ fontSize:10, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300 }}>{report.format} · {report.size}</span>
                      <button onClick={() => generateReport(report.format.toLowerCase())} style={{ background:"none", border:"none", color:G.goldBright, fontSize:9, letterSpacing:"0.14em", textTransform:"uppercase", cursor:"pointer", fontFamily:"'Jost',sans-serif", transition:"color 0.2s" }}
                        onMouseEnter={e => e.currentTarget.style.color="#fff"}
                        onMouseLeave={e => e.currentTarget.style.color=G.goldBright}>
                        Re-export →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick exports */}
            <div style={{ marginTop:22 }}>
              <p style={{ fontSize:13, color:G.textDim, letterSpacing:"0.22em", textTransform:"uppercase", fontFamily:"'Jost',sans-serif", marginBottom:6 }}>Quick Export</p>
              <p style={{ fontSize:11, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, marginBottom:10, lineHeight:1.6 }}>
                One-click exports of the most commonly needed datasets.
              </p>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {[
                  { label:"All Conjunctions CSV",  fmt:"csv",  type:"conjunction", desc:"200 events with ML predictions" },
                  { label:"Model Metrics JSON",    fmt:"json", type:"model",       desc:"All 3 model evaluation results" },
                  { label:"Risk Assessment PDF",   fmt:"pdf",  type:"risk",        desc:"Printable risk summary report"  },
                ].map((q, i) => (
                  <button key={i} onClick={() => { setSelectedReport(q.type); setExportFormat(q.fmt); generateReport(q.fmt); }}
                    style={{
                      width:"100%", padding:"10px 12px", borderRadius:2, fontSize:13, fontWeight:300,
                      letterSpacing:"0.14em", textTransform:"uppercase", cursor:"pointer",
                      fontFamily:"'Jost',sans-serif", textAlign:"left", transition:"all 0.2s",
                      background:"transparent", color:G.textMid, border:`1px solid ${G.border}`,
                      display:"flex", flexDirection:"column", gap:3,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color=G.goldBright; e.currentTarget.style.borderColor=G.goldBorder; e.currentTarget.style.background=G.goldBg; }}
                    onMouseLeave={e => { e.currentTarget.style.color=G.textMid; e.currentTarget.style.borderColor=G.border; e.currentTarget.style.background="transparent"; }}>
                    <span>↓ {q.label}</span>
                    <span style={{ fontSize:10, color:G.textDim, fontFamily:"'Jost',sans-serif", fontWeight:300, textTransform:"none", letterSpacing:0 }}>{q.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ReportsPage;