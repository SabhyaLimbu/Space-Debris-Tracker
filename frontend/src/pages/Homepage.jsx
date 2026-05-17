import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import RotatingEarth from "../Components/RotatingEarth";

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
    const stars = Array.from({ length: 280 }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.2 + 0.2,
      t: Math.random() * Math.PI * 2,
      s: Math.random() * 0.005 + 0.002,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(s => {
        s.t += s.s;
        const op = Math.max(0, 0.08 + Math.sin(s.t) * 0.16);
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

const R = (delay = 0) => ({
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
      fontFamily: "'Inter','Helvetica Neue',Arial,sans-serif",
      overflowX: "hidden",
      position: "relative",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Orbitron:wght@400;700;900&family=Space+Grotesk:wght@300;400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }

        @keyframes heroTagUp  { from{opacity:0;transform:translateY(16px);}  to{opacity:1;transform:translateY(0);} }
        @keyframes heroH1Up   { from{opacity:0;transform:translateY(28px);}  to{opacity:1;transform:translateY(0);} }
        @keyframes heroFadeIn { from{opacity:0;}                              to{opacity:1;} }
        @keyframes glowPulse  { 0%,100%{text-shadow:0 0 30px rgba(255,221,89,0.35);} 50%{text-shadow:0 0 60px rgba(255,221,89,0.7),0 0 110px rgba(255,221,89,0.2);} }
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
          background: linear-gradient(135deg, #ffdd59, #f5c518);
          color: #000; border: none;
          padding: 15px 48px; border-radius: 4px;
          font-size: 11px; font-weight: 800; letter-spacing: 0.14em;
          cursor: pointer; box-shadow: 0 0 36px rgba(255,221,89,0.45);
          transition: all 0.28s cubic-bezier(0.16,1,0.3,1);
          font-family: 'Orbitron', sans-serif; user-select: none; white-space: nowrap;
        }
        .btn-primary:hover { transform: translateY(-3px) scale(1.04); box-shadow: 0 0 70px rgba(255,221,89,0.75); }

        .btn-secondary {
          display: inline-block; background: transparent; color: #9ca3af;
          border: 1px solid rgba(255,255,255,0.18);
          padding: 14px 32px; border-radius: 4px;
          font-size: 11px; font-weight: 700; letter-spacing: 0.12em;
          cursor: pointer; backdrop-filter: blur(10px);
          transition: all 0.26s ease;
          font-family: 'Orbitron', sans-serif; user-select: none;
        }
        .btn-secondary:hover { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.35); color: #fff; transform: translateY(-2px); }

        .text-link {
          display: inline-flex; align-items: center; gap: 8px;
          color: #ffdd59; font-size: 11px; letter-spacing: 0.12em;
          cursor: pointer; font-weight: 700; transition: opacity 0.2s;
          font-family: 'Orbitron', sans-serif; user-select: none;
        }
        .text-link:hover { opacity: 0.65; }

        .news-card { transition: transform 0.3s cubic-bezier(0.16,1,0.3,1), border-color 0.3s, box-shadow 0.3s !important; }
        .news-card:hover { transform: translateY(-7px) !important; border-color: rgba(255,221,89,0.35) !important; box-shadow: 0 0 40px rgba(255,221,89,0.1) !important; }

        .img-card { transition: transform 0.35s cubic-bezier(0.16,1,0.3,1), box-shadow 0.35s, border-color 0.35s !important; }
        .img-card:hover { transform: translateY(-5px) scale(1.012) !important; box-shadow: 0 0 50px rgba(255,221,89,0.22) !important; border-color: rgba(255,221,89,0.4) !important; }

        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(255,221,89,0.22); border-radius: 2px; }

        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .hero-earth { height: 60vw !important; min-height: 300px !important; display: block !important; }
          .two-col  { grid-template-columns: 1fr !important; gap: 48px !important; }
          .three-col{ grid-template-columns: 1fr !important; }
          .four-col { grid-template-columns: 1fr 1fr !important; }
          .page-pad { padding-left: 24px !important; padding-right: 24px !important; }
        }
        @media (max-width: 600px) {
          .four-col { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* Fixed starfield */}
      <StarfieldCanvas />

      {/* ════════════════════════════════════════════════
          HERO — SpaceX style with canvas rotating Earth
          ════════════════════════════════════════════════ */}
      <section style={{
        position: "relative", zIndex: 10,
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "55% 45%",
        overflow: "hidden",
      }} className="hero-grid">

        {/* LEFT — text */}
        <div style={{
          position: "relative", zIndex: 10,
          display: "flex", flexDirection: "column", justifyContent: "center",
          padding: "120px 0 80px 72px",
        }}>
          <div className="hero-tag" style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
            <div style={{ width: 32, height: 1, background: "#ffdd59" }} />
            <span style={{ color: "#ffdd59", fontSize: 9, letterSpacing: "0.3em", fontWeight: 700, fontFamily: "'Orbitron',sans-serif" }}>
              ORBITAL AWARENESS PLATFORM
            </span>
          </div>

          <h1 className="hero-h1" style={{
            fontSize: "clamp(42px, 5.5vw, 88px)",
            fontWeight: 900, lineHeight: 1.0,
            letterSpacing: "-0.04em", marginBottom: 28,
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

          <p className="hero-sub" style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.9, maxWidth: 380, marginBottom: 12, fontWeight: 400 }}>
            AI-powered visualization of Earth's debris environment. Explore collision risks, orbital congestion, and space sustainability.
          </p>
          <p className="hero-sub" style={{ color: "#374151", fontSize: 10, marginBottom: 48, letterSpacing: "0.04em" }}>
            Data: Space-Track.org · NASA ODPO · ESA · Educational use
          </p>

          <div className="hero-cta" style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <span className="btn-primary" onClick={onGetStarted}>GET STARTED</span>
            <span className="btn-secondary" onClick={() => navigate("/awareness")}>LEARN MORE</span>
          </div>

          <div className="hero-stat" style={{ display: "flex", gap: 40, marginTop: 56, paddingTop: 28, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            {[
              { v: "28,804", l: "Tracked Objects"    },
              { v: "162K+",  l: "Conjunction Events"  },
              { v: "130M+",  l: "Est. Fragments"      },
            ].map((s, i) => (
              <div key={i}>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#ffdd59", marginBottom: 4, fontFamily: "'Space Grotesk',sans-serif" }}>{s.v}</div>
                <div style={{ fontSize: 9, color: "#374151", letterSpacing: "0.12em" }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — Canvas rotating Earth, SpaceX style */}
        <div className="hero-earth" style={{ position: "relative", overflow: "hidden" }}>

          {/* Left fade — blends into text */}
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "25%", zIndex: 5, pointerEvents: "none", background: "linear-gradient(to right, #000 0%, transparent 100%)" }} />
          {/* Top fade */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "12%", zIndex: 5, pointerEvents: "none", background: "linear-gradient(to bottom, #000 0%, transparent 100%)" }} />
          {/* Bottom fade */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "12%", zIndex: 5, pointerEvents: "none", background: "linear-gradient(to top, #000 0%, transparent 100%)" }} />

          {/* Canvas rotating Earth — fills entire right half */}
          <div style={{ position: "absolute", inset: 0, zIndex: 1 }}>
            <RotatingEarth />
          </div>
        </div>
      </section>

      {/* ════════ DIVIDER ════════ */}
      <div style={{ height: 1, background: "rgba(255,221,89,0.07)", margin: "0 72px", position: "relative", zIndex: 10 }} />

      {/* ════════════════════════════════════════════════
          OUR MISSION
          ════════════════════════════════════════════════ */}
      <section className="page-pad" style={{ position: "relative", zIndex: 10, padding: "120px 72px", maxWidth: 1200, margin: "0 auto" }}>
        <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
          <div {...R(0)}>
            <div style={{ width: 36, height: 1, background: "#ffdd59", marginBottom: 18 }} />
            <p style={{ color: "#ffdd59", fontSize: 9, letterSpacing: "0.28em", marginBottom: 16, fontWeight: 700, fontFamily: "'Orbitron',sans-serif" }}>OUR MISSION</p>
            <h2 style={{ fontSize: "clamp(24px,2.8vw,44px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 22, letterSpacing: "-0.02em", color: "#fff" }}>
              Safeguarding<br />Earth's Orbital<br /><span style={{ color: "#ffdd59" }}>Environment</span>
            </h2>
            <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.88, marginBottom: 32 }}>
              As space debris continues to grow, our platform provides an accessible, dataset-driven environment where students, researchers, and educators can explore orbital patterns, visualize debris distribution, and analyze potential collision risks.
            </p>
            <span className="text-link" onClick={() => navigate("/mission")}>EXPLORE MISSION <span>→</span></span>
          </div>
          <div {...R(0.15)}>
            <div className="img-card" style={{ borderRadius: 18, overflow: "hidden", aspectRatio: "4/3", position: "relative", border: "1px solid rgba(255,221,89,0.10)" }}>
              <img src="/images/Our_Mission.png" alt="Our Mission"
                style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.82, display: "block" }}
                onError={e => { e.target.style.display = "none"; }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,#000 0%,transparent 40%),linear-gradient(to bottom,#000 0%,transparent 22%),linear-gradient(to right,#000 0%,transparent 22%),linear-gradient(to left,#000 0%,transparent 22%)", pointerEvents: "none" }} />
            </div>
          </div>
        </div>
      </section>

      <div style={{ height: 1, background: "rgba(255,221,89,0.07)", margin: "0 72px", position: "relative", zIndex: 10 }} />

      {/* ════════════════════════════════════════════════
          GLOBAL AWARENESS
          ════════════════════════════════════════════════ */}
      <section className="page-pad" style={{ position: "relative", zIndex: 10, padding: "120px 72px", maxWidth: 1200, margin: "0 auto" }}>
        <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
          <div {...R(0)}>
            <div className="img-card" style={{ borderRadius: 18, overflow: "hidden", aspectRatio: "4/3", position: "relative", border: "1px solid rgba(255,221,89,0.10)" }}>
              <img src="/images/satellite-wireframe.png" alt="Global Awareness"
                style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.82, display: "block" }}
                onError={e => { e.target.style.display = "none"; }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,#000 0%,transparent 40%),linear-gradient(to bottom,#000 0%,transparent 22%),linear-gradient(to right,#000 0%,transparent 22%),linear-gradient(to left,#000 0%,transparent 22%)", pointerEvents: "none" }} />
            </div>
          </div>
          <div {...R(0.15)}>
            <div style={{ width: 36, height: 1, background: "#ffdd59", marginBottom: 18 }} />
            <p style={{ color: "#ffdd59", fontSize: 9, letterSpacing: "0.28em", marginBottom: 16, fontWeight: 700, fontFamily: "'Orbitron',sans-serif" }}>GLOBAL AWARENESS</p>
            <h2 style={{ fontSize: "clamp(24px,2.8vw,44px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 22, letterSpacing: "-0.02em", color: "#fff" }}>
              Dataset-Driven<br />Analysis of<br /><span style={{ color: "#ffdd59" }}>Orbital Space</span>
            </h2>
            <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.88, marginBottom: 32 }}>
              A simulation-based platform for exploring Earth's orbital environment — enabling users to visualize debris distribution, understand collision risk dynamics, and engage with AI-assisted analysis.
            </p>
            <span className="text-link" onClick={() => navigate("/awareness")}>VIEW AWARENESS MODULE <span>→</span></span>
          </div>
        </div>
      </section>

      <div style={{ height: 1, background: "rgba(255,221,89,0.07)", margin: "0 72px", position: "relative", zIndex: 10 }} />

      {/* ════════════════════════════════════════════════
          HOW IT WORKS
          ════════════════════════════════════════════════ */}
      <section className="page-pad" style={{ position: "relative", zIndex: 10, padding: "112px 72px", background: "rgba(255,221,89,0.012)", borderTop: "1px solid rgba(255,221,89,0.07)", borderBottom: "1px solid rgba(255,221,89,0.07)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div {...R(0)} style={{ ...R(0).style, textAlign: "center", marginBottom: 72 }}>
            <div style={{ width: 36, height: 1, background: "#ffdd59", margin: "0 auto 18px" }} />
            <p style={{ color: "#ffdd59", fontSize: 9, letterSpacing: "0.28em", marginBottom: 14, fontWeight: 700, fontFamily: "'Orbitron',sans-serif" }}>HOW IT WORKS</p>
            <h2 style={{ fontSize: "clamp(24px,2.8vw,44px)", fontWeight: 800, letterSpacing: "-0.02em", color: "#fff" }}>From Data to Decision</h2>
          </div>
          <div className="three-col" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 0 }}>
            {[
              { num: "01", title: "Data Collection", desc: "Orbital parameters from Space-Track TLE datasets — altitude, velocity, inclination, and proximity features for 28,804 tracked objects." },
              { num: "02", title: "AI Prediction",   desc: "Logistic Regression and LLM-based classifiers analyze orbital data to estimate collision probability and identify debris behavior patterns." },
              { num: "03", title: "Exploration",     desc: "Explore 3D orbital visualizations, view AI prediction results, simulate collision avoidance scenarios, and access educational modules." },
            ].map((step, i) => (
              <div key={i} {...R(i * 0.12)} style={{ ...R(i * 0.12).style, padding: "40px 44px", borderLeft: i > 0 ? "1px solid rgba(255,221,89,0.07)" : "none" }}>
                <div style={{ fontSize: 38, fontWeight: 900, color: "rgba(255,221,89,0.08)", marginBottom: 20, fontFamily: "'Space Grotesk',sans-serif" }}>{step.num}</div>
                <h3 style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{step.title}</h3>
                <p style={{ color: "#6b7280", fontSize: 13, lineHeight: 1.85 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════
          LATEST SPACE NEWS
          ════════════════════════════════════════════════ */}
      <section className="page-pad" style={{ position: "relative", zIndex: 10, padding: "120px 72px", maxWidth: 1200, margin: "0 auto" }}>
        <div {...R(0)} style={{ ...R(0).style, textAlign: "center", marginBottom: 72 }}>
          <div style={{ width: 36, height: 1, background: "#ffdd59", margin: "0 auto 18px" }} />
          <p style={{ color: "#ffdd59", fontSize: 9, letterSpacing: "0.28em", marginBottom: 14, fontWeight: 700, fontFamily: "'Orbitron',sans-serif" }}>LIVE FEED</p>
          <h2 style={{ fontSize: "clamp(24px,2.8vw,44px)", fontWeight: 800, letterSpacing: "-0.02em", color: "#fff", marginBottom: 10 }}>
            Latest Space <span style={{ color: "#ffdd59" }}>News</span>
          </h2>
          <p style={{ color: "#4b5563", fontSize: 12 }}>Spaceflight News API · updated on every visit</p>
        </div>

        {newsLoading && (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, padding: "60px 0", color: "#4b5563" }}>
            <div style={{ width: 18, height: 18, border: "2px solid #1a1a1a", borderTopColor: "#ffdd59", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <span style={{ fontSize: 12 }}>Fetching latest news...</span>
          </div>
        )}
        {newsError && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#4b5563", fontSize: 12 }}>
            Could not load news. Please check your connection.
          </div>
        )}

        {!newsLoading && !newsError && news.length > 0 && (
          <div className="four-col" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 22 }}>
            {news.map((article, i) => (
              <div key={article.id}
                className="reveal news-card"
                style={{
                  opacity: 0, transform: "translateY(36px)",
                  transition: `opacity 0.85s ease ${i * 0.1}s, transform 0.85s ease ${i * 0.1}s`,
                  background: "linear-gradient(135deg,rgba(255,255,255,0.03) 0%,rgba(0,0,0,0) 100%)",
                  border: "1px solid rgba(255,221,89,0.09)",
                  borderRadius: 16, overflow: "hidden",
                  cursor: "pointer", display: "flex", flexDirection: "column",
                }}
                onClick={() => window.open(article.url, "_blank")}
              >
                {article.image_url && (
                  <div style={{ height: 148, overflow: "hidden", position: "relative", flexShrink: 0 }}>
                    <img src={article.image_url} alt={article.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 0.4s ease" }}
                      onError={e => { e.target.parentElement.style.display = "none"; }}
                      onMouseEnter={e => { e.target.style.transform = "scale(1.06)"; }}
                      onMouseLeave={e => { e.target.style.transform = "scale(1)"; }} />
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(0,0,0,0.65),transparent)", pointerEvents: "none" }} />
                  </div>
                )}
                <div style={{ padding: "20px 22px", flex: 1, display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <span style={{ color: "#ffdd59", fontSize: 8, letterSpacing: "0.18em", fontWeight: 700 }}>
                      {article.news_site?.toUpperCase() || "SPACE NEWS"}
                    </span>
                    <span style={{ color: "#374151", fontSize: 10 }}>
                      {new Date(article.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: "#e4e4e7", lineHeight: 1.55, marginBottom: 10, flex: 1 }}>
                    {article.title}
                  </h3>
                  <p style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.75, marginBottom: 16, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {article.summary}
                  </p>
                  <div style={{ color: "#ffdd59", fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", fontFamily: "'Orbitron',sans-serif" }}>
                    READ ARTICLE →
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!newsLoading && !newsError && news.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#4b5563", fontSize: 12 }}>No articles found.</div>
        )}
      </section>

      <div style={{ height: 1, background: "rgba(255,221,89,0.07)", margin: "0 72px", position: "relative", zIndex: 10 }} />

      {/* ════════════════════════════════════════════════
          FINAL CTA
          ════════════════════════════════════════════════ */}
      <section className="page-pad" style={{ position: "relative", zIndex: 10, padding: "148px 72px", textAlign: "center", overflow: "hidden" }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{ position: "absolute", top: "50%", left: "50%", width: `${i * 260}px`, height: `${i * 260}px`, borderRadius: "50%", border: "1px solid rgba(255,221,89,0.05)", animation: `rippleOut ${i * 1.6 + 0.8}s ease-out ${i * 0.4}s infinite`, pointerEvents: "none" }} />
        ))}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 600, background: "radial-gradient(circle,rgba(255,221,89,0.04) 0%,transparent 65%)", borderRadius: "50%", pointerEvents: "none" }} />

        <div {...R(0)} style={{ ...R(0).style, position: "relative", zIndex: 1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,221,89,0.08)", border: "1px solid rgba(255,221,89,0.20)", borderRadius: 100, padding: "6px 18px", marginBottom: 24 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#ffdd59", animation: "badgePulse 2s ease infinite" }} />
            <span style={{ fontFamily: "'Orbitron',sans-serif", color: "#ffdd59", fontSize: 9, fontWeight: 700, letterSpacing: "0.22em" }}>BEGIN EXPLORATION</span>
          </div>
          <h2 style={{ fontSize: "clamp(28px,3.8vw,60px)", fontWeight: 900, lineHeight: 1.08, marginBottom: 20, letterSpacing: "-0.03em", color: "#fff" }}>
            Explore Beyond<br />
            <span style={{ background: "linear-gradient(135deg,#ffdd59,#f5c518)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              the Atmosphere
            </span>
          </h2>
          <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.85, maxWidth: 420, margin: "0 auto 48px" }}>
            Sign up or log in to access the full orbital visualization dashboard and AI-powered collision prediction analysis.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <span className="btn-primary" onClick={onGetStarted} style={{ padding: "16px 52px" }}>GET STARTED</span>
            <span className="btn-secondary" onClick={() => navigate("/awareness")} style={{ padding: "15px 32px" }}>LEARN MORE</span>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Homepage;