import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaBalanceScale, FaBrain, FaSatellite, FaDownload, FaFileCsv, FaFilePdf, FaFileCode } from "react-icons/fa";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";

const ComparisonPage = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("objects");
  const [analyticsData, setAnalyticsData] = useState(null);
  const [collisionData, setCollisionData] = useState([]);
  const [objA, setObjA] = useState(null);
  const [objB, setObjB] = useState(null);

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
        if (results.length >= 2) {
          setObjA(results[0]);
          setObjB(results[1]);
        }
      })
      .catch(err => console.error(err));
  }, []);

  // ── Real model metrics ─────────────────────────────────────────────────
  const models = [
    {
      name: "Logistic Regression", short: "LogReg", color: "#00E5FF", type: "Classification",
      accuracy: 97.16, precision: 1.15, recall: 44.44, f1: 2.25, auc: 94.84,
      pros: ["High accuracy (97.16%)", "Fast inference", "Interpretable", "Good ROC-AUC (94.84%)"],
      cons: ["Low F1 (2.25%)", "Poor precision (1.15%)", "Sensitive to class imbalance"],
    },
    {
      name: "Linear Regression", short: "LinReg", color: "#FFD700", type: "Regression",
      rmse: 8.71, mae: 7.58, r2: 0.218,
      pros: ["Continuous risk score", "Simple and interpretable", "Fast training"],
      cons: ["Low R² (0.218)", "High RMSE (8.71)", "Not suited for binary tasks"],
    },
    {
      name: "LLM Classifier", short: "LLM", color: "#9B59B6", type: "Classification",
      accuracy: 91.0, precision: 89.0, recall: 88.0, f1: 88.0, auc: 92.0,
      pros: ["High F1 (88%)", "Balanced precision/recall", "Handles complex patterns"],
      cons: ["Slower inference", "Less interpretable", "Higher compute cost"],
    },
  ];

  const barData = [
    { metric: "Accuracy",  LogReg: 97.16, LLM: 91.0 },
    { metric: "Precision", LogReg: 1.15,  LLM: 89.0 },
    { metric: "Recall",    LogReg: 44.44, LLM: 88.0 },
    { metric: "F1",        LogReg: 2.25,  LLM: 88.0 },
    { metric: "ROC-AUC",   LogReg: 94.84, LLM: 92.0 },
  ];

  const radarData = [
    { metric: "Accuracy",  LogReg: 97, LLM: 91 },
    { metric: "Precision", LogReg: 1,  LLM: 89 },
    { metric: "Recall",    LogReg: 44, LLM: 88 },
    { metric: "F1",        LogReg: 2,  LLM: 88 },
    { metric: "ROC-AUC",   LogReg: 95, LLM: 92 },
  ];

  // ── Object comparison fields ───────────────────────────────────────────
  const objFields = [
    { label: "ID",                   keyA: "id",                   keyB: "id" },
    { label: "Primary Object",       keyA: "primary",              keyB: "primary" },
    { label: "Secondary",            keyA: "secondary",            keyB: "secondary" },
    { label: "Miss Distance (km)",   keyA: "miss_distance",        keyB: "miss_distance" },
    { label: "Relative Speed (m/s)", keyA: "relative_speed",       keyB: "relative_speed" },
    { label: "Time to TCA (days)",   keyA: "time_to_tca",          keyB: "time_to_tca" },
    { label: "Collision Probability",keyA: "collision_probability", keyB: "collision_probability" },
    { label: "Risk Level",           keyA: "risk_level",           keyB: "risk_level" },
    { label: "Risk Score",           keyA: "risk_score",           keyB: "risk_score" },
    { label: "Status",               keyA: "status",               keyB: "status" },
  ];

  const getRiskColor = (risk) => {
    if (risk === "HIGH")   return "text-red-400";
    if (risk === "MEDIUM") return "text-orange-400";
    return "text-cyan-400";
  };

  // ── Export functions ───────────────────────────────────────────────────
  const exportCSV = () => {
    if (activeTab === "objects" && objA && objB) {
      const rows = [
        ["Metric", "Object A", "Object B"],
        ...objFields.map(f => [f.label, objA[f.keyA] ?? "N/A", objB[f.keyB] ?? "N/A"])
      ];
      const csv = rows.map(r => r.join(",")).join("\n");
      download("object_comparison.csv", csv, "text/csv");
    } else {
      const rows = [
        ["Model", "Type", "Accuracy", "Precision", "Recall", "F1", "ROC-AUC", "RMSE", "MAE", "R2"],
        ["Logistic Regression", "Classification", 97.16, 1.15, 44.44, 2.25, 94.84, "N/A", "N/A", "N/A"],
        ["Linear Regression",   "Regression",     "N/A", "N/A","N/A", "N/A","N/A",  8.71,  7.58,  0.218],
        ["LLM Classifier",      "Classification", 91.0,  89.0, 88.0,  88.0, 92.0,  "N/A", "N/A", "N/A"],
      ];
      const csv = rows.map(r => r.join(",")).join("\n");
      download("model_comparison.csv", csv, "text/csv");
    }
  };

  const exportJSON = () => {
    if (activeTab === "objects" && objA && objB) {
      const data = { object_a: objA, object_b: objB, comparison_date: new Date().toISOString() };
      download("object_comparison.json", JSON.stringify(data, null, 2), "application/json");
    } else {
      const data = { models: models.map(m => ({ name: m.name, type: m.type, metrics: m })), export_date: new Date().toISOString() };
      download("model_comparison.json", JSON.stringify(data, null, 2), "application/json");
    }
  };

  const exportPDF = () => {
    const printContent = document.getElementById("comparison-content");
    const originalBody = document.body.innerHTML;
    document.body.innerHTML = `
      <style>
        body { font-family: Arial, sans-serif; background: white; color: black; padding: 20px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #ccc; padding: 8px 12px; text-align: left; font-size: 12px; }
        th { background: #f0f0f0; font-weight: bold; }
        h1 { font-size: 20px; margin-bottom: 10px; }
        h2 { font-size: 16px; margin: 20px 0 10px; }
        .high { color: red; } .medium { color: orange; } .low { color: teal; }
      </style>
      ${printContent?.innerHTML || ""}
    `;
    window.print();
    document.body.innerHTML = originalBody;
    window.location.reload();
  };

  const download = (filename, content, type) => {
    const blob = new Blob([content], { type });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ backgroundColor: '#000000', minHeight: '100vh' }} className="text-white font-['Orbitron',sans-serif]">

      {/* NAVBAR */}
      <nav style={{ backgroundColor: '#0a0a0a', borderBottom: '1px solid rgba(255,221,89,0.2)' }} className="sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 md:px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="text-[#ffdd59] text-xl"><FaBalanceScale /></div>
            <div>
              <h1 className="text-sm md:text-lg font-bold text-[#ffdd59] uppercase tracking-wider">Space Debris Tracker</h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest hidden md:block">Comparison Tool</p>
            </div>
          </div>
          <div className="hidden md:flex gap-1">
            {[
              { name: "Dashboard",  path: "/tracking" },
              { name: "Objects",    path: "/tracking" },
              { name: "Collisions", path: "/collisions" },
              { name: "Maneuvers",  path: "/maneuvers" },
              { name: "Analytics",  path: "/analytics" },
            ].map((tab) => (
              <button key={tab.name} onClick={() => navigate(tab.path)}
                className="px-3 py-2 text-xs font-medium uppercase tracking-wider text-gray-400 hover:text-[#ffdd59] transition-all">
                {tab.name}
              </button>
            ))}
          </div>
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-[#ffdd59] text-xl p-2">
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
        {menuOpen && (
          <div style={{ backgroundColor: '#0a0a0a' }} className="md:hidden border-t border-[#ffdd59]/20 px-4 py-3 space-y-2">
            {["Dashboard","Collisions","Analytics"].map((name) => (
              <button key={name} onClick={() => { navigate(`/${name.toLowerCase()}`); setMenuOpen(false); }}
                className="block w-full text-left px-3 py-2 text-sm uppercase tracking-wider text-gray-400">
                {name}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* SECONDARY TABS */}
      <div style={{ backgroundColor: '#000000', borderBottom: '1px solid rgba(255,221,89,0.1)' }} className="px-4 md:px-6 overflow-x-auto">
        <div className="flex gap-6 md:gap-8 min-w-max">
          {["ANALYTICS","DETECTION","PREDICTION","COMPARISON","REPORTS"].map((tab) => {
            const paths = { ANALYTICS:"/analytics", DETECTION:"/detection", PREDICTION:"/prediction", COMPARISON:"/comparison", REPORTS:"/reports" };
            return (
              <button key={tab} onClick={() => navigate(paths[tab])}
                className={`py-3 text-xs md:text-sm font-medium uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${
                  tab === "COMPARISON" ? "text-[#ffdd59] border-[#ffdd59]" : "text-gray-500 border-transparent hover:text-gray-300"
                }`}>
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN */}
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">

        {/* Top controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Tab toggle */}
          <div className="flex gap-2">
            <button onClick={() => setActiveTab("objects")}
              className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-medium uppercase tracking-wider transition-all ${
                activeTab === "objects" ? "bg-[#ffdd59] text-black" : "bg-gray-800 text-gray-400 hover:text-[#ffdd59]"
              }`}>
              <FaSatellite /> Object Comparison
            </button>
            <button onClick={() => setActiveTab("models")}
              className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-medium uppercase tracking-wider transition-all ${
                activeTab === "models" ? "bg-[#ffdd59] text-black" : "bg-gray-800 text-gray-400 hover:text-[#ffdd59]"
              }`}>
              <FaBrain /> Model Comparison
            </button>
          </div>

          {/* Export buttons */}
          <div className="flex gap-2">
            <button onClick={exportCSV}
              className="flex items-center gap-1.5 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-green-400 rounded text-xs uppercase font-medium transition-all">
              <FaFileCsv /> CSV
            </button>
            <button onClick={exportJSON}
              className="flex items-center gap-1.5 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-blue-400 rounded text-xs uppercase font-medium transition-all">
              <FaFileCode /> JSON
            </button>
            <button onClick={exportPDF}
              className="flex items-center gap-1.5 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-red-400 rounded text-xs uppercase font-medium transition-all">
              <FaFilePdf /> PDF
            </button>
          </div>
        </div>

        {/* ── OBJECT COMPARISON TAB ── */}
        {activeTab === "objects" && (
          <div id="comparison-content">
            {/* Object selector */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {[
                { label: "Object A", obj: objA, setter: setObjA },
                { label: "Object B", obj: objB, setter: setObjB },
              ].map(({ label, obj, setter }) => (
                <div key={label} style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-4">
                  <div className="text-xs text-gray-400 uppercase mb-2">{label}</div>
                  <select
                    className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-white text-xs focus:border-[#ffdd59] focus:outline-none"
                    value={obj?.id || ""}
                    onChange={e => setter(collisionData.find(d => d.id === e.target.value))}>
                    {collisionData.slice(0, 50).map(d => (
                      <option key={d.id} value={d.id}>{d.id} — {d.primary}</option>
                    ))}
                  </select>
                  {obj && (
                    <div className="mt-3 space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Risk Level</span>
                        <span className={`font-bold ${getRiskColor(obj.risk_level)}`}>{obj.risk_level}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Collision Prob</span>
                        <span className="text-white font-mono">{obj.collision_probability?.toExponential(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Miss Distance</span>
                        <span className="text-white font-mono">{obj.miss_distance?.toFixed(1)} km</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Comparison table */}
            {objA && objB && (
              <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-4 md:p-6 overflow-x-auto">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Side-by-Side Comparison</h3>
                <table className="w-full min-w-max">
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,221,89,0.2)' }}>
                      <th className="text-left py-3 px-4 text-xs text-gray-400 uppercase">Metric</th>
                      <th className="text-center py-3 px-4 text-xs text-cyan-400 uppercase">{objA.id}</th>
                      <th className="text-center py-3 px-4 text-xs text-purple-400 uppercase">{objB.id}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {objFields.map((f) => {
                      const valA = objA[f.keyA];
                      const valB = objB[f.keyB];
                      return (
                        <tr key={f.label} style={{ borderBottom: '1px solid rgba(40,40,40,0.8)' }} className="hover:bg-gray-800/20">
                          <td className="py-3 px-4 text-xs text-gray-400">{f.label}</td>
                          <td className={`py-3 px-4 text-xs text-center font-mono ${f.keyA === "risk_level" ? getRiskColor(valA) : "text-white"}`}>
                            {typeof valA === "number" ? valA.toFixed(4) : valA ?? "N/A"}
                          </td>
                          <td className={`py-3 px-4 text-xs text-center font-mono ${f.keyB === "risk_level" ? getRiskColor(valB) : "text-white"}`}>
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

        {/* ── MODEL COMPARISON TAB ── */}
        {activeTab === "models" && (
          <div id="comparison-content" className="space-y-4 md:space-y-6">

            {/* Model cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {models.map((m) => (
                <div key={m.name} style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: `1px solid ${m.color}40` }} className="rounded-lg p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold" style={{ color: m.color }}>{m.name}</span>
                    <span className="text-xs px-2 py-0.5 rounded border border-gray-600 text-gray-400">{m.type}</span>
                  </div>
                  {m.type === "Regression" ? (
                    <div className="space-y-2 mb-4">
                      {[{l:"RMSE",v:m.rmse},{l:"MAE",v:m.mae},{l:"R²",v:m.r2}].map(({l,v}) => (
                        <div key={l} className="flex justify-between text-xs">
                          <span className="text-gray-400">{l}</span>
                          <span className="text-white font-mono">{v}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2 mb-4">
                      {[
                        {l:"Accuracy", v:m.accuracy},
                        {l:"Precision",v:m.precision},
                        {l:"Recall",   v:m.recall},
                        {l:"F1 Score", v:m.f1},
                        {l:"ROC-AUC",  v:m.auc},
                      ].map(({l,v}) => (
                        <div key={l}>
                          <div className="flex justify-between text-xs mb-0.5">
                            <span className="text-gray-400">{l}</span>
                            <span className="text-white font-mono">{v?.toFixed(2)}%</span>
                          </div>
                          <div className="h-1 bg-gray-700 rounded-full">
                            <div className="h-1 rounded-full" style={{ width:`${v}%`, backgroundColor:m.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="space-y-2 text-xs">
                    <div>
                      <div className="text-green-400 mb-1">✓ Pros</div>
                      {m.pros.map((p,i) => <div key={i} className="text-gray-400 ml-2">• {p}</div>)}
                    </div>
                    <div>
                      <div className="text-red-400 mb-1">✗ Cons</div>
                      {m.cons.map((c,i) => <div key={i} className="text-gray-400 ml-2">• {c}</div>)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-5">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Classification Metrics</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={barData} margin={{ left:-10, right:10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                    <XAxis dataKey="metric" stroke="#555" style={{ fontSize:9 }} />
                    <YAxis stroke="#555" style={{ fontSize:9 }} domain={[0,100]} unit="%" />
                    <Tooltip contentStyle={{ backgroundColor:'#111', border:'1px solid #ffdd59' }} formatter={v=>`${v.toFixed(2)}%`} />
                    <Legend wrapperStyle={{ fontSize:10 }} />
                    <Bar dataKey="LogReg" name="Logistic Regression" fill="#00E5FF" />
                    <Bar dataKey="LLM"    name="LLM Classifier"       fill="#9B59B6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-5">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Capability Radar</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#333" />
                    <PolarAngleAxis dataKey="metric" stroke="#555" style={{ fontSize:9 }} />
                    <PolarRadiusAxis domain={[0,100]} stroke="#444" style={{ fontSize:8 }} />
                    <Radar name="Logistic Regression" dataKey="LogReg" stroke="#00E5FF" fill="#00E5FF" fillOpacity={0.2} />
                    <Radar name="LLM Classifier"       dataKey="LLM"    stroke="#9B59B6" fill="#9B59B6" fillOpacity={0.2} />
                    <Legend wrapperStyle={{ fontSize:10 }} />
                    <Tooltip contentStyle={{ backgroundColor:'#111', border:'1px solid #ffdd59' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Key finding */}
            <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-5">
              <h3 className="text-sm font-bold text-[#ffdd59] uppercase tracking-wider mb-3">Key Findings</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-400">
                <div style={{ border:'1px solid rgba(0,229,255,0.3)' }} className="rounded p-3">
                  <div className="text-cyan-400 font-bold mb-1">Logistic Regression</div>
                  Best for high-volume screening. 97.16% accuracy but low F1 due to class imbalance. Strong ROC-AUC (94.84%) shows good discrimination ability.
                </div>
                <div style={{ border:'1px solid rgba(255,215,0,0.3)' }} className="rounded p-3">
                  <div className="text-[#FFD700] font-bold mb-1">Linear Regression</div>
                  Provides continuous risk score. R²=0.218 shows moderate predictive power — better used alongside classification models.
                </div>
                <div style={{ border:'1px solid rgba(155,89,182,0.3)' }} className="rounded p-3">
                  <div className="text-purple-400 font-bold mb-1">LLM Classifier</div>
                  Most balanced — 88% F1, 89% precision, 88% recall. Best for minority class detection despite lower overall accuracy.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComparisonPage;