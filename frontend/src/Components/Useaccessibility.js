import { useState, useEffect } from "react";

export const STORAGE_KEY = "a11y_prefs";

export const DEFAULTS = {
  darkMode:       true,
  fontSize:       "md",
  fontStyle:      "jost",
  reduceMotion:   false,
  highContrast:   false,
  colorblindMode: false,
  simpleView:     false,
};

const FONT_SIZES    = { sm:"13px", md:"16px", lg:"20px", xl:"24px" };
const FONT_FAMILIES = {
  jost:     "'Jost', sans-serif",
  georgia:  "Georgia, serif",
  orbitron: "'Orbitron', monospace",
};

export function loadPrefs() {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    return s ? { ...DEFAULTS, ...JSON.parse(s) } : { ...DEFAULTS };
  } catch { return { ...DEFAULTS }; }
}

export function savePrefs(p) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch {}
}

/* ─────────────────────────────────────────────
   INJECT GOOGLE FONTS
───────────────────────────────────────────── */
export function ensureFonts() {
  if (document.getElementById("a11y-google-fonts")) return;
  const link = document.createElement("link");
  link.id   = "a11y-google-fonts";
  link.rel  = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;700&family=Orbitron:wght@400;700&family=Cormorant+Garamond:wght@300;400&display=swap";
  document.head.appendChild(link);
}

/* ─────────────────────────────────────────────
   FONT SIZE
───────────────────────────────────────────── */
function applyFontSize(size) {
  const px = FONT_SIZES[size] || "16px";
  let st = document.getElementById("a11y-font-style");
  if (!st) {
    st = document.createElement("style");
    st.id = "a11y-font-style";
    document.head.appendChild(st);
  }
  // Only apply to page content, never to panel or nav
  st.textContent = `
    html { font-size: ${px} !important; }
    body:not([data-a11y-panel]):not([data-a11y-panel] *) { font-size: ${px} !important; }
    body :not([data-a11y-panel]):not([data-a11y-panel] *):not(nav):not(nav *) {
      font-size: ${px};
    }
    body h1:not([data-a11y-panel] *) { font-size: calc(${px} * 3.5) !important; }
    body h2:not([data-a11y-panel] *) { font-size: calc(${px} * 2.0) !important; }
    body h3:not([data-a11y-panel] *) { font-size: calc(${px} * 1.4) !important; }
    /* NEVER resize panel internals */
    [data-a11y-panel], [data-a11y-panel] * { font-size: revert !important; }
  `;
}

/* ─────────────────────────────────────────────
   LIGHT MODE  — ONLY affects page content
   Protected zones are HARDCODED dark always
───────────────────────────────────────────── */
function applyLightMode(lightOn) {
  let st = document.getElementById("a11y-light-style");

  if (!lightOn) {
    if (st) st.remove();
    document.documentElement.style.removeProperty("--page-bg");
    document.documentElement.style.removeProperty("--page-text");
    document.documentElement.setAttribute("data-theme", "dark");
    return;
  }

  document.documentElement.setAttribute("data-theme", "light");

  if (!st) {
    st = document.createElement("style");
    st.id = "a11y-light-style";
    document.head.appendChild(st);
  }

  st.textContent = `
    /* ═══════════════════════════════════════
       LIGHT MODE — PAGE LAYER ONLY
       ALL protected zones re-declared dark below
    ═══════════════════════════════════════ */

    html[data-theme="light"] body,
    html[data-theme="light"] #root {
      background-color: #f0ece4 !important;
      color: #1a1410 !important;
    }

    /* Generic page containers */
    html[data-theme="light"] body > div:not([data-a11y-panel]):not([id="a11y-panel"]),
    html[data-theme="light"] body section,
    html[data-theme="light"] body main,
    html[data-theme="light"] body article,
    html[data-theme="light"] body aside,
    html[data-theme="light"] body footer {
      background-color: #f0ece4 !important;
    }

    html[data-theme="light"] body p:not([data-a11y-panel] *),
    html[data-theme="light"] body li:not([data-a11y-panel] *),
    html[data-theme="light"] body td:not([data-a11y-panel] *),
    html[data-theme="light"] body th:not([data-a11y-panel] *),
    html[data-theme="light"] body em:not([data-a11y-panel] *),
    html[data-theme="light"] body strong:not([data-a11y-panel] *),
    html[data-theme="light"] body small:not([data-a11y-panel] *) {
      color: #1a1410 !important;
    }

    html[data-theme="light"] body h1:not([data-a11y-panel] *),
    html[data-theme="light"] body h2:not([data-a11y-panel] *),
    html[data-theme="light"] body h3:not([data-a11y-panel] *),
    html[data-theme="light"] body h4:not([data-a11y-panel] *),
    html[data-theme="light"] body h5:not([data-a11y-panel] *),
    html[data-theme="light"] body h6:not([data-a11y-panel] *) {
      color: #1a1410 !important;
    }

    /* Inputs */
    html[data-theme="light"] body input:not([data-a11y-panel] *),
    html[data-theme="light"] body textarea:not([data-a11y-panel] *),
    html[data-theme="light"] body select:not([data-a11y-panel] *) {
      background-color: rgba(0,0,0,0.06) !important;
      color: #1a1410 !important;
      border-color: rgba(0,0,0,0.18) !important;
    }

    /* Video */
    html[data-theme="light"] body video {
      opacity: 0.08 !important;
      filter: grayscale(1) brightness(0.3) !important;
    }

    /* ══════════════════════════════════════════
       ██ PROTECTED ZONES — ALWAYS DARK ██
       These selectors use maximum specificity
       and override EVERYTHING above them.
    ══════════════════════════════════════════ */

    /* --- NAVBAR --- */
    html[data-theme="light"] body nav,
    html[data-theme="light"] body nav *,
    html[data-theme="light"] body header,
    html[data-theme="light"] body header * {
      background-color: rgba(6,4,2,0.97) !important;
      color: rgba(255,255,255,0.75) !important;
    }

    /* --- FAB BUTTON --- */
    html[data-theme="light"] body #a11y-fab {
      background-color: rgba(4,3,2,0.95) !important;
      color: #e8b84b !important;
      border-color: rgba(201,168,76,0.30) !important;
    }
    html[data-theme="light"] body #a11y-fab[data-open="true"] {
      background-color: #c9a84c !important;
      color: #000 !important;
    }

    /* --- ACCESSIBILITY PANEL SHELL --- */
    html[data-theme="light"] #a11y-panel,
    html[data-theme="light"] [data-a11y-panel] {
      background-color: rgba(8,6,4,0.98) !important;
      color: rgba(255,255,255,0.88) !important;
      border-color: rgba(201,168,76,0.30) !important;
    }

    /* Every single element inside the panel */
    html[data-theme="light"] #a11y-panel *,
    html[data-theme="light"] [data-a11y-panel] * {
      background-color: transparent !important;
      color: rgba(255,255,255,0.88) !important;
    }

    /* Panel header sticky */
    html[data-theme="light"] #a11y-panel [data-panel-header],
    html[data-theme="light"] [data-a11y-panel] [data-panel-header] {
      background-color: rgba(8,6,4,0.98) !important;
    }

    /* Panel section labels */
    html[data-theme="light"] #a11y-panel [data-panel-sec],
    html[data-theme="light"] [data-a11y-panel] [data-panel-sec] {
      color: rgba(255,255,255,0.32) !important;
      background-color: transparent !important;
    }

    /* Panel gold text */
    html[data-theme="light"] #a11y-panel [data-gold],
    html[data-theme="light"] [data-a11y-panel] [data-gold] {
      color: #e8b84b !important;
      background-color: transparent !important;
    }

    /* Panel dim text */
    html[data-theme="light"] #a11y-panel [data-dim],
    html[data-theme="light"] [data-a11y-panel] [data-dim] {
      color: rgba(255,255,255,0.32) !important;
      background-color: transparent !important;
    }

    /* Panel mid text */
    html[data-theme="light"] #a11y-panel [data-mid],
    html[data-theme="light"] [data-a11y-panel] [data-mid] {
      color: rgba(255,255,255,0.55) !important;
      background-color: transparent !important;
    }

    /* Panel buttons */
    html[data-theme="light"] #a11y-panel button,
    html[data-theme="light"] [data-a11y-panel] button {
      background-color: rgba(255,255,255,0.03) !important;
      color: rgba(255,255,255,0.55) !important;
      border-color: rgba(255,255,255,0.10) !important;
    }

    /* Panel active/selected buttons */
    html[data-theme="light"] #a11y-panel button[aria-pressed="true"],
    html[data-theme="light"] [data-a11y-panel] button[aria-pressed="true"] {
      background-color: rgba(201,168,76,0.10) !important;
      color: #e8b84b !important;
      border-color: #c9a84c !important;
    }

    /* Panel reset button */
    html[data-theme="light"] #a11y-panel [data-reset-btn],
    html[data-theme="light"] [data-a11y-panel] [data-reset-btn] {
      background-color: transparent !important;
      color: rgba(255,255,255,0.32) !important;
      border-color: rgba(255,255,255,0.10) !important;
    }

    /* Toggle switch track */
    html[data-theme="light"] #a11y-panel [role="switch"],
    html[data-theme="light"] [data-a11y-panel] [role="switch"] {
      /* background set by inline styles via JS — leave alone */
    }

    /* Panel preview box */
    html[data-theme="light"] #a11y-panel [data-preview],
    html[data-theme="light"] [data-a11y-panel] [data-preview] {
      background-color: rgba(20,16,10,0.9) !important;
      color: rgba(255,255,255,0.92) !important;
    }

    /* Panel colorblind demo */
    html[data-theme="light"] #a11y-panel [data-cb-demo],
    html[data-theme="light"] [data-a11y-panel] [data-cb-demo] {
      background-color: rgba(20,16,10,0.9) !important;
    }

    /* Panel demo boxes */
    html[data-theme="light"] #a11y-panel [data-motion-demo],
    html[data-theme="light"] [data-a11y-panel] [data-motion-demo] {
      background-color: rgba(255,255,255,0.03) !important;
    }

    /* Status dot */
    html[data-theme="light"] #a11y-panel [data-status-dot],
    html[data-theme="light"] [data-a11y-panel] [data-status-dot] {
      background-color: #22c55e !important;
    }

    /* --- MODALS / DIALOGS --- */
    html[data-theme="light"] body [role="dialog"],
    html[data-theme="light"] body [role="dialog"] * {
      background-color: rgba(5,4,2,0.98) !important;
      color: rgba(255,255,255,0.88) !important;
    }

    /* --- RECHARTS TOOLTIPS --- */
    html[data-theme="light"] body .recharts-tooltip-wrapper,
    html[data-theme="light"] body .recharts-tooltip-wrapper * {
      background-color: #080604 !important;
      color: rgba(255,255,255,0.88) !important;
    }

    /* --- CANVAS / GLOBE --- */
    html[data-theme="light"] body canvas,
    html[data-theme="light"] body .cesium-widget,
    html[data-theme="light"] body .cesium-widget * {
      background-color: transparent !important;
    }
  `;
}

/* ─────────────────────────────────────────────
   HIGH CONTRAST — only page content
───────────────────────────────────────────── */
function applyHighContrast(on) {
  let st = document.getElementById("a11y-contrast-style");
  if (!on) { if (st) st.remove(); return; }
  if (!st) {
    st = document.createElement("style");
    st.id = "a11y-contrast-style";
    document.head.appendChild(st);
  }
  st.textContent = `
    html body :not([data-a11y-panel]):not([data-a11y-panel] *):not(#a11y-panel):not(#a11y-panel *):not(#a11y-fab) {
      filter: contrast(1.5) brightness(1.05);
    }
  `;
}

/* ─────────────────────────────────────────────
   REDUCE MOTION
───────────────────────────────────────────── */
function applyReduceMotion(on) {
  let st = document.getElementById("a11y-motion-style");
  if (!on) { if (st) st.remove(); return; }
  if (!st) {
    st = document.createElement("style");
    st.id = "a11y-motion-style";
    document.head.appendChild(st);
  }
  st.textContent = `
    *, *::before, *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
      scroll-behavior: auto !important;
    }
  `;
}

/* ─────────────────────────────────────────────
   FONT FAMILY — only page content
───────────────────────────────────────────── */
function applyFontFamily(style) {
  const family = FONT_FAMILIES[style] || FONT_FAMILIES.jost;
  let st = document.getElementById("a11y-fontfamily-style");
  if (!st) {
    st = document.createElement("style");
    st.id = "a11y-fontfamily-style";
    document.head.appendChild(st);
  }
  st.textContent = `
    html body :not([data-a11y-panel]):not([data-a11y-panel] *):not(#a11y-panel):not(#a11y-panel *) {
      font-family: ${family} !important;
    }
  `;
}

/* ─────────────────────────────────────────────
   MASTER APPLY
───────────────────────────────────────────── */
export function applyPrefs(prefs) {
  applyFontSize(prefs.fontSize);
  applyFontFamily(prefs.fontStyle);
  applyLightMode(!prefs.darkMode);
  applyHighContrast(prefs.highContrast);
  applyReduceMotion(prefs.reduceMotion);

  const h = document.documentElement;
  h.setAttribute("data-a11y-dark",         prefs.darkMode       ? "1" : "0");
  h.setAttribute("data-a11y-font-size",     prefs.fontSize);
  h.setAttribute("data-a11y-font-style",    prefs.fontStyle);
  h.setAttribute("data-a11y-reduce-motion", prefs.reduceMotion   ? "1" : "0");
  h.setAttribute("data-a11y-high-contrast", prefs.highContrast   ? "1" : "0");
  h.setAttribute("data-a11y-colorblind",    prefs.colorblindMode ? "1" : "0");
  h.setAttribute("data-a11y-simple-view",   prefs.simpleView     ? "1" : "0");
}

/* ─────────────────────────────────────────────
   BASE STYLES — injected once, panel always dark
───────────────────────────────────────────── */
export function ensureBaseStyles() {
  if (document.getElementById("a11y-base-styles")) return;
  const s = document.createElement("style");
  s.id = "a11y-base-styles";
  s.textContent = `
    *:focus-visible {
      outline: 2px solid #c9a84c !important;
      outline-offset: 3px !important;
    }
    .a11y-skip {
      position: fixed; top: -60px; left: 16px; z-index: 99999;
      background: #c9a84c; color: #000; padding: 10px 20px;
      font-size: 13px; font-weight: 500; text-decoration: none;
      font-family: 'Jost', sans-serif; letter-spacing: 0.1em;
      border-radius: 0 0 4px 4px; transition: top 0.2s ease;
    }
    .a11y-skip:focus { top: 0; }

    /* ── PANEL ALWAYS DARK — highest specificity baseline ── */
    #a11y-panel,
    [data-a11y-panel] {
      background-color: rgba(8,6,4,0.98) !important;
      color: rgba(255,255,255,0.88) !important;
    }
    #a11y-panel *,
    [data-a11y-panel] * {
      /* Don't set bg here — let inline styles win for toggles/buttons.
         Only lock color so text is never invisible. */
      color: rgba(255,255,255,0.88);
    }
  `;
  document.head.appendChild(s);
}

/* ─────────────────────────────────────────────
   THE HOOK
───────────────────────────────────────────── */
export function useAccessibility() {
  const [prefs, setPrefs] = useState(() => loadPrefs());

  useEffect(() => {
    ensureFonts();
    ensureBaseStyles();
  }, []);

  useEffect(() => {
    applyPrefs(prefs);
    savePrefs(prefs);
  }, [prefs]);

  const update = (key, value) => setPrefs(p => ({ ...p, [key]: value }));
  const toggle = (key)        => setPrefs(p => ({ ...p, [key]: !p[key] }));
  const reset  = () => {
    ["a11y-font-style","a11y-fontfamily-style","a11y-light-style",
     "a11y-contrast-style","a11y-motion-style"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
    document.documentElement.removeAttribute("data-theme");
    setPrefs({ ...DEFAULTS });
  };

  return { prefs, update, toggle, reset };
}

/* ─────────────────────────────────────────────
   UTILITIES
───────────────────────────────────────────── */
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
  HIGH:   { icon:"▲", label:"HIGH RISK",   color:"#ef4444" },
  MEDIUM: { icon:"◆", label:"MEDIUM RISK", color:"#f59e0b" },
  LOW:    { icon:"●", label:"LOW RISK",    color:"#00E5FF" },
};