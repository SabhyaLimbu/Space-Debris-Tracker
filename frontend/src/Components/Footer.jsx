import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="relative bg-black border-t border-white/10 overflow-hidden">

      {/* Top subtle glow */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#ffdd59]/30 to-transparent" />

      <div className="max-w-[1600px] w-[95%] mx-auto pt-10 pb-5">

        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6 items-start">

          {/* LEFT BRAND */}
          <div className="space-y-4">

            <div className="space-y-3">

              <h2 className="text-3xl md:text-[22px] font-extrabold tracking-[-0.04em] leading-[0.98] text-white">
                SPACE DEBRIS
                <br />
                <span className="text-[#ffdd59]">
                  TRACKER
                </span>
              </h2>

              <p className="text-zinc-400 text-sm leading-8 max-w-[340px]">
                Advanced orbital monitoring and AI-powered
                collision prediction for safer space
                operations.
              </p>
            </div>
          </div>

          {/* ABOUT */}
          <div className="space-y-5">

            <h3 className="text-[#ffdd59] text-lg font-semibold">
              About Us
            </h3>

            <ul className="space-y-4 text-sm">

              <li>
                <Link
                  to="/careers"
                  className="text-zinc-400 hover:text-[#ffdd59] transition-colors duration-300"
                >
                  Careers
                </Link>
              </li>

              <li>
                <Link
                  to="/privacy-policy"
                  className="text-zinc-400 hover:text-[#ffdd59] transition-colors duration-300"
                >
                  Privacy Policy
                </Link>
              </li>

              <li>
                <Link
                  to="/terms-of-use"
                  className="text-zinc-400 hover:text-[#ffdd59] transition-colors duration-300"
                >
                  Terms of Use
                </Link>
              </li>

            </ul>
          </div>

          {/* SETTINGS */}
          <div className="space-y-5">

            <h3 className="text-[#ffdd59] text-lg font-semibold">
              Site Settings
            </h3>

            <ul className="space-y-4 text-sm">

              <li>
                <Link
                  to="/privacy-settings"
                  className="text-zinc-400 hover:text-[#ffdd59] transition-colors duration-300"
                >
                  Change Privacy Settings
                </Link>
              </li>

              <li>
                <Link
                  to="/privacy-history"
                  className="text-zinc-400 hover:text-[#ffdd59] transition-colors duration-300"
                >
                  Privacy Settings History
                </Link>
              </li>

              <li>
                <Link
                  to="/revoke-consents"
                  className="text-zinc-400 hover:text-[#ffdd59] transition-colors duration-300"
                >
                  Revoke Consents
                </Link>
              </li>

              <li>
                <Link
                  to="/vulnerability-disclosure"
                  className="text-zinc-400 hover:text-[#ffdd59] transition-colors duration-300"
                >
                  Vulnerability Disclosure
                </Link>
              </li>

            </ul>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="mt-8 pt-4 border-t border-white/5 flex flex-col md:flex-row md:justify-between items-center gap-3">

          <p className="text-xs tracking-wide text-zinc-500 text-center">
            © 2025 Space Debris Tracker
          </p>

          <p className="text-xs tracking-wide text-zinc-500 text-center">
            Research & Educational Platform
          </p>

        </div>
      </div>
    </footer>
  );
};