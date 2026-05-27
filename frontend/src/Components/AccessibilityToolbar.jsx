/**
 * AccessibilityToolbar.jsx — FIXED VERSION
 *
 * Key fixes:
 *  1. ALL panel elements carry data-a11y-panel="true" on the wrapper AND
 *     explicit inline dark colors so CSS can never wash them out.
 *  2. Toggle switch uses hardcoded inline bg/color — never relies on
 *     inherited light-mode styles.
 *  3. Font-size and font-style buttons use explicit inline dark bg/border/color
 *     regardless of page theme.
 *  4. Panel header sticky area has explicit dark bg inline.
 *  5. data-* attributes added to key elements so the CSS in useAccessibility
 *     can target them with zero ambiguity.
 *  6. FAB uses id="a11y-fab" + data-open for CSS protection.
 */

import { useState, useRef, useEffect } from "react";
import { useAccessibility } from "./useAccessibility";

/* ── Always-dark design tokens (used ONLY inside the panel) ── */
const G = {
  gold:       "#c9a84c",
  goldBright: "#e8b84b",
  goldBorder: "rgba(201,168,76,0.30)",
  goldBg:     "rgba(201,168,76,0.10)",
  goldGlow:   "rgba(201,168,76,0.18)",
  text:       "rgba(255,255,255,0.92)",
  textMid:    "rgba(255,255,255,0.55)",
  textDim:    "rgba(255,255,255,0.32)",
  border:     "rgba(255,255,255,0.10)",
  borderMid:  "rgba(255,255,255,0.20)",
  surface:    "rgba(8,6,4,0.98)",
  surfaceMid: "rgba(20,16,10,0.90)",
  offBg:      "rgba(255,255,255,0.14)",
  offThumb:   "rgba(255,255,255,0.80)",
};

/* ── Shared inline style enforcer — use on every wrapper ── */
const darkPanel = { backgroundColor: G.surface, color: G.text };
const transparent = { backgroundColor: "transparent" };

/* ─────────────────────────────────────────────
   Toggle component — fully self-contained dark
───────────────────────────────────────────── */
function Toggle({ label, sub, val, onToggle, demo }) {
  const handleKey = (e) => {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); onToggle(); }
  };

  return (
    <div style={{
      padding: "12px 0",
      borderBottom: `1px solid ${G.border}`,
      ...transparent,
    }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        {/* Label column */}
        <div style={{ flex:1, paddingRight:14, ...transparent }}>
          <div style={{
            color: val ? G.text : G.textMid,
            fontSize: 12,
            fontFamily: "'Jost',sans-serif",
            fontWeight: 400,
            marginBottom: 2,
            ...transparent,
          }}>
            {label}
          </div>
          {sub && (
            <div style={{
              color: G.textDim,
              fontSize: 10,
              fontFamily: "'Jost',sans-serif",
              ...transparent,
            }}>
              {sub}
            </div>
          )}
        </div>

        {/* Toggle track */}
        <div
          role="switch"
          aria-checked={val}
          tabIndex={0}
          onClick={onToggle}
          onKeyDown={handleKey}
          style={{
            width: 48, height: 26, borderRadius: 13,
            /* Inline bg — can never be overridden by page theme CSS */
            backgroundColor: val ? G.gold : G.offBg,
            border: val ? "none" : `1.5px solid ${G.borderMid}`,
            cursor: "pointer",
            position: "relative",
            flexShrink: 0,
            transition: "background 0.22s, border 0.22s",
            boxShadow: val ? `0 0 12px ${G.goldGlow}` : "inset 0 1px 3px rgba(0,0,0,0.4)",
            outline: "none",
          }}
        >
          {/* Thumb */}
          <div style={{
            position: "absolute",
            top: val ? 3 : 2,
            left: val ? 25 : 2,
            width: 20, height: 20,
            borderRadius: "50%",
            /* Inline thumb color */
            backgroundColor: val ? "#1a1006" : G.offThumb,
            boxShadow: val ? "none" : "0 1px 3px rgba(0,0,0,0.5)",
            transition: "left 0.22s, background 0.22s",
            pointerEvents: "none",
          }}/>
        </div>
      </div>

      {/* ON / OFF label */}
      <div style={{
        marginTop: 4,
        fontSize: 9,
        fontFamily: "'Jost',sans-serif",
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        color: val ? G.gold : G.textDim,
        ...transparent,
      }}>
        {val ? "● ON" : "○ OFF"}
      </div>

      {demo}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Section label
───────────────────────────────────────────── */
function Sec({ children }) {
  return (
    <div
      data-panel-sec="true"
      style={{
        fontSize: 9,
        color: G.textDim,
        letterSpacing: "0.22em",
        textTransform: "uppercase",
        fontFamily: "'Jost',sans-serif",
        fontWeight: 300,
        padding: "14px 0 6px",
        ...transparent,
      }}
    >
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Motion demo
───────────────────────────────────────────── */
function MotionDemo({ reduceMotion }) {
  return (
    <div
      data-motion-demo="true"
      style={{
        marginTop: 8,
        padding: "8px 12px",
        backgroundColor: "rgba(255,255,255,0.03)",
        border: `1px solid ${G.border}`,
        display: "flex", alignItems: "center", gap: 10,
      }}
    >
      <div style={{ fontSize:9, color:G.textDim, fontFamily:"'Jost',sans-serif", minWidth:32, ...transparent }}>
        Demo
      </div>
      <div style={{
        width:10, height:10, borderRadius:"50%",
        backgroundColor: G.gold, flexShrink: 0,
        animation: reduceMotion ? "none" : "a11yPulse 1.2s ease-in-out infinite",
      }}/>
      <div style={{ fontSize:10, color:G.textDim, fontFamily:"'Jost',sans-serif", ...transparent }}>
        {reduceMotion ? "Animations stopped" : "Pulsing animation active"}
      </div>
      <style>{`@keyframes a11yPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.3;transform:scale(1.6)} }`}</style>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
export default function AccessibilityToolbar() {
  const [open, setOpen] = useState(false);
  const { prefs, update, toggle, reset } = useAccessibility();
  const triggerRef = useRef(null);
  const panelRef   = useRef(null);

  const {
    darkMode, fontSize, fontStyle,
    reduceMotion, highContrast, colorblindMode, simpleView,
  } = prefs;

  /* Keyboard trap */
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const els = Array.from(
          panelRef.current.querySelectorAll('button,[role="switch"],[tabindex="0"]')
        ).filter(el => !el.disabled);
        if (!els.length) return;
        if (e.shiftKey && document.activeElement === els[0]) {
          e.preventDefault(); els[els.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === els[els.length - 1]) {
          e.preventDefault(); els[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    setTimeout(() => panelRef.current?.querySelector('button,[role="switch"]')?.focus(), 40);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const previewFont =
    fontStyle === "georgia"  ? "Georgia,serif" :
    fontStyle === "orbitron" ? "'Orbitron',monospace" :
                               "'Jost',sans-serif";
  const previewSize = { sm:12, md:14, lg:16, xl:19 }[fontSize];

  /* ── Font size button style (always dark) ── */
  const sizeBtn = (val) => ({
    flex: 1,
    padding: "8px 0",
    cursor: "pointer",
    fontFamily: "'Jost',sans-serif",
    fontWeight: 700,
    transition: "all 0.15s",
    border: fontSize === val ? `1.5px solid ${G.gold}` : `1px solid ${G.border}`,
    backgroundColor: fontSize === val ? G.goldBg : "rgba(255,255,255,0.03)",
    color: fontSize === val ? G.goldBright : G.textMid,
    boxShadow: fontSize === val ? `0 0 10px ${G.goldGlow}` : "none",
  });

  /* ── Font style button style (always dark) ── */
  const styleBtn = (val) => ({
    flex: 1,
    padding: "7px 0",
    fontSize: 10,
    cursor: "pointer",
    transition: "all 0.15s",
    border: fontStyle === val ? `1.5px solid ${G.gold}` : `1px solid ${G.border}`,
    backgroundColor: fontStyle === val ? G.goldBg : "rgba(255,255,255,0.03)",
    color: fontStyle === val ? G.goldBright : G.textMid,
    boxShadow: fontStyle === val ? `0 0 10px ${G.goldGlow}` : "none",
  });

  return (
    <>
      <a href="#main-content" className="a11y-skip">Skip to main content</a>

      {/* ── Floating Action Button ── */}
      <button
        id="a11y-fab"
        ref={triggerRef}
        data-open={open ? "true" : "false"}
        onClick={() => setOpen(o => !o)}
        aria-label={open ? "Close accessibility settings" : "Open accessibility settings"}
        aria-expanded={open}
        aria-controls="a11y-panel"
        style={{
          position: "fixed", bottom: 24, left: 24, zIndex: 9999,
          width: 46, height: 46, borderRadius: "50%",
          /* Inline colors — cannot be washed out by light mode CSS */
          backgroundColor: open ? G.gold : "rgba(4,3,2,0.95)",
          border: `1px solid ${open ? G.gold : G.goldBorder}`,
          color: open ? "#000" : G.goldBright,
          fontSize: 20,
          cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 4px 20px rgba(0,0,0,0.7), 0 0 14px ${G.goldGlow}`,
          backdropFilter: "blur(10px)",
          transition: "all 0.22s ease",
          /* Force font size — not affected by page font-size override */
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <span aria-hidden="true" style={{ fontSize:20, lineHeight:1, color:"inherit", backgroundColor:"transparent" }}>
          {open ? "✕" : "⚙"}
        </span>
      </button>

      {/* ── Panel ── */}
      {open && (
        <div
          id="a11y-panel"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Accessibility Settings"
          data-a11y-panel="true"
          style={{
            position: "fixed", bottom: 82, left: 24, zIndex: 9998,
            width: 288,
            maxHeight: "calc(100vh - 116px)",
            overflowY: "auto",
            /* Hardcoded dark — never inherits page theme */
            backgroundColor: G.surface,
            color: G.text,
            border: `1px solid ${G.goldBorder}`,
            boxShadow: "0 0 60px rgba(0,0,0,0.95)",
            backdropFilter: "blur(24px)",
            colorScheme: "dark",
            fontFamily: "'Jost',sans-serif",
          }}
        >
          {/* ── HEADER ── */}
          <div
            data-panel-header="true"
            style={{
              padding: "14px 18px 11px",
              borderBottom: `1px solid ${G.goldBorder}`,
              display: "flex", alignItems: "center", justifyContent: "space-between",
              position: "sticky", top: 0, zIndex: 1,
              backgroundColor: G.surface, /* explicit — sticky needs this */
            }}
          >
            <div style={transparent}>
              <div style={{
                fontFamily: "'Cormorant Garamond',serif",
                color: G.goldBright,
                fontSize: 19, fontWeight: 300,
                ...transparent,
              }}>
                Accessibility
              </div>
              <div style={{
                fontSize: 9, color: G.textDim,
                fontFamily: "'Jost',sans-serif",
                letterSpacing: "0.18em", textTransform: "uppercase",
                marginTop: 2, ...transparent,
              }}>
                Preferences · Auto-saved
              </div>
            </div>

            <button
              data-reset-btn="true"
              onClick={reset}
              style={{
                backgroundColor: "transparent",
                border: `1px solid ${G.border}`,
                color: G.textDim,
                fontSize: 9, padding: "4px 10px",
                cursor: "pointer",
                fontFamily: "'Jost',sans-serif",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                transition: "all 0.2s",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.color = G.goldBright;
                e.currentTarget.style.borderColor = G.goldBorder;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = G.textDim;
                e.currentTarget.style.borderColor = G.border;
              }}
            >
              Reset
            </button>
          </div>

          {/* ── BODY ── */}
          <div style={{ padding: "0 18px 20px", ...transparent }}>

            {/* ── DISPLAY ── */}
            <Sec>Display</Sec>

            <Toggle
              label={darkMode ? "🌙  Dark Mode" : "☀️  Light Mode"}
              sub={darkMode ? "Switch to light background" : "Switch to dark background"}
              val={!darkMode}
              onToggle={() => toggle("darkMode")}
            />

            <Toggle
              label="⬛  High Contrast"
              sub="Increases overall contrast (1.45×)"
              val={highContrast}
              onToggle={() => toggle("highContrast")}
            />

            {/* ── FONT SIZE ── */}
            <Sec>Font Size</Sec>
            <div style={{
              display: "flex", gap: 6,
              paddingBottom: 14,
              borderBottom: `1px solid ${G.border}`,
              ...transparent,
            }}>
              {[
                { val:"sm", px:11 },
                { val:"md", px:14 },
                { val:"lg", px:17 },
                { val:"xl", px:21 },
              ].map(s => (
                <button
                  key={s.val}
                  onClick={() => update("fontSize", s.val)}
                  aria-pressed={fontSize === s.val}
                  style={{ ...sizeBtn(s.val), fontSize: s.px }}
                >
                  A
                </button>
              ))}
            </div>

            {/* Font preview — always dark */}
            <div
              data-preview="true"
              style={{
                backgroundColor: G.surfaceMid,
                border: `1px solid ${G.border}`,
                padding: "8px 12px",
                marginTop: 8,
              }}
            >
              <div style={{
                fontSize: 8, color: G.textDim, marginBottom: 4,
                fontFamily: "'Jost',sans-serif", letterSpacing: "0.14em",
                ...transparent,
              }}>
                PREVIEW
              </div>
              <div style={{
                color: G.text,
                lineHeight: 1.6,
                fontSize: previewSize,
                fontFamily: previewFont,
                ...transparent,
              }}>
                Space debris at 28,000 km/h
              </div>
            </div>

            {/* ── FONT STYLE ── */}
            <Sec>Font Style</Sec>
            <div style={{
              display: "flex", gap: 6,
              paddingBottom: 4,
              borderBottom: `1px solid ${G.border}`,
              ...transparent,
            }}>
              {[
                { val:"jost",     label:"Modern", font:"'Jost',sans-serif" },
                { val:"georgia",  label:"Serif",  font:"Georgia,serif" },
                { val:"orbitron", label:"Future", font:"'Orbitron',monospace" },
              ].map(s => (
                <button
                  key={s.val}
                  onClick={() => update("fontStyle", s.val)}
                  aria-pressed={fontStyle === s.val}
                  style={{ ...styleBtn(s.val), fontFamily: s.font }}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* ── MOTION ── */}
            <Sec>Motion</Sec>
            <Toggle
              label="🎞️  Reduce Motion"
              sub="Stops all CSS animations & transitions"
              val={reduceMotion}
              onToggle={() => toggle("reduceMotion")}
              demo={<MotionDemo reduceMotion={reduceMotion} />}
            />

            {/* ── VISION ── */}
            <Sec>Vision</Sec>
            <Toggle
              label="🔷  Colorblind Friendly"
              sub="Adds shape icons to risk alerts"
              val={colorblindMode}
              onToggle={() => toggle("colorblindMode")}
            />
            {colorblindMode && (
              <div
                data-cb-demo="true"
                style={{
                  backgroundColor: G.surfaceMid,
                  border: `1px solid ${G.border}`,
                  padding: "9px 12px",
                  margin: "6px 0 4px",
                }}
              >
                {[
                  { icon:"▲", label:"HIGH RISK",   color:"#ef4444" },
                  { icon:"◆", label:"MEDIUM RISK",  color:"#f59e0b" },
                  { icon:"●", label:"LOW RISK",     color:"#00E5FF" },
                ].map(r => (
                  <div key={r.label} style={{
                    display: "flex", alignItems: "center", gap: 8, marginBottom: 5,
                    ...transparent,
                  }}>
                    <span aria-hidden="true" style={{ color:r.color, fontSize:13 }}>{r.icon}</span>
                    <span style={{
                      color: r.color, fontSize: 10,
                      fontFamily: "'Jost',sans-serif",
                      letterSpacing: "0.1em",
                      ...transparent,
                    }}>
                      {r.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* ── CONTENT ── */}
            <Sec>Content</Sec>
            <Toggle
              label="📖  Simple View"
              sub="Replaces technical terms with plain language"
              val={simpleView}
              onToggle={() => toggle("simpleView")}
            />

            {/* Status row */}
            <div style={{
              paddingTop: 16,
              display: "flex", alignItems: "center", gap: 7,
              ...transparent,
            }}>
              <div
                data-status-dot="true"
                style={{
                  width: 6, height: 6, borderRadius: "50%",
                  backgroundColor: "#22c55e", flexShrink: 0,
                }}
              />
              <span style={{
                fontSize: 9, color: G.textDim,
                fontFamily: "'Jost',sans-serif",
                letterSpacing: "0.1em",
                ...transparent,
              }}>
                Saved · applies on every page
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}