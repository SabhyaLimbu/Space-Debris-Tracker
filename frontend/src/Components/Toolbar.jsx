import { useState, useRef, useCallback, useEffect } from "react";
import * as Cesium from "cesium";

const ic = { width: 18, height: 18, style: { display: "block", pointerEvents: "none" } };

const IHome = () => (
  <svg {...ic} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" />
    <path d="M9 21V12h6v9" />
  </svg>
);

const IRecenter = () => (
  <svg {...ic} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 109-9" />
    <path d="M3 4v8h8" />
    <circle cx="12" cy="12" r="2" fill="#fff" stroke="none" />
  </svg>
);

const IGlobeClassic = () => (
  <svg {...ic} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3c-2.5 3-4 5.5-4 9s1.5 6 4 9" />
    <path d="M12 3c2.5 3 4 5.5 4 9s-1.5 6-4 9" />
  </svg>
);

const IGlobePhoto = () => (
  <svg {...ic} viewBox="0 0 24 24" fill="none" style={{ display: "block", pointerEvents: "none" }}>
    <circle cx="12" cy="12" r="9" stroke="#fff" strokeWidth="1.8" />
    <path d="M7 9c1.5-1 3.5-1.5 5-.5s2.5 3 1.5 5-3 3-5 2" stroke="#55aaff" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="12" cy="12" r="2.5" fill="#55aaff" />
  </svg>
);

const IGlobeMap = () => (
  <svg {...ic} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="3,6 9,3 15,6 21,3 21,18 15,21 9,18 3,21" />
    <line x1="9" y1="3" x2="9" y2="18" />
    <line x1="15" y1="6" x2="15" y2="21" />
  </svg>
);

const ILatLon = () => (
  <svg {...ic} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" style={{ display: "block", pointerEvents: "none" }}>
    <circle cx="12" cy="12" r="9" />
    <ellipse cx="12" cy="12" rx="9" ry="4" />
    <line x1="12" y1="3" x2="12" y2="21" />
  </svg>
);

const ISparkles = () => (
  <svg {...ic} viewBox="0 0 24 24" fill="#fff" stroke="none" style={{ display: "block", pointerEvents: "none" }}>
    <path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5z" />
    <path d="M19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8z" opacity="0.7" />
    <path d="M5 17l.5 1.5L7 19l-1.5.5L5 21l-.5-1.5L3 19l1.5-.5z" opacity="0.5" />
  </svg>
);

const ISun = () => (
  <svg {...ic} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" style={{ display: "block", pointerEvents: "none" }}>
    <circle cx="12" cy="12" r="4" />
    <line x1="12" y1="2" x2="12" y2="5" /><line x1="12" y1="19" x2="12" y2="22" />
    <line x1="4.22" y1="4.22" x2="6.34" y2="6.34" /><line x1="17.66" y1="17.66" x2="19.78" y2="19.78" />
    <line x1="2" y1="12" x2="5" y2="12" /><line x1="19" y1="12" x2="22" y2="12" />
    <line x1="4.22" y1="19.78" x2="6.34" y2="17.66" /><line x1="17.66" y1="6.34" x2="19.78" y2="4.22" />
  </svg>
);

const ICloud = () => (
  <svg {...ic} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", pointerEvents: "none" }}>
    <path d="M18 10a6 6 0 00-11.8-1.5A5 5 0 105 19h13a4 4 0 000-8z" />
  </svg>
);

const ICamera = () => (
  <svg {...ic} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", pointerEvents: "none" }}>
    <path d="M4 7h2l2-3h8l2 3h2a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);

const ISettings = () => (
  <svg {...ic} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", pointerEvents: "none" }}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
  </svg>
);

// ── Texture config ────────────────────────────────────────────────────────────
// Index 0 = Classic (Ion 3845), 1 = Map (OSM), 2 = Default (original Cesium World Imagery)
const TEXTURES      = ["classic", "map", "default"];
const TEXTURE_LABEL = { classic: "Classic", map: "Map Style", default: "Default" };

// ── helpers ───────────────────────────────────────────────────────────────────

function isAlive(viewer) {
  return viewer && typeof viewer.isDestroyed === "function" && !viewer.isDestroyed();
}

// Remove all non-grid, non-cloud layers then add the new base at index 0
async function applyTexture(viewer, style) {
  if (!isAlive(viewer)) return;
  try {
    const layers = viewer.imageryLayers;

    // Remove current base layer(s)
    for (let i = layers.length - 1; i >= 0; i--) {
      const l = layers.get(i);
      if (!l._isGrid && !l._isClouds) { layers.remove(l); break; }
    }

    let provider;

    if (style === "classic") {
      // Ion assetId 3845 — older Cesium World Imagery style
      provider = await Cesium.IonImageryProvider.fromAssetId(3845);
    } else if (style === "map") {
      provider = new Cesium.UrlTemplateImageryProvider({
        url:    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        credit: "© OpenStreetMap contributors",
      });
    } else {
      // "default" — restore original Cesium World Imagery (same as what CesiumEarth boots with)
      provider = await Cesium.IonImageryProvider.fromAssetId(2);
    }

    const newLayer = layers.addImageryProvider(provider, 0);
    newLayer._isBase = true;

    // Colour grading per style
    if (style === "classic") {
      newLayer.saturation = 1.2; newLayer.brightness = 0.85; newLayer.contrast = 1.1;
    } else if (style === "map") {
      newLayer.saturation = 0.8; newLayer.brightness = 0.6;  newLayer.contrast = 1.2;
    } else {
      // default — no adjustments, match CesiumEarth initial state
      newLayer.saturation = 1.0; newLayer.brightness = 1.0;  newLayer.contrast  = 1.0;
    }
  } catch (e) { console.warn("applyTexture:", e); }
}

let _gridLayer = null;

function toggleLatLonGrid(viewer, show) {
  if (!isAlive(viewer)) return;
  try {
    if (!show) {
      if (_gridLayer) { viewer.imageryLayers.remove(_gridLayer); _gridLayer = null; }
      return;
    }
    _gridLayer = viewer.imageryLayers.addImageryProvider(
      new Cesium.GridImageryProvider({
        cells:     8,
        color:     new Cesium.Color(0.7, 0.7, 1.0, 0.35),
        glowWidth: 0,
      })
    );
    _gridLayer._isGrid = true;
  } catch (e) { console.warn("toggleLatLonGrid:", e); }
}

async function addCloudsLayer(viewer) {
  if (!isAlive(viewer)) return null;
  try {
    // Use the async factory — works with both old and new Cesium versions
    const provider = await Cesium.IonImageryProvider.fromAssetId(2288981);
    const layer    = viewer.imageryLayers.addImageryProvider(provider);
    layer._isClouds = true;
    layer.alpha     = 0.6;
    return layer;
  } catch (e) { console.warn("addCloudsLayer:", e); return null; }
}

function doScreenshot(viewer, onDone) {
  if (!isAlive(viewer)) return;
  try {
    const off = viewer.scene.postRender.addEventListener(() => {
      off();
      viewer.scene.canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a   = Object.assign(document.createElement("a"), {
          href: url, download: `space-debris-${Date.now()}.png`,
        });
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
        onDone?.();
      }, "image/png");
    });
  } catch (e) { console.warn("doScreenshot:", e); }
}

// ── Tooltip ───────────────────────────────────────────────────────────────────

function Tooltip({ text }) {
  if (!text) return null;
  return (
    <div style={{
      position: "absolute", bottom: "calc(100% + 8px)", left: "50%",
      transform: "translateX(-50%)",
      background: "rgba(0,0,0,0.92)", border: "1px solid rgba(255,255,255,0.15)",
      borderRadius: 6, padding: "4px 10px", fontSize: 11, color: "#ccc",
      letterSpacing: "0.05em", whiteSpace: "nowrap", pointerEvents: "none", zIndex: 9999,
    }}>{text}</div>
  );
}

// ── Settings Panel ────────────────────────────────────────────────────────────
// Rendered via a portal-style fixed overlay so it's never clipped by overflow:auto

function SettingsPanel({ onClose, viewer, depthTest, setDepthTest, msaa, setMsaa, anchorRef }) {
  const [pos, setPos] = useState({ bottom: 0, right: 0 });

  // Position above the settings button
  useEffect(() => {
    if (!anchorRef?.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    setPos({
      bottom: window.innerHeight - rect.top + 8,
      right:  window.innerWidth  - rect.right,
    });
  }, [anchorRef]);

  const settings = [
    {
      label: "Depth Test Disable",
      desc:  "Shows objects through Earth",
      val:   depthTest,
      set:   (v) => {
        setDepthTest(v);
        if (isAlive(viewer)) { try { viewer.scene.globe.depthTestAgainstTerrain = v; } catch {} }
      },
    },
    {
      label: "Anti-aliasing (MSAA)",
      desc:  "Smoother edges",
      val:   msaa,
      set:   (v) => {
        setMsaa(v);
        if (isAlive(viewer)) { try { viewer.scene.msaaSamples = v ? 4 : 1; } catch {} }
      },
    },
  ];

  return (
    <div style={{
      position: "fixed",
      bottom:   pos.bottom,
      right:    pos.right,
      background:   "rgba(4,8,20,0.97)",
      border:       "1px solid rgba(255,255,255,0.15)",
      borderRadius: 12,
      padding:      "14px 16px",
      width:        220,
      zIndex:       99999,
      boxShadow:    "0 8px 32px rgba(0,0,0,0.7)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ color: "#fff", fontSize: 12, fontWeight: 700, letterSpacing: "0.1em" }}>SETTINGS</span>
        <button onClick={onClose} style={{ color: "#888", background: "none", border: "none", cursor: "pointer", fontSize: 16, lineHeight: 1 }}>✕</button>
      </div>

      {settings.map(s => (
        <div key={s.label} style={{ marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ color: "#ccc", fontSize: 11, fontWeight: 600 }}>{s.label}</div>
              <div style={{ color: "#555", fontSize: 10 }}>{s.desc}</div>
            </div>
            <div onClick={() => s.set(!s.val)} style={{
              width: 36, height: 20, borderRadius: 10, cursor: "pointer",
              backgroundColor: s.val ? "#4a90e2" : "#333",
              position: "relative", transition: "background 0.2s", flexShrink: 0,
            }}>
              <div style={{
                position: "absolute", top: 2, left: s.val ? 18 : 2,
                width: 16, height: 16, borderRadius: "50%",
                backgroundColor: "#fff", transition: "left 0.2s",
              }} />
            </div>
          </div>
        </div>
      ))}

      <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", marginTop: 8, paddingTop: 8 }}>
        <div style={{ color: "#555", fontSize: 10, textAlign: "center" }}>Space Debris Tracker v1.0</div>
      </div>
    </div>
  );
}

// ── Btn ───────────────────────────────────────────────────────────────────────

function Btn({ children, onClick, title, active = false, size = 34, style: extraStyle = {} }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        width: size, height: size,
        display: "flex", alignItems: "center", justifyContent: "center",
        borderRadius: 8, padding: 0, cursor: "pointer", flexShrink: 0,
        transition: "background 0.15s, border-color 0.15s",
        border: active
          ? "1px solid rgba(100,160,255,0.55)"
          : hover ? "1px solid rgba(255,255,255,0.25)" : "1px solid rgba(255,255,255,0.12)",
        background: active
          ? "rgba(50,110,255,0.28)"
          : hover ? "rgba(255,255,255,0.1)" : "rgba(15,23,42,1)",
        ...extraStyle,
      }}
    >
      {children}
    </button>
  );
}

// ── Main Toolbar ──────────────────────────────────────────────────────────────

export default function Toolbar({ viewer }) {
  const [textureIdx,   setTextureIdx]   = useState(2);   // 2 = default
  const [latLon,       setLatLon]       = useState(false);
  const [stars,        setStars]        = useState(true);
  const [lighting,     setLighting]     = useState(false);
  const [clouds,       setClouds]       = useState(false);
  const [fpsOn,        setFpsOn]        = useState(false);
  const [tooltip,      setTooltip]      = useState("");
  const [ssFlash,      setSsFlash]      = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [depthTest,    setDepthTest]    = useState(false);
  const [msaa,         setMsaa]         = useState(false);

  const tipTimer       = useRef(null);
  const cloudsLayerRef = useRef(null);
  const settingsBtnRef = useRef(null);   // anchor for the settings panel position

  const tip = useCallback((msg) => {
    setTooltip(msg);
    clearTimeout(tipTimer.current);
    tipTimer.current = setTimeout(() => setTooltip(""), 1800);
  }, []);

  useEffect(() => {
    if (!isAlive(viewer)) return;
    try {
      if (viewer.scene?.skyBox)        viewer.scene.skyBox.show        = stars;
      if (viewer.scene?.skyAtmosphere) viewer.scene.skyAtmosphere.show = stars;
    } catch {}
  }, [viewer, stars]);

  // Close settings when clicking outside
  useEffect(() => {
    if (!showSettings) return;
    const handler = (e) => {
      if (settingsBtnRef.current && !settingsBtnRef.current.contains(e.target)) {
        setShowSettings(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showSettings]);

  // ── handlers ──────────────────────────────────────────────────────────────

  const handleHome = () => {
    if (!isAlive(viewer)) return;
    try { viewer.camera.flyHome(1.5); tip("Home view"); }
    catch (e) { console.warn(e); }
  };

  const handleRecenter = () => {
    if (!isAlive(viewer)) return;
    try {
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(0, 0, 20_000_000),
        duration: 1.2,
      });
      tip("Recentered");
    } catch (e) { console.warn(e); }
  };

  const cycleTexture = () => {
    const next = (textureIdx + 1) % TEXTURES.length;
    setTextureIdx(next);
    applyTexture(viewer, TEXTURES[next]);   // async but fire-and-forget is fine
    tip(TEXTURE_LABEL[TEXTURES[next]]);
  };

  const handleLatLon = () => {
    const next = !latLon;
    setLatLon(next);
    toggleLatLonGrid(viewer, next);
    tip(`Lat/Lon Grid: ${next ? "ON" : "OFF"}`);
  };

  const handleStars = () => {
    const next = !stars;
    setStars(next);
    if (isAlive(viewer)) {
      try {
        if (viewer.scene.skyBox)        viewer.scene.skyBox.show        = next;
        if (viewer.scene.skyAtmosphere) viewer.scene.skyAtmosphere.show = next;
      } catch {}
    }
    tip(`Stars: ${next ? "ON" : "OFF"}`);
  };

  const handleLighting = () => {
    const next = !lighting;
    setLighting(next);
    if (isAlive(viewer)) {
      try { viewer.scene.globe.enableLighting = next; } catch {}
    }
    tip(`Sun Lighting: ${next ? "ON" : "OFF"}`);
  };

  const handleClouds = () => {
    const next = !clouds;
    setClouds(next);
    if (!isAlive(viewer)) return;

    if (next) {
      // Add async, store ref when resolved
      addCloudsLayer(viewer).then(layer => {
        cloudsLayerRef.current = layer;
      });
    } else {
      // Remove whatever layer we stored
      if (cloudsLayerRef.current) {
        try { viewer.imageryLayers.remove(cloudsLayerRef.current); } catch {}
        cloudsLayerRef.current = null;
      } else {
        // Fallback: scan and remove any _isClouds layer
        for (let i = viewer.imageryLayers.length - 1; i >= 1; i--) {
          const l = viewer.imageryLayers.get(i);
          if (l._isClouds) { viewer.imageryLayers.remove(l); break; }
        }
      }
    }
    tip(`Clouds: ${next ? "ON" : "OFF"}`);
  };

  const handleScreenshot = () => {
    if (!isAlive(viewer)) return;
    setSsFlash(true);
    doScreenshot(viewer, () => setSsFlash(false));
    tip("Screenshot saved");
  };

  const handleFps = () => {
    const next = !fpsOn;
    setFpsOn(next);
    if (isAlive(viewer)) {
      try { viewer.scene.debugShowFramesPerSecond = next; } catch {}
    }
    tip(`FPS Counter: ${next ? "ON" : "OFF"}`);
  };

  // ── render ────────────────────────────────────────────────────────────────

  const TextureIcon = [IGlobeClassic, IGlobeMap, IGlobePhoto][textureIdx];
  const isMobile    = typeof window !== "undefined" && window.innerWidth < 640;
  const btnSize     = isMobile ? 28 : 34;
  const gap         = isMobile ? 2  : 4;

  return (
    <>
      <div style={{
        position: "absolute", bottom: isMobile ? 10 : 20,
        left: "50%", transform: "translateX(-50%)",
        zIndex: 50, display: "flex", flexDirection: "column", alignItems: "center",
        userSelect: "none", maxWidth: "calc(100vw - 100px)",
      }}>
        {/* Tooltip sits above the bar, outside overflow container */}
        <div style={{ position: "relative", width: "100%" }}>
          <Tooltip text={tooltip} />
        </div>

        <div style={{
          display: "flex", alignItems: "center", gap,
          background: "rgba(4,8,20,0.92)",
          backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
          padding: isMobile ? "4px 6px" : "6px 8px",
          borderRadius: 14, border: "1px solid rgba(255,255,255,0.13)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)",
          // NO overflowX here — that was clipping the settings panel
        }}>
          <Btn size={btnSize} title="Home View" onClick={handleHome}><IHome /></Btn>
          <Btn size={btnSize} title="Recenter"  onClick={handleRecenter}><IRecenter /></Btn>

          <Btn
            size={btnSize}
            title={`Map Style: ${TEXTURE_LABEL[TEXTURES[textureIdx]]} — click to cycle`}
            onClick={cycleTexture}
            active={textureIdx !== 2}
          >
            <TextureIcon />
          </Btn>

          <Btn size={btnSize} title={`Lat/Lon Grid: ${latLon ? "ON" : "OFF"}`}   onClick={handleLatLon}   active={latLon}><ILatLon /></Btn>
          <Btn size={btnSize} title={`Stars & Sky: ${stars ? "ON" : "OFF"}`}     onClick={handleStars}    active={stars}><ISparkles /></Btn>
          <Btn size={btnSize} title={`Sun Lighting: ${lighting ? "ON" : "OFF"}`} onClick={handleLighting} active={lighting}><ISun /></Btn>
          <Btn size={btnSize} title={`Cloud Layer: ${clouds ? "ON" : "OFF"}`}    onClick={handleClouds}   active={clouds}><ICloud /></Btn>
          <Btn size={btnSize} title="Save Screenshot" onClick={handleScreenshot}  active={ssFlash}><ICamera /></Btn>

          {/* Settings button — ref used to anchor the panel */}
          <div ref={settingsBtnRef} style={{ position: "relative", flexShrink: 0 }}>
            <Btn
              size={btnSize}
              title="Settings"
              onClick={() => setShowSettings(s => !s)}
              active={showSettings}
            >
              <ISettings />
            </Btn>
          </div>

          <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.1)", margin: "0 2px", flexShrink: 0 }} />

          <button onClick={handleFps} title={`FPS Counter: ${fpsOn ? "ON" : "OFF"}`}
            style={{
              height: btnSize, minWidth: isMobile ? 36 : 44, padding: "0 6px",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              borderRadius: 8,
              border: `1px solid ${fpsOn ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.15)"}`,
              background: fpsOn ? "rgba(255,255,255,0.18)" : "rgba(15,23,42,1)",
              cursor: "pointer", lineHeight: 1, gap: 1,
              transition: "background 0.15s, border-color 0.15s", flexShrink: 0,
            }}>
            <span style={{ fontSize: isMobile ? 11 : 14, fontWeight: 700, color: "#fff", fontFamily: "monospace", lineHeight: 1 }}>60</span>
            <span style={{ fontSize: 8, letterSpacing: "0.15em", color: "rgba(255,255,255,0.5)", fontFamily: "monospace" }}>FPS</span>
          </button>
        </div>
      </div>

      {/* Settings panel rendered at fixed position — never clipped */}
      {showSettings && (
        <SettingsPanel
          viewer={viewer}
          onClose={() => setShowSettings(false)}
          depthTest={depthTest} setDepthTest={setDepthTest}
          msaa={msaa}           setMsaa={setMsaa}
          anchorRef={settingsBtnRef}
        />
      )}
    </>
  );
}