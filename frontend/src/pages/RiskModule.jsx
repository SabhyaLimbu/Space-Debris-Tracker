import { useNavigate } from "react-router-dom";

const box = {
  backgroundColor: '#000000',
  border: '1px solid rgba(255,221,89,0.3)',
  boxShadow: '0 0 20px rgba(255,221,89,0.08)',
  borderRadius: '16px',
};

export default function RiskModule() {
  const navigate = useNavigate();

  return (
    <div style={{ backgroundColor: '#000000', minHeight: '100vh' }} className="text-white font-['Orbitron',sans-serif]">
      <div className="px-4 md:px-10 lg:px-20 py-10 md:py-14 max-w-6xl mx-auto space-y-8 md:space-y-12">

        {/* HERO */}
        <div className="text-center">
          <h1 className="text-3xl md:text-5xl font-bold text-[#ffdd59] mb-4"
            style={{ textShadow: '0 0 40px rgba(255,221,89,0.5)' }}>
            Collision & Risk Alerts
          </h1>
          <p className="text-gray-400 max-w-3xl mx-auto text-sm md:text-base leading-relaxed">
            Collision and risk alerts are warnings generated when two space objects are predicted to pass dangerously close in orbit. These alerts help operators take preventive action before a collision occurs.
          </p>
        </div>

        {/* ML MODEL STATS */}
        <div style={box} className="p-6 md:p-8">
          <h2 className="text-sm font-bold text-[#ffdd59] uppercase tracking-wider mb-4">This Project's AI Detection System</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Events Analyzed",  value: "24,484",  color: "#ffdd59" },
              { label: "Model Accuracy",   value: "97.16%",  color: "#00E5FF" },
              { label: "ROC-AUC Score",    value: "94.84%",  color: "#10b981" },
              { label: "PC Threshold",     value: "1×10⁻⁴",  color: "#f59e0b" },
            ].map((s, i) => (
              <div key={i} style={{ backgroundColor: '#000000', border: `1px solid ${s.color}30`, borderRadius: '12px' }} className="p-4 text-center">
                <div className="text-lg md:text-2xl font-bold mb-1" style={{ color: s.color }}>{s.value}</div>
                <div className="text-xs text-gray-400 uppercase">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* WHAT IS COLLISION RISK */}
        <div style={box} className="p-6 md:p-10">
          <h2 className="text-xl md:text-3xl font-bold text-[#ffdd59] mb-4">What is a Collision Risk?</h2>
          <div className="space-y-3 text-sm md:text-base text-gray-300 leading-relaxed">
            <p>A collision risk occurs when two objects in orbit — such as a satellite and a piece of debris — are predicted to come within a small distance of each other.</p>
            <p>Because space objects travel at extremely high speeds, even a small separation distance can be dangerous. The probability of collision (Pc) is used to quantify this risk and trigger alerts.</p>
          </div>
        </div>

        {/* HOW RISK IS PREDICTED */}
        <div style={box} className="p-6 md:p-10">
          <h2 className="text-xl md:text-2xl font-bold text-[#ffdd59] mb-6">How Risk is Predicted in This Project</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { title: "Logistic Regression", desc: "97.16% accuracy — fast binary classification of HIGH / MEDIUM / LOW risk", color: "#00E5FF" },
              { title: "Linear Regression",   desc: "Continuous risk score for fine-grained probability estimation (R²=0.218)", color: "#FFD700" },
              { title: "LLM Classifier",      desc: "88% F1 score — best balanced detection of rare high-risk collision events", color: "#9B59B6" },
            ].map((m, i) => (
              <div key={i} style={{ backgroundColor: '#000000', border: `1px solid ${m.color}30`, boxShadow: `0 0 12px ${m.color}10`, borderRadius: '12px' }} className="p-4">
                <div className="text-sm font-bold mb-2" style={{ color: m.color }}>{m.title}</div>
                <div className="text-xs text-gray-400 leading-relaxed">{m.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* WHY DANGEROUS */}
        <div style={{ backgroundColor: '#000000', border: '1px solid rgba(239,68,68,0.4)', boxShadow: '0 0 20px rgba(239,68,68,0.08)', borderRadius: '16px' }} className="p-6 md:p-10">
          <h2 className="text-xl md:text-3xl font-bold text-red-400 mb-4">Why Close Approaches Are Dangerous</h2>
          <div className="space-y-2 text-sm md:text-base text-gray-300">
            {[
              "High-speed collisions can destroy operational satellites instantly",
              "Impacts create thousands of new debris fragments — worsening future risk",
              "Critical services like GPS, weather, and internet can be disrupted",
              "A single collision can make entire orbital regions hazardous for decades",
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-red-400 font-bold mt-0.5">!</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* WHAT HAPPENS WHEN RISK IS HIGH */}
        <div style={box} className="p-6 md:p-10">
          <h2 className="text-xl md:text-2xl font-bold text-[#ffdd59] mb-6">What Happens When Risk is High?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: "01", title: "Alert Generated", desc: "System detects Pc > 1×10⁻⁴ and flags the conjunction event", color: "#ef4444" },
              { step: "02", title: "Decision Made",   desc: "Operators review the alert and decide whether to maneuver", color: "#f59e0b" },
              { step: "03", title: "CAM Executed",    desc: "A small Δv burn adjusts the orbit to a safer trajectory", color: "#10b981" },
            ].map(s => (
              <div key={s.step} style={{ backgroundColor: '#000000', border: `1px solid ${s.color}40`, boxShadow: `0 0 15px ${s.color}10`, borderRadius: '12px' }} className="p-4">
                <div className="text-2xl font-bold mb-2" style={{ color: s.color }}>{s.step}</div>
                <div className="text-sm font-bold text-white mb-1">{s.title}</div>
                <div className="text-xs text-gray-400">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* KEY TAKEAWAY */}
        <div style={{ backgroundColor: '#000000', border: '1px solid #ffdd59', boxShadow: '0 0 50px rgba(255,221,89,0.2)', borderRadius: '16px' }} className="p-6 md:p-10 text-center">
          <h3 className="text-lg md:text-2xl font-bold text-[#ffdd59] mb-3">Key Takeaway</h3>
          <p className="text-gray-300 text-sm md:text-base leading-relaxed max-w-3xl mx-auto">
            Collision risk alerts provide early warnings that help prevent satellite impacts. By predicting close approaches using AI and taking preventive action, space operators can reduce debris creation and keep Earth's orbit safer for future missions.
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