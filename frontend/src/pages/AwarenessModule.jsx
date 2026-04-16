import { useNavigate } from "react-router-dom";
import { Satellite, AlertTriangle, Globe } from "lucide-react";

const box = {
  backgroundColor: '#000000',
  border: '1px solid rgba(255,221,89,0.3)',
  boxShadow: '0 0 20px rgba(255,221,89,0.08)',
  borderRadius: '16px',
};

const glowBox = {
  backgroundColor: '#000000',
  border: '1px solid rgba(255,221,89,0.5)',
  boxShadow: '0 0 40px rgba(255,221,89,0.15)',
  borderRadius: '16px',
};

const AwarenessModule = () => {
  const navigate = useNavigate();

  const cards = [
    {
      icon: Satellite,
      title: "Orbital Traffic Monitoring",
      desc: "Track active satellites, orbital density, and object movement across different orbital regions.",
      path: "/awareness/monitoring",
      label: "Enter Monitoring →",
    },
    {
      icon: Globe,
      title: "Space Debris Awareness",
      desc: "Visualize debris clusters, fragmentation events, and congestion zones that increase collision risk.",
      path: "/awareness/debris",
      label: "View Debris Map →",
    },
    {
      icon: AlertTriangle,
      title: "Collision & Risk Alerts",
      desc: "AI-predicted conjunction warnings and monitoring of high-risk close approaches between space objects.",
      path: "/awareness/risk",
      label: "Open Risk Center →",
    },
  ];

  const stats = [
    { label: "Conjunction Events", value: "24,484" },
    { label: "Detection Accuracy", value: "97.16%" },
    { label: "ROC-AUC Score",      value: "94.84%" },
    { label: "Debris Fragments",   value: "130M+"  },
  ];

  return (
    <div style={{ backgroundColor: '#000000', minHeight: '100vh' }} className="text-white font-['Orbitron',sans-serif]">
      <div className="px-4 md:px-10 py-10 md:py-16 max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="text-center mb-10 md:mb-16">
          <h1 className="text-3xl md:text-5xl font-bold text-[#ffdd59] mb-4"
            style={{ textShadow: '0 0 40px rgba(255,221,89,0.5)' }}>
            Global Awareness Module
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            Explore orbital monitoring, debris intelligence, and AI-driven risk analysis to understand the growing challenge of space debris.
          </p>
        </div>

        {/* STATS BAR */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10 md:mb-14">
          {stats.map((s, i) => (
            <div key={i} style={box} className="p-4 text-center">
              <div className="text-xl md:text-2xl font-bold text-[#ffdd59]"
                style={{ textShadow: '0 0 10px rgba(255,221,89,0.4)' }}>{s.value}</div>
              <div className="text-xs text-gray-400 uppercase tracking-wider mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* MODULE CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-10 md:mb-14">
          {cards.map((card, i) => (
            <div key={i} style={box} className="p-6 md:p-10 group transition-all duration-300 hover:-translate-y-1"
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 0 40px rgba(255,221,89,0.2)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = '0 0 20px rgba(255,221,89,0.08)'}>
              <card.icon size={36} className="text-[#ffdd59] mb-5"
                style={{ filter: 'drop-shadow(0 0 8px rgba(255,221,89,0.6))' }} />
              <h2 className="text-base md:text-xl font-bold mb-3 text-white">{card.title}</h2>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">{card.desc}</p>
              <button onClick={() => navigate(card.path)}
                style={{ border: '1px solid #ffdd59', boxShadow: '0 0 15px rgba(255,221,89,0.3)' }}
                className="bg-black text-[#ffdd59] px-5 py-2.5 rounded-lg hover:bg-[#ffdd59] hover:text-black transition-all text-xs uppercase font-bold tracking-wider">
                {card.label}
              </button>
            </div>
          ))}
        </div>

        {/* KESSLER SYNDROME */}
        <div style={box} className="p-6 md:p-10 mb-6 md:mb-8">
          <h2 className="text-lg md:text-2xl font-bold text-[#ffdd59] mb-4"
            style={{ textShadow: '0 0 10px rgba(255,221,89,0.3)' }}>The Kessler Syndrome</h2>
          <p className="text-gray-400 text-sm md:text-base mb-6 leading-relaxed">
            A scenario where the density of objects in Low Earth Orbit becomes so high that collisions generate debris that causes further collisions — creating an unstoppable cascade effect.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: "01", title: "Collision Occurs",   desc: "Two objects collide, creating thousands of fragments", color: "#ef4444" },
              { step: "02", title: "Debris Multiplies",  desc: "Each fragment can cause further collisions", color: "#f59e0b" },
              { step: "03", title: "Cascade Effect",     desc: "Orbit becomes too hazardous for any mission", color: "#ffdd59" },
            ].map(s => (
              <div key={s.step} style={{ backgroundColor: '#000000', border: `1px solid ${s.color}40`, boxShadow: `0 0 15px ${s.color}15`, borderRadius: '12px' }} className="p-4">
                <div className="text-2xl font-bold mb-2" style={{ color: s.color }}>{s.step}</div>
                <div className="text-sm font-bold text-white mb-1">{s.title}</div>
                <div className="text-xs text-gray-400 leading-relaxed">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* MITIGATION STRATEGIES */}
        <div style={box} className="p-6 md:p-10 mb-6 md:mb-8">
          <h2 className="text-lg md:text-2xl font-bold text-[#ffdd59] mb-6"
            style={{ textShadow: '0 0 10px rgba(255,221,89,0.3)' }}>Mitigation Strategies</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {title: "Post-Mission Disposal",  desc: "Satellites must deorbit within 25 years (the 25-year rule)" },
              {title: "Passivation",             desc: "Depleting residual energy sources to prevent explosions in orbit" },
              {title: "Active Debris Removal",  desc: "Technologies to capture and remove existing debris from orbit" },
              {title: "Collision Avoidance",    desc: "Small orbital burns (CAM) to avoid predicted close approaches" },
            ].map((s, i) => (
              <div key={i} style={{ backgroundColor: '#000000', border: '1px solid rgba(255,221,89,0.15)', borderRadius: '12px' }}
                className="p-4 flex gap-4 items-start">
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <div className="text-sm font-bold text-[#ffdd59] mb-1">{s.title}</div>
                  <div className="text-xs text-gray-400 leading-relaxed">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* POLICY */}
        <div style={box} className="p-6 md:p-10 mb-10 md:mb-14">
          <h2 className="text-lg md:text-2xl font-bold text-[#ffdd59] mb-6"
            style={{ textShadow: '0 0 10px rgba(255,221,89,0.3)' }}>International Guidelines & Policy</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { org: "ESA",    title: "Space Debris Mitigation Guidelines",    desc: "European guidelines for responsible satellite operations and debris prevention" },
              { org: "NASA",   title: "Orbital Debris Program Office",          desc: "US government program for monitoring and mitigating orbital debris" },
              { org: "COPUOS", title: "UN Long-term Sustainability Guidelines", desc: "United Nations framework for sustainable use of outer space" },
            ].map((p, i) => (
              <div key={i} style={{ backgroundColor: '#000000', border: '1px solid rgba(255,221,89,0.2)', boxShadow: '0 0 10px rgba(255,221,89,0.05)', borderRadius: '12px' }} className="p-4">
                <div className="text-[#ffdd59] font-bold text-sm mb-1">{p.org}</div>
                <div className="text-white text-xs font-bold mb-2">{p.title}</div>
                <div className="text-gray-400 text-xs leading-relaxed">{p.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* BACK */}
        <div className="text-center">
          <button onClick={() => navigate("/")}
            style={{ border: '1px solid #ffdd59', boxShadow: '0 0 20px rgba(255,221,89,0.3)' }}
            className="bg-black text-[#ffdd59] px-8 py-3 rounded-lg hover:bg-[#ffdd59] hover:text-black transition-all text-xs uppercase font-bold tracking-wider">
            ← Back to Home
          </button>
        </div>

      </div>
    </div>
  );
};

export default AwarenessModule;