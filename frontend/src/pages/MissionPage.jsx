import { useNavigate } from "react-router-dom";

export default function MissionPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">

      {/* Background Atmosphere */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[900px] h-[900px] bg-white/[0.025] blur-3xl rounded-full" />
        <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.8) 0.7px, transparent 0.7px)", backgroundSize: "140px 140px" }} />
      </div>

      {/* Top Border */}
      <div className="absolute top-0 left-0 w-full h-px bg-white/10" />

      {/* Main Content */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-8 md:px-20 py-32">

        {/* Hero */}
        <div className="text-center mb-32">

          <div className="w-8 h-px bg-white/20 mx-auto mb-6" />

          <p className="text-[10px] tracking-[0.32em] uppercase text-white/30 font-light mb-8 font-['Jost']">
            Mission & Research
          </p>

          <h1 className="text-[clamp(64px,8vw,120px)] leading-[0.92] tracking-[-0.05em] text-white font-light font-['Cormorant_Garamond'] mb-10">
            Safeguarding
            <br />
            Earth’s Orbital
            <br />
            <span className="italic text-white/55">
              Environment
            </span>
          </h1>

          <p className="max-w-[760px] mx-auto text-white/48 text-[16px] leading-[2.1] font-light font-['Jost']">
            Promoting orbital awareness and sustainable space practices through accessible visualization, AI-assisted analysis, and interactive exploration of space debris environments.
          </p>

        </div>

        {/* Mission Section */}
        <div className="grid md:grid-cols-2 gap-20 items-start mb-36">

          <div>
            <div className="w-8 h-px bg-white/20 mb-6" />

            <p className="text-[10px] tracking-[0.32em] uppercase text-white/30 font-light mb-8 font-['Jost']">
              Core Purpose
            </p>

            <h2 className="text-[clamp(40px,5vw,72px)] leading-[1] tracking-[-0.04em] text-white font-light font-['Cormorant_Garamond']">
              What Drives
              <br />
              <span className="italic text-white/55">
                This Project
              </span>
            </h2>
          </div>

          <div className="space-y-8 text-white/48 text-[15px] leading-[2.15] font-light font-['Jost']">
            <p>
              As Earth’s orbital environment becomes increasingly crowded with satellites and debris, the probability of collisions continues to rise. Yet understanding these risks often remains limited to inaccessible technical systems.
            </p>

            <p>
              This platform simplifies that complexity through dataset-driven exploration tools that allow users to visualize orbital behavior, understand debris distribution, and examine potential collision risks in an interactive environment.
            </p>

            <p>
              By combining cinematic visualization with predictive AI analysis, the project encourages deeper awareness of orbital sustainability challenges while making space research more accessible to broader audiences.
            </p>
          </div>

        </div>

        {/* Vision Section */}
        <div className="grid md:grid-cols-2 gap-20 items-start mb-36">

          <div>
            <div className="w-8 h-px bg-white/20 mb-6" />

            <p className="text-[10px] tracking-[0.32em] uppercase text-white/30 font-light mb-8 font-['Jost']">
              Future Vision
            </p>

            <h2 className="text-[clamp(40px,5vw,72px)] leading-[1] tracking-[-0.04em] text-white font-light font-['Cormorant_Garamond']">
              Building a More
              <br />
              <span className="italic text-white/55">
                Sustainable Orbit
              </span>
            </h2>
          </div>

          <div className="space-y-8 text-white/48 text-[15px] leading-[2.15] font-light font-['Jost']">
            <p>
              We envision a future where orbital activities are guided by awareness, responsibility, and long-term sustainability rather than short-term expansion alone.
            </p>

            <p>
              Through the integration of education, interactive visualization, and AI-assisted analysis, this project bridges the gap between technical aerospace research and public understanding.
            </p>

            <p>
              Our goal is to inspire students, researchers, engineers, and policymakers to contribute toward preserving Earth’s orbital environment for future generations and future missions.
            </p>
          </div>

        </div>

        {/* Highlight Section */}
        <div className="relative border border-white/8 bg-white/[0.015] backdrop-blur-sm rounded-[36px] p-12 md:p-20 overflow-hidden mb-32">

          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.04),transparent_70%)] pointer-events-none" />

          <div className="relative z-10 text-center max-w-[900px] mx-auto">

            <div className="w-8 h-px bg-white/20 mx-auto mb-6" />

            <p className="text-[10px] tracking-[0.32em] uppercase text-white/30 font-light mb-8 font-['Jost']">
              Why It Matters
            </p>

            <h3 className="text-[clamp(42px,5vw,76px)] leading-[1.02] tracking-[-0.04em] text-white font-light font-['Cormorant_Garamond'] mb-10">
              Protecting the
              <br />
              <span className="italic text-white/55">
                Future of Space
              </span>
            </h3>

            <p className="text-white/50 text-[16px] leading-[2.1] font-light font-['Jost']">
              Space-based infrastructure powers communication, navigation, climate monitoring, research, and disaster response systems across the planet. As debris accumulation continues to grow, protecting orbital pathways becomes increasingly essential for the sustainability of future missions and technologies.
            </p>

          </div>
        </div>

        {/* Back Button */}
        <div className="flex justify-center">

          <button
            onClick={() => navigate("/")}
            className="px-12 py-4 border border-white/10 text-white/72 hover:text-white hover:border-white/20 bg-white/[0.015] hover:bg-white/[0.03] transition-all duration-500 tracking-[0.22em] uppercase text-[11px] font-light font-['Jost']"
          >
            ← Back to Home
          </button>

        </div>

      </div>
    </div>
  );
}