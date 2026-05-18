import { useState, useEffect } from "react";

export default function AccessibilityToolbar() {
  const [open,         setOpen]         = useState(false);
  const [fontSize,     setFontSize]     = useState("medium");
  const [highContrast, setHighContrast] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [lightMode,    setLightMode]    = useState(false);

  // Load saved preferences
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("a11y_prefs") || "{}");
    if (saved.fontSize)     setFontSize(saved.fontSize);
    if (saved.highContrast) setHighContrast(saved.highContrast);
    if (saved.reduceMotion) setReduceMotion(saved.reduceMotion);
    if (saved.lightMode)    setLightMode(saved.lightMode);
  }, []);

  // Apply preferences to document
  useEffect(() => {
    const root = document.documentElement;

    // Font size
    const sizes = { small: "14px", medium: "16px", large: "19px" };
    root.style.fontSize = sizes[fontSize];

    // High contrast
    if (highContrast) {
      root.style.setProperty("--contrast-boost", "1");
      document.body.style.filter = "contrast(1.25)";
    } else {
      document.body.style.filter = "";
    }

    // Reduce motion
    if (reduceMotion) {
      const style = document.getElementById("reduce-motion-style") || document.createElement("style");
      style.id = "reduce-motion-style";
      style.innerHTML = `*, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }`;
      document.head.appendChild(style);
    } else {
      const style = document.getElementById("reduce-motion-style");
      if (style) style.remove();
    }

    // Light mode — use class on html element
    if (lightMode) {
    document.documentElement.classList.add("light-mode");
    } else {
    document.documentElement.classList.remove("light-mode");
    }

    // Save
    localStorage.setItem("a11y_prefs", JSON.stringify({
      fontSize, highContrast, reduceMotion, lightMode
    }));

  }, [fontSize, highContrast, reduceMotion, lightMode]);

  return (
    <>
      {/* Floating trigger button */}
      <button
        onClick={() => setOpen(!open)}
        title="Accessibility Options"
        aria-label="Open accessibility options"
        style={{
          position:        "fixed",
          bottom:          24,
          left:            24,
          zIndex:          9999,
          width:           44,
          height:          44,
          borderRadius:    "50%",
          background:      open ? "#ffdd59" : "rgba(0,0,0,0.8)",
          border:          "1px solid rgba(255,221,89,0.4)",
          color:           open ? "#000" : "#ffdd59",
          fontSize:        20,
          cursor:          "pointer",
          display:         "flex",
          alignItems:      "center",
          justifyContent:  "center",
          boxShadow:       "0 4px 20px rgba(0,0,0,0.4)",
          transition:      "all 0.2s",
        }}
      >
        ♿
      </button>

      {/* Panel */}
      {open && (
        <div style={{
          position:     "fixed",
          bottom:       76,
          left:         24,
          zIndex:       9999,
          background:   "rgba(10,10,10,0.97)",
          border:       "1px solid rgba(255,221,89,0.2)",
          borderRadius: 16,
          padding:      "20px 24px",
          width:        260,
          boxShadow:    "0 8px 40px rgba(0,0,0,0.6)",
          backdropFilter: "blur(20px)",
        }}>

          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <span style={{ color: "#ffdd59", fontSize: 11, fontWeight: 700, letterSpacing: "0.15em", fontFamily: "'Orbitron',sans-serif" }}>
              ACCESSIBILITY
            </span>
            <button onClick={() => setOpen(false)}
              style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: 18, lineHeight: 1 }}>
              ×
            </button>
          </div>

          {/* Font Size */}
          <div style={{ marginBottom: 18 }}>
            <p style={{ color: "#9ca3af", fontSize: 11, marginBottom: 8, letterSpacing: "0.05em" }}>Text Size</p>
            <div style={{ display: "flex", gap: 8 }}>
              {["small", "medium", "large"].map(size => (
                <button key={size} onClick={() => setFontSize(size)}
                  style={{
                    flex:         1,
                    padding:      "7px 0",
                    borderRadius: 6,
                    border:       `1px solid ${fontSize === size ? "#ffdd59" : "rgba(255,255,255,0.1)"}`,
                    background:   fontSize === size ? "rgba(255,221,89,0.15)" : "transparent",
                    color:        fontSize === size ? "#ffdd59" : "#6b7280",
                    fontSize:     size === "small" ? 10 : size === "medium" ? 12 : 14,
                    cursor:       "pointer",
                    fontWeight:   600,
                    transition:   "all 0.2s",
                  }}>
                  A
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          {[
            { label: "High Contrast",  sub: "Increase text contrast",        val: highContrast, set: setHighContrast },
            { label: "Reduce Motion",  sub: "Stop all animations",           val: reduceMotion, set: setReduceMotion },
            { label: "Light Mode",     sub: "Switch to light background",    val: lightMode,    set: setLightMode    },
          ].map((item, i) => (
            <div key={i} style={{
              display:       "flex",
              justifyContent:"space-between",
              alignItems:    "center",
              paddingBottom: 14,
              marginBottom:  14,
              borderBottom:  i < 2 ? "1px solid rgba(255,255,255,0.05)" : "none",
            }}>
              <div>
                <p style={{ color: "#e4e4e7", fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{item.label}</p>
                <p style={{ color: "#4b5563", fontSize: 10 }}>{item.sub}</p>
              </div>
              {/* Toggle switch */}
              <div onClick={() => item.set(!item.val)}
                style={{
                  width:        44,
                  height:       24,
                  borderRadius: 12,
                  background:   item.val ? "#ffdd59" : "rgba(255,255,255,0.1)",
                  cursor:       "pointer",
                  position:     "relative",
                  transition:   "background 0.2s",
                  flexShrink:   0,
                }}>
                <div style={{
                  position:   "absolute",
                  top:        3,
                  left:       item.val ? 23 : 3,
                  width:      18,
                  height:     18,
                  borderRadius: "50%",
                  background: item.val ? "#000" : "#6b7280",
                  transition: "left 0.2s",
                }} />
              </div>
            </div>
          ))}

          {/* Reset */}
          <button
            onClick={() => {
              setFontSize("medium");
              setHighContrast(false);
              setReduceMotion(false);
              setLightMode(false);
            }}
            style={{
              width:        "100%",
              padding:      "9px 0",
              background:   "transparent",
              border:       "1px solid rgba(255,255,255,0.1)",
              borderRadius: 8,
              color:        "#6b7280",
              fontSize:     11,
              cursor:       "pointer",
              fontFamily:   "inherit",
              transition:   "all 0.2s",
            }}
            onMouseEnter={e => { e.target.style.borderColor = "rgba(255,221,89,0.3)"; e.target.style.color = "#ffdd59"; }}
            onMouseLeave={e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; e.target.style.color = "#6b7280"; }}
          >
            Reset to Default
          </button>
        </div>
      )}
    </>
  );
}