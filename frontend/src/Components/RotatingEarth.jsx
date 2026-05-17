export default function RotatingEarth() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background:
          "radial-gradient(circle at 78% 50%, rgba(35,70,120,0.18), transparent 40%), linear-gradient(to right, #02050b 0%, #03101d 45%, #071a2d 100%)",
      }}
    >
      {/* Cinematic dark overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to right, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.72) 35%, rgba(0,0,0,0.15) 70%, rgba(0,0,0,0.4) 100%)",
          zIndex: 2,
          pointerEvents: "none",
        }}
      />

      <video
        src="/images/RotatingEarth.mp4"
        autoPlay
        loop
        muted
        playsInline
       style={{
        position:   "absolute",
        width:      "130%",
        height:     "100%",
        objectFit:  "cover",
        objectPosition: "center center",
        pointerEvents: "none",
        userSelect: "none",
        filter: "brightness(1.4) contrast(1.1) saturate(1.2)",
        }}

      />
    </div>
  );
}