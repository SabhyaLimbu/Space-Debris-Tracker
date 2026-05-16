import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";

/* PERFORMANCE UTILS */
function resizeDPI(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.offsetWidth, h = canvas.offsetHeight;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr; canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(1,0,0,1,0,0); ctx.scale(dpr, dpr);
  }
  return { w, h };
}
function makePauseWatcher(canvas) {
  let paused = false;
  const onVis = () => { paused = document.hidden; };
  document.addEventListener("visibilitychange", onVis);
  const obs = new IntersectionObserver(([e]) => { paused = !e.isIntersecting; }, { threshold: 0.01 });
  obs.observe(canvas);
  return { get paused() { return paused; }, destroy() { document.removeEventListener("visibilitychange", onVis); obs.disconnect(); } };
}
function makeThrottle(fps = 60) {
  const iv = 1000 / fps; let last = 0;
  return (ts) => { if (ts - last < iv) return false; last = ts; return true; };
}

/* CANVAS — ORBITAL VISUALIZATION (hero)
   Earth + 5 orbital shells + parallax stars */
function OrbitalVizCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let dims = resizeDPI(canvas);
    const watcher = makePauseWatcher(canvas);
    const tick = makeThrottle(60);
    let raf, t = 0;
    const onResize = () => { dims = resizeDPI(canvas); };
    window.addEventListener("resize", onResize, { passive: true });

    // Earth texture
    const earthImg = new Image();
    earthImg.crossOrigin = "anonymous";
    earthImg.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/The_Blue_Marble_%28remastered%29.jpg/1200px-The_Blue_Marble_%28remastered%29.jpg";
    let earthReady = false;
    earthImg.onload = () => { earthReady = true; };

    // Stars
    const stars = Array.from({ length: 280 }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.2 + 0.1,
      phase: Math.random() * Math.PI * 2,
      spd: Math.random() * 0.0018 + 0.0004,
    }));

    // Orbital shells
    const SHELLS = [
      { relR: 0.22, spd: 0.020, color: "#ef4444", count: 12, sz: 2.4, tilt: 0.28, label: "LEO" },
      { relR: 0.30, spd: 0.013, color: "#f97316", count: 18, sz: 1.9, tilt: 0.33 },
      { relR: 0.38, spd: 0.008, color: "#ffdd59", count: 26, sz: 1.5, tilt: 0.30 },
      { relR: 0.47, spd: 0.005, color: "#4ade80", count: 32, sz: 1.1, tilt: 0.27, label: "MEO" },
      { relR: 0.57, spd: 0.003, color: "#60a5fa", count: 40, sz: 0.85, tilt: 0.25, label: "GEO" },
    ];
    const dots = SHELLS.flatMap(s =>
      Array.from({ length: s.count }, (_, i) => ({
        shell: s,
        angle: (i / s.count) * Math.PI * 2 + Math.random() * 0.3,
        spd: s.spd * (0.7 + Math.random() * 0.6),
        sz: s.sz * (0.6 + Math.random() * 0.8),
        tilt: s.tilt + (Math.random() - 0.5) * 0.05,
        trail: [],
      }))
    );

    // Build offscreen ring guides
    let offRings = null;
    function buildRings(w, h) {
      offRings = new OffscreenCanvas(w, h);
      const oc = offRings.getContext("2d");
      const cx = w / 2, cy = h / 2, md = Math.min(w, h);
      SHELLS.forEach(s => {
        const R = s.relR * md;
        oc.save(); oc.translate(cx, cy);
        oc.strokeStyle = s.color + "18"; oc.lineWidth = 0.6;
        oc.setLineDash([2, 9]);
        oc.beginPath(); oc.ellipse(0, 0, R, R * s.tilt, 0, 0, Math.PI * 2);
        oc.stroke(); oc.restore();
        if (s.label) {
          const lx = cx + R + 6, ly = cy - R * s.tilt * 0.3;
          oc.fillStyle = s.color + "88";
          oc.font = "8px 'Orbitron', monospace";
          oc.fillText(s.label, lx, ly);
        }
      });
    }
    buildRings(dims.w, dims.h);

    const draw = (ts) => {
      raf = requestAnimationFrame(draw);
      if (watcher.paused || !tick(ts)) return;
      t += 0.009;
      const { w, h } = dims;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, md = Math.min(w, h), ER = md * 0.155;

      // Stars
      stars.forEach(s => {
        s.phase += s.spd;
        const op = Math.max(0, 0.08 + Math.sin(s.phase) * 0.13);
        ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${op.toFixed(2)})`; ctx.fill();
      });

      // Ring guides
      if (offRings) ctx.drawImage(offRings, 0, 0, w, h);

      // Debris dots
      dots.forEach(d => {
        d.angle += d.spd;
        const R = d.shell.relR * md;
        const dx = cx + Math.cos(d.angle) * R;
        const dy = cy + Math.sin(d.angle) * R * d.tilt;
        d.trail.push({ x: dx, y: dy });
        if (d.trail.length > 9) d.trail.shift();
        d.trail.forEach((pt, i) => {
          const op = (i / d.trail.length) * 0.36;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, d.sz * 0.45, 0, Math.PI * 2);
          ctx.fillStyle = d.shell.color + Math.round(op * 255).toString(16).padStart(2, "0");
          ctx.fill();
        });
        const g = ctx.createRadialGradient(dx, dy, 0, dx, dy, d.sz * 3);
        g.addColorStop(0, d.shell.color + "bb"); g.addColorStop(1, d.shell.color + "00");
        ctx.beginPath(); ctx.arc(dx, dy, d.sz * 3, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
        ctx.beginPath(); ctx.arc(dx, dy, d.sz, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
      });

      // Atmosphere
      const atm = ctx.createRadialGradient(cx, cy, ER * 0.82, cx, cy, ER * 1.65);
      atm.addColorStop(0, "rgba(48,125,255,0.28)"); atm.addColorStop(0.4, "rgba(22,72,200,0.12)"); atm.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(cx, cy, ER * 1.65, 0, Math.PI * 2); ctx.fillStyle = atm; ctx.fill();

      // Earth
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, ER, 0, Math.PI * 2); ctx.clip();
      if (earthReady) {
        const rot = t * 0.006, tw = ER * 2.8, th = ER * 2.4;
        const imgX = cx - tw + (rot * ER * 0.72) % tw;
        ctx.drawImage(earthImg, imgX, cy - th / 2, tw, th);
        ctx.drawImage(earthImg, imgX + tw, cy - th / 2, tw, th);
      } else {
        const eg = ctx.createRadialGradient(cx - ER * 0.2, cy - ER * 0.25, 0, cx, cy, ER);
        eg.addColorStop(0, "#82d4f5"); eg.addColorStop(0.4, "#2563eb"); eg.addColorStop(1, "#0c2460");
        ctx.fillStyle = eg; ctx.fillRect(cx - ER, cy - ER, ER * 2, ER * 2);
      }
      const hl = ctx.createRadialGradient(cx - ER * 0.3, cy - ER * 0.34, 0, cx - ER * 0.08, cy - ER * 0.08, ER * 0.7);
      hl.addColorStop(0, "rgba(255,255,255,0.16)"); hl.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hl; ctx.fillRect(cx - ER, cy - ER, ER * 2, ER * 2);
      const sh = ctx.createRadialGradient(cx + ER * 0.48, cy, 0, cx + ER * 0.48, cy, ER * 1.38);
      sh.addColorStop(0, "rgba(0,0,12,0.88)"); sh.addColorStop(0.44, "rgba(0,0,8,0.64)"); sh.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sh; ctx.fillRect(cx - ER, cy - ER, ER * 2, ER * 2);
      ctx.restore();

      // Bloom
      const bloom = ctx.createRadialGradient(cx, cy, ER * 0.9, cx, cy, ER * 1.1);
      bloom.addColorStop(0, "rgba(88,168,255,0.38)"); bloom.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(cx, cy, ER * 1.1, 0, Math.PI * 2); ctx.fillStyle = bloom; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, ER, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(96,182,255,0.18)"; ctx.lineWidth = 3; ctx.stroke();
    };

    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); watcher.destroy(); };
  }, []);
  return <canvas ref={ref} style={{ width: "100%", height: "100%" }} />;
}

/*HOOKS */
function useInView(threshold = 0.08) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function Reveal({ children, delay = 0, dir = "up" }) {
  const [ref, inView] = useInView();
  const T = { up: "translateY(44px)", left: "translateX(-44px)", right: "translateX(44px)", scale: "scale(0.92)" };
  return (
    <div ref={ref} style={{
      opacity: inView ? 1 : 0,
      transform: inView ? "none" : T[dir],
      transition: `opacity 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}s, transform 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
    }}>{children}</div>
  );
}

/*DATA */
const debrisData = [
  { year: "1960", count: 112 },
  { year: "1970", count: 1840 },
  { year: "1980", count: 4600 },
  { year: "1990", count: 7200 },
  { year: "2000", count: 8500 },
  { year: "2005", count: 10200 },
  { year: "2007", count: 13400 }, // China ASAT
  { year: "2009", count: 15800 }, // Iridium–Cosmos
  { year: "2013", count: 19600 },
  { year: "2016", count: 22800 },
  { year: "2019", count: 27300 },
  { year: "2022", count: 31400 },
  { year: "2024", count: 34892 },
];

const orbitData = [
  { name: "LEO", range: "160–2,000 km",    value: 26500, color: "#ef4444", risk: "CRITICAL", desc: "Most congested orbital shell — Starlink, ISS, Earth observation" },
  { name: "MEO", range: "2,000–35,786 km", value: 4200,  color: "#f59e0b", risk: "HIGH",     desc: "GPS, navigation and communication constellations" },
  { name: "GEO", range: "35,786 km",       value: 2800,  color: "#ffdd59", risk: "MEDIUM",   desc: "Fixed broadcast and weather satellites" },
  { name: "HEO", range: "35,786 km+",      value: 1392,  color: "#00E5FF", risk: "LOW",      desc: "Highly elliptical specialized science missions" },
];

const objectTypes = [
  { type: "PAYLOAD", label: "Active Satellites",   count: "8,377",  color: "#22d3ee", desc: "Operational satellites currently providing services — communications, navigation, Earth observation, and science missions worldwide." },
  { type: "DEBRIS",  label: "Fragmentation Debris", count: "21,340", color: "#f87171", desc: "Non-functional fragments from explosions, collisions, and degradation. The primary growing threat to operational missions in all orbital regimes." },
  { type: "R/B",     label: "Rocket Bodies",        count: "2,296",  color: "#fb923c", desc: "Spent upper stages from launch vehicles remaining in orbit after delivering their payloads — large, dense objects that risk catastrophic fragmentation." },
];

const awarenessCards = [
  {
    icon: "⚠",
    title: "Kessler Syndrome",
    color: "#ef4444",
    body: "A theoretical cascade proposed by NASA's Donald Kessler in 1978 — once debris density reaches a critical threshold, collisions generate more debris faster than orbital decay removes it, making certain orbital altitudes permanently unusable.",
  },
  {
    icon: "🛰",
    title: "Collision Avoidance (CAM)",
    color: "#ffdd59",
    body: "The ISS has performed over 30 debris avoidance maneuvers since 1999. Active satellites receive conjunction warnings from Space-Track days in advance, allowing small thruster burns to alter orbital paths.",
  },
  {
    icon: "🌍",
    title: "Orbital Sustainability",
    color: "#4ade80",
    body: "The international 25-year deorbit guideline requires satellites in LEO to re-enter within 25 years of mission end. Compliance remains voluntary and inconsistent — ESA estimates only ~20% of missions adhere to it.",
  },
  {
    icon: "🔭",
    title: "Detection Limits",
    color: "#60a5fa",
    body: "Ground-based radar can reliably track objects larger than 10 cm in LEO. Between 1–10 cm — the most dangerous untrackable size — there are estimated 500,000 objects. Below 1 cm: over 130 million fragments.",
  },
  {
    icon: "🚀",
    title: "Debris Sources",
    color: "#f97316",
    body: "China's 2007 ASAT test alone created 3,000+ tracked fragments. The 2009 Iridium-33/Cosmos-2251 collision added 2,300 more. Intentional anti-satellite tests, explosions, and paint flakes all contribute to the growing catalog.",
  },
  {
    icon: "🤖",
    title: "Active Debris Removal",
    color: "#a78bfa",
    body: "ESA's ClearSpace-1, JAXA's Commercial Removal of Debris Demonstration, and Astroscale's ELSA-d represent the leading edge of ADR — using robotic arms, nets, and magnetic capture to deorbit large debris objects.",
  },
];

/*CUSTOM CHART TOOLTIP */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const events = { "2007": "China ASAT test", "2009": "Iridium–Cosmos collision" };
  return (
    <div style={{ background: "#0a0a0a", border: "1px solid rgba(255,221,89,0.4)", borderRadius: 10, padding: "12px 16px", fontFamily: "'Inter', sans-serif" }}>
      <div style={{ color: "#ffdd59", fontSize: 11, fontWeight: 700, marginBottom: 4 }}>{label}</div>
      <div style={{ color: "#ffffff", fontSize: 13, fontWeight: 600 }}>{payload[0].value.toLocaleString()} objects</div>
      {events[label] && <div style={{ color: "#ef4444", fontSize: 9, marginTop: 4, letterSpacing: "0.05em" }}>↑ {events[label]}</div>}
    </div>
  );
};

/* SECTION LABEL HELPER */
const SLabel = ({ text, color = "#ffdd59" }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
    <div style={{ width: 36, height: 1, background: `linear-gradient(to right, transparent, ${color})` }} />
    <span style={{ fontFamily: "'Orbitron', sans-serif", color, fontSize: 9, letterSpacing: "0.32em", fontWeight: 700 }}>{text}</span>
    <div style={{ width: 36, height: 1, background: `linear-gradient(to left, transparent, ${color})` }} />
  </div>
);

/* MAIN COMPONENT */
export default function MonitoringModule() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);
  const [heroIn, setHeroIn] = useState(false);

  useEffect(() => {
    const tid = setTimeout(() => setHeroIn(true), 100);
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(tid); window.removeEventListener("scroll", onScroll); };
  }, []);

  const navScrolled = scrollY > 50;

  return (
    <div style={{ backgroundColor: "#000", color: "#fff", fontFamily: "'Space Grotesk', 'Inter', sans-serif", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        @keyframes fadeUp    { from { opacity:0; transform:translateY(28px); } to { opacity:1; transform:translateY(0); } }
        @keyframes glowPulse { 0%,100% { filter:brightness(1); } 50% { filter:brightness(1.28) drop-shadow(0 0 14px rgba(255,221,89,0.65)); } }
        @keyframes floatBob  { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-10px); } }
        @keyframes badgePulse{ 0%,100% { box-shadow:0 0 8px rgba(255,221,89,0.3); } 50% { box-shadow:0 0 22px rgba(255,221,89,0.75); } }
        @keyframes ticker    { 0% { transform:translateX(0); } 100% { transform:translateX(-50%); } }
        @keyframes grain     { 0%,100% { transform:translate(0,0); } 50% { transform:translate(-1px,1px); } }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: linear-gradient(#ffdd59,#f59e0b); border-radius: 2px; }
        .card-hover { transition: all 0.32s cubic-bezier(0.16,1,0.3,1); }
        .card-hover:hover { transform: translateY(-6px) !important; }
        @media (max-width: 768px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .four-col  { grid-template-columns: 1fr 1fr !important; }
          .three-col { grid-template-columns: 1fr !important; }
          .two-col   { grid-template-columns: 1fr !important; }
          .six-col   { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>

      {/*NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
        background: navScrolled ? "rgba(0,0,0,0.92)" : "rgba(0,0,0,0.6)",
        backdropFilter: "blur(20px)",
        borderBottom: navScrolled ? "1px solid rgba(255,221,89,0.12)" : "1px solid rgba(255,221,89,0.05)",
        transition: "all 0.4s ease",
        padding: "14px 48px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        {/* Logo */}
        <div onClick={() => navigate("/awareness")} style={{ cursor: "pointer", flexShrink: 0 }}>
          <div style={{ color: "#ffdd59", fontWeight: 900, fontSize: 12, letterSpacing: "0.2em", fontFamily: "'Orbitron', sans-serif", textShadow: "0 0 20px rgba(255,221,89,0.45)" }}>
            SPACE DEBRIS TRACKER
          </div>
          <div style={{ color: "#4b5563", fontSize: 8, letterSpacing: "0.18em", fontFamily: "'Inter', sans-serif" }}>
            ORBITAL TRAFFIC AWARENESS
          </div>
        </div>

        {/* Nav CTAs */}
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          {[
            { label: "AWARENESS HOME", path: "/awareness",            primary: false },
            { label: "DEBRIS MAP",     path: "/awareness/debris",     primary: false },
            { label: "RISK CENTER",    path: "/awareness/risk",       primary: false },
            { label: "EXPLORE VISUALIZATION", path: "/tracking",      primary: true  },
          ].map((b, i) => (
            <button key={i} onClick={() => navigate(b.path)} style={{
              background: b.primary ? "linear-gradient(135deg,#ffdd59,#f59e0b)" : "rgba(255,255,255,0.05)",
              color: b.primary ? "#000" : "#d1d5db",
              border: b.primary ? "none" : "1px solid rgba(255,255,255,0.14)",
              borderRadius: 6, padding: b.primary ? "8px 16px" : "7px 14px",
              fontSize: 9, fontWeight: b.primary ? 900 : 700, letterSpacing: "0.1em",
              cursor: "pointer", fontFamily: "'Orbitron', sans-serif",
              boxShadow: b.primary ? "0 0 24px rgba(255,221,89,0.40)" : "none",
              backdropFilter: b.primary ? "none" : "blur(8px)",
              transition: "all 0.24s cubic-bezier(0.16,1,0.3,1)",
              whiteSpace: "nowrap",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = "translateY(-2px) scale(1.04)";
              e.currentTarget.style.boxShadow = b.primary ? "0 0 48px rgba(255,221,89,0.75)" : "0 4px 20px rgba(0,0,0,0.4)";
              if (!b.primary) e.currentTarget.style.borderColor = "rgba(255,255,255,0.32)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = "translateY(0) scale(1)";
              e.currentTarget.style.boxShadow = b.primary ? "0 0 24px rgba(255,221,89,0.40)" : "none";
              if (!b.primary) e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)";
            }}>
              {b.label}
            </button>
          ))}
        </div>
      </nav>

      {/*TICKER */}
      <div style={{ position: "fixed", top: 52, left: 0, right: 0, zIndex: 999, background: "rgba(255,221,89,0.07)", borderBottom: "1px solid rgba(255,221,89,0.12)", backdropFilter: "blur(10px)", padding: "6px 0", overflow: "hidden" }}>
        <div style={{ display: "flex", animation: "ticker 32s linear infinite", whiteSpace: "nowrap", width: "max-content" }}>
          {[...Array(2)].map((_, r) => (
            <span key={r} style={{ display: "inline-flex" }}>
              {["◆ 34,892 OBJECTS IN THE SPACE-TRACK CATALOG", "◆ 8,377 ACTIVE PAYLOADS", "◆ 21,340 FRAGMENTATION DEBRIS OBJECTS", "◆ LEO HOSTS 85% OF ALL TRACKED OBJECTS", "◆ LAST MAJOR EVENT: COSMOS-1408 ASAT TEST (2021)", "◆ DATASET: SPACE-TRACK.ORG — ESA SPACE DEBRIS OFFICE"].map((msg, i) => (
                <span key={i} style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 8, color: "#ffdd59", letterSpacing: "0.14em", padding: "0 48px", opacity: 0.75 }}>{msg}</span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* HERO*/}
      <section style={{ minHeight: "100vh", paddingTop: 100, display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center", gap: 60, padding: "110px 72px 80px", borderBottom: "1px solid rgba(255,221,89,0.08)", position: "relative", overflow: "hidden" }} className="hero-grid">
        {/* Ambient bg */}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 60% 50%, rgba(255,221,89,0.04) 0%, transparent 65%)", pointerEvents: "none" }} />
        {/* Grain */}
        <div style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none", opacity: 0.018, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize: "200px 200px", animation: "grain 0.12s steps(1) infinite" }} />

        {/* Left — text */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <div style={{ opacity: heroIn ? 1 : 0, transform: heroIn ? "translateY(0)" : "translateY(20px)", transition: "opacity 0.7s ease 0.1s, transform 0.7s ease 0.1s" }}>
            <SLabel text="ORBITAL TRAFFIC AWARENESS" color="#ffdd59" />
          </div>

          <h1 style={{
            fontSize: "clamp(32px,4.2vw,64px)", fontWeight: 700, lineHeight: 1.06,
            letterSpacing: "-0.03em", marginBottom: 22,
            fontFamily: "'Space Grotesk', sans-serif", color: "#ffffff",
            opacity: heroIn ? 1 : 0, transform: heroIn ? "translateY(0)" : "translateY(26px)",
            transition: "opacity 0.8s ease 0.22s, transform 0.8s cubic-bezier(0.16,1,0.3,1) 0.22s",
          }}>
            Orbital Object<br />
            <span style={{ background: "linear-gradient(135deg,#ffdd59,#f59e0b)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: heroIn ? "glowPulse 4s ease 1s infinite" : "none" }}>
              Visualization
            </span>
          </h1>

          <p style={{
            color: "#d1d5db", fontSize: 15, lineHeight: 1.88, maxWidth: 440, marginBottom: 36,
            fontFamily: "'Inter', sans-serif", fontWeight: 400,
            opacity: heroIn ? 1 : 0, transform: heroIn ? "translateY(0)" : "translateY(18px)",
            transition: "opacity 0.8s ease 0.38s, transform 0.8s cubic-bezier(0.16,1,0.3,1) 0.38s",
          }}>
            Explore the full Space-Track catalog of <strong style={{ color: "#fff" }}>34,892 tracked objects</strong> across all orbital regimes. Understand debris growth, orbital density, and collision risk through simulation-based visualization and AI-powered analysis.
          </p>

          {/* Stats row */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, maxWidth: 400,
            opacity: heroIn ? 1 : 0, transform: heroIn ? "translateY(0)" : "translateY(14px)",
            transition: "opacity 0.8s ease 0.5s, transform 0.8s cubic-bezier(0.16,1,0.3,1) 0.5s",
          }}>
            {[
              { v: "34,892", l: "Tracked Objects" },
              { v: "8,377",  l: "Active Payloads" },
              { v: "130M+",  l: "Est. Fragments" },
            ].map((s, i) => (
              <div key={i} style={{
                background: "linear-gradient(135deg,rgba(255,221,89,0.06) 0%,rgba(255,221,89,0.02) 100%)",
                border: "1px solid rgba(255,221,89,0.22)", borderRadius: 12, padding: "16px 14px", textAlign: "center",
              }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#ffdd59", marginBottom: 4, fontFamily: "'Space Grotesk', sans-serif" }}>{s.v}</div>
                <div style={{ fontSize: 9, color: "#6b7280", letterSpacing: "0.1em", fontFamily: "'Inter', sans-serif" }}>{s.l}</div>
              </div>
            ))}
          </div>

          {/* Source note */}
          <p style={{
            marginTop: 20, fontFamily: "'Inter', sans-serif", color: "#4b5563", fontSize: 10, letterSpacing: "0.02em",
            opacity: heroIn ? 1 : 0, transition: "opacity 0.8s ease 0.62s",
          }}>
            Dataset: Space-Track.org · ESA Space Debris Office · NASA ODPO · Updated periodically
          </p>
        </div>

        {/* Right — canvas */}
        <div style={{
          height: 520, position: "relative", borderRadius: 24, overflow: "hidden",
          background: "rgba(0,4,18,0.7)", border: "1px solid rgba(255,221,89,0.08)",
          opacity: heroIn ? 1 : 0, transform: heroIn ? "translateY(0)" : "translateY(24px)",
          transition: "opacity 1s ease 0.3s, transform 1s cubic-bezier(0.16,1,0.3,1) 0.3s",
        }}>
          {/* Space photo underlay */}
          <img src="https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200&q=70" alt=""
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.18, filter: "blur(1px)" }}
            onError={e => { e.target.style.display = "none"; }} />
          {/* Vignette */}
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%,transparent 40%,rgba(0,0,0,0.6) 100%)", zIndex: 1, pointerEvents: "none" }} />
          <OrbitalVizCanvas />

          {/* Canvas overlay label */}
          <div style={{ position: "absolute", bottom: 18, left: 20, right: 20, display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 2 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#ffdd59", animation: "badgePulse 1.8s ease infinite" }} />
              <span style={{ fontFamily: "'Orbitron', sans-serif", color: "#ffdd59", fontSize: 8, letterSpacing: "0.18em" }}>SIMULATION</span>
            </div>
            <span style={{ fontFamily: "'Inter', sans-serif", color: "#4b5563", fontSize: 9 }}>5 ORBITAL SHELLS · REPRESENTATIVE MODEL</span>
          </div>
        </div>
      </section>

      {/* THIN DIVIDER */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }} />

      {/*SECTION: HISTORICAL DEBRIS GROWTH */}
      <section style={{ padding: "96px 72px", borderBottom: "1px solid rgba(255,221,89,0.07)", background: "radial-gradient(ellipse at 25% 50%,rgba(255,221,89,0.04) 0%,transparent 62%)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <SLabel text="DATASET ANALYSIS" color="#ffdd59" />
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(24px,3.2vw,46px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#ffffff", marginBottom: 10 }}>
              Tracked Objects <span style={{ color: "#ffdd59" }}>Over Time</span>
            </h2>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "#9ca3af", fontSize: 13, maxWidth: 520, lineHeight: 1.78, marginBottom: 40 }}>
              Historical Space-Track catalog data showing the cumulative growth of tracked objects since the Space Age began. Key spike events — the 2007 Chinese ASAT test and 2009 Iridium–Cosmos collision — are visible as sharp inflection points.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <div style={{ background: "rgba(8,8,8,0.85)", border: "1px solid rgba(255,221,89,0.14)", borderRadius: 18, padding: "36px 28px", position: "relative", overflow: "hidden" }}>
              {/* Ambient glow behind chart */}
              <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 100%,rgba(255,221,89,0.04) 0%,transparent 60%)", pointerEvents: "none" }} />
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={debrisData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="debrisGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#ffdd59" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#ffdd59" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 6" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="year" stroke="#4b5563" tick={{ fontSize: 10, fontFamily: "'Inter', sans-serif" }} />
                  <YAxis stroke="#4b5563" tick={{ fontSize: 10, fontFamily: "'Inter', sans-serif" }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="count" stroke="#ffdd59" strokeWidth={2} fill="url(#debrisGrad)" dot={false} activeDot={{ r: 5, fill: "#ffdd59", strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ display: "flex", gap: 28 }}>
                  {[{ dot: "#ef4444", text: "2007 — China ASAT test (+3,000 objects)" }, { dot: "#f59e0b", text: "2009 — Iridium–Cosmos collision (+2,300 objects)" }].map((ev, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: ev.dot }} />
                      <span style={{ fontFamily: "'Inter', sans-serif", color: "#6b7280", fontSize: 10 }}>{ev.text}</span>
                    </div>
                  ))}
                </div>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#ffdd59", fontWeight: 700, fontSize: 13 }}>+310% since 2000</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/*SECTION: ORBITAL REGIONS*/}
      <section style={{ padding: "96px 72px", borderBottom: "1px solid rgba(0,229,255,0.07)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <SLabel text="ORBITAL REGIONS" color="#00E5FF" />
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(24px,3.2vw,46px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#ffffff", marginBottom: 10 }}>
              Objects by <span style={{ color: "#00E5FF" }}>Orbital Shell</span>
            </h2>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "#9ca3af", fontSize: 13, maxWidth: 480, lineHeight: 1.78, marginBottom: 44 }}>
              Debris is not evenly distributed — each orbital regime has distinct congestion levels, collision risks, and decay timescales. LEO is by far the most critical zone.
            </p>
          </Reveal>

          <div className="four-col" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18 }}>
            {orbitData.map((o, i) => (
              <Reveal key={i} delay={i * 0.1} dir="scale">
                <div className="card-hover" style={{
                  background: "linear-gradient(135deg,rgba(255,255,255,0.04) 0%,rgba(0,0,0,0) 100%)",
                  border: `1px solid ${o.color}28`, borderRadius: 18, padding: "26px 22px",
                  backdropFilter: "blur(10px)", cursor: "default",
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${o.color}60`; e.currentTarget.style.boxShadow = `0 20px 60px ${o.color}18`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = `${o.color}28`; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                    <div style={{ fontSize: 30, fontWeight: 900, color: o.color, textShadow: `0 0 18px ${o.color}60`, fontFamily: "'Space Grotesk', sans-serif" }}>{o.name}</div>
                    <span style={{ background: `${o.color}20`, color: o.color, border: `1px solid ${o.color}40`, fontSize: 7, fontWeight: 700, padding: "3px 8px", borderRadius: 100, letterSpacing: "0.1em" }}>{o.risk}</span>
                  </div>
                  <div style={{ fontSize: 8, color: "#6b7280", marginBottom: 10, letterSpacing: "0.06em", fontFamily: "'Orbitron', sans-serif" }}>{o.range}</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#ffffff", marginBottom: 10, fontFamily: "'Space Grotesk', sans-serif" }}>{o.value.toLocaleString()}</div>
                  <div style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.65, marginBottom: 16 }}>{o.desc}</div>
                  <div style={{ height: 2, background: "rgba(255,255,255,0.06)", borderRadius: 2 }}>
                    <div style={{ height: "100%", background: `linear-gradient(to right,${o.color}88,${o.color})`, borderRadius: 2, width: `${(o.value / 26500) * 100}%` }} />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION: OBJECT CLASSIFICATION */}
      <section style={{ padding: "96px 72px", borderBottom: "1px solid rgba(255,255,255,0.05)", background: "radial-gradient(ellipse at 65% 50%,rgba(0,229,255,0.04) 0%,transparent 62%)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 52 }}>
              <SLabel text="OBJECT CLASSIFICATION" color="#22d3ee" />
              <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(24px,3.2vw,46px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#ffffff" }}>
                What the <span style={{ color: "#22d3ee" }}>Catalog Contains</span>
              </h2>
            </div>
          </Reveal>

          <div className="three-col" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
            {objectTypes.map((t, i) => (
              <Reveal key={i} delay={i * 0.12}>
                <div className="card-hover" style={{
                  background: "rgba(0,0,0,0.7)", border: `1px solid ${t.color}28`,
                  borderRadius: 18, padding: "28px 26px", cursor: "default",
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${t.color}55`; e.currentTarget.style.boxShadow = `0 16px 52px ${t.color}14`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = `${t.color}28`; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ display: "inline-block", background: `${t.color}18`, color: t.color, border: `1px solid ${t.color}38`, fontSize: 8, fontWeight: 700, padding: "4px 10px", borderRadius: 100, letterSpacing: "0.1em", marginBottom: 18, fontFamily: "'Orbitron', sans-serif" }}>{t.type}</div>
                  <div style={{ fontSize: 40, fontWeight: 900, color: t.color, marginBottom: 6, textShadow: `0 0 24px ${t.color}55`, fontFamily: "'Space Grotesk', sans-serif" }}>{t.count}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#ffffff", marginBottom: 14 }}>{t.label}</div>
                  <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.74 }}>{t.desc}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION: AWARENESS MODULES (6-grid)*/}
      <section style={{ padding: "96px 72px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <div style={{ marginBottom: 52 }}>
              <SLabel text="ORBITAL AWARENESS" color="#a78bfa" />
              <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(24px,3.2vw,46px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#ffffff", marginBottom: 10 }}>
                Key Concepts in <span style={{ color: "#a78bfa" }}>Orbital Sustainability</span>
              </h2>
              <p style={{ fontFamily: "'Inter', sans-serif", color: "#9ca3af", fontSize: 13, maxWidth: 520, lineHeight: 1.78 }}>
                Understanding the orbital environment requires awareness of several interconnected phenomena — from cascade theory to international policy and active removal efforts.
              </p>
            </div>
          </Reveal>

          <div className="six-col" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18 }}>
            {awarenessCards.map((card, i) => (
              <Reveal key={i} delay={i * 0.08} dir={i % 2 === 0 ? "up" : "scale"}>
                <div className="card-hover" style={{
                  background: `linear-gradient(135deg,${card.color}07 0%,rgba(0,0,0,0) 100%)`,
                  border: `1px solid ${card.color}20`, borderRadius: 18, padding: "26px 24px",
                  height: "100%", cursor: "default",
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${card.color}50`; e.currentTarget.style.boxShadow = `0 16px 52px ${card.color}12`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = `${card.color}20`; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                    <span style={{ fontSize: 22 }}>{card.icon}</span>
                    <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, fontWeight: 700, color: "#ffffff" }}>{card.title}</span>
                  </div>
                  <div style={{ width: 28, height: 2, background: card.color, marginBottom: 14, borderRadius: 1 }} />
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: "#9ca3af", lineHeight: 1.78 }}>{card.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION: COLLISION IMPACT AWARENESS */}
      <section style={{ padding: "96px 72px", borderBottom: "1px solid rgba(255,255,255,0.05)", background: "radial-gradient(ellipse at 50% 50%,rgba(239,68,68,0.04) 0%,transparent 60%)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 52 }}>
              <SLabel text="COLLISION IMPACT" color="#ef4444" />
              <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(24px,3.2vw,46px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#ffffff" }}>
                Why Every <span style={{ color: "#ef4444" }}>Collision Matters</span>
              </h2>
              <p style={{ fontFamily: "'Inter', sans-serif", color: "#9ca3af", fontSize: 13, maxWidth: 480, margin: "12px auto 0", lineHeight: 1.78 }}>
                At orbital velocities, even a 1 cm fragment carries the kinetic energy of a hand grenade. There are no small collisions in space.
              </p>
            </div>
          </Reveal>

          <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {[
              {
                stat: "7.8 km/s",
                label: "Average relative velocity at impact",
                color: "#ef4444",
                detail: "Objects in LEO travel at 7–8 km/s. A head-on collision between two objects generates 15+ km/s relative velocity — roughly 15× the speed of a rifle bullet.",
              },
              {
                stat: "~500,000",
                label: "Untrackable objects 1–10 cm in size",
                color: "#f97316",
                detail: "These fragments are too small to track with current radar but large enough to destroy an operational satellite on impact. They represent the most dangerous unknown population.",
              },
              {
                stat: "25 years",
                label: "International deorbit guideline",
                color: "#ffdd59",
                detail: "The IADC 25-year post-mission disposal guideline is voluntary and widely flouted. ESA estimates only ~20% of missions in LEO are compliant, leaving thousands of objects in long-lived orbits.",
              },
              {
                stat: "100+ years",
                label: "Debris lifetime at 800 km altitude",
                color: "#60a5fa",
                detail: "At 800 km, atmospheric drag is negligible. A satellite or fragment left at this altitude will remain in orbit for a century or more — accumulating risk with every passing year.",
              },
            ].map((item, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className="card-hover" style={{
                  background: `linear-gradient(135deg,${item.color}08 0%,rgba(0,0,0,0) 100%)`,
                  border: `1px solid ${item.color}22`, borderRadius: 18, padding: "28px 26px",
                  display: "flex", gap: 22, alignItems: "flex-start",
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${item.color}50`; e.currentTarget.style.boxShadow = `0 16px 52px ${item.color}14`; e.currentTarget.style.transform = "translateX(6px)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = `${item.color}22`; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "translateX(0)"; }}>
                  <div style={{ flexShrink: 0 }}>
                    <div style={{ fontSize: 28, fontWeight: 900, color: item.color, lineHeight: 1, fontFamily: "'Space Grotesk', sans-serif", marginBottom: 6 }}>{item.stat}</div>
                    <div style={{ fontSize: 9, color: item.color + "aa", letterSpacing: "0.06em", fontFamily: "'Orbitron', sans-serif", maxWidth: 110 }}>{item.label}</div>
                  </div>
                  <div style={{ width: 1, flexShrink: 0, alignSelf: "stretch", background: `${item.color}20` }} />
                  <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: "#9ca3af", lineHeight: 1.76 }}>{item.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/*SECTION: CESIUM GLOBE CTA*/}
      <section style={{ padding: "96px 72px", position: "relative", overflow: "hidden" }}>
        {/* Ripple rings */}
        {[1, 2, 3].map(i => (
          <div key={i} style={{
            position: "absolute", top: "50%", left: "50%",
            width: `${i * 260}px`, height: `${i * 260}px`, borderRadius: "50%",
            border: "1px solid rgba(255,221,89,0.05)",
            transform: "translate(-50%,-50%)",
            animation: `pulse ${i * 1.6 + 0.8}s ease-out ${i * 0.4}s infinite`,
            pointerEvents: "none",
          }} />
        ))}
        <style>{`@keyframes pulse{0%{transform:translate(-50%,-50%) scale(1);opacity:.45;}100%{transform:translate(-50%,-50%) scale(2.2);opacity:0;}}`}</style>

        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center" }} className="two-col">
              {/* Left */}
              <div>
                <SLabel text="INTERACTIVE VISUALIZATION" color="#ffdd59" />
                <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(26px,3.2vw,48px)", fontWeight: 700, letterSpacing: "-0.03em", color: "#ffffff", marginBottom: 18 }}>
                  Explore the Full<br /><span style={{ color: "#ffdd59" }}>Orbital Catalog</span><br />in 3D
                </h2>
                <p style={{ fontFamily: "'Inter', sans-serif", color: "#d1d5db", fontSize: 14, lineHeight: 1.85, marginBottom: 12, maxWidth: 400 }}>
                  Our CesiumJS-powered globe renders the complete Space-Track catalog across all orbital shells. Filter by object type, altitude regime, and country of origin.
                </p>
                <p style={{ fontFamily: "'Inter', sans-serif", color: "#52525b", fontSize: 11, marginBottom: 36, letterSpacing: "0.02em" }}>
                  Visualization model · Space-Track.org catalog · educational simulation
                </p>

                <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                  <button onClick={() => navigate("/tracking")} style={{
                    background: "linear-gradient(135deg,#ffdd59,#f59e0b)", color: "#000", border: "none",
                    borderRadius: 9, padding: "15px 32px", fontSize: 10, fontWeight: 900,
                    letterSpacing: "0.12em", cursor: "pointer", fontFamily: "'Orbitron', sans-serif",
                    boxShadow: "0 0 44px rgba(255,221,89,0.46)", transition: "all 0.28s cubic-bezier(0.16,1,0.3,1)",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px) scale(1.04)"; e.currentTarget.style.boxShadow = "0 0 80px rgba(255,221,89,0.82)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0) scale(1)"; e.currentTarget.style.boxShadow = "0 0 44px rgba(255,221,89,0.46)"; }}>
                    EXPLORE VISUALIZATION
                  </button>
                  <button onClick={() => navigate("/awareness/debris")} style={{
                    background: "rgba(255,255,255,0.05)", color: "#ffffff",
                    border: "1px solid rgba(255,255,255,0.16)", borderRadius: 9, padding: "14px 24px",
                    fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", cursor: "pointer",
                    fontFamily: "'Orbitron', sans-serif", backdropFilter: "blur(10px)",
                    transition: "all 0.28s cubic-bezier(0.16,1,0.3,1)",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.10)"; e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.34)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.16)"; }}>
                    VIEW DEBRIS MAP →
                  </button>
                </div>
              </div>

              {/* Right — feature list */}
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {[
                  { icon: "🌍", title: "3D Globe Rendering",        desc: "Full CesiumJS WebGL globe with real orbital mechanics visualization across LEO, MEO, and GEO shells" },
                  { icon: "🔍", title: "Filter by Object Type",     desc: "Toggle between payloads, rocket bodies, fragmentation debris, and uncorrelated targets from the live catalog" },
                  { icon: "🤖", title: "AI Conjunction Analysis",   desc: "ML model trained on 162,634 Space-Track conjunction events — predicts collision probability with 97.16% accuracy" },
                  { icon: "📊", title: "Historical Dataset Charts", desc: "Dataset-based analysis of debris growth, launch rates, and fragmentation events from 1960 to present" },
                ].map((f, i) => (
                  <div key={i} style={{
                    display: "flex", gap: 16, alignItems: "flex-start",
                    background: "linear-gradient(135deg,rgba(255,221,89,0.05) 0%,rgba(0,0,0,0) 100%)",
                    border: "1px solid rgba(255,221,89,0.12)", borderRadius: 14, padding: "18px 20px",
                    transition: "all 0.28s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,221,89,0.34)"; e.currentTarget.style.transform = "translateX(5px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,221,89,0.12)"; e.currentTarget.style.transform = "translateX(0)"; }}>
                    <span style={{ fontSize: 20, flexShrink: 0, marginTop: 1 }}>{f.icon}</span>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "#ffffff", marginBottom: 5 }}>{f.title}</div>
                      <div style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.7 }}>{f.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "32px 72px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontFamily: "'Orbitron', sans-serif", color: "#ffdd59", fontSize: 10, fontWeight: 700, letterSpacing: "0.15em", marginBottom: 5 }}>SPACE DEBRIS TRACKER</div>
            <div style={{ fontFamily: "'Inter', sans-serif", color: "#4b5563", fontSize: 11 }}>Orbital awareness · simulation · educational analysis</div>
          </div>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {[
              { label: "← Awareness Home", path: "/awareness" },
              { label: "Explore Visualization", path: "/tracking" },
              { label: "Risk Center", path: "/awareness/risk" },
              { label: "Debris Map", path: "/awareness/debris" },
            ].map((l, i) => (
              <button key={i} onClick={() => navigate(l.path)} style={{ background: "none", border: "none", color: "#4b5563", cursor: "pointer", fontFamily: "'Inter', sans-serif", fontSize: 11, letterSpacing: "0.04em", transition: "color 0.22s", padding: 0 }}
                onMouseEnter={e => { e.currentTarget.style.color = "#ffdd59"; }}
                onMouseLeave={e => { e.currentTarget.style.color = "#4b5563"; }}>
                {l.label}
              </button>
            ))}
          </div>
          <div style={{ fontFamily: "'Inter', sans-serif", color: "#27272a", fontSize: 10 }}>Data: Space-Track.org · NASA ODPO · ESA Space Debris Office</div>
        </div>
      </footer>
    </div>
  );
}