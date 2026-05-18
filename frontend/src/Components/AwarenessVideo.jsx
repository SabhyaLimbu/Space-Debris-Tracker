export default function AwarenessVideo() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 1,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <video
        src="/images/HeroSection3.mp4"
        autoPlay
        loop
        muted
        playsInline
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.95,

          filter:
            "brightness(0.95) contrast(1.02) saturate(0.9)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,

          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.12) 35%, rgba(0,0,0,0.28) 70%, rgba(0,0,0,0.72) 100%)",
        }}
      />
    </div>
  );
}