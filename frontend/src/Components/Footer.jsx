import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="relative bg-[#050505] border-t border-white/5 overflow-hidden">

      {/* Cinematic Glow */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.03),transparent_60%)] pointer-events-none" />

      <div className="max-w-[1600px] w-[92%] mx-auto pt-24 pb-10 relative z-10">

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-20 md:gap-28 items-start">

          {/* Brand */}
          <div className="space-y-6">
            <div className="space-y-5">
              <h2 className="text-5xl md:text-[42px] font-light tracking-[-0.05em] leading-[0.9] text-white font-['Cormorant_Garamond']">
                SPACE DEBRIS
                <br />
                <span className="text-white/42 italic">
                  TRACKER
                </span>
              </h2>
              <p className="text-white/45 text-[15px] leading-[2.1] max-w-[420px] font-['Jost'] font-light">
                Advanced orbital monitoring and AI-powered collision prediction designed for safer orbital operations, debris awareness, and space sustainability research.
              </p>
            </div>
          </div>

          {/* Platform */}
          <div className="space-y-7">
            <h3 className="text-[13px] tracking-[0.28em] uppercase text-white/28 font-light font-['Jost']">
              Platform
            </h3>
            <ul className="space-y-5 text-sm font-['Jost']">
              <li>
                <Link to="/awareness" style={{ color: "#9ca3af" }}
                  className="hover:text-white transition-all duration-300">
                  Awareness Module
                </Link>
              </li>
              <li>
                <Link to="/mission" style={{ color: "#9ca3af" }}
                  className="hover:text-white transition-all duration-300">
                  Mission & Research
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" style={{ color: "#9ca3af" }}
                  className="hover:text-white transition-all duration-300">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-of-use" style={{ color: "#9ca3af" }}
                  className="hover:text-white transition-all duration-300">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>

          {/* Settings */}
          <div className="space-y-7">
            <h3 className="text-[13px] tracking-[0.28em] uppercase text-white/28 font-light font-['Jost']">
              Site Settings
            </h3>
            <ul className="space-y-5 text-sm font-['Jost']">
              <li>
                <Link to="/privacy-settings" style={{ color: "#9ca3af" }}
                  className="hover:text-white transition-all duration-300">
                  Change Privacy Settings
                </Link>
              </li>
              <li>
                <Link to="/privacy-history" style={{ color: "#9ca3af" }}
                  className="hover:text-white transition-all duration-300">
                  Privacy Settings History
                </Link>
              </li>
              <li>
                <Link to="/revoke-consents" style={{ color: "#9ca3af" }}
                  className="hover:text-white transition-all duration-300">
                  Revoke Consents
                </Link>
              </li>
              <li>
                <Link to="/vulnerability-disclosure" style={{ color: "#9ca3af" }}
                  className="hover:text-white transition-all duration-300">
                  Vulnerability Disclosure
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom */}
        <div className="mt-16 pt-6 border-t border-white/5 flex flex-col md:flex-row md:justify-between items-center gap-4">
          <p className="text-[11px] tracking-[0.18em] uppercase text-white/25 text-center mx-auto font-['Jost'] font-light">
            © 2025 Space Debris Tracker · Research & Educational Platform
          </p>
        </div>

      </div>
    </footer>
  );
};