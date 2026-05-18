export default function MissionVideo() {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        right: "-14%",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        pointerEvents: "none",
        opacity: 0.82,
        zIndex: 1,
      }}
    >
      <video
        src="/images/HeroSection2.mp4"
        autoPlay
        loop
        muted
        playsInline
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",

          /* original cinematic brightness */
          filter:
            "brightness(1) contrast(1.05) saturate(1)",

          transform: "scale(1.12)",
        }}
      />

      {/* cinematic fade overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,

          background:
          "linear-gradient(90deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.42) 28%, rgba(0,0,0,0.12) 58%, rgba(0,0,0,0.02) 100%)"
        }}
      />
    </div>
  );
}