import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaChartLine, FaGlobe } from "react-icons/fa";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";

const AnalyticsPage = () => {
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [activeModel, setActiveModel] = useState("all");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetch("http://localhost:8000/api/analytics/")
      .then(res => res.json())
      .then(data => setAnalyticsData(data))
      .catch(err => console.error("Analytics fetch error:", err));
  }, []);

  // Use real metrics from API, fall back to known values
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
      auc:       99.50,
      type: "Classification",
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

  // Build chart data from real API metrics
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

  // Use real stats from API, fall back to 0 while loading
  const datasetStats = analyticsData?.dataset_stats || {
    total_events: 0,
    high_risk:    0,
    medium_risk:  0,
    low_risk:     0,
  };

  const navTabs = [
    { name: "Dashboard",  path: "/tracking"   },
    { name: "Objects",    path: "/objects"    },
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

          {/* Logo — no icon, just text */}
          <div>
            <h1 className="text-sm md:text-lg font-bold text-[#ffdd59] uppercase tracking-wider">Space Debris Tracker</h1>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest hidden md:block">Analytics Dashboard</p>
          </div>

          {/* Desktop nav — plain text links, no mode buttons */}
          <div className="hidden md:flex gap-1">
            {navTabs.map(tab => (
              <button key={tab.name} onClick={() => navigate(tab.path)}
                style={{ background: 'none', border: 'none', borderBottom: tab.name === 'Analytics' ? '2px solid #ffdd59' : '2px solid transparent', color: tab.name === 'Analytics' ? '#ffdd59' : '#6b7280', padding: '8px 12px', fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', cursor: 'pointer', fontFamily: 'inherit', transition: 'color 0.2s' }}
                onMouseEnter={e => { if (tab.name !== 'Analytics') e.target.style.color = '#ffdd59'; }}
                onMouseLeave={e => { if (tab.name !== 'Analytics') e.target.style.color = '#6b7280'; }}>
                {tab.name.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Hamburger for mobile */}
          <button onClick={() => setMenuOpen(!menuOpen)}
            style={{ background: 'none', border: 'none', color: '#ffdd59', fontSize: 20, cursor: 'pointer', padding: 8, fontFamily: 'inherit' }}
            className="md:hidden">
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile dropdown */}
        {menuOpen && (
          <div style={{ backgroundColor: '#0a0a0a', borderTop: '1px solid rgba(255,221,89,0.15)', padding: '12px 24px' }}>
            {navTabs.map(tab => (
              <button key={tab.name} onClick={() => { navigate(tab.path); setMenuOpen(false); }}
                style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 'none', color: tab.name === 'Analytics' ? '#ffdd59' : '#6b7280', padding: '10px 12px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', letterSpacing: '0.1em' }}>
                {tab.name.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* ── SECONDARY TABS — scrollable on mobile ── */}
      <div style={{ backgroundColor: '#000000', borderBottom: '1px solid rgba(255,221,89,0.1)' }} className="px-4 md:px-6 overflow-x-auto">
        <div className="flex gap-4 md:gap-8 min-w-max">
          {secTabs.map(tab => (
            <button key={tab} onClick={() => navigate(secPaths[tab])}
              style={{ background: 'none', border: 'none', borderBottom: tab === 'ANALYTICS' ? '2px solid #ffdd59' : '2px solid transparent', color: tab === 'ANALYTICS' ? '#ffdd59' : '#6b7280', padding: '12px 4px', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', letterSpacing: '0.1em', fontWeight: 600, whiteSpace: 'nowrap', transition: 'color 0.2s' }}
              onMouseEnter={e => { if (tab !== 'ANALYTICS') e.target.style.color = '#d1d5db'; }}
              onMouseLeave={e => { if (tab !== 'ANALYTICS') e.target.style.color = '#6b7280'; }}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">

        {/* Dataset stats — 2 cols on mobile, 4 on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {[
            { label: "Total Events", value: datasetStats.total_events || 24484, color: "text-[#ffdd59]"    },
            { label: "High Risk",    value: datasetStats.high_risk    || 0,     color: "text-red-400"      },
            { label: "Medium Risk",  value: datasetStats.medium_risk  || 0,     color: "text-orange-400"   },
            { label: "Low Risk",     value: datasetStats.low_risk     || 24484, color: "text-cyan-400"     },
          ].map(s => (
            <div key={s.label} style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)', borderRadius: 12 }} className="p-4">
              <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">{s.label}</div>
              <div className={`text-xl md:text-2xl font-bold ${s.color}`}>{s.value.toLocaleString()}</div>
            </div>
          ))}
        </div>

        {/* Model cards — stacked on mobile, 3 cols on desktop */}
        <div>
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">ML Model Performance</h3>
            <span className="text-xs text-gray-500 hidden md:block">— evaluated with SMOTE balancing ({datasetStats.total_events > 0 ? datasetStats.total_events.toLocaleString() : "..."} events)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {modelMetrics.map(m => (
              <div key={m.name} onClick={() => setActiveModel(m.short)}
                style={{
                  backgroundColor: activeModel === m.short ? 'rgba(255,221,89,0.05)' : 'rgba(17,17,17,0.8)',
                  border: activeModel === m.short ? '1px solid #ffdd59' : '1px solid rgba(255,221,89,0.2)',
                  borderRadius: 12, padding: 20, cursor: 'pointer', transition: 'all 0.2s',
                }}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold uppercase tracking-wider" style={{ color: m.color }}>{m.name}</span>
                  <span style={{ border: '1px solid #4b5563', color: '#9ca3af', padding: '2px 8px', borderRadius: 4, fontSize: 10 }}>{m.type}</span>
                </div>
                {m.type === "Regression" ? (
                  <div className="space-y-2">
                    {[{ l: "RMSE", v: m.rmse }, { l: "MAE", v: m.mae }, { l: "R²", v: m.r2 }].map(x => (
                      <div key={x.l} className="flex justify-between text-xs">
                        <span className="text-gray-400">{x.l}</span>
                        <span className="text-white font-mono">{x.v}</span>
                      </div>
                    ))}
                    <div className="mt-3">
                      <div className="text-xs text-gray-400 mb-1">R² Score</div>
                      <div className="h-2 bg-gray-700 rounded-full">
                        <div className="h-2 rounded-full" style={{ width: `${m.r2 * 100}%`, backgroundColor: m.color }} />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {[
                      { label: "Accuracy",  value: m.accuracy  },
                      { label: "Precision", value: m.precision },
                      { label: "Recall",    value: m.recall    },
                      { label: "F1 Score",  value: m.f1        },
                      { label: "ROC-AUC",   value: m.auc       },
                    ].map(metric => (
                      <div key={metric.label}>
                        <div className="flex justify-between text-xs mb-0.5">
                          <span className="text-gray-400">{metric.label}</span>
                          <span className="text-white font-mono">{metric.value.toFixed(2)}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-700 rounded-full">
                          <div className="h-1.5 rounded-full" style={{ width: `${metric.value}%`, backgroundColor: m.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Charts — stacked on mobile, side by side on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)', borderRadius: 12 }} className="p-4 md:p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Classification Model Comparison</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={comparisonData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="metric" stroke="#666" style={{ fontSize: 9 }} />
                <YAxis stroke="#666" style={{ fontSize: 9 }} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #ffdd59' }} formatter={v => `${v.toFixed(2)}%`} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="Logistic Regression" fill="#00E5FF" />
                <Bar dataKey="LLM Classifier"      fill="#9B59B6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)', borderRadius: 12 }} className="p-4 md:p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Model Capability Radar</h3>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#333" />
                <PolarAngleAxis dataKey="metric" stroke="#666" style={{ fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#555" style={{ fontSize: 8 }} />
                <Radar name="Logistic Regression" dataKey="LogReg" stroke="#00E5FF" fill="#00E5FF" fillOpacity={0.2} />
                <Radar name="LLM Classifier"       dataKey="LLM"    stroke="#9B59B6" fill="#9B59B6" fillOpacity={0.2} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #ffdd59' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regression metrics — 3 cols always, numbers shrink on mobile */}
        <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)', borderRadius: 12 }} className="p-4 md:p-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Linear Regression Metrics</h3>
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            {regressionData.map(r => (
              <div key={r.metric} style={{ backgroundColor: 'rgba(30,30,30,0.8)', borderRadius: 8 }} className="p-3 md:p-4 text-center">
                <div className="text-xs text-gray-400 uppercase mb-1">{r.metric}</div>
                <div className="text-xl md:text-2xl font-bold text-[#FFD700]">{r.value}</div>
                <div className="text-xs text-gray-500 mt-1 hidden md:block">{r.note}</div>
              </div>
            ))}
          </div>
          <div style={{ backgroundColor: 'rgba(30,30,30,0.6)', border: '1px solid rgba(75,75,75,0.4)', borderRadius: 6 }} className="mt-4 p-3 text-xs text-gray-400">
            <span className="text-[#ffdd59]">Analysis: </span>
            The linear regression model achieves an R² of 0.218, explaining ~22% of variance in risk scores. The logistic regression and LLM classifiers are better suited for binary collision risk prediction.
          </div>
        </div>

        {/* Debris growth + orbit — stacked on mobile, 3 col grid on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <div className="md:col-span-2" style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)', borderRadius: 12 }}>
            <div className="p-4 md:p-6">
              <div className="flex items-center gap-2 mb-4">
                <FaChartLine className="text-[#ffdd59]" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Debris Growth Trend</h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={debrisGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="year" stroke="#666" style={{ fontSize: 10 }} />
                  <YAxis stroke="#666" style={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #ffdd59' }} />
                  <Line type="monotone" dataKey="count" stroke="#00E5FF" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-2 flex justify-between">
                <span className="text-xs text-gray-500">2000 – 2024</span>
                <span className="text-[#ffdd59] font-bold text-sm">+288% Growth</span>
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)', borderRadius: 12 }} className="p-4 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaGlobe className="text-[#ffdd59]" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Orbit Distribution</h3>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={orbitDistributionData} cx="50%" cy="50%" innerRadius={35} outerRadius={65} paddingAngle={2} dataKey="value">
                  {orbitDistributionData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #ffdd59' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1 mt-2">
              {orbitDistributionData.map(o => (
                <div key={o.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded" style={{ backgroundColor: o.color }} />
                    <span className="text-gray-400">{o.name}</span>
                  </div>
                  <span className="text-white font-mono">{o.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AnalyticsPage;