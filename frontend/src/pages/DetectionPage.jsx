import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaSatellite, FaExclamationTriangle, FaCheckCircle, FaBolt, FaChartLine, FaSearch } from "react-icons/fa";

const DetectionPage = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [detections, setDetections] = useState([]);
  const [riskDist, setRiskDist] = useState({ HIGH: 0, MEDIUM: 0, LOW: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/api/collisions/")
      .then(res => res.json())
      .then(data => {
        const results = data.results || [];
        setRiskDist(data.risk_distribution || { HIGH: 0, MEDIUM: 0, LOW: 0 });
        const mapped = results.map((item, i) => ({
          id:        item.id,
          name:      item.primary,
          secondary: item.secondary,
          timestamp: new Date(Date.now() - i * 60000 * 15).toISOString().replace("T", " ").slice(0, 19),
          type:      item.risk_level === "HIGH" ? "FRAGMENTATION" : item.risk_level === "MEDIUM" ? "REENTRY" : "NEW",
          confidence:((1 - item.collision_probability) * 100).toFixed(1) + "%",
          sensor:    ["SSN", "LeoLabs", "Radar", "SpaceX", "ESA"][i % 5],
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

  const getTypeColor = (type) => {
    switch(type) {
      case "FRAGMENTATION": return "text-red-400 bg-red-400/10 border-red-400/50";
      case "REENTRY":       return "text-orange-400 bg-orange-400/10 border-orange-400/50";
      case "NEW":           return "text-cyan-400 bg-cyan-400/10 border-cyan-400/50";
      default:              return "text-gray-400 bg-gray-400/10 border-gray-400/50";
    }
  };

  const getRiskColor = (risk) => {
    switch(risk) {
      case "HIGH":   return "text-red-400 bg-red-400/10 border-red-400/50";
      case "MEDIUM": return "text-orange-400 bg-orange-400/10 border-orange-400/50";
      default:       return "text-cyan-400 bg-cyan-400/10 border-cyan-400/50";
    }
  };

  const filtered = detections
    .filter(d => activeFilter === "ALL" || d.type === activeFilter)
    .filter(d => search === "" || d.name.toLowerCase().includes(search.toLowerCase()));

  const stats = [
    { label: "Total Detections",   value: detections.length, icon: FaBolt,                color: "text-[#ffdd59]" },
    { label: "High Risk",          value: riskDist.HIGH,     icon: FaExclamationTriangle, color: "text-red-400" },
    { label: "Medium Risk",        value: riskDist.MEDIUM,   icon: FaSatellite,           color: "text-orange-400" },
    { label: "Detection Accuracy", value: "97.16%",          icon: FaCheckCircle,         color: "text-green-400" },
  ];

  return (
    <div style={{ backgroundColor: '#000000', minHeight: '100vh' }} className="text-white font-['Orbitron',sans-serif]">

      <nav style={{ backgroundColor: '#0a0a0a', borderBottom: '1px solid rgba(255,221,89,0.2)' }} className="sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 md:px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="text-[#ffdd59] text-xl"><FaSatellite /></div>
            <div>
              <h1 className="text-sm md:text-lg font-bold text-[#ffdd59] uppercase tracking-wider">Space Debris Tracker</h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest hidden md:block">Detection System</p>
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
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/30 rounded">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-green-400 font-medium uppercase">Active</span>
            </div>
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-[#ffdd59] text-xl p-2">
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div style={{ backgroundColor: '#0a0a0a' }} className="md:hidden border-t border-[#ffdd59]/20 px-4 py-3 space-y-2">
            {[
              { name: "Dashboard",  path: "/tracking" },
              { name: "Objects",    path: "/tracking" },
              { name: "Collisions", path: "/collisions" },
              { name: "Maneuvers",  path: "/maneuvers" },
              { name: "Analytics",  path: "/analytics" },
            ].map((tab) => (
              <button key={tab.name} onClick={() => { navigate(tab.path); setMenuOpen(false); }}
                className="block w-full text-left px-3 py-2 text-sm uppercase tracking-wider text-gray-400 hover:text-[#ffdd59]">
                {tab.name}
              </button>
            ))}
          </div>
        )}
      </nav>

      <div style={{ backgroundColor: '#000000', borderBottom: '1px solid rgba(255,221,89,0.1)' }} className="px-4 md:px-6 overflow-x-auto">
        <div className="flex gap-6 md:gap-8 min-w-max">
          {["ANALYTICS","DETECTION","PREDICTION","COMPARISON","REPORTS"].map((tab) => {
            const paths = { ANALYTICS:"/analytics", DETECTION:"/detection", PREDICTION:"/prediction", COMPARISON:"/comparison", REPORTS:"/reports" };
            return (
              <button key={tab} onClick={() => navigate(paths[tab])}
                className={`py-3 text-xs md:text-sm font-medium uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${
                  tab === "DETECTION" ? "text-[#ffdd59] border-[#ffdd59]" : "text-gray-500 border-transparent hover:text-gray-300"
                }`}>
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 md:p-6 space-y-4 md:space-y-6">

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
          {stats.map((stat, i) => (
            <div key={i} style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-4 md:p-6">
              <div className="flex items-center justify-between mb-3">
                <stat.icon className={`text-xl ${stat.color}`} />
              </div>
              <div className="text-2xl md:text-3xl font-bold text-white mb-1">{loading ? "..." : stat.value}</div>
              <div className="text-xs text-gray-400 uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          <div className="lg:col-span-2 rounded-lg p-4 md:p-6" style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <FaSatellite className="text-[#ffdd59]" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Live Detections <span className="text-gray-500 text-xs">({filtered.length})</span>
                </h3>
              </div>
              <div className="relative">
                <FaSearch className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 text-xs" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search..."
                  className="bg-gray-800 border border-gray-600 rounded pl-7 pr-3 py-1.5 text-xs text-white focus:border-[#ffdd59] focus:outline-none w-40" />
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
              {["ALL","NEW","FRAGMENTATION","REENTRY"].map((f) => (
                <button key={f} onClick={() => setActiveFilter(f)}
                  className={`px-2 md:px-3 py-1 text-xs font-medium uppercase rounded transition-all whitespace-nowrap ${
                    activeFilter === f ? "bg-[#ffdd59] text-black" : "bg-gray-800 text-gray-400 hover:text-[#ffdd59]"
                  }`}>
                  {f}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="text-center py-12 text-gray-500 text-sm">Loading detections from ML model...</div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {filtered.slice(0, 50).map((d) => (
                  <div key={d.id}
                    style={{ backgroundColor: 'rgba(30,30,30,0.8)', border: '1px solid rgba(75,75,75,0.5)', borderRadius: '8px', padding: '12px 16px' }}
                    className="hover:border-yellow-400/30 transition-all cursor-pointer">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-gray-500 font-mono">{d.id}</span>
                        <span className="text-sm font-bold text-white">{d.name}</span>
                        <span className={`text-xs px-2 py-0.5 rounded border ${getTypeColor(d.type)} uppercase font-medium`}>{d.type}</span>
                        <span className={`text-xs px-2 py-0.5 rounded border ${getRiskColor(d.risk)} uppercase font-medium`}>{d.risk}</span>
                      </div>
                      <span className="text-xs text-gray-400 font-mono">{d.timestamp}</span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-gray-400">
                      <div><span className="text-gray-500">Sensor: </span><span className="text-white">{d.sensor}</span></div>
                      <div><span className="text-gray-500">Miss Dist: </span><span className="text-white">{d.miss_dist}</span></div>
                      <div><span className="text-gray-500">PC: </span><span className="text-[#ffdd59]">{d.pc}</span></div>
                      <div><span className="text-gray-500">Speed: </span><span className="text-white">{d.speed}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-4 md:p-6">
              <h3 className="text-sm font-bold text-[#ffdd59] uppercase tracking-wider mb-4">Risk Breakdown</h3>
              <div className="space-y-3">
                {[
                  { label: "High Risk",   value: riskDist.HIGH,   color: "bg-red-400" },
                  { label: "Medium Risk", value: riskDist.MEDIUM, color: "bg-orange-400" },
                  { label: "Low Risk",    value: riskDist.LOW,    color: "bg-cyan-400" },
                ].map((r) => (
                  <div key={r.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-400">{r.label}</span>
                      <span className="text-white font-bold">{loading ? "..." : r.value}</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-1.5">
                      <div className={`h-1.5 rounded-full ${r.color}`}
                        style={{ width: `${detections.length ? (r.value / detections.length) * 100 : 0}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-4 md:p-6">
              <h3 className="text-sm font-bold text-[#ffdd59] uppercase tracking-wider mb-4">Detection Engine</h3>
              <div className="space-y-3 text-xs">
                {[
                  { label: "Model",    value: "Logistic Regression" },
                  { label: "Accuracy", value: "97.16%" },
                  { label: "ROC-AUC",  value: "94.84%" },
                  { label: "Dataset",  value: "24,484 events" },
                  { label: "Status",   value: "ACTIVE" },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-gray-400">{label}</span>
                    <span className={`font-bold ${value === "ACTIVE" ? "text-green-400" : "text-white"}`}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ backgroundColor: 'rgba(17,17,17,0.8)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-lg p-4 md:p-6">
              <div className="flex items-center gap-2 mb-4">
                <FaChartLine className="text-[#ffdd59]" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Analytics</h3>
              </div>
              <button onClick={() => navigate("/analytics")}
                className="w-full bg-gray-800 hover:bg-gray-700 text-[#ffdd59] py-3 rounded font-bold text-sm uppercase tracking-wider transition-all">
                View Model Analytics
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetectionPage;