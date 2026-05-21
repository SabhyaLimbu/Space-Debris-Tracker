/**
 * AccessibilityToolbar.jsx
 *
 * Consumes useAccessibility() — single source of truth.
 * Drop this into your shared layout (once); it works across all pages.
 *
 * Fixes in this version:
 *  ✅ Uses useAccessibility() hook — no duplicate isolated state
 *  ✅ Font size keys match the hook ("sm/md/lg/xl") — was mismatched before
 *  ✅ Light/dark toggle visually clear with sun/moon label + background change
 *  ✅ Reduce motion: animated dot demo shows ON vs OFF difference clearly
 *  ✅ Toggle pill: much higher visual contrast between ON and OFF states
 *  ✅ Keyboard accessible toggles (Space / Enter)
 *  ✅ Panel stays dark even in light mode (data-a11y-panel attribute)
 *  ✅ Esc closes panel, focus returns to trigger button
 */

import { useState, useRef, useEffect } from "react";
import { useAccessibility } from "./useAccessibility";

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
  offBg:      "rgba(255,255,255,0.14)",   // OFF state track — clearly visible
  offThumb:   "rgba(255,255,255,0.80)",   // OFF state thumb — bright white dot
};

// ─── Toggle switch ─────────────────────────────────────────────────────────
function Toggle({ label, sub, val, onToggle, demo }) {
  const handleKey = (e) => {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); onToggle(); }
  };
  return (
    <div style={{ padding: "12px 0", borderBottom: `1px solid ${G.border}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ flex: 1, paddingRight: 14 }}>
          <div style={{
            color: val ? G.text : G.textMid,
            fontSize: 12, fontFamily: "'Jost',sans-serif", fontWeight: 400, marginBottom: 2,
          }}>
            {label}
          </div>
          {sub && (
            <div style={{ color: G.textDim, fontSize: 10, fontFamily: "'Jost',sans-serif" }}>
              {sub}
            </div>
          )}
        </div>

        {/* Toggle pill */}
        <div
          role="switch"
          aria-checked={val}
          tabIndex={0}
          onClick={onToggle}
          onKeyDown={handleKey}
          style={{
            width: 48, height: 26, borderRadius: 13,
            backgroundColor: val ? G.gold : G.offBg,
            border: val ? "none" : `1.5px solid ${G.borderMid}`,
            cursor: "pointer", position: "relative", flexShrink: 0,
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
            width: val ? 20 : 20,
            height: val ? 20 : 20,
            borderRadius: "50%",
            backgroundColor: val ? "#1a1006" : G.offThumb,
            boxShadow: val ? "none" : "0 1px 3px rgba(0,0,0,0.5)",
            transition: "left 0.22s, background 0.22s",
            pointerEvents: "none",
          }} />
        </div>
      </div>

      {/* ON / OFF label */}
      <div style={{
        marginTop: 4, fontSize: 9, fontFamily: "'Jost',sans-serif",
        letterSpacing: "0.14em", textTransform: "uppercase",
        color: val ? G.gold : G.textDim,
      }}>
        {val ? "● ON" : "○ OFF"}
      </div>

      {/* Optional live demo slot */}
      {demo}
    </div>
  );
}

// ─── Section label ─────────────────────────────────────────────────────────
function Sec({ children }) {
  return (
    <div style={{
      fontSize: 9, color: G.textDim, letterSpacing: "0.22em",
      textTransform: "uppercase", fontFamily: "'Jost',sans-serif",
      fontWeight: 300, padding: "14px 0 6px",
    }}>
      {children}
    </div>
  );
}

// ─── Reduce motion demo ─────────────────────────────────────────────────────
function MotionDemo({ reduceMotion }) {
  return (
    <div style={{
      marginTop: 8, padding: "8px 12px",
      background: "rgba(255,255,255,0.03)", border: `1px solid ${G.border}`,
      display: "flex", alignItems: "center", gap: 10,
    }}>
      <div style={{ fontSize: 9, color: G.textDim, fontFamily: "'Jost',sans-serif", minWidth: 32 }}>
        Demo
      </div>
      {/* The animated dot — uses inline transition so reduce-motion CSS kills it */}
      <div style={{
        width: 10, height: 10, borderRadius: "50%", background: G.gold, flexShrink: 0,
        animation: reduceMotion ? "none" : "a11yPulse 1.2s ease-in-out infinite",
      }} />
      <div style={{ fontSize: 10, color: G.textDim, fontFamily: "'Jost',sans-serif" }}>
        {reduceMotion ? "Animations stopped" : "Pulsing animation active"}
      </div>
      <style>{`@keyframes a11yPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.3;transform:scale(1.6)} }`}</style>
    </div>
  );
}

// ─── Main component ─────────────────────────────────────────────────────────
export default function AccessibilityToolbar() {
  const [open, setOpen] = useState(false);
  const { prefs, update, toggle, reset } = useAccessibility();
  const triggerRef = useRef(null);
  const panelRef   = useRef(null);

  const { darkMode, fontSize, fontStyle, reduceMotion, highContrast, colorblindMode, simpleView } = prefs;

  // Esc closes panel; Tab traps focus inside
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") { setOpen(false); triggerRef.current?.focus(); return; }
      if (e.key === "Tab" && panelRef.current) {
        const els = Array.from(panelRef.current.querySelectorAll('button,[role="switch"],[tabindex="0"]')).filter(el => !el.disabled);
        if (!els.length) return;
        if (e.shiftKey && document.activeElement === els[0]) { e.preventDefault(); els[els.length-1].focus(); }
        else if (!e.shiftKey && document.activeElement === els[els.length-1]) { e.preventDefault(); els[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    setTimeout(() => panelRef.current?.querySelector('button,[role="switch"]')?.focus(), 40);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <a href="#main-content" className="a11y-skip">Skip to main content</a>

      {/* ── FAB ── */}
      <button
        ref={triggerRef}
        onClick={() => setOpen(o => !o)}
        aria-label={open ? "Close accessibility settings" : "Open accessibility settings"}
        aria-expanded={open}
        aria-controls="a11y-panel"
        style={{
          position: "fixed", bottom: 24, left: 24, zIndex: 9999,
          width: 46, height: 46, borderRadius: "50%",
          backgroundColor: open ? G.gold : "rgba(4,3,2,0.95)",
          border: `1px solid ${open ? G.gold : G.goldBorder}`,
          color: open ? "#000" : G.goldBright,
          fontSize: 20, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 4px 20px rgba(0,0,0,0.7), 0 0 14px ${G.goldGlow}`,
          backdropFilter: "blur(10px)",
          transition: "all 0.22s ease",
        }}
      >
        <span aria-hidden="true">{open ? "✕" : "⚙"}</span>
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
            width: 288, maxHeight: "calc(100vh - 116px)", overflowY: "auto",
            backgroundColor: G.surface,
            border: `1px solid ${G.goldBorder}`,
            boxShadow: `0 0 60px rgba(0,0,0,0.95)`,
            backdropFilter: "blur(24px)",
          }}
        >
          {/* Sticky header */}
          <div style={{
            padding: "14px 18px 11px", borderBottom: `1px solid ${G.goldBorder}`,
            display: "flex", alignItems: "center", justifyContent: "space-between",
            position: "sticky", top: 0, backgroundColor: G.surface, zIndex: 1,
          }}>
            <div>
              <div style={{ fontFamily: "'Cormorant Garamond',serif", color: G.goldBright, fontSize: 19, fontWeight: 300 }}>
                Accessibility
              </div>
              <div style={{ fontSize: 9, color: G.textDim, fontFamily: "'Jost',sans-serif", letterSpacing: "0.18em", textTransform: "uppercase", marginTop: 2 }}>
                Preferences · Auto-saved
              </div>
            </div>
            <button
              onClick={reset}
              style={{
                background: "none", border: `1px solid ${G.border}`,
                color: G.textDim, fontSize: 9, padding: "4px 10px",
                cursor: "pointer", fontFamily: "'Jost',sans-serif",
                letterSpacing: "0.12em", textTransform: "uppercase",
              }}
            >
              Reset
            </button>
          </div>

          <div style={{ padding: "0 18px 20px" }}>

            {/* ── DISPLAY ── */}
            <Sec>Display</Sec>

            {/* Light / Dark toggle — shows current mode clearly */}
            <Toggle
              label={darkMode ? "🌙  Dark Mode" : "☀️  Light Mode"}
              sub={darkMode ? "Switch to light background" : "Switch to dark background"}
              val={!darkMode}   /* val=true means light is ON */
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
            <div style={{ display: "flex", gap: 6, paddingBottom: 14, borderBottom: `1px solid ${G.border}` }}>
              {[
                { val: "sm", label: "A",  px: 11 },
                { val: "md", label: "A",  px: 14 },
                { val: "lg", label: "A",  px: 17 },
                { val: "xl", label: "A",  px: 21 },
              ].map(s => (
                <button
                  key={s.val}
                  onClick={() => update("fontSize", s.val)}
                  aria-pressed={fontSize === s.val}
                  style={{
                    flex: 1, padding: "8px 0",
                    border: fontSize === s.val ? `1.5px solid ${G.gold}` : `1px solid ${G.border}`,
                    background: fontSize === s.val ? G.goldBg : "rgba(255,255,255,0.03)",
                    color: fontSize === s.val ? G.goldBright : G.textMid,
                    fontSize: s.px, fontWeight: 700,
                    cursor: "pointer", transition: "all 0.15s",
                    boxShadow: fontSize === s.val ? `0 0 10px ${G.goldGlow}` : "none",
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Font preview */}
            <div style={{
              background: "rgba(255,255,255,0.03)", border: `1px solid ${G.border}`,
              padding: "8px 12px", marginTop: 8,
            }}>
              <div style={{ fontSize: 8, color: G.textDim, marginBottom: 4, fontFamily: "'Jost',sans-serif", letterSpacing: "0.14em" }}>PREVIEW</div>
              <div style={{
                color: G.text, lineHeight: 1.6,
                fontSize: { sm: 12, md: 14, lg: 16, xl: 19 }[fontSize],
                fontFamily:
                  fontStyle === "georgia"  ? "Georgia,serif" :
                  fontStyle === "orbitron" ? "'Orbitron',monospace" :
                  "'Jost',sans-serif",
              }}>
                Space debris at 28,000 km/h
              </div>
            </div>

            {/* ── FONT STYLE ── */}
            <Sec>Font Style</Sec>
            <div style={{ display: "flex", gap: 6, paddingBottom: 4, borderBottom: `1px solid ${G.border}` }}>
              {[
                { val: "jost",     label: "Modern",   font: "'Jost',sans-serif"    },
                { val: "georgia",  label: "Serif",    font: "Georgia,serif"        },
                { val: "orbitron", label: "Future",   font: "'Orbitron',monospace" },
              ].map(s => (
                <button
                  key={s.val}
                  onClick={() => update("fontStyle", s.val)}
                  aria-pressed={fontStyle === s.val}
                  style={{
                    flex: 1, padding: "7px 0", fontSize: 10,
                    fontFamily: s.font,
                    cursor: "pointer",
                    border: fontStyle === s.val ? `1.5px solid ${G.gold}` : `1px solid ${G.border}`,
                    background: fontStyle === s.val ? G.goldBg : "rgba(255,255,255,0.03)",
                    color: fontStyle === s.val ? G.goldBright : G.textMid,
                    boxShadow: fontStyle === s.val ? `0 0 10px ${G.goldGlow}` : "none",
                    transition: "all 0.15s",
                  }}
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
              <div style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${G.border}`, padding: "9px 12px", margin: "6px 0 4px" }}>
                {[
                  { icon: "▲", label: "HIGH RISK",   color: "#ef4444" },
                  { icon: "◆", label: "MEDIUM RISK", color: "#f59e0b" },
                  { icon: "●", label: "LOW RISK",    color: "#00E5FF" },
                ].map(r => (
                  <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                    <span aria-hidden="true" style={{ color: r.color, fontSize: 13 }}>{r.icon}</span>
                    <span style={{ color: r.color, fontSize: 10, fontFamily: "'Jost',sans-serif", letterSpacing: "0.1em" }}>{r.label}</span>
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

            {/* Status bar */}
            <div style={{ paddingTop: 16, display: "flex", alignItems: "center", gap: 7 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", flexShrink: 0 }} />
              <span style={{ fontSize: 9, color: G.textDim, fontFamily: "'Jost',sans-serif", letterSpacing: "0.1em" }}>
                Saved · applies on every page
              </span>
            </div>

          </div>
        </div>
      )}
    </>
  );
}