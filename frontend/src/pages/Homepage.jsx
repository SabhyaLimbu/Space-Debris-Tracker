import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import CesiumEarth from "../Components/CesiumEarth";

/* ═══════════════════════════════════════════════════
   CANVAS — DEBRIS FRAGMENT OVERLAY (LeoLabs style)
   ═══════════════════════════════════════════════════ */
function DebrisFragmentCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;

    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const SHARD_COLORS = [
      "rgba(255,221,89,",
      "rgba(255,200,60,",
      "rgba(255,255,200,",
      "rgba(200,230,255,",
      "rgba(255,255,255,",
    ];

    const shards = Array.from({ length: 180 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist  = 0.22 + Math.random() * 0.32;
      return {
        orbitAngle: angle,
        orbitSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.0004 + Math.random() * 0.0012),
        orbitDist:  dist,
        orbitTilt:  0.28 + Math.random() * 0.22,
        w:   2 + Math.random() * 8,
        h:   1 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.04,
        color: SHARD_COLORS[Math.floor(Math.random() * SHARD_COLORS.length)],
        baseOp: 0.18 + Math.random() * 0.55,
        phase:  Math.random() * Math.PI * 2,
        phaseSpd: 0.008 + Math.random() * 0.018,
        trail: [],
      };
    });

    const draw = () => {
      canvas.width = canvas.offsetWidth;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const GX = canvas.width  * 0.68;
      const GY = canvas.height * 0.50;
      const GR = Math.min(canvas.width, canvas.height) * 0.34;

      shards.forEach(s => {
        s.orbitAngle += s.orbitSpeed;
        s.rot        += s.rotSpeed;
        s.phase      += s.phaseSpd;

        const R  = s.orbitDist * GR * 2.1;
        const sx = GX + Math.cos(s.orbitAngle) * R;
        const sy = GY + Math.sin(s.orbitAngle) * R * s.orbitTilt;

        s.trail.push({ x: sx, y: sy, rot: s.rot });
        if (s.trail.length > 6) s.trail.shift();
        s.trail.forEach((pt, i) => {
          const tOp = (i / s.trail.length) * s.baseOp * 0.35;
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.fillStyle = s.color + tOp.toFixed(3) + ")";
          ctx.fillRect(-s.w / 2, -s.h / 2, s.w * 0.7, s.h);
          ctx.restore();
        });

        const op = Math.max(0, s.baseOp * (0.6 + Math.sin(s.phase) * 0.4));

        const glowR = Math.max(s.w, s.h) * 2.2;
        const grd = ctx.createRadialGradient(sx, sy, 0, sx, sy, glowR);
        grd.addColorStop(0,   s.color + (op * 0.55).toFixed(3) + ")");
        grd.addColorStop(1,   s.color + "0)");
        ctx.beginPath();
        ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(s.rot);
        ctx.fillStyle = s.color + op.toFixed(3) + ")";
        ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
        ctx.restore();
      });

      raf = requestAnimationFrame(draw);
    };

    let running = true;
    const loop = () => { if (!running) return; draw(); };
    raf = requestAnimationFrame(loop);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      style={{
        position: "absolute", inset: 0,
        width: "100%", height: "100%",
        pointerEvents: "none", zIndex: 2,
      }}
    />
  );
}

/* ═══════════════════════════════════════════════════
   STARFIELD CANVAS
   ═══════════════════════════════════════════════════ */
function StarfieldCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    const stars = Array.from({ length: 220 }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.1 + 0.2,
      t: Math.random() * Math.PI * 2,
      s: Math.random() * 0.006 + 0.002,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(s => {
        s.t += s.s;
        const op = Math.max(0, 0.10 + Math.sin(s.t) * 0.18);
        ctx.beginPath();
        ctx.arc(s.x * canvas.width, s.y * canvas.height, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${op})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return (
    <canvas
      ref={ref}
      style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}
    />
  );
}

/* ═══════════════════════════════════════════════════
   SCROLL REVEAL HOOK
   ═══════════════════════════════════════════════════ */
function useReveal(deps = []) {
  useEffect(() => {
    const observe = () => {
      const els = document.querySelectorAll(".reveal");
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.style.opacity   = "1";
            e.target.style.transform = "translateY(0)";
            obs.unobserve(e.target);
          }
        });
      }, { threshold: 0.08 });
      els.forEach(el => obs.observe(el));
      return obs;
    };
    const obs = observe();
    const t = setTimeout(() => { obs.disconnect(); observe(); }, 400);
    return () => { obs.disconnect(); clearTimeout(t); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

const R = (delay = 0) => ({
  className: "reveal",
  style: {
    opacity:    0,
    transform:  "translateY(36px)",
    transition: `opacity 0.9s ease ${delay}s, transform 0.9s ease ${delay}s`,
  },
});

/* ═══════════════════════════════════════════════════
   MAIN HOMEPAGE
   ═══════════════════════════════════════════════════ */
const Homepage = ({ onGetStarted }) => {
  const navigate = useNavigate();
  const [news,         setNews]         = useState([]);
  const [newsLoading,  setNewsLoading]  = useState(true);
  const [newsError,    setNewsError]    = useState(false);
  const [scrollY,      setScrollY]      = useState(0);

  useEffect(() => {
    fetch("https://api.spaceflightnewsapi.net/v4/articles/?limit=20")
      .then(r => r.json())
      .then(data => {
        const shuffled = (data.results || []).sort(() => 0.5 - Math.random()).slice(0, 4);
        setNews(shuffled);
        setNewsLoading(false);
      })
      .catch(() => { setNewsError(true); setNewsLoading(false); });
  }, []);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useReveal([news]);

  const navScrolled = scrollY > 60;

  return (
    <div style={{ backgroundColor: "#000", color: "#fff", fontFamily: "'Inter','Helvetica Neue',Arial,sans-serif", overflowX: "hidden", position: "relative" }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Orbitron:wght@400;700;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }

        /* ─── HIDE ALL CESIUM TOOLBAR / UI ─── */
        .cesium-viewer-toolbar,
        .cesium-viewer-animationContainer,
        .cesium-viewer-timelineContainer,
        .cesium-viewer-fullscreenContainer,
        .cesium-viewer-vrContainer,
        .cesium-viewer-geocoderContainer,
        .cesium-viewer-homeButtonContainer,
        .cesium-viewer-sceneModePicker,
        .cesium-viewer-projectionPickerContainer,
        .cesium-viewer-navigationHelpButtonContainer,
        .cesium-viewer-infoBoxContainer,
        .cesium-viewer-selectionIndicatorContainer,
        .cesium-widget-credits,
        .cesium-viewer-bottom,
        .cesium-credit-container,
        .cesium-credit-logoContainer,
        .cesium-infoBox,
        .cesium-selection-wrapper,
        .cesium-navigation-help,
        .cesium-performanceDisplay-defaultContainer { 
          display: none !important; 
          opacity: 0 !important; 
          pointer-events: none !important; 
        }

        /* ─── DISABLE ALL CESIUM MOUSE/SCROLL INTERACTION ─── */
        .cesium-widget,
        .cesium-widget canvas,
        .cesium-viewer canvas {
          pointer-events: none !important;
          touch-action: none !important;
        }

        /* ─── EARTH GLOW PULSE ─── */
        @keyframes earthGlowPulse {
          0%, 100% {
            box-shadow:
              0 0 60px 25px  rgba(255, 200, 80, 0.20),
              0 0 130px 55px rgba(255, 140, 20, 0.11),
              0 0 230px 90px rgba(80,  150, 255, 0.07);
          }
          50% {
            box-shadow:
              0 0 90px 40px  rgba(255, 200, 80, 0.32),
              0 0 180px 75px rgba(255, 140, 20, 0.18),
              0 0 320px 120px rgba(80, 150, 255, 0.11);
          }
        }

        /* ─── IMAGE GLOW on hover ─── */
        .img-glow {
          transition: box-shadow 0.38s ease, border-color 0.38s ease, transform 0.38s cubic-bezier(0.16,1,0.3,1) !important;
        }
        .img-glow:hover {
          box-shadow:
            0 0 38px 8px  rgba(255, 221, 89, 0.28),
            0 0 80px 22px rgba(255, 160, 20, 0.14),
            0 0 140px 40px rgba(255, 221, 89, 0.06) !important;
          border-color: rgba(255, 221, 89, 0.45) !important;
          transform: translateY(-5px) scale(1.012) !important;
        }

        /* ─── NEWS CARD GLOW on hover ─── */
        .news-card {
          transition: box-shadow 0.32s ease, border-color 0.32s ease, transform 0.32s cubic-bezier(0.16,1,0.3,1) !important;
        }
        .news-card:hover {
          box-shadow:
            0 0 30px 6px  rgba(255, 221, 89, 0.22),
            0 0 65px 18px rgba(255, 160, 20, 0.10),
            0 0 110px 35px rgba(255, 221, 89, 0.05) !important;
          border-color: rgba(255, 221, 89, 0.42) !important;
          transform: translateY(-6px) !important;
        }

        /* Hero entry animations */
        @keyframes tagUp    { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
        @keyframes h1Up     { from { opacity:0; transform:translateY(26px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
        @keyframes globeIn  { from { opacity:0; transform:scale(0.96) translateX(20px); } to { opacity:1; transform:scale(1) translateX(0); } }
        @keyframes glowPulse{ 0%,100%{text-shadow:0 0 28px rgba(255,221,89,0.4);} 50%{text-shadow:0 0 55px rgba(255,221,89,0.75), 0 0 100px rgba(255,221,89,0.25);} }
        @keyframes spin     { to { transform:rotate(360deg); } }
        @keyframes badgePulse{ 0%,100%{opacity:0.7;} 50%{opacity:1;} }
        @keyframes rippleOut{ 0%{transform:translate(-50%,-50%) scale(1);opacity:.4;} 100%{transform:translate(-50%,-50%) scale(2.5);opacity:0;} }

        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(255,221,89,0.25); border-radius: 2px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,221,89,0.5); }

        .hero-tag   { opacity:0; transform:translateY(18px); animation: tagUp  0.7s ease 0.15s forwards; }
        .hero-h1    { opacity:0; transform:translateY(26px); animation: h1Up   0.8s ease 0.35s forwards; }
        .hero-p     { opacity:0;                             animation: fadeIn 0.8s ease 0.55s forwards; }
        .hero-cta   { opacity:0;                             animation: fadeIn 0.8s ease 0.75s forwards; }
        .hero-stat  { opacity:0;                             animation: fadeIn 0.9s ease 0.90s forwards; }
        .hero-globe { opacity:0; transform:scale(0.97) translateX(18px); animation: globeIn 1.3s ease 0.3s forwards; }

        .cta-primary {
          color: #000;
          background: linear-gradient(135deg, #ffdd59, #f59e0b);
          border: none;
          padding: 14px 40px;
          border-radius: 5px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.14em;
          cursor: pointer;
          box-shadow: 0 0 32px rgba(255,221,89,0.45);
          transition: all 0.26s cubic-bezier(0.16,1,0.3,1);
          font-family: 'Orbitron', sans-serif;
          user-select: none;
          display: inline-block;
          white-space: nowrap;
        }
        .cta-primary:hover {
          transform: translateY(-3px) scale(1.04);
          box-shadow: 0 0 64px rgba(255,221,89,0.75);
        }

        .cta-secondary {
          color: #d1d5db;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.15);
          padding: 13px 28px;
          border-radius: 5px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          cursor: pointer;
          backdrop-filter: blur(10px);
          transition: all 0.26s cubic-bezier(0.16,1,0.3,1);
          font-family: 'Orbitron', sans-serif;
          user-select: none;
          display: inline-block;
        }
        .cta-secondary:hover {
          background: rgba(255,255,255,0.10);
          border-color: rgba(255,255,255,0.32);
          transform: translateY(-2px);
        }

        .text-link {
          color: #ffdd59;
          font-size: 11px;
          letter-spacing: 0.12em;
          cursor: pointer;
          font-weight: 700;
          transition: opacity 0.2s;
          user-select: none;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: 'Orbitron', sans-serif;
        }
        .text-link:hover { opacity: 0.65; }

        @media (max-width: 900px) {
          .hero-split    { grid-template-columns: 1fr !important; }
          .two-col       { grid-template-columns: 1fr !important; gap: 48px !important; }
          .three-col-hiw { grid-template-columns: 1fr !important; }
          .four-col-news { grid-template-columns: 1fr 1fr !important; }
          .page-pad      { padding-left: 28px !important; padding-right: 28px !important; }
        }
        @media (max-width: 600px) {
          .four-col-news { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* Starfield — fixed background */}
      <StarfieldCanvas />

      {/* ══════════════════════════════════════════
          HERO
          ══════════════════════════════════════════ */}
      <section style={{
        position: "relative", zIndex: 10,
        minHeight: "100vh",
        display: "grid", gridTemplateColumns: "1fr 1fr",
        alignItems: "center",
        overflow: "hidden",
      }} className="hero-split">

        {/* LEFT — text */}
        <div style={{ position: "relative", zIndex: 10, padding: "120px 0 80px 72px" }}>
          <div className="hero-tag" style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
            <div style={{ width: 28, height: 1, background: "#ffdd59" }} />
            <span style={{ color: "#ffdd59", fontSize: 10, letterSpacing: "0.28em", fontWeight: 700, fontFamily: "'Orbitron',sans-serif" }}>
              ORBITAL AWARENESS PLATFORM
            </span>
          </div>

          <h1 className="hero-h1" style={{
            fontSize: "clamp(36px, 4.5vw, 72px)", fontWeight: 900, lineHeight: 1.04,
            letterSpacing: "-0.03em", marginBottom: 28,
            fontFamily: "'Space Grotesk','Inter',sans-serif", color: "#ffffff",
          }}>
            Monitoring<br />Earth's<br />
            <span style={{
              background: "linear-gradient(135deg,#ffdd59,#f5c518)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              animation: "glowPulse 4s ease 1.2s infinite",
            }}>
              Orbital Space
            </span>
          </h1>

          <p className="hero-p" style={{ color: "#9ca3af", fontSize: 15, lineHeight: 1.85, maxWidth: 400, marginBottom: 14, fontWeight: 400 }}>
            AI-powered dataset visualization of Earth's debris environment. Explore collision risks, orbital congestion, and space sustainability through simulation-based analysis.
          </p>
          <p className="hero-p" style={{ color: "#4b5563", fontSize: 10, marginBottom: 44, letterSpacing: "0.02em", fontFamily: "'Inter',sans-serif" }}>
            Dataset: Space-Track.org · NASA ODPO · ESA · Educational simulation only
          </p>

          <div className="hero-cta" style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
            <span className="cta-primary" onClick={onGetStarted}>GET STARTED</span>
            <span className="cta-secondary" onClick={() => navigate("/awareness")}>LEARN MORE →</span>
          </div>

          <div className="hero-stat" style={{ display: "flex", gap: 36, marginTop: 52, paddingTop: 28, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            {[
              { v: "34,892", l: "Tracked Objects" },
              { v: "8,377",  l: "Active Payloads" },
              { v: "130M+",  l: "Est. Fragments"  },
            ].map((s, i) => (
              <div key={i}>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#ffdd59", marginBottom: 3, fontFamily: "'Space Grotesk',sans-serif" }}>{s.v}</div>
                <div style={{ fontSize: 9, color: "#4b5563", letterSpacing: "0.1em" }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — Globe: bigger, static, no toolbar, glowing */}
        <div className="hero-globe" style={{ position: "relative", height: "100vh", overflow: "hidden" }}>

          {/* Gradient fades */}
          <div style={{ position:"absolute",inset:0,zIndex:4,background:"linear-gradient(to right,#000 0%,transparent 18%)",pointerEvents:"none" }} />
          <div style={{ position:"absolute",inset:0,zIndex:4,background:"linear-gradient(to bottom,#000 0%,transparent 12%)",pointerEvents:"none" }} />
          <div style={{ position:"absolute",inset:0,zIndex:4,background:"linear-gradient(to top,#000 0%,transparent 15%)",pointerEvents:"none" }} />
          <div style={{ position:"absolute",inset:0,zIndex:4,background:"radial-gradient(ellipse 70% 70% at 65% 50%,transparent 40%,rgba(0,0,0,0.5) 100%)",pointerEvents:"none" }} />

          {/* Earth atmospheric GLOW layer (sits between canvas and fades) */}
          <div style={{
            position: "absolute",
            top: "50%", left: "55%",
            transform: "translate(-50%, -50%)",
            width: "85%",
            height: "85%",
            borderRadius: "50%",
            animation: "earthGlowPulse 4s ease-in-out infinite",
            pointerEvents: "none",
            zIndex: 3,
          }} />

          {/* CesiumEarth — scaled bigger, all interaction disabled via CSS + wrapper */}
          <div style={{
            position: "absolute",
            /* Overflow to make Earth appear bigger */
            top: "-10%", left: "-5%",
            width: "115%", height: "120%",
            zIndex: 1,
            /* Block all pointer events so scroll doesn't zoom/rotate the globe */
            pointerEvents: "none",
            userSelect: "none",
          }}>
            <CesiumEarth />
          </div>

          {/* Debris fragment overlay */}
          <DebrisFragmentCanvas />
        </div>
      </section>

      {/* ══ OUR MISSION ══ */}
      <div style={{ position:"relative",zIndex:10,height:1,background:"rgba(255,221,89,0.07)",margin:"0 72px" }} />

      <section className="page-pad" style={{ position:"relative",zIndex:10,padding:"120px 72px",maxWidth:1200,margin:"0 auto" }}>
        <div className="two-col" style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:80,alignItems:"center" }}>
          <div {...R(0)}>
            <div style={{ width:36,height:1,background:"#ffdd59",marginBottom:18 }} />
            <p style={{ color:"#ffdd59",fontSize:10,letterSpacing:"0.26em",marginBottom:16,fontWeight:700,fontFamily:"'Orbitron',sans-serif" }}>OUR MISSION</p>
            <h2 style={{ fontSize:"clamp(24px,2.8vw,44px)",fontWeight:800,lineHeight:1.1,marginBottom:22,letterSpacing:"-0.02em",color:"#fff" }}>
              Safeguarding<br />Earth's Orbital<br />
              <span style={{ color:"#ffdd59" }}>Environment</span>
            </h2>
            <p style={{ color:"#6b7280",fontSize:14,lineHeight:1.88,marginBottom:32 }}>
              As space debris continues to grow, our platform provides an accessible, dataset-driven environment where students, researchers, and educators can explore orbital patterns, visualize debris distribution, and analyze potential collision risks through interactive tools and predictive models.
            </p>
            <span className="text-link" onClick={() => navigate("/mission")}>EXPLORE MISSION <span>→</span></span>
          </div>

          {/* Image with glow */}
          <div {...R(0.15)}>
            <div className="img-glow" style={{
              borderRadius: 18, overflow: "hidden", aspectRatio: "4/3", position: "relative",
              border: "1px solid rgba(255,221,89,0.10)",
            }}>
              <img src="/images/Our_Mission.png" alt="Our Mission"
                style={{ width:"100%",height:"100%",objectFit:"cover",opacity:0.82,display:"block" }}
                onError={e => { e.target.style.display = "none"; }} />
              <div style={{ position:"absolute",inset:0,background:"linear-gradient(to top,#000 0%,transparent 40%),linear-gradient(to bottom,#000 0%,transparent 22%),linear-gradient(to right,#000 0%,transparent 22%),linear-gradient(to left,#000 0%,transparent 22%)",pointerEvents:"none" }} />
            </div>
          </div>
        </div>
      </section>

      <div style={{ position:"relative",zIndex:10,height:1,background:"rgba(255,221,89,0.07)",margin:"0 72px" }} />

      {/* ══ GLOBAL AWARENESS ══ */}
      <section className="page-pad" style={{ position:"relative",zIndex:10,padding:"120px 72px",maxWidth:1200,margin:"0 auto" }}>
        <div className="two-col" style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:80,alignItems:"center" }}>

          {/* Image with glow */}
          <div {...R(0)}>
            <div className="img-glow" style={{
              borderRadius: 18, overflow: "hidden", aspectRatio: "4/3", position: "relative",
              border: "1px solid rgba(255,221,89,0.10)",
            }}>
              <img src="/images/satellite-wireframe.png" alt="Global Awareness"
                style={{ width:"100%",height:"100%",objectFit:"cover",opacity:0.82,display:"block" }}
                onError={e => { e.target.style.display = "none"; }} />
              <div style={{ position:"absolute",inset:0,background:"linear-gradient(to top,#000 0%,transparent 40%),linear-gradient(to bottom,#000 0%,transparent 22%),linear-gradient(to right,#000 0%,transparent 22%),linear-gradient(to left,#000 0%,transparent 22%)",pointerEvents:"none" }} />
            </div>
          </div>

          <div {...R(0.15)}>
            <div style={{ width:36,height:1,background:"#ffdd59",marginBottom:18 }} />
            <p style={{ color:"#ffdd59",fontSize:10,letterSpacing:"0.26em",marginBottom:16,fontWeight:700,fontFamily:"'Orbitron',sans-serif" }}>GLOBAL AWARENESS</p>
            <h2 style={{ fontSize:"clamp(24px,2.8vw,44px)",fontWeight:800,lineHeight:1.1,marginBottom:22,letterSpacing:"-0.02em",color:"#fff" }}>
              Dataset-Driven<br />Analysis of<br />
              <span style={{ color:"#ffdd59" }}>Orbital Space</span>
            </h2>
            <p style={{ color:"#6b7280",fontSize:14,lineHeight:1.88,marginBottom:32 }}>
              A simulation-based platform for exploring Earth's orbital environment — enabling users to visualize debris distribution, understand collision risk dynamics, and engage with AI-assisted analysis through interactive educational modules.
            </p>
            <span className="text-link" onClick={() => navigate("/awareness")}>VIEW AWARENESS MODULE <span>→</span></span>
          </div>
        </div>
      </section>

      <div style={{ position:"relative",zIndex:10,height:1,background:"rgba(255,221,89,0.07)",margin:"0 72px" }} />

      {/* ══ HOW IT WORKS ══ */}
      <section className="page-pad" style={{ position:"relative",zIndex:10,padding:"112px 72px",background:"rgba(255,221,89,0.012)",borderTop:"1px solid rgba(255,221,89,0.07)",borderBottom:"1px solid rgba(255,221,89,0.07)" }}>
        <div style={{ maxWidth:1100,margin:"0 auto" }}>
          <div {...R(0)} style={{ ...R(0).style,textAlign:"center",marginBottom:72 }}>
            <div style={{ width:36,height:1,background:"#ffdd59",margin:"0 auto 18px" }} />
            <p style={{ color:"#ffdd59",fontSize:10,letterSpacing:"0.26em",marginBottom:14,fontWeight:700,fontFamily:"'Orbitron',sans-serif" }}>HOW IT WORKS</p>
            <h2 style={{ fontSize:"clamp(24px,2.8vw,44px)",fontWeight:800,letterSpacing:"-0.02em",color:"#fff" }}>
              From Data to Decision
            </h2>
          </div>
          <div className="three-col-hiw" style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:0 }}>
            {[
              { num:"01",title:"Data Collection",desc:"Orbital parameters are sourced from publicly available Space-Track TLE datasets — altitude, velocity, inclination, and proximity-based features for over 34,000 tracked objects." },
              { num:"02",title:"AI Prediction",  desc:"Machine learning models — Logistic Regression and LLM-based classifiers — analyze structured orbital data to estimate collision probability and identify debris behavior patterns." },
              { num:"03",title:"Exploration",    desc:"Users explore 3D orbital visualizations, view AI prediction results, simulate collision avoidance scenarios, and access educational modules on space debris risk." },
            ].map((step, i) => (
              <div key={i} {...R(i * 0.12)} style={{ ...R(i * 0.12).style,padding:"40px 44px",borderLeft:i>0?"1px solid rgba(255,221,89,0.07)":"none" }}>
                <div style={{ fontSize:38,fontWeight:900,color:"rgba(255,221,89,0.08)",marginBottom:20,letterSpacing:"0.02em",fontFamily:"'Space Grotesk',sans-serif" }}>{step.num}</div>
                <h3 style={{ color:"#fff",fontSize:15,fontWeight:700,marginBottom:14,letterSpacing:"0.02em" }}>{step.title}</h3>
                <p style={{ color:"#6b7280",fontSize:13,lineHeight:1.85 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ LATEST SPACE NEWS ══ */}
      <section className="page-pad" style={{ position:"relative",zIndex:10,padding:"120px 72px",maxWidth:1200,margin:"0 auto" }}>
        <div {...R(0)} style={{ ...R(0).style,textAlign:"center",marginBottom:72 }}>
          <div style={{ width:36,height:1,background:"#ffdd59",margin:"0 auto 18px" }} />
          <p style={{ color:"#ffdd59",fontSize:10,letterSpacing:"0.26em",marginBottom:14,fontWeight:700,fontFamily:"'Orbitron',sans-serif" }}>LIVE FEED</p>
          <h2 style={{ fontSize:"clamp(24px,2.8vw,44px)",fontWeight:800,letterSpacing:"-0.02em",color:"#fff",marginBottom:10 }}>
            Latest Space <span style={{ color:"#ffdd59" }}>News</span>
          </h2>
          <p style={{ color:"#4b5563",fontSize:12 }}>Spaceflight News API · updated on every visit</p>
        </div>

        {newsLoading && (
          <div style={{ display:"flex",justifyContent:"center",alignItems:"center",gap:12,padding:"60px 0",color:"#4b5563" }}>
            <div style={{ width:18,height:18,border:"2px solid #1a1a1a",borderTopColor:"#ffdd59",borderRadius:"50%",animation:"spin 0.8s linear infinite" }} />
            <span style={{ fontSize:12 }}>Fetching latest news...</span>
          </div>
        )}
        {newsError && (
          <div style={{ textAlign:"center",padding:"60px 0",color:"#4b5563",fontSize:12 }}>
            Could not load news. Please check your connection.
          </div>
        )}

        {!newsLoading && !newsError && news.length > 0 && (
          <div className="four-col-news" style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:22 }}>
            {news.map((article, i) => (
              <div
                key={article.id}
                className="reveal news-card"
                style={{
                  opacity:0, transform:"translateY(36px)",
                  transition:`opacity 0.85s ease ${i*0.1}s, transform 0.85s ease ${i*0.1}s`,
                  background:"linear-gradient(135deg,rgba(255,255,255,0.03) 0%,rgba(0,0,0,0) 100%)",
                  border:"1px solid rgba(255,221,89,0.09)",
                  borderRadius:16,
                  overflow:"hidden",
                  cursor:"pointer",
                  display:"flex",
                  flexDirection:"column",
                }}
                onClick={() => window.open(article.url, "_blank")}
              >
                {article.image_url && (
                  <div style={{ height:148,overflow:"hidden",position:"relative",flexShrink:0 }}>
                    <img
                      src={article.image_url}
                      alt={article.title}
                      style={{ width:"100%",height:"100%",objectFit:"cover",display:"block",transition:"transform 0.4s ease" }}
                      onError={e => { e.target.parentElement.style.display="none"; }}
                      onMouseEnter={e => { e.target.style.transform="scale(1.05)"; }}
                      onMouseLeave={e => { e.target.style.transform="scale(1)"; }}
                    />
                    <div style={{ position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,0.65),transparent)",pointerEvents:"none" }} />
                  </div>
                )}
                <div style={{ padding:"20px 22px",flex:1,display:"flex",flexDirection:"column" }}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10 }}>
                    <span style={{ color:"#ffdd59",fontSize:8,letterSpacing:"0.18em",fontWeight:700 }}>
                      {article.news_site?.toUpperCase() || "SPACE NEWS"}
                    </span>
                    <span style={{ color:"#374151",fontSize:10 }}>
                      {new Date(article.published_at).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}
                    </span>
                  </div>
                  <h3 style={{ fontSize:13,fontWeight:700,color:"#e4e4e7",lineHeight:1.55,marginBottom:10,flex:1 }}>
                    {article.title}
                  </h3>
                  <p style={{ fontSize:11,color:"#6b7280",lineHeight:1.75,marginBottom:16,display:"-webkit-box",WebkitLineClamp:3,WebkitBoxOrient:"vertical",overflow:"hidden" }}>
                    {article.summary}
                  </p>
                  <div style={{ display:"flex",alignItems:"center",gap:6,color:"#ffdd59",fontSize:9,fontWeight:700,letterSpacing:"0.1em",fontFamily:"'Orbitron',sans-serif" }}>
                    READ ARTICLE →
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!newsLoading && !newsError && news.length === 0 && (
          <div style={{ textAlign:"center",padding:"60px 0",color:"#4b5563",fontSize:12 }}>No articles found at this time.</div>
        )}
      </section>

      <div style={{ position:"relative",zIndex:10,height:1,background:"rgba(255,221,89,0.07)",margin:"0 72px" }} />

      {/* ══ FINAL CTA ══ */}
      <section className="page-pad" style={{ position:"relative",zIndex:10,padding:"148px 72px",textAlign:"center",overflow:"hidden" }}>
        {[1,2,3].map(i => (
          <div key={i} style={{
            position:"absolute",top:"50%",left:"50%",
            width:`${i*250}px`,height:`${i*250}px`,
            borderRadius:"50%",border:"1px solid rgba(255,221,89,0.05)",
            transform:"translate(-50%,-50%)",
            animation:`rippleOut ${i*1.6+0.8}s ease-out ${i*0.4}s infinite`,
            pointerEvents:"none",
          }} />
        ))}
        <div style={{ position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:600,height:600,background:"radial-gradient(circle,rgba(255,221,89,0.04) 0%,transparent 65%)",borderRadius:"50%",pointerEvents:"none" }} />

        <div {...R(0)} style={{ ...R(0).style,position:"relative",zIndex:1 }}>
          <div style={{ display:"inline-flex",alignItems:"center",gap:8,background:"rgba(255,221,89,0.08)",border:"1px solid rgba(255,221,89,0.20)",borderRadius:100,padding:"6px 18px",marginBottom:24 }}>
            <div style={{ width:5,height:5,borderRadius:"50%",background:"#ffdd59",animation:"badgePulse 2s ease infinite" }} />
            <span style={{ fontFamily:"'Orbitron',sans-serif",color:"#ffdd59",fontSize:9,fontWeight:700,letterSpacing:"0.22em" }}>BEGIN EXPLORATION</span>
          </div>
          <h2 style={{ fontSize:"clamp(28px,3.8vw,60px)",fontWeight:900,lineHeight:1.08,marginBottom:20,letterSpacing:"-0.03em",color:"#fff" }}>
            Explore Beyond<br />
            <span style={{ background:"linear-gradient(135deg,#ffdd59,#f5c518)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent" }}>
              the Atmosphere
            </span>
          </h2>
          <p style={{ color:"#6b7280",fontSize:14,lineHeight:1.85,maxWidth:420,margin:"0 auto 48px",fontWeight:400 }}>
            Sign up or log in to access the full orbital visualization dashboard and AI-powered collision prediction analysis.
          </p>
          <div style={{ display:"flex",gap:16,justifyContent:"center",flexWrap:"wrap" }}>
            <span className="cta-primary" onClick={onGetStarted} style={{ padding:"16px 52px",fontSize:11 }}>GET STARTED</span>
            <span className="cta-secondary" onClick={() => navigate("/awareness")} style={{ padding:"15px 32px",fontSize:11 }}>LEARN MORE →</span>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Homepage;