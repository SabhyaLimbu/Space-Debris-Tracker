import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import RotatingEarth from "../Components/RotatingEarth";
import MissionVideo from "../Components/MissionVideo";
import AwarenessVideo from "../Components/AwarenessVideo";

/* ═══════════════════════════════════════════════════
   STARFIELD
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
    const stars = Array.from({ length: 220 }, () => {
      const bright = Math.random() > 0.92;
      return {
        x: Math.random(), y: Math.random(),
        r: bright ? Math.random() * 1.8 + 0.8 : Math.random() * 1.1 + 0.15,
        t: Math.random() * Math.PI * 2,
        s: Math.random() * 0.004 + 0.001,
        a: bright ? Math.random() * 0.55 + 0.35 : Math.random() * 0.28 + 0.08,
        glow: bright,
      };
    });
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(s => {
        s.t += s.s;
        const twinkle = s.a + Math.sin(s.t) * (s.glow ? 0.12 : 0.05);
        const x = s.x * canvas.width;
        const y = s.y * canvas.height;
        if (s.glow) {
          ctx.beginPath();
          ctx.arc(x, y, s.r * 4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(140,190,255,${twinkle * 0.06})`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${twinkle})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

/* ═══════════════════════════════════════════════════
   SCROLL REVEAL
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

const Rv = (delay = 0) => ({
  className: "reveal",
  style: {
    opacity: 0,
    transform: "translateY(36px)",
    transition: `opacity 0.9s ease ${delay}s, transform 0.9s ease ${delay}s`,
  },
});

/* ═══════════════════════════════════════════════════
   MAIN HOMEPAGE
   ═══════════════════════════════════════════════════ */
const Homepage = ({ onGetStarted }) => {
  const navigate = useNavigate();
  const [news,        setNews]        = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError,   setNewsError]   = useState(false);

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

  useReveal([news]);

  return (
    <div style={{
      backgroundColor: "#000",
      color: "#fff",
      fontFamily: "'Jost','Helvetica Neue',Arial,sans-serif",
      overflowX: "hidden",
      position: "relative",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Jost:wght@200;300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }

        @keyframes heroTagUp  { from{opacity:0;transform:translateY(16px);}  to{opacity:1;transform:translateY(0);} }
        @keyframes heroH1Up   { from{opacity:0;transform:translateY(28px);}  to{opacity:1;transform:translateY(0);} }
        @keyframes heroFadeIn { from{opacity:0;}                              to{opacity:1;} }
        @keyframes spin       { to{transform:rotate(360deg);} }
        @keyframes badgePulse { 0%,100%{opacity:0.7;} 50%{opacity:1;} }
        @keyframes rippleOut  { 0%{transform:translate(-50%,-50%) scale(1);opacity:.35;} 100%{transform:translate(-50%,-50%) scale(2.8);opacity:0;} }

        .hero-tag  { opacity:0; animation: heroTagUp  0.7s  ease 0.2s  forwards; }
        .hero-h1   { opacity:0; animation: heroH1Up   0.85s ease 0.4s  forwards; }
        .hero-sub  { opacity:0; animation: heroFadeIn 0.8s  ease 0.65s forwards; }
        .hero-cta  { opacity:0; animation: heroFadeIn 0.8s  ease 0.85s forwards; }
        .hero-stat { opacity:0; animation: heroFadeIn 0.9s  ease 1.05s forwards; }

        .btn-primary {
          display: inline-block;
          background: transparent;
          color: rgba(255,255,255,0.85);
          border: 1px solid rgba(255,255,255,0.28);
          padding: 14px 52px;
          border-radius: 2px;
          font-size: 10px;
          font-weight: 400;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: 'Jost', sans-serif;
          user-select: none;
          white-space: nowrap;
        }
        .btn-primary:hover {
          background: rgba(255,255,255,0.07);
          border-color: rgba(255,255,255,0.55);
          color: #fff;
          transform: translateY(-2px);
        }

        .btn-secondary {
          display: inline-block;
          background: transparent;
          color: rgba(255,255,255,0.4);
          border: 1px solid rgba(255,255,255,0.12);
          padding: 14px 32px;
          border-radius: 2px;
          font-size: 10px;
          font-weight: 400;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.26s ease;
          font-family: 'Jost', sans-serif;
          user-select: none;
        }
        .btn-secondary:hover {
          background: rgba(255,255,255,0.05);
          border-color: rgba(255,255,255,0.3);
          color: rgba(255,255,255,0.8);
          transform: translateY(-2px);
        }

        .text-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: rgba(255,255,255,0.45);
          font-size: 10px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          cursor: pointer;
          font-weight: 400;
          transition: color 0.2s;
          font-family: 'Jost', sans-serif;
          user-select: none;
        }
        .text-link:hover { color: rgba(255,255,255,0.85); }

        .news-card { transition: transform 0.3s cubic-bezier(0.16,1,0.3,1), border-color 0.3s, box-shadow 0.3s !important; }
        .news-card:hover { transform: translateY(-7px) !important; border-color: rgba(255,255,255,0.12) !important; box-shadow: 0 20px 60px rgba(0,0,0,0.5) !important; }

        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }

        @media (max-width: 900px) {
          .two-col  { grid-template-columns: 1fr !important; gap: 48px !important; }
          .three-col{ grid-template-columns: 1fr !important; }
          .four-col { grid-template-columns: 1fr 1fr !important; }
          .page-pad { padding-left: 24px !important; padding-right: 24px !important; }
          .hero-text { padding: 100px 24px 60px !important; }
        }
        @media (max-width: 600px) {
          .four-col { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* Fixed starfield */}
      <StarfieldCanvas />

      {/* ════════════════════════════════════════════════
          HERO — Full screen video background
          ════════════════════════════════════════════════ */}
      <section style={{
        position:   "relative",
        zIndex:     10,
        minHeight:  "100vh",
        overflow:   "hidden",
        display:    "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>

        {/* Video background */}
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <RotatingEarth />
        </div>

        {/* Dark overlay for better text legibility */}
        <div style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.15) 50%, rgba(0,0,0,0.55) 100%)",
          pointerEvents: "none",
        }} />

        {/* Text content — centered */}
        <div className="hero-text" style={{
          position:   "relative",
          zIndex:     10,
          padding:    "120px 48px 80px",
          maxWidth:   760,
          width:      "100%",
          textAlign:  "center",
          margin:     "0 auto",
        }}>

          {/* Eyebrow */}
          <div className="hero-tag" style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            marginBottom: 32,
          }}>
            <div style={{ width: 28, height: 1, background: "rgba(255,255,255,0.25)" }} />
            <span style={{
              color: "rgba(255,255,255,0.45)",
              fontSize: 9,
              letterSpacing: "0.35em",
              fontWeight: 400,
              fontFamily: "'Jost',sans-serif",
              textTransform: "uppercase",
            }}>
              Orbital Awareness Platform
            </span>
            <div style={{ width: 28, height: 1, background: "rgba(255,255,255,0.25)" }} />
          </div>

          {/* H1 */}
          <h1
            className="hero-h1"
            style={{
              fontSize: "clamp(40px, 5.5vw, 80px)",
              fontWeight: 300,
              lineHeight: 1.06,
              letterSpacing: "-0.01em",
              marginBottom: 32,
              fontFamily: "'Cormorant Garamond', serif",
              color: "#ffffff",
            }}
          >
            Monitoring Earth's
            <br />
            <span style={{ fontStyle: "italic", color: "rgba(255,255,255,0.78)", fontWeight: 300 }}>
              Orbital Space
            </span>
          </h1>

          {/* Subtext */}
          <p
            className="hero-sub"
            style={{
              color: "rgba(255,255,255,0.48)",
              fontSize: 15,
              lineHeight: 1.9,
              maxWidth: 520,
              margin: "0 auto 36px",
              fontWeight: 300,
              letterSpacing: "0.01em",
              fontFamily: "'Jost', sans-serif",
            }}
          >
            An AI-powered orbital awareness platform designed to visualize
            space debris, monitor collision risks, and explore the growing
            challenges of orbital congestion around Earth.
          </p>

          {/* CTA */}
          <div className="hero-cta" style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <span className="btn-primary" onClick={onGetStarted}>Get Started</span>
          </div>

          {/* Stats */}
          <div className="hero-stat" style={{
            display:        "flex",
            gap:            48,
            marginTop:      56,
            paddingTop:     28,
            borderTop:      "1px solid rgba(255,255,255,0.07)",
            justifyContent: "center",
          }}>
            {[
              { v: "28,804", l: "Tracked Objects"    },
              { v: "162K+",  l: "Conjunction Events"  },
              { v: "130M+",  l: "Est. Fragments"      },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{
                  fontSize: 26,
                  fontWeight: 400,
                  color: "rgba(255,255,255,0.85)",
                  marginBottom: 6,
                  fontFamily: "'Cormorant Garamond', serif",
                  letterSpacing: "0.02em",
                }}>{s.v}</div>
                <div style={{
                  fontSize: 9,
                  color: "rgba(255,255,255,0.28)",
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  fontFamily: "'Jost', sans-serif",
                  fontWeight: 300,
                }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════ DIVIDER ════════ */}
      <div style={{ height: 1, background: "rgba(255,255,255,0.05)", margin: "0 72px", position: "relative", zIndex: 10 }} />

      {/* ════════════════════════════════════════════════
          OUR MISSION
          ════════════════════════════════════════════════ */}
      <section className="page-pad" style={{ position: "relative", zIndex: 10, padding: "clamp(90px,10vw,120px) clamp(24px,5vw,60px)", minHeight: "90vh", display: "flex", alignItems: "center" }}>
        <MissionVideo />

        <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0, alignItems: "center", width: "100%" }}>
          
          <div {...Rv(0)} style={{ ...Rv(0).style, position: "relative", zIndex: 10, maxWidth: 700 }}>
            
            <div style={{ width: 34, height: 1, background: "rgba(255,255,255,0.22)", marginBottom: 24 }} />

            <p style={{ color: "rgba(255,255,255,0.34)", fontSize: 10, letterSpacing: "0.32em", marginBottom: 22, fontWeight: 400, fontFamily: "'Jost',sans-serif", textTransform: "uppercase" }}>
              Our Mission
            </p>

            <h2 style={{ fontSize: "clamp(42px,5vw,72px)", fontWeight: 300, lineHeight: 1.02, marginBottom: 34, letterSpacing: "-0.03em", color: "#fff", fontFamily: "'Cormorant Garamond', serif" }}>
              Safeguarding<br />
              Earth's Orbital<br />
              <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.72)" }}>
                Environment
              </em>
            </h2>

            <p style={{ color: "rgba(255,255,255,0.68)", fontSize: "clamp(15px,1.3vw,17px)", lineHeight: 2, marginBottom: 40, fontFamily: "'Jost',sans-serif", fontWeight: 400, maxWidth: 700 }}>
              As space debris continues to grow, our platform provides an accessible, dataset-driven environment where students, researchers, and educators can explore orbital patterns, visualize debris distribution, and analyze potential collision risks.
            </p>

            <span className="text-link" onClick={() => navigate("/mission")}>
              Explore Mission <span>→</span>
            </span>

          </div>

          <div {...Rv(0.15)} />

        </div>
      </section>

      <div style={{ height: 1, background: "rgba(255,255,255,0.05)", margin: "0 72px", position: "relative", zIndex: 10 }} />

      {/* ════════════════════════════════════════════════
          GLOBAL AWARENESS
          ════════════════════════════════════════════════ */}
     <section className="page-pad" style={{ position: "relative", overflow: "hidden", zIndex: 10, padding: "120px 72px", minHeight: "90vh", display: "flex", alignItems: "center" }}>

        <AwarenessVideo />

        <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center", width: "100%" }}>

          <div
            {...Rv(0.15)}
            style={{
              ...Rv(0.15).style,
              position: "relative",
              zIndex: 10,
              maxWidth: 620,
            }}
          >

            <div style={{ width: 28, height: 1, background: "rgba(255,255,255,0.2)", marginBottom: 20 }} />

            <p style={{ color: "rgba(255,255,255,0.38)", fontSize: 9, letterSpacing: "0.3em", marginBottom: 18, fontWeight: 400, fontFamily: "'Jost',sans-serif", textTransform: "uppercase" }}>
              Global Awareness
            </p>

            <h2 style={{ fontSize: "clamp(42px,5vw,72px)", fontWeight: 300, lineHeight: 1.02, marginBottom: 28, letterSpacing: "-0.02em", color: "#fff", fontFamily: "'Cormorant Garamond', serif" }}>
              Dataset-Driven<br />
              Analysis of<br />
              <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.72)" }}>
                Orbital Space
              </em>
            </h2>

            <p style={{ color: "rgba(255,255,255,0.72)", fontSize: 15, lineHeight: 2, marginBottom: 32, fontFamily: "'Jost',sans-serif", fontWeight: 400 }}>
              A simulation-based platform for exploring Earth's orbital environment — enabling users to visualize debris distribution, understand collision risk dynamics, and engage with AI-assisted analysis.
            </p>

            <span className="text-link" onClick={() => navigate("/awareness")}>
              View Awareness Module <span>→</span>
            </span>

          </div>

        </div>

      </section>
      <div style={{ height: 1, background: "rgba(255,255,255,0.05)", margin: "0 72px", position: "relative", zIndex: 10 }} />

      {/* ════════════════════════════════════════════════
    HOW IT WORKS
    ════════════════════════════════════════════════ */}
    <section className="page-pad" style={{ position: "relative", overflow: "hidden", zIndex: 10, padding: "140px 72px", background: "radial-gradient(circle at center, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.012) 40%, transparent 75%)", borderTop: "1px solid rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>

      <div style={{ maxWidth: 1250, margin: "0 auto" }}>
        
        <div {...Rv(0)} style={{ ...Rv(0).style, textAlign: "center", marginBottom: 110 }}>
          <div style={{ width: 34, height: 1, background: "rgba(255,255,255,0.2)", margin: "0 auto 24px" }} />
          <p style={{ color: "rgba(255,255,255,0.34)", fontSize: 9, letterSpacing: "0.32em", marginBottom: 18, fontWeight: 400, fontFamily: "'Jost',sans-serif", textTransform: "uppercase" }}>How It Works</p>
          <h2 style={{ fontSize: "clamp(48px,5vw,72px)", fontWeight: 300, lineHeight: 1.05, letterSpacing: "-0.02em", color: "#fff", fontFamily: "'Cormorant Garamond', serif" }}>From Data to <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.62)" }}>Decision</em></h2>
        </div>

        <div className="three-col" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 0 }}>
          {[
            { num: "01", title: "Data Collection", desc: "Orbital parameters from Space-Track TLE datasets — altitude, velocity, inclination, and proximity features for 28,804 tracked objects." },
            { num: "02", title: "AI Prediction", desc: "Logistic Regression and LLM-based classifiers analyze orbital data to estimate collision probability and identify debris behavior patterns." },
            { num: "03", title: "Exploration", desc: "Explore 3D orbital visualizations, view AI prediction results, simulate collision avoidance scenarios, and access educational modules." },
          ].map((step, i) => (
            
            <div key={i} {...Rv(i * 0.12)} style={{ ...Rv(i * 0.12).style, position: "relative", padding: "92px 48px 56px", borderLeft: i > 0 ? "1px solid rgba(255,255,255,0.06)" : "none", transition: "all 0.45s ease", backdropFilter: "blur(2px)" }}>
              
              <div style={{ position: "absolute", top: -15, left: 0, fontSize: 96, fontWeight: 300, color: "rgba(255,255,255,0.08)", textShadow: "0 0 30px rgba(255,255,255,0.04)", lineHeight: 1, fontFamily: "'Cormorant Garamond', serif", pointerEvents: "none", zIndex: 0 }}>
                {step.num}
              </div>

              <h3 style={{ color: "rgba(255,255,255,0.92)", fontSize: 16, fontWeight: 400, marginBottom: 20, letterSpacing: "0.02em", fontFamily: "'Jost',sans-serif", position: "relative", zIndex: 2 }}>
                {step.title}
              </h3>

              <p style={{ color: "rgba(255,255,255,0.42)", fontSize: 14, lineHeight: 2, fontFamily: "'Jost',sans-serif", fontWeight: 300, position: "relative", zIndex: 2 }}>
                {step.desc}
              </p>

            </div>

          ))}
        </div>

      </div>

    </section>
    
      {/* ════════════════════════════════════════════════
          LATEST SPACE NEWS
          ════════════════════════════════════════════════ */}
      <section className="page-pad" style={{ position: "relative", zIndex: 10,padding: "80px 48px 56px", maxWidth: 1700, margin: "0 auto" }}>
        <div {...Rv(0)} style={{ ...Rv(0).style, textAlign: "center", marginBottom: 72 }}>
          <div style={{ width: 28, height: 1, background: "rgba(255,255,255,0.2)", margin: "0 auto 20px" }} />
          <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 9, letterSpacing: "0.3em", marginBottom: 16, fontWeight: 400, fontFamily: "'Jost',sans-serif", textTransform: "uppercase" }}>Live Feed</p>
          <h2 style={{ fontSize: "clamp(48px,5vw,72px)", fontWeight: 300, letterSpacing: "-0.01em", color: "#fff", fontFamily: "'Cormorant Garamond', serif", marginBottom: 10 }}>
            Latest Space <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.55)" }}>News</em>
          </h2>
        </div>

        {newsLoading && (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, padding: "60px 0", color: "rgba(255,255,255,0.25)" }}>
            <div style={{ width: 16, height: 16, border: "1px solid rgba(255,255,255,0.08)", borderTopColor: "rgba(255,255,255,0.5)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <span style={{ fontSize: 11, fontFamily: "'Jost',sans-serif", fontWeight: 300, letterSpacing: "0.1em" }}>Fetching latest news...</span>
          </div>
        )}
        {newsError && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "rgba(255,255,255,0.2)", fontSize: 22, fontFamily: "'Jost',sans-serif" }}>
            Could not load news. Please check your connection.
          </div>
        )}

        {!newsLoading && !newsError && news.length > 0 && (
          <div className="four-col" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20 }}>
            {news.map((article, i) => (
              <div key={article.id}
                className="reveal news-card"
                style={{
                  opacity: 0, transform: "translateY(36px)",
                  transition: `opacity 0.85s ease ${i * 0.1}s, transform 0.85s ease ${i * 0.1}s`,
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: 4,
                  overflow: "hidden",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                }}
                onClick={() => window.open(article.url, "_blank")}
              >
                {article.image_url && (
                  <div style={{ height: 148, overflow: "hidden", position: "relative", flexShrink: 0 }}>
                    <img src={article.image_url} alt={article.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 0.5s ease" }}
                      onError={e => { e.target.parentElement.style.display = "none"; }}
                      onMouseEnter={e => { e.target.style.transform = "scale(1.06)"; }}
                      onMouseLeave={e => { e.target.style.transform = "scale(1)"; }} />
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(0,0,0,0.7),transparent)", pointerEvents: "none" }} />
                  </div>
                )}
                <div style={{ padding: "20px 22px", flex: 1, display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <span style={{ color: "rgba(255,255,255,0.28)", fontSize: 10, letterSpacing: "0.2em", fontWeight: 400, fontFamily: "'Jost',sans-serif", textTransform: "uppercase" }}>
                      {article.news_site?.toUpperCase() || "SPACE NEWS"}
                    </span>
                    <span style={{ color: "rgba(255,255,255,0.18)", fontSize: 10, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                      {new Date(article.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>
                  <h3 style={{ fontSize: 14, fontWeight: 400, color: "rgba(255,255,255,0.9)", lineHeight: 1.55, marginBottom: 10, flex: 1, fontFamily: "'Cormorant Garamond', serif" }}>
                    {article.title}
                  </h3>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.28)", lineHeight: 1.8, marginBottom: 16, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                    {article.summary}
                  </p>
                  <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 9, fontWeight: 400, letterSpacing: "0.18em", fontFamily: "'Jost',sans-serif", textTransform: "uppercase", transition: "color 0.2s" }}>
                    Read Article →
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!newsLoading && !newsError && news.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "rgba(255,255,255,0.2)", fontSize: 12, fontFamily: "'Jost',sans-serif" }}>No articles found.</div>
        )}
      </section>

      <div style={{ height: 1, background: "rgba(255,255,255,0.05)", margin: "0 72px", position: "relative", zIndex: 10 }} />

      {/* ════════════════════════════════════════════════
          FINAL CTA
          ════════════════════════════════════════════════ */}
      <section className="page-pad" style={{ position: "relative", zIndex: 10, padding: "148px 72px", textAlign: "center", overflow: "hidden" }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{ position: "absolute", top: "50%", left: "50%", width: `${i * 260}px`, height: `${i * 260}px`, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.07)", animation: `rippleOut ${i * 1.6 + 0.8}s ease-out ${i * 0.4}s infinite`, pointerEvents: "none" }} />
        ))}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 600, background: "radial-gradient(circle,rgba(255,255,255,0.02) 0%,transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />

        <div {...Rv(0)} style={{ ...Rv(0).style, position: "relative", zIndex: 1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.04)" }}>
            <span style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.4)", fontSize: 9, fontWeight: 400, letterSpacing: "0.28em", textTransform: "uppercase" }}>Begin Exploration</span>
          </div>
          <h2 style={{ fontSize: "clamp(64px,7vw,110px)", fontWeight: 300, lineHeight: 1.08, marginBottom: 20, letterSpacing: "-0.01em", color: "#fff", fontFamily: "'Cormorant Garamond', serif" }}>
            Explore Beyond<br />
            <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.55)", fontWeight: 300 }}>
              the Atmosphere
            </em>
          </h2>
          <p style={{ color: "rgba(255,255,255,0.52)", fontSize: 14, lineHeight: 1.85, maxWidth: 400, margin: "0 auto 48px", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
            Sign up or log in to access the full orbital visualization dashboard and AI-powered collision prediction analysis.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <span className="btn-primary" onClick={onGetStarted} style={{ padding: "14px 56px" }}>Get Started</span>
            <span className="btn-secondary" onClick={() => navigate("/awareness")} style={{ padding: "14px 32px" }}>Learn More</span>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Homepage;