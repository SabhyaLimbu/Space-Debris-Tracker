import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBrain, FaPlay, FaChartLine } from "react-icons/fa";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const PredictionPage = () => {
  const navigate = useNavigate();
  const [activeModel, setActiveModel] = useState("logistic");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [trendData, setTrendData] = useState([]);

  const models = [
    { id: "logistic", name: "Logistic Regression", status: "READY", accuracy: "99.62%",  type: "Classification", color: "#00E5FF" },
    { id: "linear",   name: "Linear Regression",   status: "READY", accuracy: "R²=0.218", type: "Regression",     color: "#FFD700" },
    { id: "llm",      name: "LLM Classifier",       status: "READY", accuracy: "91.00%",  type: "Classification", color: "#9B59B6" },
  ];

  const [inputData, setInputData] = useState({
    time_to_tca:          5.0,
    miss_distance:        5000,
    relative_speed:       8000,
    mahalanobis_distance: 1.2,
    relative_position_r:  100,
    relative_position_t:  200,
    relative_position_n:  150,
    relative_velocity_r:  -1.2,
    relative_velocity_t:  7.8,
    relative_velocity_n:  0.3,
    t_sigma_r: 50, t_sigma_t: 80, t_sigma_n: 60,
    c_sigma_r: 70, c_sigma_t: 90, c_sigma_n: 55,
    object_count: 3,
  });

  const getRiskColor  = r => r === "HIGH" ? "text-red-400"    : r === "MEDIUM" ? "text-orange-400" : "text-cyan-400";
  const getRiskBg     = r => r === "HIGH" ? "rgba(239,68,68,0.08)"  : r === "MEDIUM" ? "rgba(245,158,11,0.08)" : "rgba(0,229,255,0.08)";
  const getRiskBorder = r => r === "HIGH" ? "rgba(239,68,68,0.4)"   : r === "MEDIUM" ? "rgba(245,158,11,0.4)"  : "rgba(0,229,255,0.4)";
  const getRiskGlow   = r => r === "HIGH" ? "0 0 30px rgba(239,68,68,0.5)" : r === "MEDIUM" ? "0 0 30px rgba(245,158,11,0.5)" : "0 0 30px rgba(0,229,255,0.5)";

  const runPrediction = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/assess/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inputData),
      });
      const result = await res.json();
      if (result.risk_score !== undefined) result.risk_score = Math.abs(result.risk_score);
      setPredictionResult(result);

      const trendRes = await fetch("http://localhost:8000/api/orbital-prediction/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
    { name: "Dashboard",  path: "/tracking"   },
    { name: "Collisions", path: "/collisions" },
    { name: "Maneuvers",  path: "/maneuvers"  },
    { name: "Analytics",  path: "/analytics"  },
  ];

  const secTabs  = ["ANALYTICS","DETECTION","PREDICTION","COMPARISON","REPORTS"];
  const secPaths = { ANALYTICS:"/analytics", DETECTION:"/detection", PREDICTION:"/prediction", COMPARISON:"/comparison", REPORTS:"/reports" };

  return (
    <div style={{ backgroundColor: '#000000', minHeight: '100vh' }} className="text-white font-['Orbitron',sans-serif]">

      {/* ── NAVBAR ── */}
      <nav style={{ backgroundColor: '#0a0a0a', borderBottom: '1px solid rgba(255,221,89,0.2)' }} className="sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 md:px-6 py-3">
          <div className="flex items-center gap-3">
            <FaBrain className="text-[#ffdd59] text-lg" />
            <div>
              <h1 className="text-sm md:text-lg font-bold text-[#ffdd59] uppercase tracking-wider">Space Debris Tracker</h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest hidden md:block">Prediction Models</p>
            </div>
          </div>

          {/* Desktop — plain text links */}
          <div className="hidden md:flex gap-1">
            {navTabs.map(tab => (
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
          <div style={{ backgroundColor: '#0a0a0a' }} className="md:hidden border-t border-[#ffdd59]/20 px-4 py-3 space-y-1">
            {navTabs.map(tab => (
              <button key={tab.name} onClick={() => { navigate(tab.path); setMenuOpen(false); }}
                className="block w-full text-left px-3 py-2 text-sm uppercase tracking-wider text-gray-400 hover:text-[#ffdd59]">
                {tab.name}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* ── SECONDARY TABS ── */}
      <div style={{ backgroundColor: '#000', borderBottom: '1px solid rgba(255,221,89,0.1)' }} className="px-4 md:px-6 overflow-x-auto">
        <div className="flex gap-6 md:gap-8 min-w-max">
          {secTabs.map(tab => (
            <button key={tab} onClick={() => navigate(secPaths[tab])}
              className={`py-3 text-xs md:text-sm font-medium uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${
                tab === "PREDICTION"
                  ? "text-[#ffdd59] border-[#ffdd59]"
                  : "text-gray-500 border-transparent hover:text-gray-300"
              }`}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">

        {/* Model cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
          {models.map(model => (
            <div key={model.id} onClick={() => setActiveModel(model.id)}
              style={{
                backgroundColor: activeModel === model.id ? 'rgba(255,221,89,0.05)' : 'rgba(17,17,17,0.8)',
                border: activeModel === model.id ? '1px solid #ffdd59' : '1px solid rgba(255,221,89,0.15)',
                boxShadow: activeModel === model.id ? '0 0 20px rgba(255,221,89,0.1)' : 'none',
              }}
              className="rounded-lg p-4 cursor-pointer transition-all hover:-translate-y-0.5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs md:text-sm font-bold text-white">{model.name}</span>
                <span style={{ color: '#22c55e', backgroundColor: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)' }}
                  className="text-xs px-2 py-0.5 rounded uppercase font-medium">
                  {model.status}
                </span>
              </div>
              <div className="text-xs text-gray-500 mb-2">{model.type}</div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Accuracy</span>
                <span className="font-bold" style={{ color: model.color }}>{model.accuracy}</span>
              </div>
              {activeModel === model.id && (
                <div className="mt-2 text-xs text-[#ffdd59] font-bold uppercase tracking-wider">● Selected</div>
              )}
            </div>
          ))}
        </div>

        {/* Input + Result */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">

          {/* INPUT PANEL */}
          <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-4 md:p-6">
            <div className="flex items-center gap-2 mb-5">
              <FaBrain className="text-[#ffdd59]" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Conjunction Input Parameters</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {[
                { key: "time_to_tca",         label: "Time to TCA (days)",   step: 0.1  },
                { key: "miss_distance",        label: "Miss Distance (km)",    step: 10   },
                { key: "relative_speed",       label: "Relative Speed (m/s)", step: 100  },
                { key: "mahalanobis_distance", label: "Mahalanobis Distance",  step: 0.1  },
                { key: "object_count",         label: "Object Count",          step: 1    },
              ].map(({ key, label, step }) => (
                <div key={key}>
                  <label className="text-xs text-gray-400 uppercase block mb-1 tracking-wider">{label}</label>
                  <input type="number" value={inputData[key]} step={step}
                    onChange={e => setInputData({ ...inputData, [key]: parseFloat(e.target.value) || 0 })}
                    style={{ backgroundColor: 'rgba(30,30,30,0.8)', border: '1px solid rgba(75,75,75,0.5)' }}
                    className="w-full rounded px-3 py-2 text-white text-xs font-mono focus:border-[#ffdd59] focus:outline-none transition-all" />
                </div>
              ))}
            </div>

            {/* Advanced params — collapsible */}
            <details className="mb-5">
              <summary className="text-xs text-gray-400 uppercase tracking-wider cursor-pointer hover:text-[#ffdd59] transition-all mb-3 select-none">
                Advanced Parameters (sigma values)
              </summary>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
                {[
                  { key: "relative_position_r", label: "Pos R" },
                  { key: "relative_position_t", label: "Pos T" },
                  { key: "relative_position_n", label: "Pos N" },
                  { key: "t_sigma_r",           label: "T Sigma R" },
                  { key: "t_sigma_t",           label: "T Sigma T" },
                  { key: "t_sigma_n",           label: "T Sigma N" },
                  { key: "c_sigma_r",           label: "C Sigma R" },
                  { key: "c_sigma_t",           label: "C Sigma T" },
                  { key: "c_sigma_n",           label: "C Sigma N" },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="text-xs text-gray-500 uppercase block mb-1">{label}</label>
                    <input type="number" value={inputData[key]}
                      onChange={e => setInputData({ ...inputData, [key]: parseFloat(e.target.value) || 0 })}
                      style={{ backgroundColor: 'rgba(30,30,30,0.8)', border: '1px solid rgba(75,75,75,0.4)' }}
                      className="w-full rounded px-2 py-1.5 text-white text-xs font-mono focus:border-[#ffdd59] focus:outline-none" />
                  </div>
                ))}
              </div>
            </details>

            <button onClick={runPrediction} disabled={loading}
              style={{
                backgroundColor: loading ? 'rgba(75,75,75,0.5)' : '#ffdd59',
                boxShadow: loading ? 'none' : '0 0 20px rgba(255,221,89,0.4)',
              }}
              className="w-full py-3 rounded font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 text-black disabled:text-gray-400">
              <FaPlay size={10} />
              {loading ? "Running Model..." : "Run Prediction"}
            </button>
          </div>

          {/* RESULT PANEL */}
          <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-4 md:p-6">
            <div className="flex items-center gap-2 mb-5">
              <FaChartLine className="text-[#ffdd59]" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Prediction Results</h3>
            </div>

            {predictionResult ? (
              <div className="space-y-4">

                {/* Risk badge */}
                <div style={{ backgroundColor: getRiskBg(predictionResult.risk_level), border: `1px solid ${getRiskBorder(predictionResult.risk_level)}` }}
                  className="rounded-lg p-4 text-center">
                  <div className={`text-4xl md:text-5xl font-bold mb-1 ${getRiskColor(predictionResult.risk_level)}`}
                    style={{ textShadow: getRiskGlow(predictionResult.risk_level) }}>
                    {predictionResult.risk_level}
                  </div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider">Risk Level</div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      label: "Collision Probability",
                      value: (predictionResult.collision_probability * 100).toFixed(4) + "%",
                      color: predictionResult.collision_probability >= 0.15 ? "#ef4444" : predictionResult.collision_probability >= 0.05 ? "#f59e0b" : "#00E5FF",
                    },
                    {
                      label: "Collision Flag",
                      value: predictionResult.collision_flag === 1 ? "COLLISION" : "SAFE",
                      color: predictionResult.collision_flag === 1 ? "#ef4444" : "#22c55e",
                    },
                    {
                      label: "Risk Score",
                      value: Math.abs(predictionResult.risk_score || 0).toFixed(3),
                      color: "#ffdd59",
                    },
                    {
                      label: "Classification",
                      value: predictionResult.risk_classification === 1 ? "HIGH RISK" : "LOW RISK",
                      color: predictionResult.risk_classification === 1 ? "#ef4444" : "#22c55e",
                    },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ backgroundColor: 'rgba(30,30,30,0.8)', border: '1px solid rgba(75,75,75,0.4)' }} className="rounded-lg p-3">
                      <div className="text-xs text-gray-400 mb-1 uppercase tracking-wider">{label}</div>
                      <div className="text-sm font-bold font-mono" style={{ color }}>{value}</div>
                    </div>
                  ))}
                </div>

                {/* Trend chart */}
                {trendData.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">Risk Trend as TCA Approaches</div>
                    <ResponsiveContainer width="100%" height={130}>
                      <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                        <XAxis dataKey="tca" stroke="#444" style={{ fontSize: 9 }}
                          label={{ value: "Days to TCA", position: "insideBottom", fill: "#555", fontSize: 9 }} />
                        <YAxis stroke="#444" style={{ fontSize: 9 }} unit="%" />
                        <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #ffdd59', fontSize: 11 }}
                          formatter={v => [`${v}%`, "Probability"]} />
                        <Line type="monotone" dataKey="prob" stroke="#ffdd59" strokeWidth={2}
                          dot={{ fill: "#ffdd59", r: 3 }} name="Probability %" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {/* Action buttons */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button onClick={() => navigate("/maneuvers")}
                    style={{ backgroundColor: '#ffdd59', boxShadow: '0 0 15px rgba(255,221,89,0.3)' }}
                    className="py-2.5 rounded text-black font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all">
                    Simulate CAM
                  </button>
                  <button onClick={() => navigate("/collisions")}
                    style={{ border: '1px solid rgba(255,221,89,0.3)' }}
                    className="py-2.5 rounded text-[#ffdd59] font-bold text-xs uppercase tracking-wider hover:bg-[#ffdd59]/10 transition-all">
                    View Collisions
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <div style={{ width: 64, height: 64, borderRadius: '50%', backgroundColor: 'rgba(255,221,89,0.05)', border: '1px solid rgba(255,221,89,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <FaBrain style={{ fontSize: 28, color: '#ffdd59', opacity: 0.3 }} />
                </div>
                <p className="text-xs uppercase tracking-wider">Run a prediction to see results</p>
                <p className="text-xs text-gray-600 mt-1">Adjust parameters and click Run</p>
              </div>
            )}
          </div>
        </div>

        {/* MODEL PERFORMANCE */}
        <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-4 md:p-6">
          <h3 className="text-sm font-bold text-[#ffdd59] uppercase tracking-wider mb-5">Model Performance Comparison</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { model: "Logistic Regression", color: "#00E5FF", bars: [
                { label: "Accuracy",  value: 99.62 },
                { label: "Recall",    value: 72.22 },
                { label: "ROC-AUC",   value: 99.50 },
              ]},
              { model: "Linear Regression", color: "#FFD700", bars: [
                { label: "R² Score",  value: 21.8 },
                { label: "RMSE",      value: null, text: "8.71" },
                { label: "MAE",       value: null, text: "7.58" },
              ]},
              { model: "LLM Classifier", color: "#9B59B6", bars: [
                { label: "Accuracy",  value: 91.0 },
                { label: "F1 Score",  value: 88.0 },
                { label: "ROC-AUC",   value: 92.0 },
              ]},
            ].map(({ model, color, bars }) => (
              <div key={model}>
                <div className="text-xs font-bold text-white uppercase tracking-wider mb-3" style={{ color }}>{model}</div>
                <div className="space-y-3">
                  {bars.map(b => (
                    <div key={b.label}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-gray-400">{b.label}</span>
                        <span className="text-xs font-bold font-mono" style={{ color }}>{b.text || `${b.value}%`}</span>
                      </div>
                      {b.value !== null && (
                        <div style={{ backgroundColor: 'rgba(75,75,75,0.3)' }} className="w-full rounded-full h-1.5">
                          <div className="h-1.5 rounded-full"
                            style={{ width: `${Math.min(b.value, 100)}%`, backgroundColor: color, boxShadow: `0 0 6px ${color}` }} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default PredictionPage;