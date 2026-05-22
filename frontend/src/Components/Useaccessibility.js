/**
 * useAccessibility.js — Single source of truth for all a11y preferences.
 *
 * SETUP — add this to your index.html <head> (before anything else):
 *
 *   <script>
 *     (function(){
 *       var D={darkMode:true,fontSize:"md",fontStyle:"jost",reduceMotion:false,highContrast:false,colorblindMode:false,simpleView:false};
 *       var p=D;try{var r=localStorage.getItem("a11y_prefs");if(r)p=Object.assign({},D,JSON.parse(r));}catch(e){}
 *       var h=document.documentElement;
 *       h.setAttribute("data-a11y-dark",p.darkMode?"1":"0");
 *       h.setAttribute("data-a11y-font-size",p.fontSize);
 *       h.setAttribute("data-a11y-font-style",p.fontStyle);
 *       h.setAttribute("data-a11y-reduce-motion",p.reduceMotion?"1":"0");
 *       h.setAttribute("data-a11y-high-contrast",p.highContrast?"1":"0");
 *       h.setAttribute("data-a11y-colorblind",p.colorblindMode?"1":"0");
 *       h.setAttribute("data-a11y-simple-view",p.simpleView?"1":"0");
 *     })();
 *   </script>
 *
 * Then render <AccessibilityToolbar /> once in your App.jsx return.
 */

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

export function loadPrefs() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULTS, ...JSON.parse(saved) } : { ...DEFAULTS };
  } catch { return { ...DEFAULTS }; }
}

export function savePrefs(prefs) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch {}
}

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

/* ── Light mode ── */
html[data-a11y-dark="0"] {
  background-color: #f0ece4 !important;
}
html[data-a11y-dark="0"] body,
html[data-a11y-dark="0"] #root {
  background-color: #f0ece4 !important;
  color: #1a1410 !important;
}
html[data-a11y-dark="0"] p,
html[data-a11y-dark="0"] span,
html[data-a11y-dark="0"] label,
html[data-a11y-dark="0"] td,
html[data-a11y-dark="0"] th,
html[data-a11y-dark="0"] li,
html[data-a11y-dark="0"] h1,
html[data-a11y-dark="0"] h2,
html[data-a11y-dark="0"] h3,
html[data-a11y-dark="0"] h4 {
  color: #1a1410 !important;
}
/* The most important rule — overrides inline backgroundColor on divs */
html[data-a11y-dark="0"] div,
html[data-a11y-dark="0"] section,
html[data-a11y-dark="0"] main,
html[data-a11y-dark="0"] aside {
  background-color: transparent !important;
}
/* Page root containers need actual background */
html[data-a11y-dark="0"] #root > div {
  background-color: #f0ece4 !important;
}
/* Inputs */
html[data-a11y-dark="0"] input,
html[data-a11y-dark="0"] textarea,
html[data-a11y-dark="0"] select {
  background-color: rgba(0,0,0,0.05) !important;
  color: #1a1410 !important;
  border-color: rgba(0,0,0,0.15) !important;
}
/* Keep navbar dark always */
html[data-a11y-dark="0"] nav,
html[data-a11y-dark="0"] nav * {
  background-color: rgba(10,8,5,0.97) !important;
  color: rgba(255,255,255,0.7) !important;
}
/* Dim video backgrounds */
html[data-a11y-dark="0"] video {
  opacity: 0.1 !important;
  filter: grayscale(0.9) brightness(0.5) !important;
}

/* ── Accessibility panel always stays dark ── */
[data-a11y-panel],
[data-a11y-panel] * {
  background-color: rgba(8,6,4,0.97) !important;
  color: rgba(255,255,255,0.88) !important;
  border-color: rgba(201,168,76,0.25) !important;
}

/* ── High contrast ── */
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