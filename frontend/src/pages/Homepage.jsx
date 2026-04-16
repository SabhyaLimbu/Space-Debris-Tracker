import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import CesiumEarth from "../Components/CesiumEarth";

const Homepage = ({ onGetStarted }) => {
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  // Starfield canvas (fixed, behind everything)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const stars = Array.from({ length: 220 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.1 + 0.2,
      t: Math.random() * Math.PI * 2,
      s: Math.random() * 0.006 + 0.002,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(s => {
        s.t += s.s;
        const op = Math.max(0, 0.12 + Math.sin(s.t) * 0.22);
        ctx.beginPath();
        ctx.arc(s.x * canvas.width, s.y * canvas.height, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${op})`;
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);

  // Scroll reveal 
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.opacity   = "1";
          e.target.style.transform = "translateY(0)";
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const R = (delay = 0) => ({
    className: "reveal",
    style: {
      opacity:    0,
      transform:  "translateY(36px)",
      transition: `opacity 0.85s ease ${delay}s, transform 0.85s ease ${delay}s`,
    },
  });

  return (
    <div style={{ backgroundColor: "#000", color: "#fff", fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif", overflowX: "hidden", position: "relative" }}>

      {/* Fixed starfield */}
      <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />

      {/*  HERO */}
      {/* NO internal navbar — app's global nav is used instead */}
      <section style={{
        position:            "relative",
        zIndex:              10,
        minHeight:           "100vh",
        display:             "grid",
        gridTemplateColumns: "1fr 1fr",
        alignItems:          "center",
        padding:             "60px 48px",
        overflow:            "hidden",
      }}>

        {/* Left — text with staggered entrance animations */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <p className="hero-tag" style={{ color: "#ffdd59", fontSize: "11px", letterSpacing: "0.28em", marginBottom: "24px", fontWeight: 600 }}>
            ORBITAL MONITORING SYSTEM
          </p>
          <h1 className="hero-h1" style={{ fontSize: "clamp(30px, 3.5vw, 52px)", fontWeight: 800, lineHeight: 1.12, letterSpacing: "-0.01em", marginBottom: "24px", color: "#fff" }}>
            Monitoring Earth's<br />
            <span style={{ color: "#ffdd59" }}>Orbital Environment</span>
          </h1>
          <p className="hero-p" style={{ color: "#6b7280", fontSize: "15px", lineHeight: 1.8, maxWidth: "420px", marginBottom: "40px", fontWeight: 400 }}>
             Orbital debris tracking powered by AI prediction models. Monitor collision risks, visualize satellite paths, and protect Earth's space environment.
          </p>
          <div className="hero-cta" style={{ display: "flex", gap: "28px", alignItems: "center" }}>
            <span onClick={onGetStarted}
              style={{ color: "#000", backgroundColor: "#ffdd59", padding: "13px 34px", borderRadius: "4px", fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", boxShadow: "0 0 28px rgba(255,221,89,0.4)", transition: "all 0.25s", userSelect: "none", display: "inline-block" }}
              onMouseEnter={e => { e.target.style.boxShadow = "0 0 48px rgba(255,221,89,0.65)"; e.target.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.target.style.boxShadow = "0 0 28px rgba(255,221,89,0.4)"; e.target.style.transform = "translateY(0)"; }}>
              GET STARTED
            </span>
          </div>
        </div>

        {/* Right — Globe blended into background, animated entrance */}
        <div className="hero-globe" style={{
          position:  "relative",
          width:     "100%",
          height:    "100%",
          minHeight: "500px",
          zIndex:    1,
        }}>
          {/* Radial mask: fades globe edges into black */}
          <div style={{
            position:      "absolute",
            inset:         0,
            zIndex:        3,
            background:    "radial-gradient(ellipse 60% 60% at 58% 50%, transparent 35%, #000 80%)",
            pointerEvents: "none",
          }} />
          {/* Left-edge fade so globe blends into text */}
          <div style={{
            position:      "absolute",
            inset:         0,
            zIndex:        4,
            background:    "linear-gradient(to right, #000 0%, transparent 28%)",
            pointerEvents: "none",
          }} />
          <div style={{ position: "absolute", inset: 0, zIndex: 1 }}>
            <CesiumEarth />
          </div>
        </div>

        {/* Subtle bottom-of-hero radial glow */}
        <div style={{
          position:      "absolute",
          bottom:        "-100px",
          left:          "50%",
          transform:     "translateX(-50%)",
          width:         "800px",
          height:        "300px",
          background:    "radial-gradient(ellipse, rgba(255,221,89,0.04) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex:        0,
        }} />
      </section>

      {/* DIVIDER  */}
      <div style={{ position: "relative", zIndex: 10, height: "1px", background: "rgba(255,221,89,0.08)", margin: "0 48px" }} />

      {/* OUR MISSION */}
      <section style={{ position: "relative", zIndex: 10, padding: "120px 48px", maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "80px", alignItems: "center" }}>

          <div {...R(0)}>
            <div style={{ width: "40px", height: "2px", backgroundColor: "#ffdd59", marginBottom: "20px" }} />
            <p style={{ color: "#ffdd59", fontSize: "11px", letterSpacing: "0.25em", marginBottom: "16px", fontWeight: 600 }}>OUR MISSION</p>
            <h2 style={{ fontSize: "clamp(24px, 2.8vw, 42px)", fontWeight: 800, lineHeight: 1.12, marginBottom: "22px", letterSpacing: "-0.01em" }}>
              Safeguarding<br />Earth's Orbital<br />
              <span style={{ color: "#ffdd59" }}>Environment</span>
            </h2>
            <p style={{ color: "#6b7280", fontSize: "15px", lineHeight: 1.85, marginBottom: "28px" }}>
              As space debris continues to grow, our platform offers an accessible, dataset-driven environment where students, researchers, and educators can explore orbital patterns, visualize debris distribution, and analyze potential collision risks through interactive tools and predictive models.
            </p>
            <span onClick={() => navigate("/mission")}
              style={{ color: "#ffdd59", fontSize: "12px", letterSpacing: "0.1em", cursor: "pointer", transition: "opacity 0.2s", userSelect: "none", fontWeight: 600 }}
              onMouseEnter={e => e.target.style.opacity = "0.7"}
              onMouseLeave={e => e.target.style.opacity = "1"}>
              EXPLORE MISSION
            </span>
          </div>

          <div {...R(0.15)}>
            <div style={{ borderRadius: "16px", overflow: "hidden", aspectRatio: "4/3", position: "relative" }}>
              <img src="/images/Our_Mission.png" alt="Our Mission"
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", opacity: 0.88 }}
                onError={e => { e.target.style.display = "none"; }} />
              <div style={{
                position:      "absolute",
                inset:         0,
                background:    "linear-gradient(to top, #000 0%, transparent 45%), linear-gradient(to bottom, #000 0%, transparent 25%), linear-gradient(to right, #000 0%, transparent 25%), linear-gradient(to left, #000 0%, transparent 25%)",
                pointerEvents: "none",
              }} />
            </div>
          </div>
        </div>
      </section>

      {/* DIVIDER  */}
      <div style={{ position: "relative", zIndex: 10, height: "1px", background: "rgba(255,221,89,0.08)", margin: "0 48px" }} />

      {/* GLOBAL AWARENESS  */}
      <section style={{ position: "relative", zIndex: 10, padding: "120px 48px", maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "80px", alignItems: "center" }}>

          <div {...R(0)}>
            <div style={{ borderRadius: "16px", overflow: "hidden", aspectRatio: "4/3", position: "relative" }}>
              <img src="/images/satellite-wireframe.png" alt="Global Awareness"
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", opacity: 0.88 }}
                onError={e => { e.target.style.display = "none"; }} />
              <div style={{
                position:      "absolute",
                inset:         0,
                background:    "linear-gradient(to top, #000 0%, transparent 45%), linear-gradient(to bottom, #000 0%, transparent 25%), linear-gradient(to right, #000 0%, transparent 25%), linear-gradient(to left, #000 0%, transparent 25%)",
                pointerEvents: "none",
              }} />
            </div>
          </div>

          <div {...R(0.15)}>
            <div style={{ width: "40px", height: "2px", backgroundColor: "#ffdd59", marginBottom: "20px" }} />
            <p style={{ color: "#ffdd59", fontSize: "11px", letterSpacing: "0.25em", marginBottom: "16px", fontWeight: 600 }}>GLOBAL AWARENESS</p>
            <h2 style={{ fontSize: "clamp(24px, 2.8vw, 42px)", fontWeight: 800, lineHeight: 1.12, marginBottom: "22px", letterSpacing: "-0.01em" }}>
              Advanced Monitoring<br />of Earth's<br />
              <span style={{ color: "#ffdd59" }}>Orbital Space</span>
            </h2>
            <p style={{ color: "#6b7280", fontSize: "15px", lineHeight: 1.85, marginBottom: "28px" }}>
             A data-driven platform for exploring Earth’s orbital environment, enabling users to visualize space debris, analyze object behavior, and understand potential collision risks through interactive simulations and predictive models.
            </p>
            <span onClick={() => navigate("/awareness")}
              style={{ color: "#ffdd59", fontSize: "12px", letterSpacing: "0.1em", cursor: "pointer", transition: "opacity 0.2s", userSelect: "none", fontWeight: 600 }}
              onMouseEnter={e => e.target.style.opacity = "0.7"}
              onMouseLeave={e => e.target.style.opacity = "1"}>
              VIEW AWARENESS MODULE
            </span>
          </div>
        </div>
      </section>

      {/*  HOW IT WORKS*/}
      <section style={{ position: "relative", zIndex: 10, padding: "100px 48px", borderTop: "1px solid rgba(255,221,89,0.08)", borderBottom: "1px solid rgba(255,221,89,0.08)", backgroundColor: "rgba(255,221,89,0.015)" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div {...R(0)} style={{ ...(R(0).style), textAlign: "center", marginBottom: "72px" }}>
            <div style={{ width: "40px", height: "2px", backgroundColor: "#ffdd59", margin: "0 auto 20px" }} />
            <p style={{ color: "#ffdd59", fontSize: "11px", letterSpacing: "0.25em", marginBottom: "14px", fontWeight: 600 }}>HOW IT WORKS</p>
            <h2 style={{ fontSize: "clamp(24px, 2.8vw, 42px)", fontWeight: 800, letterSpacing: "-0.01em", color: "#fff" }}>
              From Data to Decision
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0" }}>
            {[
              { num: "01", title: "Data Collection",  desc: "Orbital parameters are derived from publicly available TLE datasets, including altitude, velocity, inclination, and proximity-based features for thousands of tracked objects" },
              { num: "02", title: "AI Prediction",    desc: "Machine learning models — Logistic Regression, Linear Regression, and an LLM-based classifier — analyze structured orbital data to estimate potential collision risks and identify patterns in debris behavior." },
              { num: "03", title: "Action",           desc: "Users can explore 3D visualizations of orbital debris, view prediction results, simulate basic collision avoidance scenarios, and access educational modules to better understand space debris risks." },
            ].map((step, i) => (
              <div key={i} {...R(i * 0.15)}
                style={{ ...(R(i * 0.15).style), padding: "36px 40px", borderLeft: i > 0 ? "1px solid rgba(255,221,89,0.08)" : "none" }}>
                <div style={{ fontSize: "36px", fontWeight: 800, color: "rgba(255,221,89,0.1)", marginBottom: "18px", letterSpacing: "0.02em" }}>{step.num}</div>
                <h3 style={{ color: "#fff", fontSize: "15px", fontWeight: 700, marginBottom: "12px", letterSpacing: "0.02em" }}>{step.title}</h3>
                <p style={{ color: "#6b7280", fontSize: "13px", lineHeight: 1.85 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ position: "relative", zIndex: 10, padding: "140px 48px", textAlign: "center" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "600px", height: "600px", background: "radial-gradient(circle, rgba(255,221,89,0.04) 0%, transparent 65%)", borderRadius: "50%", pointerEvents: "none" }} />
        <div {...R(0)} style={{ ...(R(0).style), position: "relative", zIndex: 1 }}>
          <div style={{ width: "40px", height: "2px", backgroundColor: "#ffdd59", margin: "0 auto 20px" }} />
          <h2 style={{ fontSize: "clamp(26px, 3.5vw, 52px)", fontWeight: 800, lineHeight: 1.1, marginBottom: "18px", letterSpacing: "-0.01em" }}>
            Begin Exploration<br />
            <span style={{ color: "#ffdd59" }}>Beyond the Atmosphere</span>
          </h2>
          <p style={{ color: "#6b7280", fontSize: "15px", lineHeight: 1.85, maxWidth: "420px", margin: "0 auto 44px" }}>
            Sign up or log in to access the full tracking dashboard and AI-powered collision prediction tools.
          </p>
          <span onClick={onGetStarted}
            style={{ color: "#000", backgroundColor: "#ffdd59", padding: "14px 48px", borderRadius: "4px", fontSize: "12px", fontWeight: 700, letterSpacing: "0.12em", cursor: "pointer", display: "inline-block", boxShadow: "0 0 40px rgba(255,221,89,0.4)", transition: "all 0.25s", userSelect: "none" }}
            onMouseEnter={e => { e.target.style.boxShadow = "0 0 64px rgba(255,221,89,0.65)"; e.target.style.transform = "translateY(-3px)"; }}
            onMouseLeave={e => { e.target.style.boxShadow = "0 0 40px rgba(255,221,89,0.4)"; e.target.style.transform = "translateY(0)"; }}>
            GET STARTED
          </span>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ position: "relative", zIndex: 10, borderTop: "1px solid rgba(255,221,89,0.1)", padding: "32px 48px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", backgroundColor: "rgba(0,0,0,0.9)" }}>
        <div style={{ display: "flex", gap: "28px" }}>

        </div>
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }

        /* ── Hero entrance animations ── */
        .hero-tag {
          opacity: 0;
          transform: translateY(20px);
          animation: fadeUp 0.7s ease 0.1s forwards;
        }
        .hero-h1 {
          opacity: 0;
          transform: translateY(24px);
          animation: fadeUp 0.75s ease 0.3s forwards;
        }
        .hero-p {
          opacity: 0;
          transform: translateY(24px);
          animation: fadeUp 0.75s ease 0.5s forwards;
        }
        .hero-cta {
          opacity: 0;
          transform: translateY(20px);
          animation: fadeUp 0.75s ease 0.7s forwards;
        }
        .hero-globe {
          opacity: 0;
          transform: scale(0.96) translateX(20px);
          animation: globeIn 1.2s ease 0.4s forwards;
        }

        @keyframes fadeUp {
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes globeIn {
          to { opacity: 1; transform: scale(1) translateX(0); }
        }

        /* ── Scrollbar ── */
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(255,221,89,0.2); border-radius: 2px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,221,89,0.45); }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          section { padding-left: 20px !important; padding-right: 20px !important; }
          section > div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; gap: 40px !important; }
          section > div[style*="grid-template-columns: repeat(3"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default Homepage;