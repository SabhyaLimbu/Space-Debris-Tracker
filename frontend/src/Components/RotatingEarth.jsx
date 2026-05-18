export default function RotatingEarth() {
  return (
    <div style={{
      position: "absolute",
      inset: 0,
      overflow: "hidden",
    }}>
      {/* Video — full background */}
      <video
        src="/images/HeroSection.mp4"
        autoPlay
        loop
        muted
        playsInline
        style={{
          position:        "absolute",
          top:             "50%",
          left:            "50%",
          transform:       "translate(-50%, -50%)",
          minWidth:        "100%",
          minHeight:       "100%",
          width:           "auto",
          height:          "auto",
          objectFit:       "cover",
          pointerEvents:   "none",
          userSelect:      "none",
          filter:          "brightness(1.3) contrast(1.05) saturate(1.1)",
        }}
      />

      {/* Dark overlay — left side darker so text is readable */}
      <div style={{
        position:   "absolute",
        inset:      0,
        background: "linear-gradient(to right, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.65) 35%, rgba(0,0,0,0.15) 65%, rgba(0,0,0,0.3) 100%)",
        zIndex:     2,
        pointerEvents: "none",
      }} />

      {/* Top fade */}
      <div style={{
        position:   "absolute",
        top:        0, left: 0, right: 0,
        height:     "15%",
        background: "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 100%)",
        zIndex:     3,
        pointerEvents: "none",
      }} />

      {/* Bottom fade */}
      <div style={{
        position:   "absolute",
        bottom:     0, left: 0, right: 0,
        height:     "20%",
        background: "linear-gradient(to top, #000 0%, transparent 100%)",
        zIndex:     3,
        pointerEvents: "none",
      }} />
    </div>
  );
}