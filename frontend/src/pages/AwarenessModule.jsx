import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

// ── Animated orbital canvas ──────────────────────────────────────────────────
function OrbitalCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let raf;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);

    const cx = () => c.width / 2, cy = () => c.height / 2;
    const orbs = [
      { r: 70,  speed: 0.012, angle: 0,    color: "#ef4444", dot: 4, count: 6  },
      { r: 110, speed: 0.008, angle: 1,    color: "#f97316", dot: 3, count: 12 },
      { r: 150, speed: 0.005, angle: 2,    color: "#ffdd59", dot: 2.5, count: 18 },
      { r: 195, speed: 0.003, angle: 0.5,  color: "#4ade80", dot: 2, count: 24 },
      { r: 240, speed: 0.002, angle: 1.5,  color: "#60a5fa", dot: 1.5, count: 30 },
    ];
    const dots = orbs.flatMap(o =>
      Array.from({ length: o.count }, (_, i) => ({
        orbitR: o.r, speed: o.speed + (Math.random() - 0.5) * 0.002,
        angle: o.angle + (i / o.count) * Math.PI * 2,
        color: o.color, size: o.dot * (0.7 + Math.random() * 0.6),
      }))
    );

    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      const X = cx(), Y = cy();

      // Earth glow
      const eg = ctx.createRadialGradient(X, Y, 20, X, Y, 60);
      eg.addColorStop(0, "rgba(30,80,180,0.8)");
      eg.addColorStop(0.6, "rgba(20,60,140,0.5)");
      eg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(X, Y, 60, 0, Math.PI * 2);
      ctx.fillStyle = eg; ctx.fill();

      // Earth
      const eg2 = ctx.createRadialGradient(X - 12, Y - 12, 5, X, Y, 42);
      eg2.addColorStop(0, "#4a90d9"); eg2.addColorStop(0.5, "#2563eb"); eg2.addColorStop(1, "#1e3a6e");
      ctx.beginPath(); ctx.arc(X, Y, 42, 0, Math.PI * 2);
      ctx.fillStyle = eg2; ctx.fill();

      // Orbit rings
      orbs.forEach(o => {
        ctx.beginPath(); ctx.arc(X, Y, o.r, 0, Math.PI * 2);
        ctx.strokeStyle = `${o.color}18`; ctx.lineWidth = 1; ctx.stroke();
      });

      // Dots
      dots.forEach(d => {
        d.angle += d.speed;
        const dx = X + Math.cos(d.angle) * d.orbitR;
        const dy = Y + Math.sin(d.angle) * d.orbitR;
        const glow = ctx.createRadialGradient(dx, dy, 0, dx, dy, d.size * 2.5);
        glow.addColorStop(0, d.color + "ff");
        glow.addColorStop(1, d.color + "00");
        ctx.beginPath(); ctx.arc(dx, dy, d.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = glow; ctx.fill();
        ctx.beginPath(); ctx.arc(dx, dy, d.size, 0, Math.PI * 2);
        ctx.fillStyle = d.color; ctx.fill();
      });

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ width: "100%", height: "100%" }} />;
}

// ── Kessler cascade animation ────────────────────────────────────────────────
function KesslerCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let raf, t = 0;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);

    let fragments = [{ x: c.width * 0.5, y: c.height * 0.5, vx: 0, vy: 0, r: 14, color: "#4a90d9", life: 999 }];
    let nextSplit = 120;

    const draw = () => {
      t++;
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(0, 0, c.width, c.height);

      if (t === nextSplit && fragments.length < 180) {
        const spawned = [];
        fragments.slice(0, 4).forEach(f => {
          for (let i = 0; i < 4; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = Math.random() * 2.5 + 0.8;
            spawned.push({ x: f.x, y: f.y, vx: Math.cos(a)*s, vy: Math.sin(a)*s, r: Math.max(1.5, f.r * 0.55), color: ["#ef4444","#f97316","#ffdd59"][Math.floor(Math.random()*3)], life: 280 });
          }
        });
        fragments = [...fragments, ...spawned];
        nextSplit = t + 100;
      }

      fragments = fragments.filter(f => f.life > 0);
      fragments.forEach(f => {
        f.x += f.vx; f.y += f.vy; f.life--;
        if (f.x < 0 || f.x > c.width)  f.vx *= -1;
        if (f.y < 0 || f.y > c.height) f.vy *= -1;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2);
        g.addColorStop(0, f.color + "cc"); g.addColorStop(1, f.color + "00");
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 2, 0, Math.PI * 2);
        ctx.fillStyle = g; ctx.fill();
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.color; ctx.fill();
      });

      if (t > 800) { t = 0; fragments = [{ x: c.width*0.5, y: c.height*0.5, vx:0, vy:0, r:14, color:"#4a90d9", life:999 }]; nextSplit = 120; }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ width: "100%", height: "100%" }} />;
}

// ── Debris cloud animation ───────────────────────────────────────────────────
function DebrisCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let raf;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: 200 }, () => ({
      x: Math.random() * 800, y: Math.random() * 500,
      vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6,
      r: Math.random() * 2.5 + 0.5,
      color: ["#ef4444","#f97316","#ffdd59","#9ca3af"][Math.floor(Math.random()*4)],
      t: Math.random() * Math.PI * 2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.t += 0.02;
        if (p.x < 0) p.x = c.width; if (p.x > c.width) p.x = 0;
        if (p.y < 0) p.y = c.height; if (p.y > c.height) p.y = 0;
        const op = 0.4 + Math.sin(p.t) * 0.3;
        ctx.beginPath(); ctx.arc(p.x * (c.width/800), p.y * (c.height/500), p.r, 0, Math.PI*2);
        ctx.fillStyle = p.color + Math.floor(op*255).toString(16).padStart(2,"0");
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ width: "100%", height: "100%" }} />;
}

// ── Risk radar animation ─────────────────────────────────────────────────────
function RadarCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let raf, angle = 0;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);

    const blips = Array.from({ length: 12 }, () => ({
      a: Math.random() * Math.PI * 2, r: 40 + Math.random() * 130,
      color: ["#ef4444","#f97316","#ffdd59"][Math.floor(Math.random()*3)],
      fadeAt: -1, alpha: 0,
    }));

    const draw = () => {
      const X = c.width/2, Y = c.height/2, R = Math.min(X,Y) * 0.85;
      ctx.clearRect(0,0,c.width,c.height);

      // Rings
      [0.25,0.5,0.75,1].forEach(f => {
        ctx.beginPath(); ctx.arc(X,Y,R*f,0,Math.PI*2);
        ctx.strokeStyle = "rgba(0,229,255,0.12)"; ctx.lineWidth = 1; ctx.stroke();
      });
      // Cross
      ctx.strokeStyle = "rgba(0,229,255,0.1)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(X-R,Y); ctx.lineTo(X+R,Y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X,Y-R); ctx.lineTo(X,Y+R); ctx.stroke();

      // Sweep
      const sweepGrad = ctx.createConicalGradient ? null : null;
      ctx.save();
      ctx.translate(X,Y);
      for (let i = 0; i < 60; i++) {
        const a = angle - (i * Math.PI / 180);
        const op = (1 - i/60) * 0.35;
        ctx.beginPath(); ctx.moveTo(0,0);
        ctx.arc(0,0,R,a,a+Math.PI/180);
        ctx.fillStyle = `rgba(0,229,255,${op})`; ctx.fill();
      }
      ctx.restore();

      // Sweep line
      ctx.beginPath(); ctx.moveTo(X,Y);
      ctx.lineTo(X + Math.cos(angle)*R, Y + Math.sin(angle)*R);
      ctx.strokeStyle = "rgba(0,229,255,0.9)"; ctx.lineWidth = 1.5; ctx.stroke();

      // Blips
      blips.forEach(b => {
        const diff = ((angle - b.a) % (Math.PI*2) + Math.PI*2) % (Math.PI*2);
        if (diff < 0.08) { b.fadeAt = Date.now(); b.alpha = 1; }
        if (b.fadeAt > 0) b.alpha = Math.max(0, 1 - (Date.now() - b.fadeAt) / 2000);
        if (b.alpha > 0) {
          const bx = X + Math.cos(b.a) * b.r * R/170;
          const by = Y + Math.sin(b.a) * b.r * R/170;
          const g = ctx.createRadialGradient(bx,by,0,bx,by,8);
          g.addColorStop(0, b.color+"ff"); g.addColorStop(1, b.color+"00");
          ctx.globalAlpha = b.alpha;
          ctx.beginPath(); ctx.arc(bx,by,8,0,Math.PI*2); ctx.fillStyle=g; ctx.fill();
          ctx.beginPath(); ctx.arc(bx,by,3,0,Math.PI*2); ctx.fillStyle=b.color; ctx.fill();
          ctx.globalAlpha = 1;
        }
      });

      // Center dot
      ctx.beginPath(); ctx.arc(X,Y,4,0,Math.PI*2); ctx.fillStyle="#00E5FF"; ctx.fill();

      angle += 0.025;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ width: "100%", height: "100%" }} />;
}

// ── Scroll reveal hook ───────────────────────────────────────────────────────
function useReveal() {
  useEffect(() => {
    const observe = () => {
      const els = document.querySelectorAll(".rv");
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.style.opacity = "1";
            e.target.style.transform = "translateY(0)";
            obs.unobserve(e.target);
          }
        });
      }, { threshold: 0.05, rootMargin: "0px 0px -40px 0px" });
      els.forEach(el => obs.observe(el));
      return obs;
    };
    // Run immediately and also after a short delay to catch late-rendered elements
    const obs1 = observe();
    const timer = setTimeout(() => { obs1.disconnect(); observe(); }, 300);
    return () => { clearTimeout(timer); obs1.disconnect(); };
  }, []);
}

const R = (delay = 0) => ({
  className: "rv",
  style: { opacity: 0, transform: "translateY(40px)", transition: `opacity 0.9s ease ${delay}s, transform 0.9s ease ${delay}s` },
});

// ── Main component ───────────────────────────────────────────────────────────
export default function AwarenessModule() {
  const navigate = useNavigate();
  useReveal();

  return (
    <div style={{ backgroundColor: "#000", color: "#fff", fontFamily: "'Orbitron',sans-serif", overflowX: "hidden" }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)} }
        @keyframes lineGrow { from{width:0}to{width:40px} }
        @keyframes pulse { 0%,100%{opacity:0.6}50%{opacity:1} }
        @keyframes float { 0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)} }
        .card-h:hover { transform:translateY(-6px) !important; border-color:rgba(255,221,89,0.5) !important; box-shadow:0 0 40px rgba(255,221,89,0.15) !important; }
        ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-track{background:#000} ::-webkit-scrollbar-thumb{background:rgba(255,221,89,0.2);border-radius:2px}
      `}</style>

      {/* NAVBAR */}
      <nav style={{ position: "sticky", top: 0, zIndex: 100, backgroundColor: "rgba(0,0,0,0.92)", borderBottom: "1px solid rgba(255,221,89,0.15)", backdropFilter: "blur(12px)", padding: "14px 48px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
          <div style={{ color: "#ffdd59", fontWeight: 700, fontSize: 12, letterSpacing: "0.15em" }}>SPACE DEBRIS TRACKER</div>
          <div style={{ color: "#4b5563", fontSize: 9, letterSpacing: "0.12em" }}>AWARENESS MODULE</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {[{ label: "LIVE TRACKER", path: "/tracking", primary: true }, { label: "HOME", path: "/", primary: false }].map(b => (
            <button key={b.label} onClick={() => navigate(b.path)}
              style={{ background: b.primary ? "#ffdd59" : "transparent", color: b.primary ? "#000" : "#9ca3af", border: b.primary ? "none" : "1px solid rgba(255,255,255,0.15)", borderRadius: 4, padding: "7px 16px", fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}>
              {b.label}
            </button>
          ))}
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center", padding: "80px 48px", gap: 40, borderBottom: "1px solid rgba(255,221,89,0.08)" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, animation: "fadeUp 0.6s ease 0.1s both" }}>
            <div style={{ width: 40, height: 2, backgroundColor: "#ffdd59", animation: "lineGrow 0.6s ease both" }} />
            <span style={{ color: "#ffdd59", fontSize: 10, letterSpacing: "0.25em", fontWeight: 700 }}>GLOBAL AWARENESS MODULE</span>
          </div>
          <h1 style={{ fontSize: "clamp(32px,4.5vw,64px)", fontWeight: 800, lineHeight: 1.08, marginBottom: 24, letterSpacing: "-0.02em", animation: "fadeUp 0.7s ease 0.2s both" }}>
            Understanding<br />Earth's Orbital<br /><span style={{ color: "#ffdd59" }}>Environment</span>
          </h1>
          <p style={{ color: "#6b7280", fontSize: 15, lineHeight: 1.85, maxWidth: 440, marginBottom: 48, animation: "fadeUp 0.7s ease 0.3s both" }}>
            Explore orbital monitoring, debris intelligence, and AI-driven risk analysis to understand the growing challenge of space debris.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", animation: "fadeUp 0.7s ease 0.4s both" }}>
            {[
              { label: "ENTER MONITORING", path: "/awareness/monitoring", primary: true },
              { label: "VIEW DEBRIS MAP",  path: "/awareness/debris",     primary: false },
              { label: "OPEN RISK CENTER", path: "/awareness/risk",       primary: false },
            ].map(b => (
              <button key={b.label} onClick={() => navigate(b.path)}
                style={{ backgroundColor: b.primary ? "#ffdd59" : "transparent", color: b.primary ? "#000" : "#ffdd59", border: b.primary ? "none" : "1px solid rgba(255,221,89,0.4)", borderRadius: 4, padding: "12px 22px", fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit", transition: "all 0.25s", boxShadow: b.primary ? "0 0 30px rgba(255,221,89,0.4)" : "none" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
                {b.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ height: 520, animation: "fadeUp 1s ease 0.3s both", position: "relative", borderRadius: 20, overflow: "hidden" }}>
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/The_Earth_seen_from_Apollo_17.jpg/1200px-The_Earth_seen_from_Apollo_17.jpg"
            alt="Earth from space"
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }}
            onError={e => { e.target.style.display="none"; e.target.parentElement.style.background="radial-gradient(ellipse at 50% 50%,rgba(0,80,180,0.4) 0%,#000 70%)"; }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, #000 0%, transparent 30%), linear-gradient(to top, #000 0%, transparent 40%)", pointerEvents: "none" }} />
          <OrbitalCanvas />
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{ padding: "100px 48px", borderBottom: "1px solid rgba(255,221,89,0.08)", background: "radial-gradient(ellipse at 30% 50%, rgba(255,150,0,0.06) 0%, transparent 70%)" }}>
        <div {...R(0)} style={{ ...R(0).style, textAlign: "center", marginBottom: 64 }}>
          <div style={{ width: 40, height: 2, backgroundColor: "#ffdd59", margin: "0 auto 16px" }} />
          <p style={{ color: "#ffdd59", fontSize: 10, letterSpacing: "0.25em", marginBottom: 12, fontWeight: 700 }}>BY THE NUMBERS</p>
          <h2 style={{ fontSize: "clamp(26px,3.5vw,48px)", fontWeight: 800, letterSpacing: "-0.01em" }}>The Scale of the Problem</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20, maxWidth: 1100, margin: "0 auto" }}>
          {[
            { value: "28,804",  label: "Tracked Objects",    sub: "Real Space-Track catalog",  color: "#ffdd59" },
            { value: "162,634", label: "Conjunction Events", sub: "In our ML training dataset", color: "#f59e0b" },
            { value: "130M+",   label: "Debris Fragments",   sub: "Too small to track",         color: "#ef4444" },
            { value: "97.16%",  label: "Detection Accuracy", sub: "Our Logistic Regression",    color: "#00E5FF" },
          ].map((s, i) => (
            <div key={i} {...R(i*0.1)} className="card-h"
              style={{ ...R(i*0.1).style, backgroundColor: "rgba(10,10,10,0.8)", border: "1px solid rgba(255,221,89,0.2)", borderRadius: 16, padding: "28px 20px", textAlign: "center", transition: "all 0.3s" }}>
              <div style={{ fontSize: "clamp(28px,3vw,44px)", fontWeight: 900, color: s.color, marginBottom: 8, textShadow: `0 0 20px ${s.color}60` }}>{s.value}</div>
              <div style={{ fontSize: 11, color: "#fff", fontWeight: 600, letterSpacing: "0.06em", marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 10, color: "#4b5563" }}>{s.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── KESSLER ── */}
      <section style={{ padding: "100px 48px", borderBottom: "1px solid rgba(255,221,89,0.08)", background: "radial-gradient(ellipse at 70% 50%, rgba(239,68,68,0.08) 0%, transparent 70%)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
        <div>
          <div {...R(0)}>
            <div style={{ width: 40, height: 2, backgroundColor: "#ef4444", marginBottom: 16 }} />
            <p style={{ color: "#ef4444", fontSize: 10, letterSpacing: "0.25em", marginBottom: 12, fontWeight: 700 }}>CRITICAL THREAT</p>
            <h2 style={{ fontSize: "clamp(26px,3vw,44px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 20, letterSpacing: "-0.01em" }}>
              The Kessler<br /><span style={{ color: "#ef4444" }}>Syndrome</span>
            </h2>
            <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.85, marginBottom: 36 }}>
              A scenario where debris density in Low Earth Orbit becomes so high that collisions generate more debris — creating an unstoppable cascade that could make entire orbital regions unusable for centuries.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { num: "01", title: "Collision Occurs",  desc: "Two objects collide creating thousands of fragments at 7+ km/s", color: "#ef4444" },
              { num: "02", title: "Debris Multiplies", desc: "Each fragment can cause further collisions with other objects",    color: "#f59e0b" },
              { num: "03", title: "Cascade Effect",    desc: "Orbit becomes too hazardous for any satellite mission",           color: "#ffdd59" },
            ].map((s, i) => (
              <div key={i} {...R(i*0.12)} className="card-h"
                style={{ ...R(i*0.12).style, backgroundColor: "rgba(0,0,0,0.7)", border: `1px solid ${s.color}30`, borderRadius: 12, padding: "16px 20px", display: "flex", gap: 16, alignItems: "center", transition: "all 0.3s" }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: s.color, opacity: 0.4, lineHeight: 1, flexShrink: 0, minWidth: 40 }}>{s.num}</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#fff", marginBottom: 4 }}>{s.title}</div>
                  <div style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.6 }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div {...R(0.2)} style={{ ...R(0.2).style, height: 420, borderRadius: 20, overflow: "hidden", position: "relative" }}>
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/The_earth_at_night.jpg/1280px-The_earth_at_night.jpg"
            alt="Earth at night"
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.5, position: "absolute", inset: 0 }}
            onError={e => e.target.style.display="none"} />
          <div style={{ position: "absolute", inset: 0 }}>
            <KesslerCanvas />
          </div>
        </div>
      </section>

      {/* ── ORBITAL ZONES ── */}
      <section style={{ padding: "100px 48px", borderBottom: "1px solid rgba(255,221,89,0.08)", background: "radial-gradient(ellipse at 50% 60%, rgba(0,229,255,0.06) 0%, transparent 70%)" }}>
        <div {...R(0)} style={{ ...R(0).style, textAlign: "center", marginBottom: 64 }}>
          <div style={{ width: 40, height: 2, backgroundColor: "#00E5FF", margin: "0 auto 16px" }} />
          <p style={{ color: "#00E5FF", fontSize: 10, letterSpacing: "0.25em", marginBottom: 12, fontWeight: 700 }}>ORBITAL ZONES</p>
          <h2 style={{ fontSize: "clamp(26px,3.5vw,48px)", fontWeight: 800, letterSpacing: "-0.01em" }}>Where Debris Accumulates</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, maxWidth: 1100, margin: "0 auto" }}>
          {[
            { name: "LEO",  range: "160–2,000 km",   color: "#ef4444", objects: "26,500+", risk: "CRITICAL", desc: "Most congested — ISS, Starlink, Earth observation" },
            { name: "MEO",  range: "2,000–35,786 km", color: "#f59e0b", objects: "4,200+",  risk: "HIGH",     desc: "GPS, navigation and communication satellites" },
            { name: "GEO",  range: "35,786 km",       color: "#ffdd59", objects: "2,800+",  risk: "MEDIUM",   desc: "Geostationary — weather and broadcast satellites" },
            { name: "HEO",  range: "35,786 km+",      color: "#00E5FF", objects: "1,392+",  risk: "LOW",      desc: "Highly elliptical specialized mission orbits" },
          ].map((o, i) => (
            <div key={i} {...R(i*0.1)} className="card-h"
              style={{ ...R(i*0.1).style, backgroundColor: "rgba(0,0,0,0.8)", border: `1px solid ${o.color}30`, borderRadius: 16, padding: 24, transition: "all 0.3s" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: o.color }}>{o.name}</div>
                <span style={{ backgroundColor: `${o.color}20`, color: o.color, border: `1px solid ${o.color}40`, fontSize: 8, fontWeight: 700, padding: "3px 7px", borderRadius: 4 }}>{o.risk}</span>
              </div>
              <div style={{ fontSize: 10, color: "#ffdd59", marginBottom: 6, fontWeight: 600 }}>{o.range}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#fff", marginBottom: 10 }}>{o.objects}</div>
              <div style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.65 }}>{o.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── DEBRIS ── */}
      <section style={{ padding: "100px 48px", borderBottom: "1px solid rgba(255,221,89,0.08)", background: "radial-gradient(ellipse at 30% 50%, rgba(245,158,11,0.06) 0%, transparent 70%)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
        <div {...R(0)} style={{ ...R(0).style, height: 400, borderRadius: 20, overflow: "hidden", position: "relative" }}>
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Low_earth_orbit_space_debris.jpg/1280px-Low_earth_orbit_space_debris.jpg"
            alt="Space debris" style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.45, position: "absolute", inset: 0 }}
            onError={e => e.target.style.display="none"} />
          <div style={{ position: "absolute", inset: 0 }}><DebrisCanvas /></div>
        </div>
        <div>
          <div {...R(0.15)}>
            <div style={{ width: 40, height: 2, backgroundColor: "#f59e0b", marginBottom: 16 }} />
            <p style={{ color: "#f59e0b", fontSize: 10, letterSpacing: "0.25em", marginBottom: 12, fontWeight: 700 }}>DEBRIS INTELLIGENCE</p>
            <h2 style={{ fontSize: "clamp(26px,3vw,44px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 20 }}>
              Visualizing the<br /><span style={{ color: "#f59e0b" }}>Debris Cloud</span>
            </h2>
            <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.85, marginBottom: 32 }}>
              Each particle in this simulation represents real tracked debris drifting in orbit. Most debris is too small to track but large enough to destroy a satellite on impact.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { label: "Objects &gt; 10cm",  value: "28,804",   color: "#ef4444" },
              { label: "Objects 1–10cm",     value: "~500,000", color: "#f59e0b" },
              { label: "Objects &lt; 1cm",   value: "~130M",    color: "#ffdd59" },
            ].map((item, i) => (
              <div key={i} {...R(i*0.1)} style={{ ...R(i*0.1).style, display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: "rgba(0,0,0,0.7)", border: "1px solid rgba(245,158,11,0.15)", borderRadius: 10, padding: "14px 18px" }}>
                <span style={{ fontSize: 11, color: "#9ca3af", dangerouslySetInnerHTML: undefined }}>{item.label.replace(/&gt;/g,">").replace(/&lt;/g,"<")}</span>
                <span style={{ fontSize: 16, fontWeight: 800, color: item.color }}>{item.value}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 28 }}>
            <button onClick={() => navigate("/awareness/debris")}
              style={{ backgroundColor: "transparent", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.4)", borderRadius: 4, padding: "12px 24px", fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", cursor: "pointer", fontFamily: "inherit", transition: "all 0.25s" }}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = "rgba(245,158,11,0.1)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.transform = "translateY(0)"; }}>
              VIEW DEBRIS MAP →
            </button>
          </div>
        </div>
      </section>

      {/* ── MITIGATION ── */}
      <section style={{ padding: "100px 48px", borderBottom: "1px solid rgba(255,221,89,0.08)", background: "radial-gradient(ellipse at 60% 50%, rgba(34,197,94,0.06) 0%, transparent 70%)" }}>
        <div {...R(0)} style={{ ...R(0).style, textAlign: "center", marginBottom: 64 }}>
          <div style={{ width: 40, height: 2, backgroundColor: "#22c55e", margin: "0 auto 16px" }} />
          <p style={{ color: "#22c55e", fontSize: 10, letterSpacing: "0.25em", marginBottom: 12, fontWeight: 700 }}>SOLUTIONS</p>
          <h2 style={{ fontSize: "clamp(26px,3.5vw,48px)", fontWeight: 800 }}>Mitigation Strategies</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16, maxWidth: 900, margin: "0 auto" }}>
          {[
            { num: "01", title: "Post-Mission Disposal",  desc: "Satellites must deorbit within 25 years under international guidelines" },
            { num: "02", title: "Passivation",            desc: "Depleting residual energy sources to prevent explosions in orbit" },
            { num: "03", title: "Active Debris Removal",  desc: "Nets, harpoons and robotic arms to capture and deorbit existing debris" },
            { num: "04", title: "Collision Avoidance CAM", desc: "Small thruster burns to avoid predicted close approaches before impact" },
          ].map((m, i) => (
            <div key={i} {...R(i*0.1)} className="card-h"
              style={{ ...R(i*0.1).style, backgroundColor: "rgba(0,0,0,0.8)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 14, padding: "22px 24px", display: "flex", gap: 18, transition: "all 0.3s" }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: "#22c55e", opacity: 0.3, lineHeight: 1, flexShrink: 0 }}>{m.num}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 8 }}>{m.title}</div>
                <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.7 }}>{m.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── POLICY ── */}
      <section style={{ padding: "100px 48px", borderBottom: "1px solid rgba(255,221,89,0.08)", background: "radial-gradient(ellipse at 40% 50%, rgba(155,89,182,0.07) 0%, transparent 70%)" }}>
        <div {...R(0)} style={{ ...R(0).style, textAlign: "center", marginBottom: 64 }}>
          <div style={{ width: 40, height: 2, backgroundColor: "#9B59B6", margin: "0 auto 16px" }} />
          <p style={{ color: "#9B59B6", fontSize: 10, letterSpacing: "0.25em", marginBottom: 12, fontWeight: 700 }}>INTERNATIONAL POLICY</p>
          <h2 style={{ fontSize: "clamp(26px,3.5vw,48px)", fontWeight: 800 }}>Global Guidelines</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16, maxWidth: 900, margin: "0 auto" }}>
          {[
            { org: "ESA",    full: "European Space Agency",              title: "Space Debris Mitigation Guidelines",  desc: "European framework for responsible satellite operations and debris prevention" },
            { org: "NASA",   full: "National Aeronautics & Space Admin", title: "Orbital Debris Program Office",        desc: "US government monitoring and mitigation of orbital debris threats" },
            { org: "COPUOS", full: "UN Committee on Peaceful Uses",      title: "Long-term Sustainability Guidelines",  desc: "United Nations framework for sustainable and equitable use of outer space" },
            { org: "IADC",   full: "Inter-Agency Space Debris Coord.",   title: "Space Debris Mitigation Guidelines",   desc: "International coordination among agencies to share data and develop standards" },
          ].map((p, i) => (
            <div key={i} {...R(i*0.1)} className="card-h"
              style={{ ...R(i*0.1).style, backgroundColor: "rgba(0,0,0,0.8)", border: "1px solid rgba(155,89,182,0.25)", borderRadius: 14, padding: "22px 24px", transition: "all 0.3s" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <span style={{ backgroundColor: "rgba(155,89,182,0.2)", color: "#9B59B6", border: "1px solid rgba(155,89,182,0.4)", fontSize: 10, fontWeight: 800, padding: "3px 9px", borderRadius: 4 }}>{p.org}</span>
                <span style={{ fontSize: 9, color: "#4b5563" }}>{p.full}</span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#fff", marginBottom: 8 }}>{p.title}</div>
              <div style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.7 }}>{p.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: "120px 48px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,221,89,0.06) 0%,transparent 70%)", pointerEvents: "none", animation: "pulse 4s ease infinite" }} />
        <div {...R(0)} style={{ ...R(0).style, position: "relative", zIndex: 1 }}>
          <div style={{ width: 40, height: 2, backgroundColor: "#ffdd59", margin: "0 auto 20px" }} />
          <h2 style={{ fontSize: "clamp(28px,4vw,56px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 20, letterSpacing: "-0.01em" }}>
            Monitor and Predict<br /><span style={{ color: "#ffdd59" }}>with AI</span>
          </h2>
          <p style={{ color: "#6b7280", fontSize: 15, lineHeight: 1.85, maxWidth: 440, margin: "0 auto 48px" }}>
            Use our ML-powered collision prediction system with real Space-Track data and a 3D orbital visualization globe.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => navigate("/tracking")}
              style={{ backgroundColor: "#ffdd59", color: "#000", border: "none", borderRadius: 4, padding: "15px 44px", fontSize: 11, fontWeight: 700, letterSpacing: "0.15em", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 0 40px rgba(255,221,89,0.5)", transition: "all 0.25s" }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 0 70px rgba(255,221,89,0.8)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 0 40px rgba(255,221,89,0.5)"; e.currentTarget.style.transform = "translateY(0)"; }}>
              OPEN LIVE TRACKER
            </button>
            <button onClick={() => navigate("/awareness/risk")}
              style={{ backgroundColor: "transparent", color: "#ffdd59", border: "1px solid rgba(255,221,89,0.4)", borderRadius: 4, padding: "15px 32px", fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", cursor: "pointer", fontFamily: "inherit", transition: "all 0.25s" }}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = "rgba(255,221,89,0.08)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.transform = "translateY(0)"; }}>
              OPEN RISK CENTER →
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: "1px solid rgba(255,221,89,0.08)", padding: "24px 48px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ color: "#4b5563", fontSize: 10 }}>SPACE DEBRIS TRACKER — AWARENESS MODULE</div>
        <button onClick={() => navigate("/")} style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: 10, fontFamily: "inherit", letterSpacing: "0.1em" }}>← BACK TO HOME</button>
      </footer>
    </div>
  );
}