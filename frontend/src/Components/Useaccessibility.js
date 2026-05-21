/**
 * useAccessibility.js — Single source of truth for all a11y preferences.
 *
 * Cross-page setup (add ONE of these to your shared <head>):
 *
 *   Option A — inline (zero network request, recommended):
 *     <script dangerouslySetInnerHTML={{ __html: A11Y_BOOT_SCRIPT }} />
 *
 *   Option B — external file (paste A11Y_BOOT_SCRIPT body into /public/a11y-boot.js):
 *     <script src="/a11y-boot.js" />
 *
 * Then render <AccessibilityToolbar /> once in your shared layout.
 */

import { useState, useEffect } from "react";

export const STORAGE_KEY = "a11y_prefs";

export const DEFAULTS = {
  darkMode:       true,
  fontSize:       "md",       // "sm" | "md" | "lg" | "xl"
  fontStyle:      "jost",     // "jost" | "georgia" | "orbitron"
  reduceMotion:   false,
  highContrast:   false,
  colorblindMode: false,
  simpleView:     false,
};

// ─── Load / Save ──────────────────────────────────────────────────────────
export function loadPrefs() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULTS, ...JSON.parse(saved) } : { ...DEFAULTS };
  } catch { return { ...DEFAULTS }; }
}

export function savePrefs(prefs) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch {}
}

// ─── Apply prefs via data-attributes on <html> ────────────────────────────
// CSS selects on these attributes — works on every page, survives navigation.
export function applyPrefs(prefs) {
  const h = document.documentElement;
  h.setAttribute("data-a11y-dark",         prefs.darkMode       ? "1" : "0");
  h.setAttribute("data-a11y-font-size",     prefs.fontSize);
  h.setAttribute("data-a11y-font-style",    prefs.fontStyle);
  h.setAttribute("data-a11y-reduce-motion", prefs.reduceMotion   ? "1" : "0");
  h.setAttribute("data-a11y-high-contrast", prefs.highContrast   ? "1" : "0");
  h.setAttribute("data-a11y-colorblind",    prefs.colorblindMode ? "1" : "0");
  h.setAttribute("data-a11y-simple-view",   prefs.simpleView     ? "1" : "0");
}

// ─── Master stylesheet ────────────────────────────────────────────────────
const MASTER_CSS = `
/* ── Font sizes ── */
html[data-a11y-font-size="sm"] { font-size: 13px !important; }
html[data-a11y-font-size="md"] { font-size: 16px !important; }
html[data-a11y-font-size="lg"] { font-size: 19px !important; }
html[data-a11y-font-size="xl"] { font-size: 23px !important; }

/* ── Font families ── */
html[data-a11y-font-style="jost"]     body { font-family: 'Jost', sans-serif !important; }
html[data-a11y-font-style="georgia"]  body { font-family: Georgia, serif !important; }
html[data-a11y-font-style="orbitron"] body { font-family: 'Orbitron', sans-serif !important; }

/* ── Light mode ──────────────────────────────────────────────────────────
   Strategy: flip the page to a warm light background and darken text on
   named elements. We do NOT use "* { color }" which nukes accent colors.  */
html[data-a11y-dark="0"],
html[data-a11y-dark="0"] body,
html[data-a11y-dark="0"] #root,
html[data-a11y-dark="0"] #root > div {
  background-color: #f0ece4 !important;
  color: #1a1410 !important;
}
html[data-a11y-dark="0"] main,
html[data-a11y-dark="0"] section,
html[data-a11y-dark="0"] aside,
html[data-a11y-dark="0"] article,
html[data-a11y-dark="0"] div {
  background-color: transparent !important;
}
/* Text elements go dark */
html[data-a11y-dark="0"] p,
html[data-a11y-dark="0"] span:not([data-color]),
html[data-a11y-dark="0"] label,
html[data-a11y-dark="0"] td,
html[data-a11y-dark="0"] th,
html[data-a11y-dark="0"] li,
html[data-a11y-dark="0"] h1,
html[data-a11y-dark="0"] h2,
html[data-a11y-dark="0"] h3,
html[data-a11y-dark="0"] h4,
html[data-a11y-dark="0"] h5,
html[data-a11y-dark="0"] h6 {
  color: #1a1410 !important;
}
/* Cards / surface panels */
html[data-a11y-dark="0"] [data-surface] {
  background-color: rgba(0,0,0,0.04) !important;
  border-color: rgba(0,0,0,0.10) !important;
  color: #1a1410 !important;
}
/* Inputs */
html[data-a11y-dark="0"] input,
html[data-a11y-dark="0"] textarea,
html[data-a11y-dark="0"] select {
  background-color: rgba(0,0,0,0.05) !important;
  color: #1a1410 !important;
  border-color: rgba(0,0,0,0.15) !important;
}
/* Keep navbar dark */
html[data-a11y-dark="0"] nav,
html[data-a11y-dark="0"] nav * {
  background-color: rgba(10,8,5,0.97) !important;
  color: rgba(255,255,255,0.7) !important;
}
/* Dim video backgrounds */
html[data-a11y-dark="0"] video {
  opacity: 0.12 !important;
  filter: grayscale(0.8) brightness(0.6) !important;
}
/* Preserve semantic accent colors — add data-color="gold|danger|warning|success|info" to your elements */
html[data-a11y-dark="0"] [data-color="gold"]    { color: #c9a84c !important; }
html[data-a11y-dark="0"] [data-color="danger"]  { color: #dc2626 !important; }
html[data-a11y-dark="0"] [data-color="warning"] { color: #d97706 !important; }
html[data-a11y-dark="0"] [data-color="success"] { color: #16a34a !important; }
html[data-a11y-dark="0"] [data-color="info"]    { color: #0284c7 !important; }

/* The a11y panel always stays dark, in any mode */
[data-a11y-panel],
[data-a11y-panel] * {
  background-color: rgba(8,6,4,0.97) !important;
  color: rgba(255,255,255,0.88) !important;
  border-color: rgba(201,168,76,0.25) !important;
}

/* ── High contrast — stacks safely on top of either theme ── */
html[data-a11y-high-contrast="1"] body { filter: contrast(1.45) !important; }
html[data-a11y-high-contrast="1"] button { outline: 1px solid rgba(255,255,255,0.4) !important; }

/* ── Reduce motion ── */
html[data-a11y-reduce-motion="1"] *,
html[data-a11y-reduce-motion="1"] *::before,
html[data-a11y-reduce-motion="1"] *::after {
  animation: none !important;
  animation-duration: 0.001ms !important;
  transition: none !important;
  transition-duration: 0.001ms !important;
  scroll-behavior: auto !important;
}

/* ── Focus ring ── */
*:focus-visible {
  outline: 2px solid #c9a84c !important;
  outline-offset: 3px !important;
}

/* ── Skip link ── */
.a11y-skip {
  position: fixed; top: -60px; left: 16px; z-index: 99999;
  background: #c9a84c; color: #000; padding: 10px 20px;
  font-size: 13px; font-weight: 500; text-decoration: none;
  font-family: 'Jost', sans-serif; letter-spacing: 0.1em;
  border-radius: 0 0 4px 4px; transition: top 0.2s ease;
}
.a11y-skip:focus { top: 0; }
`;

export function ensureStylesheet() {
  const ID = "a11y-master-styles";
  if (document.getElementById(ID)) return;
  const s = document.createElement("style");
  s.id = ID;
  s.textContent = MASTER_CSS;
  document.head.insertBefore(s, document.head.firstChild);
}

// ─── Boot script — paste into shared <head> ───────────────────────────────
export const A11Y_BOOT_SCRIPT = `(function(){
  var D=${JSON.stringify(DEFAULTS)};
  var p=D;
  try{var r=localStorage.getItem("a11y_prefs");if(r)p=Object.assign({},D,JSON.parse(r));}catch(e){}
  var h=document.documentElement;
  h.setAttribute("data-a11y-dark",         p.darkMode?"1":"0");
  h.setAttribute("data-a11y-font-size",     p.fontSize);
  h.setAttribute("data-a11y-font-style",    p.fontStyle);
  h.setAttribute("data-a11y-reduce-motion", p.reduceMotion?"1":"0");
  h.setAttribute("data-a11y-high-contrast", p.highContrast?"1":"0");
  h.setAttribute("data-a11y-colorblind",    p.colorblindMode?"1":"0");
  h.setAttribute("data-a11y-simple-view",   p.simpleView?"1":"0");
})();`;

// ─── The hook ─────────────────────────────────────────────────────────────
export function useAccessibility() {
  const [prefs, setPrefs] = useState(() => loadPrefs());

  useEffect(() => { ensureStylesheet(); }, []);

  useEffect(() => {
    applyPrefs(prefs);
    savePrefs(prefs);
  }, [prefs]);

  const update = (key, value) => setPrefs(p => ({ ...p, [key]: value }));
  const toggle = (key)        => setPrefs(p => ({ ...p, [key]: !p[key] }));
  const reset  = ()           => setPrefs({ ...DEFAULTS });

  return { prefs, update, toggle, reset };
}

// ─── Utilities ────────────────────────────────────────────────────────────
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