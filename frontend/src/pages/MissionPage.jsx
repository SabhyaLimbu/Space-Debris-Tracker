import { useNavigate } from "react-router-dom";

export default function MissionPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0b1220] text-white px-6 md:px-20 py-12 relative overflow-hidden">

      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-yellow-400/10 blur-3xl rounded-full"></div>
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-blue-500/10 blur-3xl rounded-full"></div>

      {/* Hero */}
      <div className="text-center mb-16 relative z-10">
        <h1 className="text-5xl font-bold text-yellow-400 mb-6 drop-shadow-[0_0_12px_rgba(255,204,0,0.6)]">
          Our Mission
        </h1>
        <p className="text-lg max-w-3xl mx-auto">
          Promoting awareness and sustainable space practices by making space debris data more accessible, understandable, and interactive.
        </p>
      </div>

      {/* Mission Section */}
      <div className="max-w-5xl mx-auto mb-20 relative z-10">
        <h2 className="text-3xl text-yellow-400 font-semibold mb-6">What Drives This Project</h2>
        <p className="text-lg mb-4">
          As space becomes increasingly crowded with satellites and debris, the risk of collisions continues to grow. However, understanding these risks is often limited to complex and inaccessible systems.
        </p>
        <p className="text-lg mb-4">
          This project aims to simplify that complexity by providing a dataset-driven platform where users can explore orbital behavior, visualize debris distribution, and analyze potential collision risks through interactive tools.
        </p>
        <p className="text-lg">
          By combining visualization and predictive modeling, the platform helps users better understand space debris challenges and encourages informed, responsible approaches to space sustainability.
        </p>
      </div>

      {/* Vision Section */}
      <div className="max-w-5xl mx-auto mb-20 relative z-10">
        <h2 className="text-3xl text-yellow-400 font-semibold mb-6">Our Vision</h2>
        <p className="text-lg mb-4">
         We envision a future where space activities are guided by awareness, responsibility, and sustainability.
        </p>
        <p className="text-lg mb-4">
          By integrating education, data science, and interactive visualization, this project bridges the gap between technical research and public understanding—making space debris knowledge more accessible to students, researchers, and educators.
        </p>
        <p className="text-lg">
          Our goal is to inspire the next generation of researchers, engineers, and policymakers to protect Earth’s orbit and ensure that space remains accessible for future missions.
        </p>
      </div>

      {/* Core Purpose Highlight Box */}
      <div className="max-w-4xl mx-auto bg-[#111a2e]/80 border border-yellow-400 rounded-2xl p-8 text-center mb-12
                      shadow-[0_0_50px_rgba(255,204,0,0.3)] relative overflow-hidden z-10">
        <div className="absolute inset-0 bg-yellow-400/5 blur-2xl"></div>
        <h3 className="text-2xl text-yellow-400 font-semibold mb-3 relative z-10">Why This Matters</h3>
        <p className="text-lg relative z-10">
         Space-based systems play a critical role in communication, navigation, climate monitoring, and disaster management. The increasing presence of debris threatens these essential services.
         Improving awareness and understanding of orbital risks is a key step toward protecting Earth’s orbital environment and ensuring the long-term sustainability of space activities.
        </p>
      </div>

      {/* Back Button */}
      <div className="flex justify-center relative z-10">
        <button
          onClick={() => navigate("/")}
          className="px-8 py-3 bg-[#111a2e]/80 border border-yellow-400 text-yellow-400 rounded-lg
                     shadow-[0_0_30px_rgba(255,204,0,0.3)]
                     hover:shadow-[0_0_60px_rgba(255,204,0,0.6)]
                     hover:bg-yellow-400 hover:text-black
                     transition duration-300"
        >
          ← Back to Home
        </button>
      </div>

    </div>
  );
}
