import { useState, useEffect } from "react";

const DEFAULTS = {
  darkMode:       true,
  fontSize:       "md",
  fontStyle:      "jost",
  reduceMotion:   false,
  highContrast:   false,
  colorblindMode: false,
  simpleView:     false,
};

export function useAccessibility() {
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem("a11y_prefs");
      return saved ? { ...DEFAULTS, ...JSON.parse(saved) } : DEFAULTS;
    } catch { return DEFAULTS; }
  });

  // Save to localStorage
  useEffect(() => {
    try { localStorage.setItem("a11y_prefs", JSON.stringify(prefs)); } catch {}
  }, [prefs]);

  // Apply all changes whenever prefs change
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    // ── FONT SIZE ──
    const sizes = { sm: "13px", md: "16px", lg: "19px", xl: "23px" };
    html.style.fontSize = sizes[prefs.fontSize];

    // ── FONT FAMILY ──
    const fonts = {
      jost:     "'Jost', sans-serif",
      georgia:  "Georgia, serif",
      orbitron: "'Orbitron', sans-serif",
    };
    body.style.fontFamily = fonts[prefs.fontStyle];

    // ── DARK / LIGHT MODE ──
    if (!prefs.darkMode) {
      body.style.backgroundColor = "#f0ece4";
      body.style.color = "rgba(20,16,10,0.9)";
      body.style.filter = "";

      // inject a style tag for light mode
      let tag = document.getElementById("a11y-light");
      if (!tag) {
        tag = document.createElement("style");
        tag.id = "a11y-light";
        document.head.appendChild(tag);
      }
      tag.textContent = `
        /* Force entire page background */
        html, body {
          background-color: #f0ece4 !important;
          color: #1a1410 !important;
        }

        /* Every div that could be a page/panel */
        div, section, main, aside {
          background-color: transparent !important;
        }

        /* Root app container */
        #root, #root > div {
          background-color: #f0ece4 !important;
        }

        /* Cards and surface panels */
        [style*="background-color: rgba(255, 255, 255, 0.02"],
        [style*="background-color: rgba(8, 6, 4"] {
          background-color: rgba(0,0,0,0.05) !important;
          border-color: rgba(0,0,0,0.12) !important;
        }

        /* All text dark */
        * { color: #1a1410 !important; }

        /* Keep navbar dark */
        nav, nav * {
          background-color: rgba(10,8,5,0.97) !important;
          color: rgba(255,255,255,0.7) !important;
        }

        /* Keep gold */
        [style*="color: #c9a84c"],
        [style*="color: #e8b84b"] {
          color: #c9a84c !important;
        }

        /* Keep risk colors */
        [style*="color: #ef4444"] { color: #ef4444 !important; }
        [style*="color: #f59e0b"] { color: #d97706 !important; }
        [style*="color: #22c55e"] { color: #16a34a !important; }
      `;
    } else {
      body.style.backgroundColor = "#000";
      body.style.color = "";
      const tag = document.getElementById("a11y-light");
      if (tag) tag.textContent = "";
    }

    // ── HIGH CONTRAST ──
    let hcTag = document.getElementById("a11y-hc");
    if (!hcTag) {
      hcTag = document.createElement("style");
      hcTag.id = "a11y-hc";
      document.head.appendChild(hcTag);
    }
    if (prefs.highContrast) {
      hcTag.textContent = `
        body * { border-color: rgba(255,255,255,0.5) !important; }
        p, span, div, td, th, label { color: #ffffff !important; }
        button { outline: 1px solid rgba(255,255,255,0.35) !important; }
      `;
    } else {
      hcTag.textContent = "";
    }

    // ── REDUCE MOTION ──
    let rmTag = document.getElementById("a11y-rm");
    if (!rmTag) {
      rmTag = document.createElement("style");
      rmTag.id = "a11y-rm";
      document.head.appendChild(rmTag);
    }
    if (prefs.reduceMotion) {
      rmTag.textContent = `
        *, *::before, *::after {
          animation: none !important;
          animation-duration: 0.001ms !important;
          transition: none !important;
          transition-duration: 0.001ms !important;
        }
      `;
    } else {
      rmTag.textContent = "";
    }

    // ── FOCUS RING — always ──
    let frTag = document.getElementById("a11y-focus");
    if (!frTag) {
      frTag = document.createElement("style");
      frTag.id = "a11y-focus";
      document.head.appendChild(frTag);
      frTag.textContent = `
        *:focus-visible {
          outline: 2px solid #c9a84c !important;
          outline-offset: 3px !important;
        }
        .a11y-skip {
          position: fixed; top: -50px; left: 16px;
          z-index: 99999; background: #c9a84c; color: #000;
          padding: 10px 20px; font-size: 13px; font-weight: 500;
          text-decoration: none; transition: top 0.2s;
          font-family: 'Jost', sans-serif; letter-spacing: 0.1em;
        }
        .a11y-skip:focus { top: 12px; }
      `;
    }

  }, [prefs]);

  const update = (key, value) => setPrefs(p => ({ ...p, [key]: value }));

  const reset = () => {
    setPrefs(DEFAULTS);
    // Clean up all injected tags
    ["a11y-light", "a11y-hc", "a11y-rm"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = "";
    });
    document.body.style.fontSize = "";
    document.body.style.fontFamily = "";
    document.body.style.backgroundColor = "";
    document.documentElement.style.fontSize = "";
  };

  return { prefs, update, reset };
}

export const SIMPLE_TERMS = {
  "Conjunction":           "Close Approach",
  "Collision Probability": "Chance of Collision",
  "TCA":                   "Closest Point",
  "Miss Distance":         "How Far Apart",
  "Pc":                    "Risk %",
  "LEO":                   "Low Orbit (160–2000km)",
  "MEO":                   "Mid Orbit (2000–35000km)",
  "GEO":                   "High Orbit (35000km)",
  "NORAD ID":              "Satellite ID",
  "Inclination":           "Orbit Tilt",
  "Apogee":                "Highest Point",
  "Perigee":               "Lowest Point",
};

export function simpleLabel(text, simpleView) {
  if (!simpleView) return text;
  return SIMPLE_TERMS[text] || text;
}

export const COLORBLIND_RISK = {
  HIGH:   { icon: "▲", label: "HIGH RISK",   color: "#ef4444" },
  MEDIUM: { icon: "◆", label: "MEDIUM RISK", color: "#f59e0b" },
  LOW:    { icon: "●", label: "LOW RISK",     color: "#00E5FF" },
};