import { useState, useEffect } from "react";

export default function AccessibilityToolbar() {
  const [open,         setOpen]         = useState(false);
  const [fontSize,     setFontSize]     = useState("medium");
  const [fontStyle,    setFontStyle]    = useState("jost");
  const [highContrast, setHighContrast] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [lightMode,    setLightMode]    = useState(false);
  const [colorblind,   setColorblind]   = useState(false);
  const [simpleView,   setSimpleView]   = useState(false);

  /* ── Load saved preferences ── */
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("a11y_prefs") || "{}");
    if (saved.fontSize)     setFontSize(saved.fontSize);
    if (saved.fontStyle)    setFontStyle(saved.fontStyle);
    if (saved.highContrast) setHighContrast(saved.highContrast);
    if (saved.reduceMotion) setReduceMotion(saved.reduceMotion);
    if (saved.lightMode)    setLightMode(saved.lightMode);
    if (saved.colorblind)   setColorblind(saved.colorblind);
    if (saved.simpleView)   setSimpleView(saved.simpleView);
  }, []);

  /* ── Apply all preferences ── */
  useEffect(() => {
    const root = document.documentElement;

    /* Font size */
    const sizes = { small: "13px", medium: "15px", large: "18px", xl: "22px" };
    root.style.fontSize = sizes[fontSize];

    /* Font family */
    const fonts = {
      jost:     "'Jost', sans-serif",
      georgia:  "Georgia, serif",
      orbitron: "'Orbitron', sans-serif",
    };
    document.body.style.fontFamily = fonts[fontStyle];

    /* High contrast */
    if (highContrast) {
      document.body.style.filter = "contrast(1.3)";
    } else {
      document.body.style.filter = "";
    }

    /* Reduce motion */
    const rmStyle = document.getElementById("a11y-reduce-motion") || (() => {
      const s = document.createElement("style");
      s.id = "a11y-reduce-motion";
      document.head.appendChild(s);
      return s;
    })();
    rmStyle.innerHTML = reduceMotion
      ? `*, *::before, *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; }`
      : "";

    /* Light mode — class on html element (same as your working version) */
    if (lightMode) {
      document.documentElement.classList.add("light-mode");
    } else {
      document.documentElement.classList.remove("light-mode");
    }

    /* Save all prefs */
    localStorage.setItem("a11y_prefs", JSON.stringify({
      fontSize, fontStyle, highContrast, reduceMotion, lightMode, colorblind, simpleView
    }));

  }, [fontSize, fontStyle, highContrast, reduceMotion, lightMode, colorblind, simpleView]);

  const resetAll = () => {
    setFontSize("medium");
    setFontStyle("jost");
    setHighContrast(false);
    setReduceMotion(false);
    setLightMode(false);
    setColorblind(false);
    setSimpleView(false);
  };

  /* ── THEME ── */
  const G = {
    gold:       "#c9a84c",
    goldBright: "#e8b84b",
    goldBorder: "rgba(201,168,76,0.25)",
    goldBg:     "rgba(201,168,76,0.07)",
    goldGlow:   "rgba(201,168,76,0.18)",
    text:       "rgba(255,255,255,0.88)",
    textMid:    "rgba(255,255,255,0.52)",
    textDim:    "rgba(255,255,255,0.28)",
    border:     "rgba(255,255,255,0.08)",
    surface:    "rgba(8,6,4,0.97)",
  };

  /* ── TOGGLE component ── */
  const Toggle = ({ label, sub, val, onToggle }) => (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "11px 0", borderBottom: `1px solid ${G.border}`,
    }}>
      <div>
        <div style={{ color: val ? G.text : G.textMid, fontSize: 12, fontFamily: "'Jost',sans-serif", fontWeight: 300, marginBottom: 2 }}>
          {label}
        </div>
        {sub && (
          <div style={{ color: G.textDim, fontSize: 10, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
            {sub}
          </div>
        )}
      </div>
      <div
        onClick={onToggle}
        role="switch" aria-checked={val}
        style={{
          width: 42, height: 22, borderRadius: 11,
          backgroundColor: val ? G.gold : "rgba(255,255,255,0.1)",
          cursor: "pointer", position: "relative", flexShrink: 0,
          transition: "background 0.25s",
          boxShadow: val ? `0 0 10px ${G.goldGlow}` : "none",
          marginLeft: 12,
        }}
      >
        <div style={{
          position: "absolute", top: 3,
          left: val ? 22 : 3,
          width: 16, height: 16, borderRadius: "50%",
          backgroundColor: val ? "#000" : "rgba(255,255,255,0.45)",
          transition: "left 0.25s",
        }} />
      </div>
    </div>
  );

  return (
    <>
      {/* ── Light mode global CSS — injected into head ── */}
      <style>{`
        html.light-mode,
        html.light-mode body,
        html.light-mode #root {
          background-color: #f0ece4 !important;
          color: #1a1410 !important;
        }
        html.light-mode body > div,
        html.light-mode #root > div {
          background-color: #f0ece4 !important;
        }
        html.light-mode *:not(nav):not(nav *):not([role="dialog"]):not([role="dialog"] *) {
          background-color: transparent !important;
          color: #1a1410 !important;
          border-color: rgba(0,0,0,0.1) !important;
        }
        html.light-mode video {
          opacity: 0.12 !important;
          filter: grayscale(0.8) brightness(0.6) !important;
        }
        html.light-mode nav {
          background-color: rgba(10,8,5,0.97) !important;
        }
        html.light-mode nav span,
        html.light-mode nav button,
        html.light-mode nav a {
          color: rgba(255,255,255,0.75) !important;
        }
        html.light-mode input {
          background-color: rgba(0,0,0,0.05) !important;
          color: #1a1410 !important;
          border-color: rgba(0,0,0,0.15) !important;
        }
        /* Accessibility panel always stays dark */
        html.light-mode [role="dialog"],
        html.light-mode [role="dialog"] * {
          background-color: rgba(8,6,4,0.97) !important;
          color: rgba(255,255,255,0.88) !important;
          border-color: rgba(201,168,76,0.25) !important;
        }
        /* Keep all accent/risk colors */
        html.light-mode [style*="#c9a84c"],
        html.light-mode [style*="#e8b84b"] { color: #c9a84c !important; }
        html.light-mode [style*="#ef4444"] { color: #dc2626 !important; }
        html.light-mode [style*="#f59e0b"] { color: #d97706 !important; }
        html.light-mode [style*="#22c55e"] { color: #16a34a !important; }
        html.light-mode [style*="#00E5FF"] { color: #0284c7 !important; }

        /* Keyboard focus ring */
        *:focus-visible {
          outline: 2px solid #c9a84c !important;
          outline-offset: 3px !important;
        }
        /* Skip link */
        .a11y-skip {
          position: fixed; top: -50px; left: 16px; z-index: 99999;
          background: #c9a84c; color: #000; padding: 10px 20px;
          font-size: 12px; font-weight: 500; text-decoration: none;
          font-family: 'Jost', sans-serif; letter-spacing: 0.1em;
          transition: top 0.2s;
        }
        .a11y-skip:focus { top: 12px; }
      `}</style>

      {/* Skip link */}
      <a href="#main-content" className="a11y-skip">Skip to main content</a>

      {/* ── FAB — bottom LEFT ── */}
      <button
        onClick={() => setOpen(o => !o)}
        aria-label="Accessibility settings"
        aria-expanded={open}
        title="Accessibility"
        style={{
          position: "fixed", bottom: 28, left: 28, zIndex: 9999,
          width: 46, height: 46, borderRadius: "50%",
          backgroundColor: open ? G.gold : "rgba(4,3,2,0.95)",
          border: `1px solid ${G.goldBorder}`,
          boxShadow: `0 4px 20px rgba(0,0,0,0.7), 0 0 12px ${G.goldGlow}`,
          cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          backdropFilter: "blur(10px)",
          transition: "all 0.25s ease",
        }}
        onMouseEnter={e => {
          e.currentTarget.style.boxShadow = `0 4px 20px rgba(0,0,0,0.7), 0 0 24px rgba(201,168,76,0.4)`;
          e.currentTarget.style.borderColor = "rgba(201,168,76,0.55)";
        }}
        onMouseLeave={e => {
          e.currentTarget.style.boxShadow = `0 4px 20px rgba(0,0,0,0.7), 0 0 12px ${G.goldGlow}`;
          e.currentTarget.style.borderColor = G.goldBorder;
        }}
      >
        <span style={{ fontSize: 18, color: open ? "#000" : G.goldBright, lineHeight: 1 }}>
          {open ? "✕" : "⚙"}
        </span>
      </button>

      {/* ── PANEL — bottom LEFT above button ── */}
      {open && (
        <div
          role="dialog"
          aria-label="Accessibility Settings"
          style={{
            position: "fixed", bottom: 86, left: 28, zIndex: 9998,
            width: 280,
            maxHeight: "calc(100vh - 120px)",
            overflowY: "auto",
            backgroundColor: G.surface,
            border: `1px solid ${G.goldBorder}`,
            boxShadow: `0 0 50px rgba(0,0,0,0.9), 0 0 20px ${G.goldGlow}`,
            backdropFilter: "blur(24px)",
          }}
        >
          {/* Sticky header */}
          <div style={{
            padding: "14px 18px 11px",
            borderBottom: `1px solid ${G.goldBorder}`,
            display: "flex", alignItems: "center", justifyContent: "space-between",
            position: "sticky", top: 0, backgroundColor: G.surface, zIndex: 1,
          }}>
            <div>
              <div style={{ fontFamily: "'Cormorant Garamond',serif", color: G.goldBright, fontSize: 19, fontWeight: 300 }}>
                Accessibility
              </div>
              <div style={{ fontSize: 9, color: G.textDim, fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.18em", textTransform: "uppercase", marginTop: 2 }}>
                Preferences · Auto-saved
              </div>
            </div>
            <button onClick={resetAll} style={{
              background: "none", border: `1px solid ${G.border}`,
              color: G.textDim, fontSize: 9, padding: "4px 10px",
              cursor: "pointer", fontFamily: "'Jost',sans-serif",
              letterSpacing: "0.12em", textTransform: "uppercase", transition: "all 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.color = G.goldBright; e.currentTarget.style.borderColor = G.goldBorder; }}
            onMouseLeave={e => { e.currentTarget.style.color = G.textDim; e.currentTarget.style.borderColor = G.border; }}>
              Reset
            </button>
          </div>

          <div style={{ padding: "0 18px 18px" }}>

            {/* ── DISPLAY ── */}
            <div style={{ fontSize: 9, color: G.textDim, letterSpacing: "0.22em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300, padding: "12px 0 2px" }}>Display</div>

            <Toggle label="☀️  Light Mode"     sub="Comfortable for daytime"      val={lightMode}    onToggle={() => setLightMode(v => !v)} />
            <Toggle label="⬛  High Contrast"  sub="Increases text visibility"    val={highContrast} onToggle={() => setHighContrast(v => !v)} />

            {/* ── FONT SIZE ── */}
            <div style={{ fontSize: 9, color: G.textDim, letterSpacing: "0.22em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300, padding: "12px 0 8px" }}>Font Size</div>
            <div style={{ display: "flex", gap: 6, paddingBottom: 12, borderBottom: `1px solid ${G.border}` }}>
              {[
                { val: "small",  label: "Small"  },
                { val: "medium", label: "Normal" },
                { val: "large",  label: "Large"  },
                { val: "xl",     label: "XL"     },
              ].map(s => (
                <button key={s.val} onClick={() => setFontSize(s.val)} style={{
                  flex: 1, padding: "6px 0", fontSize: 10, fontWeight: 300,
                  fontFamily: "'Jost',sans-serif", letterSpacing: "0.06em",
                  cursor: "pointer",
                  border: fontSize === s.val ? `1px solid ${G.goldBorder}` : `1px solid ${G.border}`,
                  background: fontSize === s.val ? G.goldBg : "transparent",
                  color: fontSize === s.val ? G.goldBright : G.textMid,
                  boxShadow: fontSize === s.val ? `0 0 10px ${G.goldGlow}` : "none",
                  transition: "all 0.18s",
                }}>
                  {s.label}
                </button>
              ))}
            </div>

            {/* ── FONT STYLE ── */}
            <div style={{ fontSize: 9, color: G.textDim, letterSpacing: "0.22em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300, padding: "12px 0 8px" }}>Font Style</div>
            <div style={{ display: "flex", gap: 6, paddingBottom: 2, borderBottom: `1px solid ${G.border}` }}>
              {[
                { val: "jost",     label: "Modern",     font: "'Jost',sans-serif"    },
                { val: "georgia",  label: "Readable",   font: "Georgia,serif"        },
                { val: "orbitron", label: "Future",     font: "'Orbitron',monospace" },
              ].map(s => (
                <button key={s.val} onClick={() => setFontStyle(s.val)} style={{
                  flex: 1, padding: "6px 0", fontSize: 10,
                  fontFamily: s.font, letterSpacing: "0.04em",
                  cursor: "pointer",
                  border: fontStyle === s.val ? `1px solid ${G.goldBorder}` : `1px solid ${G.border}`,
                  background: fontStyle === s.val ? G.goldBg : "transparent",
                  color: fontStyle === s.val ? G.goldBright : G.textMid,
                  boxShadow: fontStyle === s.val ? `0 0 10px ${G.goldGlow}` : "none",
                  transition: "all 0.18s",
                }}>
                  {s.label}
                </button>
              ))}
            </div>

            {/* Font preview */}
            <div style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${G.border}`, padding: "9px 12px", margin: "8px 0 4px" }}>
              <div style={{ fontSize: 8, color: G.textDim, marginBottom: 4, fontFamily: "'Jost',sans-serif", letterSpacing: "0.14em" }}>PREVIEW</div>
              <div style={{
                color: "rgba(255,255,255,0.78)", fontSize: 12, lineHeight: 1.6,
                fontFamily: fontStyle === "jost" ? "'Jost',sans-serif" : fontStyle === "georgia" ? "Georgia,serif" : "'Orbitron',monospace",
              }}>
                Space debris at 28,000 km/h
              </div>
            </div>

            {/* ── MOTION ── */}
            <div style={{ fontSize: 9, color: G.textDim, letterSpacing: "0.22em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300, padding: "12px 0 2px" }}>Motion</div>
            <Toggle label="🎞️  Reduce Motion" sub="Stops all animations" val={reduceMotion} onToggle={() => setReduceMotion(v => !v)} />

            {/* ── VISION ── */}
            <div style={{ fontSize: 9, color: G.textDim, letterSpacing: "0.22em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300, padding: "12px 0 2px" }}>Vision</div>
            <Toggle label="🔷  Colorblind Friendly" sub="Adds icons to risk alerts" val={colorblind} onToggle={() => setColorblind(v => !v)} />

            {colorblind && (
              <div style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${G.border}`, padding: "9px 12px", margin: "6px 0" }}>
                {[
                  { icon: "▲", label: "HIGH RISK",   color: "#ef4444" },
                  { icon: "◆", label: "MEDIUM RISK", color: "#f59e0b" },
                  { icon: "●", label: "LOW RISK",    color: "#00E5FF" },
                ].map(r => (
                  <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                    <span style={{ color: r.color, fontSize: 13 }}>{r.icon}</span>
                    <span style={{ color: r.color, fontSize: 10, fontFamily: "'Jost',sans-serif", fontWeight: 400, letterSpacing: "0.1em" }}>{r.label}</span>
                  </div>
                ))}
              </div>
            )}

            {/* ── CONTENT ── */}
            <div style={{ fontSize: 9, color: G.textDim, letterSpacing: "0.22em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300, padding: "12px 0 2px" }}>Content</div>
            <Toggle label="📖  Simple View" sub="Beginner-friendly terms" val={simpleView} onToggle={() => setSimpleView(v => !v)} />

            {simpleView && (
              <div style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${G.border}`, padding: "9px 12px", margin: "6px 0" }}>
                {[
                  ["Conjunction", "Close Approach"],
                  ["TCA",         "Closest Point" ],
                  ["Inclination", "Orbit Tilt"    ],
                  ["Pc",          "Collision Risk%"],
                ].map(([a, b]) => (
                  <div key={a} style={{ display: "flex", gap: 8, marginBottom: 4, fontSize: 10, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                    <span style={{ color: G.textDim, textDecoration: "line-through", minWidth: 75 }}>{a}</span>
                    <span style={{ color: G.goldBright }}>→ {b}</span>
                  </div>
                ))}
              </div>
            )}

            {/* ── KEYBOARD ── */}
            <div style={{ fontSize: 9, color: G.textDim, letterSpacing: "0.22em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300, padding: "12px 0 8px" }}>Keyboard Navigation</div>
            <div style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${G.border}`, padding: "10px 12px" }}>
              {[
                ["Tab",   "Navigate elements"],
                ["Enter", "Activate button"  ],
                ["Esc",   "Close modal"      ],
                ["Space", "Toggle switch"    ],
              ].map(([k, d]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <kbd style={{ backgroundColor: "rgba(255,255,255,0.07)", border: `1px solid ${G.border}`, color: G.goldBright, padding: "2px 8px", fontSize: 9, fontFamily: "monospace", minWidth: 48, textAlign: "center" }}>
                    {k}
                  </kbd>
                  <span style={{ fontSize: 10, color: G.textDim, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{d}</span>
                </div>
              ))}
            </div>

            {/* Status */}
            <div style={{ paddingTop: 14, display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e" }} />
              <span style={{ fontSize: 9, color: G.textDim, fontFamily: "'Jost',sans-serif", letterSpacing: "0.1em" }}>
                Saved to browser automatically
              </span>
            </div>

          </div>
        </div>
      )}
    </>
  );
}