import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="relative bg-black pt-16 pb-8 border-t border-white/10 text-white">

      {/* Top divider */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

      <div className="max-w-[1300px] mx-auto px-8 grid md:grid-cols-3 gap-12 text-white">

        {/* LOGO + TAGLINE */}
        <div className="space-y-4">
          <h2 className="text-2xl md:text-3xl font-bold tracking-wide text-white">
            🛰 SPACE DEBRIS TRACKER
          </h2>

          <p className="text-sm leading-relaxed max-w-xs text-white">
            Advanced orbital monitoring and AI-powered collision prediction
            for safer space operations.
          </p>
        </div>

        {/* ABOUT */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">About Us</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/privacy-policy" className="text-white hover:opacity-70 transition">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms-of-use" className="text-white hover:opacity-70 transition">
                Terms of Use
              </Link>
            </li>
          </ul>
        </div>

        {/* SITE SETTINGS */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white">Site Settings</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/privacy-settings" className="text-white hover:opacity-70 transition">
                Change Privacy Settings
              </Link>
            </li>
            <li>
              <Link to="/privacy-history" className="text-white hover:opacity-70 transition">
                Privacy Settings History
              </Link>
            </li>
            <li>
              <Link to="/vulnerability-disclosure" className="text-white hover:opacity-70 transition">
                Vulnerability Disclosure
              </Link>
            </li>
            <li>
              <Link to="/security" className="text-white hover:opacity-70 transition">
                Security
              </Link>
            </li>
          </ul>
        </div>

      </div>

      {/* Bottom strip */}
      <div className="mt-10 pt-4 border-t border-white/10 text-center text-xs text-white/70">
        © 2025 Space Debris Tracker · For research & educational use
      </div>
    </footer>
  );
};
