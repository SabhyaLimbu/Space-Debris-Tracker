import { useNavigate } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const box = {
  backgroundColor: '#000000',
  border: '1px solid rgba(255,221,89,0.3)',
  boxShadow: '0 0 20px rgba(255,221,89,0.08)',
  borderRadius: '16px',
};

export default function MonitoringModule() {
  const navigate = useNavigate();

  const debrisGrowthData = [
    { year: "2000", count: 8500 },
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

  return (
    <div style={{ backgroundColor: '#000000', minHeight: '100vh' }} className="text-white font-['Orbitron',sans-serif]">
      <div className="px-4 md:px-10 lg:px-20 py-10 md:py-14 max-w-6xl mx-auto space-y-8 md:space-y-12">

        {/* HERO */}
        <div className="text-center">
          <h1 className="text-3xl md:text-5xl font-bold text-[#ffdd59] mb-4"
            style={{ textShadow: '0 0 40px rgba(255,221,89,0.5)' }}>
            Orbital Traffic Monitoring
          </h1>
          <p className="text-gray-400 max-w-3xl mx-auto text-sm md:text-base leading-relaxed">
            Orbital traffic monitoring means keeping track of all satellites and debris moving around Earth to prevent dangerous collisions. As space becomes more crowded, monitoring movement in orbit helps protect the satellites that support life on Earth.
          </p>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {[
            { title: "Active Satellites", value: "14,500+",      desc: "Operational spacecraft in orbit" },
            { title: "Tracked Debris",    value: "30,000+",       desc: "Large objects monitored globally" },
            { title: "Orbital Speed",     value: "~28,000 km/h", desc: "Typical speed in Low Earth Orbit" },
          ].map((s, i) => (
            <div key={i} style={box} className="p-6 text-center">
              <div className="text-2xl md:text-3xl font-bold text-[#ffdd59] mb-2"
                style={{ textShadow: '0 0 15px rgba(255,221,89,0.5)' }}>{s.value}</div>
              <div className="text-sm font-bold text-white mb-1">{s.title}</div>
              <div className="text-xs text-gray-400">{s.desc}</div>
            </div>
          ))}
        </div>

        {/* WHAT IS ORBITAL TRAFFIC */}
        <div style={box} className="p-6 md:p-10">
          <h2 className="text-xl md:text-3xl font-bold text-[#ffdd59] mb-4">What is Orbital Traffic?</h2>
          <div className="space-y-3 text-sm md:text-base text-gray-300 leading-relaxed">
            <p>Space around Earth is filled with moving objects — including working satellites, inactive spacecraft, and small debris fragments traveling at extremely high speeds.</p>
            <p>Orbital traffic includes both active satellites that provide essential services and inactive objects that no longer function but still remain in orbit.</p>
            <p>Even small fragments, sometimes no larger than a paint chip, can cause serious damage due to the extreme speeds at which they travel.</p>
          </div>
        </div>

        {/* DEBRIS GROWTH CHART */}
        <div style={box} className="p-6 md:p-10">
          <h2 className="text-xl md:text-2xl font-bold text-[#ffdd59] mb-6">Tracked Object Growth (2000–2024)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={debrisGrowthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
              <XAxis dataKey="year" stroke="#444" style={{ fontSize: 10 }} />
              <YAxis stroke="#444" style={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #ffdd59' }} />
              <Line type="monotone" dataKey="count" stroke="#ffdd59" strokeWidth={2.5} dot={false} name="Tracked Objects" />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-3 text-right text-xs text-[#ffdd59] font-bold">+288% Growth since 2000</div>
        </div>

        {/* WHY IT MATTERS */}
        <div style={box} className="p-6 md:p-10">
          <h2 className="text-xl md:text-3xl font-bold text-[#ffdd59] mb-4">Why This Matters to People on Earth</h2>
          <div className="space-y-2 text-sm md:text-base text-gray-300">
            {[
              "Satellite collisions can disrupt GPS and navigation systems",
              "Damage to satellites can affect weather forecasting and disaster monitoring",
              "Communication satellites power global internet, TV, and connectivity",
              "More debris today makes future space missions more dangerous",
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-[#ffdd59] mt-0.5 font-bold">•</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* KEY TAKEAWAY */}
        <div style={{ backgroundColor: '#000000', border: '1px solid #ffdd59', boxShadow: '0 0 50px rgba(255,221,89,0.2)', borderRadius: '16px' }} className="p-6 md:p-10 text-center">
          <h3 className="text-lg md:text-2xl font-bold text-[#ffdd59] mb-3">Key Takeaway</h3>
          <p className="text-gray-300 text-sm md:text-base leading-relaxed max-w-3xl mx-auto">
            Space around Earth is becoming increasingly crowded. Monitoring orbital traffic helps prevent satellite collisions and protects the space systems that modern life depends on every day.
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