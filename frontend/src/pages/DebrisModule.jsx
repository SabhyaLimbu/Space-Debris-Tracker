import { useNavigate } from "react-router-dom";

const box = {
  backgroundColor: '#000000',
  border: '1px solid rgba(255,221,89,0.3)',
  boxShadow: '0 0 20px rgba(255,221,89,0.08)',
  borderRadius: '16px',
};

export default function DebrisModule() {
  const navigate = useNavigate();

  return (
    <div style={{ backgroundColor: '#000000', minHeight: '100vh' }} className="text-white font-['Orbitron',sans-serif]">
      <div className="px-4 md:px-10 lg:px-20 py-10 md:py-14 max-w-6xl mx-auto space-y-8 md:space-y-12">

        {/* HERO */}
        <div className="text-center">
          <h1 className="text-3xl md:text-5xl font-bold text-[#ffdd59] mb-4"
            style={{ textShadow: '0 0 40px rgba(255,221,89,0.5)' }}>
            Space Debris Awareness
          </h1>
          <p className="text-gray-400 max-w-3xl mx-auto text-sm md:text-base leading-relaxed">
            Space debris refers to human-made objects in orbit that no longer serve a purpose — including defunct satellites, broken rocket parts, and collision fragments. Although invisible from Earth, this debris poses serious risks.
          </p>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Fragments < 1cm",  value: "130M+",        color: "#ef4444" },
            { label: "Objects 1–10cm",   value: "900K+",        color: "#f59e0b" },
            { label: "Objects > 10cm",   value: "36,000+",      color: "#ffdd59" },
            { label: "Collision Speed",  value: "28,000 km/h",  color: "#00E5FF" },
          ].map((s, i) => (
            <div key={i} style={{ backgroundColor: '#000000', border: `1px solid ${s.color}40`, boxShadow: `0 0 15px ${s.color}15`, borderRadius: '12px' }} className="p-4 text-center">
              <div className="text-lg md:text-2xl font-bold mb-1" style={{ color: s.color, textShadow: `0 0 10px ${s.color}60` }}>{s.value}</div>
              <div className="text-xs text-gray-400 uppercase">{s.label}</div>
            </div>
          ))}
        </div>

        {/* WHAT IS SPACE DEBRIS */}
        <div style={box} className="p-6 md:p-10">
          <h2 className="text-xl md:text-3xl font-bold text-[#ffdd59] mb-4">What is Space Debris?</h2>
          <div className="space-y-3 text-sm md:text-base text-gray-300 leading-relaxed">
            <p>Space debris includes any artificial object orbiting Earth that is no longer functional — ranging from large inactive satellites to tiny fragments created during explosions or collisions.</p>
            <p>Even very small debris pieces can be dangerous because they travel at speeds exceeding 28,000 km/h. At such speeds, even a paint-sized fragment can damage or destroy a spacecraft.</p>
          </div>
        </div>

        {/* WHY DANGEROUS */}
        <div style={{ backgroundColor: '#000000', border: '1px solid rgba(239,68,68,0.4)', boxShadow: '0 0 20px rgba(239,68,68,0.08)', borderRadius: '16px' }} className="p-6 md:p-10">
          <h2 className="text-xl md:text-3xl font-bold text-red-400 mb-4">Why Space Debris is Dangerous</h2>
          <div className="space-y-2 text-sm md:text-base text-gray-300">
            {[
              "Collisions at orbital speeds can completely destroy operational satellites",
              "Each collision creates thousands of additional fragments — worsening the problem",
              "Critical services (GPS, weather, internet) rely on satellites that can be damaged",
              "The Kessler Syndrome: a chain reaction that could make orbits unusable",
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-red-400 font-bold mt-0.5">!</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* KESSLER SYNDROME */}
        <div style={box} className="p-6 md:p-10">
          <h2 className="text-xl md:text-2xl font-bold text-[#ffdd59] mb-6">The Kessler Syndrome</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: "01", title: "Initial Collision",  desc: "Two objects collide, creating thousands of fragments", color: "#ef4444" },
              { step: "02", title: "Debris Multiplies",  desc: "Each fragment can collide with other objects in orbit", color: "#f59e0b" },
              { step: "03", title: "Cascade Effect",     desc: "Orbit becomes too hazardous — future missions impossible", color: "#ffdd59" },
            ].map(s => (
              <div key={s.step} style={{ backgroundColor: '#000000', border: `1px solid ${s.color}40`, boxShadow: `0 0 15px ${s.color}10`, borderRadius: '12px' }} className="p-4">
                <div className="text-2xl font-bold mb-2" style={{ color: s.color }}>{s.step}</div>
                <div className="text-sm font-bold text-white mb-1">{s.title}</div>
                <div className="text-xs text-gray-400 leading-relaxed">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* SOLUTIONS */}
        <div style={box} className="p-6 md:p-10">
          <h2 className="text-xl md:text-3xl font-bold text-[#ffdd59] mb-6">What Can Be Done?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { icon: "🛰", title: "Post-Mission Disposal",  desc: "Design satellites to deorbit within 25 years (25-year rule)" },
              { icon: "🤖", title: "Active Debris Removal",  desc: "Develop technologies to capture and remove existing debris" },
              { icon: "📡", title: "Better Tracking",         desc: "Improve global monitoring to detect smaller debris objects" },
              { icon: "🌍", title: "International Policy",   desc: "Encourage cooperation and enforce sustainable space practices" },
            ].map((s, i) => (
              <div key={i} style={{ backgroundColor: '#000000', border: '1px solid rgba(255,221,89,0.15)', borderRadius: '12px' }} className="p-4 flex gap-4 items-start">
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <div className="text-sm font-bold text-[#ffdd59] mb-1">{s.title}</div>
                  <div className="text-xs text-gray-400 leading-relaxed">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* KEY TAKEAWAY */}
        <div style={{ backgroundColor: '#000000', border: '1px solid #ffdd59', boxShadow: '0 0 50px rgba(255,221,89,0.2)', borderRadius: '16px' }} className="p-6 md:p-10 text-center">
          <h3 className="text-lg md:text-2xl font-bold text-[#ffdd59] mb-3">Key Takeaway</h3>
          <p className="text-gray-300 text-sm md:text-base leading-relaxed max-w-3xl mx-auto">
            Space debris is a growing global problem. Without action, the cascade effect of collisions could make Earth's orbit unusable for future generations. Awareness, mitigation, and international cooperation are essential.
          </p>
        </div>

        {/* BACK */}
        <div className="text-center">
          <button onClick={() => navigate("/awareness")}
            style={{ border: '1px solid #ffdd59', boxShadow: '0 0 20px rgba(255,221,89,0.3)' }}
            className="bg-black text-[#ffdd59] px-8 py-3 rounded-lg hover:bg-[#ffdd59] hover:text-black transition-all text-xs uppercase font-bold">
            ← Back to Awareness
          </button>
        </div>

      </div>
    </div>
  );
}