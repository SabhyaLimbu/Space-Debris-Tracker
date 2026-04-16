import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaRocket, FaChartBar, FaPlay, FaExclamationTriangle, FaCheckCircle } from "react-icons/fa";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

const ManeuversPage = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [collisions, setCollisions] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [deltaV, setDeltaV] = useState(2.5);
  const [direction, setDirection] = useState("along-track");
  const [simulated, setSimulated] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    fetch("http://localhost:8000/api/collisions/")
      .then(res => res.json())
      .then(data => {
        const results = data.results || [];
        setCollisions(results);
        if (results.length > 0) setSelectedEvent(results[0]);
      })
      .catch(err => console.error(err));
  }, []);

  // ── CAM simulation math ────────────────────────────────────────────────
  const computeManeuver = () => {
    if (!selectedEvent) return null;
    const origMiss  = selectedEvent.miss_distance || 500;
    const origPC    = selectedEvent.collision_probability || 0.001;
    const scale     = 1 + (deltaV * 18) + (direction === "radial" ? deltaV * 8 : 0);
    const newMiss   = origMiss * scale;
    const newPC     = origPC / (scale * scale);
    const safeLevel = newPC < 0.0001 ? "LOW" : newPC < 0.001 ? "MEDIUM" : "HIGH";
    return { origMiss, origPC, newMiss, newPC, safeLevel, deltaV, fuelCost: (deltaV * 0.82).toFixed(2) };
  };

  const result = simulated ? computeManeuver() : null;

  // ── Trend chart data ───────────────────────────────────────────────────
  const trendData = selectedEvent ? (() => {
    const baseMiss  = selectedEvent.miss_distance || 500;
    const basePC    = selectedEvent.collision_probability || 0.001;
    const times     = [2.0, 1.5, 1.0, 0.75, 0.5, 0.25, 0.1];
    return times.map(t => {
      const factor   = 1 + (2 - t) * 0.3;
      const adjFactor = simulated ? (1 + deltaV * 18) : 1;
      return {
        tca:      t.toFixed(2),
        original: +(baseMiss / factor).toFixed(1),
        adjusted: simulated ? +(baseMiss * adjFactor / factor).toFixed(1) : null,
      };
    });
  })() : [];

  // ── Mini 3D orbit canvas ───────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;

    ctx.clearRect(0, 0, W, H);

    // Earth
    const grad = ctx.createRadialGradient(cx, cy, 5, cx, cy, 52);
    grad.addColorStop(0, "#1a3a5c");
    grad.addColorStop(1, "#0a1a2e");
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "rgba(0,150,255,0.4)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Original orbit (ellipse)
    ctx.beginPath();
    ctx.ellipse(cx, cy, 110, 75, -0.2, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,80,80,0.8)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Adjusted orbit (if simulated)
    if (simulated) {
      ctx.beginPath();
      ctx.ellipse(cx - 8, cy - 10, 120, 85, -0.2, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0,229,255,0.9)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Debris object
    ctx.beginPath();
    ctx.arc(cx + 95, cy - 30, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#ff5555";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,85,85,0.5)";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Satellite — original position
    ctx.beginPath();
    ctx.arc(cx + 85, cy - 55, 5, 0, Math.PI * 2);
    ctx.fillStyle = simulated ? "#aaaaaa" : "#ffdd59";
    ctx.fill();

    // Satellite — adjusted position
    if (simulated) {
      ctx.beginPath();
      ctx.arc(cx + 75, cy - 80, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#00E5FF";
      ctx.fill();
      ctx.strokeStyle = "rgba(0,229,255,0.4)";
      ctx.lineWidth = 8;
      ctx.stroke();
    }

    // Δv arrow
    if (simulated) {
      ctx.beginPath();
      ctx.moveTo(cx + 85, cy - 55);
      ctx.lineTo(cx + 75, cy - 80);
      ctx.strokeStyle = "#ffdd59";
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Labels
    ctx.font = "10px Arial";
    ctx.fillStyle = "#ff5555";
    ctx.fillText("DEBRIS", cx + 100, cy - 28);
    ctx.fillStyle = simulated ? "#aaaaaa" : "#ffdd59";
    ctx.fillText("SAT", cx + 90, cy - 60);
    if (simulated) {
      ctx.fillStyle = "#00E5FF";
      ctx.fillText("SAT (adj)", cx + 80, cy - 85);
    }
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = "9px Arial";
    ctx.fillText("─ ─ Original orbit", cx - 100, cy + 85);
    if (simulated) {
      ctx.fillStyle = "rgba(0,229,255,0.8)";
      ctx.fillText("─── Adjusted orbit", cx - 100, cy + 97);
    }

  }, [simulated, selectedEvent, deltaV]);

  const runSimulation = () => {
    setSimulating(true);
    setTimeout(() => { setSimulated(true); setSimulating(false); }, 1200);
  };

  const getRiskColor = (r) => r === "HIGH" ? "text-red-400" : r === "MEDIUM" ? "text-orange-400" : "text-green-400";
  const getRiskBg   = (r) => r === "HIGH" ? "rgba(239,68,68,0.1)" : r === "MEDIUM" ? "rgba(251,146,60,0.1)" : "rgba(16,185,129,0.1)";
  const getRiskBorder=(r) => r === "HIGH" ? "rgba(239,68,68,0.4)" : r === "MEDIUM" ? "rgba(251,146,60,0.4)" : "rgba(16,185,129,0.4)";

  const origRisk = selectedEvent
    ? selectedEvent.collision_probability > 0.001 ? "HIGH"
    : selectedEvent.collision_probability > 0.0001 ? "MEDIUM" : "LOW"
    : "LOW";

  return (
    <div style={{ backgroundColor: '#000000', minHeight: '100vh' }} className="text-white font-['Orbitron',sans-serif]">

      {/* NAVBAR */}
      <nav style={{ backgroundColor: '#0a0a0a', borderBottom: '1px solid rgba(255,221,89,0.3)', boxShadow: '0 0 20px rgba(255,221,89,0.05)' }} className="sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 md:px-6 py-3">
          <div className="flex items-center gap-3">
            <div style={{ color: '#ffdd59', filter: 'drop-shadow(0 0 6px rgba(255,221,89,0.6))' }} className="text-xl"><FaRocket /></div>
            <div>
              <h1 className="text-sm md:text-lg font-bold text-[#ffdd59] uppercase tracking-wider">Space Debris Tracker</h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest hidden md:block">Collision Avoidance Maneuvers</p>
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
                className={`px-3 py-2 text-xs font-medium uppercase tracking-wider transition-all ${
                  tab.name === "Maneuvers" ? "text-[#ffdd59] border-b-2 border-[#ffdd59]" : "text-gray-400 hover:text-[#ffdd59]"
                }`}>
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
            {["Dashboard","Collisions","Analytics","Maneuvers"].map(name => (
              <button key={name} onClick={() => { navigate(`/${name.toLowerCase()}`); setMenuOpen(false); }}
                className="block w-full text-left px-3 py-2 text-sm uppercase tracking-wider text-gray-400 hover:text-[#ffdd59]">
                {name}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* SECONDARY TABS */}
      <div style={{ backgroundColor: '#000000', borderBottom: '1px solid rgba(255,221,89,0.1)' }} className="px-4 md:px-6 overflow-x-auto">
        <div className="flex gap-6 md:gap-8 min-w-max">
          {["ANALYTICS","DETECTION","PREDICTION","COMPARISON","REPORTS"].map(tab => {
            const paths = { ANALYTICS:"/analytics", DETECTION:"/detection", PREDICTION:"/prediction", COMPARISON:"/comparison", REPORTS:"/reports" };
            return (
              <button key={tab} onClick={() => navigate(paths[tab])}
                className="py-3 text-xs md:text-sm font-medium uppercase tracking-wider border-b-2 text-gray-500 border-transparent hover:text-gray-300 transition-all whitespace-nowrap">
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN */}
      <div className="p-4 md:p-6 space-y-4 md:space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Events Loaded",    value: collisions.length,  color: "#ffdd59" },
            { label: "Simulations Run",  value: simulated ? 1 : 0,  color: "#00E5FF" },
            { label: "Avg Delta-V",      value: "1.8 m/s",          color: "#10b981" },
            { label: "PC Threshold",     value: "1e-4",              color: "#f59e0b" },
          ].map((s, i) => (
            <div key={i} style={{ backgroundColor: 'rgba(17,17,17,0.9)', border: '1px solid rgba(255,221,89,0.2)', boxShadow: '0 0 12px rgba(255,221,89,0.04)' }} className="rounded-lg p-4">
              <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">{s.label}</div>
              <div className="text-xl md:text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* MAIN SIM GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">

          {/* LEFT — Controls */}
          <div style={{ backgroundColor: 'rgba(17,17,17,0.9)', border: '1px solid rgba(255,221,89,0.25)', boxShadow: '0 0 20px rgba(255,221,89,0.06)' }} className="rounded-xl p-4 md:p-6 space-y-5">
            <div className="flex items-center gap-2">
              <FaRocket style={{ color: '#ffdd59', filter: 'drop-shadow(0 0 4px rgba(255,221,89,0.5))' }} />
              <h3 className="text-sm font-bold text-[#ffdd59] uppercase tracking-wider">CAM Simulator</h3>
            </div>

            {/* Event selector */}
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider block mb-2">Select Conjunction Event</label>
              <select
                className="w-full rounded-lg px-3 py-2 text-white text-xs focus:outline-none"
                style={{ backgroundColor: 'rgba(30,30,30,0.9)', border: '1px solid rgba(255,221,89,0.3)' }}
                value={selectedEvent?.id || ""}
                onChange={e => { setSelectedEvent(collisions.find(c => c.id === e.target.value)); setSimulated(false); }}>
                {collisions.slice(0, 30).map(c => (
                  <option key={c.id} value={c.id}>{c.id} — Miss: {c.miss_distance?.toFixed(0)} km — PC: {c.collision_probability?.toExponential(2)}</option>
                ))}
              </select>
            </div>

            {/* Current event info */}
            {selectedEvent && (
              <div style={{ backgroundColor: 'rgba(255,221,89,0.04)', border: '1px solid rgba(255,221,89,0.15)' }} className="rounded-lg p-3 space-y-2">
                <div className="text-xs text-[#ffdd59] font-bold uppercase mb-2">Current Event</div>
                {[
                  { label: "Primary Object",    value: selectedEvent.primary },
                  { label: "Secondary",         value: selectedEvent.secondary },
                  { label: "Miss Distance",     value: `${selectedEvent.miss_distance?.toFixed(1)} km` },
                  { label: "Collision Prob",    value: selectedEvent.collision_probability?.toExponential(2) },
                  { label: "Relative Speed",    value: `${selectedEvent.relative_speed?.toFixed(0)} m/s` },
                  { label: "Time to TCA",       value: `${selectedEvent.time_to_tca?.toFixed(2)} days` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between text-xs">
                    <span className="text-gray-400">{label}</span>
                    <span className="text-white font-mono">{value}</span>
                  </div>
                ))}
                <div className="flex justify-between text-xs pt-1 border-t border-gray-700">
                  <span className="text-gray-400">Risk Level</span>
                  <span className={`font-bold ${getRiskColor(origRisk)}`}>{origRisk}</span>
                </div>
              </div>
            )}

            {/* Delta-V slider */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs text-gray-400 uppercase tracking-wider">Delta-V (Δv)</label>
                <span className="text-[#ffdd59] font-bold text-sm">{deltaV.toFixed(1)} m/s</span>
              </div>
              <input type="range" min="0.1" max="10" step="0.1" value={deltaV}
                onChange={e => { setDeltaV(parseFloat(e.target.value)); setSimulated(false); }}
                className="w-full accent-yellow-400" />
              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>0.1 m/s (min)</span>
                <span>10 m/s (max)</span>
              </div>
            </div>

            {/* Direction */}
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider block mb-2">Maneuver Direction</label>
              <div className="grid grid-cols-3 gap-2">
                {["along-track", "radial", "normal"].map(d => (
                  <button key={d} onClick={() => { setDirection(d); setSimulated(false); }}
                    className="py-2 rounded text-xs font-medium uppercase transition-all"
                    style={{
                      backgroundColor: direction === d ? '#ffdd59' : 'rgba(30,30,30,0.9)',
                      color: direction === d ? '#000' : '#9ca3af',
                      border: direction === d ? '1px solid #ffdd59' : '1px solid rgba(75,75,75,0.5)',
                      boxShadow: direction === d ? '0 0 10px rgba(255,221,89,0.3)' : 'none',
                    }}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Run button */}
            <button onClick={runSimulation} disabled={simulating || !selectedEvent}
              className="w-full py-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2"
              style={{
                backgroundColor: simulating ? 'rgba(75,75,75,0.5)' : '#ffdd59',
                color: simulating ? '#9ca3af' : '#000',
                boxShadow: simulating ? 'none' : '0 0 20px rgba(255,221,89,0.4)',
              }}>
              <FaPlay /> {simulating ? "Simulating..." : "Run CAM Simulation"}
            </button>
          </div>

          {/* RIGHT — Orbit visualization */}
          <div style={{ backgroundColor: 'rgba(17,17,17,0.9)', border: '1px solid rgba(255,221,89,0.25)', boxShadow: '0 0 20px rgba(255,221,89,0.06)' }} className="rounded-xl p-4 md:p-6">
            <h3 className="text-sm font-bold text-[#ffdd59] uppercase tracking-wider mb-4">Orbital Visualization</h3>
            <div className="flex justify-center mb-4">
              <canvas ref={canvasRef} width={300} height={220}
                style={{ borderRadius: '8px', background: 'radial-gradient(circle at center, #050d1a 0%, #000 100%)', border: '1px solid rgba(0,150,255,0.2)' }} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <div style={{ width: 12, height: 3, backgroundColor: '#ff5555', borderRadius: 2 }}></div>
                <span className="text-gray-400">Original orbit</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div style={{ width: 12, height: 3, backgroundColor: '#00E5FF', borderRadius: 2 }}></div>
                <span className="text-gray-400">Adjusted orbit</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div style={{ width: 8, height: 8, backgroundColor: '#ffdd59', borderRadius: '50%' }}></div>
                <span className="text-gray-400">Satellite</span>
              </div>
            </div>
          </div>
        </div>

        {/* BEFORE / AFTER + CHART */}
        {simulated && result && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">

            {/* Before / After cards */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#ffdd59] uppercase tracking-wider">Simulation Results</h3>
              <div className="grid grid-cols-2 gap-3">
                {/* Before */}
                <div style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', boxShadow: '0 0 12px rgba(239,68,68,0.1)' }} className="rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <FaExclamationTriangle className="text-red-400" />
                    <span className="text-xs font-bold text-red-400 uppercase">Before CAM</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="text-gray-400">Miss Distance</span><span className="text-white font-mono">{result.origMiss.toFixed(1)} km</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Collision PC</span><span className="text-red-400 font-mono">{result.origPC.toExponential(2)}</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Risk</span><span className={`font-bold ${getRiskColor(origRisk)}`}>{origRisk}</span></div>
                  </div>
                </div>
                {/* After */}
                <div style={{ backgroundColor: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)', boxShadow: '0 0 12px rgba(16,185,129,0.1)' }} className="rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <FaCheckCircle className="text-green-400" />
                    <span className="text-xs font-bold text-green-400 uppercase">After CAM</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between"><span className="text-gray-400">Miss Distance</span><span className="text-green-400 font-mono">{result.newMiss.toFixed(1)} km</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Collision PC</span><span className="text-green-400 font-mono">{result.newPC.toExponential(2)}</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Risk</span><span className={`font-bold ${getRiskColor(result.safeLevel)}`}>{result.safeLevel}</span></div>
                  </div>
                </div>
              </div>

              {/* Maneuver details */}
              <div style={{ backgroundColor: 'rgba(255,221,89,0.05)', border: '1px solid rgba(255,221,89,0.2)', boxShadow: '0 0 15px rgba(255,221,89,0.05)' }} className="rounded-xl p-4 space-y-2 text-xs">
                <div className="text-[#ffdd59] font-bold uppercase mb-2">Maneuver Details</div>
                {[
                  { label: "Applied Δv",       value: `${result.deltaV.toFixed(1)} m/s` },
                  { label: "Direction",         value: direction },
                  { label: "Miss Improvement",  value: `+${((result.newMiss / result.origMiss - 1) * 100).toFixed(0)}%` },
                  { label: "PC Reduction",      value: `${((1 - result.newPC / result.origPC) * 100).toFixed(1)}%` },
                  { label: "Est. Fuel Cost",    value: `${result.fuelCost} kg` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-gray-400">{label}</span>
                    <span className="text-white font-mono">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Miss distance trend chart */}
            <div style={{ backgroundColor: 'rgba(17,17,17,0.9)', border: '1px solid rgba(255,221,89,0.2)' }} className="rounded-xl p-4 md:p-5">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Miss Distance vs Time to TCA</h3>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={trendData} margin={{ left: -10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
                  <XAxis dataKey="tca" stroke="#444" style={{ fontSize: 9 }}
                    label={{ value: "Days to TCA", position: "insideBottom", fill: "#555", fontSize: 9, offset: -2 }} />
                  <YAxis stroke="#444" style={{ fontSize: 9 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #ffdd59' }}
                    formatter={(v, name) => [`${v?.toFixed(1)} km`, name]} />
                  <ReferenceLine y={100} stroke="rgba(239,68,68,0.4)" strokeDasharray="4 2" label={{ value: "Safety threshold", fill: "#ef4444", fontSize: 8 }} />
                  <Line type="monotone" dataKey="original" stroke="#ff5555" strokeWidth={2} dot={false} name="Original orbit" />
                  <Line type="monotone" dataKey="adjusted" stroke="#00E5FF" strokeWidth={2.5} dot={false} name="Adjusted orbit" strokeDasharray="0" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* About CAM panel */}
        <div style={{ backgroundColor: 'rgba(17,17,17,0.9)', border: '1px solid rgba(255,221,89,0.2)', boxShadow: '0 0 15px rgba(255,221,89,0.04)' }} className="rounded-xl p-4 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <FaExclamationTriangle style={{ color: '#ffdd59' }} />
            <h3 className="text-sm font-bold text-[#ffdd59] uppercase tracking-wider">About Collision Avoidance Maneuvers</h3>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed mb-4">
            A <span className="text-[#ffdd59]">Collision Avoidance Maneuver (CAM)</span> is a small orbital adjustment performed when the probability of collision (Pc) exceeds a safety threshold (typically 1×10⁻⁴). This simulation demonstrates how applying a delta-V burn can significantly increase the miss distance and reduce collision risk. This is for educational and awareness purposes only.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "PC Threshold",  value: "1×10⁻⁴", color: "#ffdd59" },
              { label: "Typical Δv",    value: "0.5–5 m/s", color: "#00E5FF" },
              { label: "Lead Time",     value: "24–48 hrs", color: "#10b981" },
              { label: "Safety Buffer", value: ">5 km",     color: "#f59e0b" },
            ].map(s => (
              <div key={s.label} style={{ backgroundColor: 'rgba(30,30,30,0.8)', border: '1px solid rgba(75,75,75,0.4)' }} className="rounded-lg p-3 text-center">
                <div className="text-xs text-gray-400 mb-1">{s.label}</div>
                <div className="text-sm font-bold" style={{ color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default ManeuversPage;