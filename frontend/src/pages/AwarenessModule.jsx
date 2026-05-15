import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

/* ─── CANVAS: Hero Earth ─────────────────────────────────────── */
function HeroCanvas({ mouseX, mouseY }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let raf, t = 0;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener("resize", resize);

    const stars = Array.from({ length: 500 }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.8 + 0.2,
      layer: Math.floor(Math.random() * 3),
      t: Math.random() * Math.PI * 2,
      s: Math.random() * 0.004 + 0.001,
    }));

    const shells = [
      { r: 0.18, speed: 0.014, color: "#ef4444", count: 18, size: 2.5 },
      { r: 0.24, speed: 0.009, color: "#f97316", count: 28, size: 2 },
      { r: 0.31, speed: 0.006, color: "#ffdd59", count: 36, size: 1.5 },
      { r: 0.38, speed: 0.004, color: "#4ade80", count: 44, size: 1.2 },
      { r: 0.46, speed: 0.002, color: "#60a5fa", count: 55, size: 1 },
    ];
    const dots = shells.flatMap(s =>
      Array.from({ length: s.count }, (_, i) => ({
        baseR: s.r, speed: s.speed * (0.7 + Math.random() * 0.6),
        angle: (i / s.count) * Math.PI * 2 + Math.random() * 0.3,
        color: s.color, size: s.size * (0.6 + Math.random() * 0.8),
        trail: [],
      }))
    );

    const draw = () => {
      t += 0.012;
      ctx.clearRect(0, 0, c.width, c.height);
      const W = c.width, H = c.height;
      const mx = (mouseX - 0.5) * 0.03;
      const my = (mouseY - 0.5) * 0.03;
      const EX = W * (0.62 + mx), EY = H * (0.46 + my);
      const ER = Math.min(W, H) * 0.22;

      const bg = ctx.createRadialGradient(EX, EY, ER * 0.5, EX, EY, W * 0.8);
      bg.addColorStop(0, "rgba(10,20,60,0.6)");
      bg.addColorStop(0.4, "rgba(5,10,30,0.4)");
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      stars.forEach(s => {
        s.t += s.s;
        const lf = [0.2, 0.5, 1.0][s.layer];
        const px = ((s.x + mx * lf * 0.3 + 1) % 1) * W;
        const py = ((s.y + my * lf * 0.3 + 1) % 1) * H;
        const op = 0.15 + Math.sin(s.t) * 0.25;
        ctx.beginPath(); ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${Math.max(0, op)})`; ctx.fill();
      });

      shells.forEach(s => {
        const R = s.r * Math.min(W, H) * 2.1;
        ctx.save();
        ctx.strokeStyle = s.color + "18"; ctx.lineWidth = 0.8;
        ctx.setLineDash([3, 6]);
        ctx.beginPath(); ctx.ellipse(EX, EY, R, R * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke(); ctx.restore();
      });

      dots.forEach(d => {
        d.angle += d.speed;
        const R = d.baseR * Math.min(W, H) * 2.1;
        const dx = EX + Math.cos(d.angle) * R;
        const dy = EY + Math.sin(d.angle) * R * 0.28;
        d.trail.push({ x: dx, y: dy });
        if (d.trail.length > 12) d.trail.shift();
        d.trail.forEach((pt, i) => {
          const op = (i / d.trail.length) * 0.5;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, d.size * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = d.color + Math.floor(op * 255).toString(16).padStart(2, "0"); ctx.fill();
        });
        const g = ctx.createRadialGradient(dx, dy, 0, dx, dy, d.size * 3);
        g.addColorStop(0, d.color + "cc"); g.addColorStop(1, d.color + "00");
        ctx.beginPath(); ctx.arc(dx, dy, d.size * 3, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
        ctx.beginPath(); ctx.arc(dx, dy, d.size, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
      });

      const atm = ctx.createRadialGradient(EX, EY, ER * 0.9, EX, EY, ER * 1.6);
      atm.addColorStop(0, "rgba(60,140,255,0.25)");
      atm.addColorStop(0.4, "rgba(30,80,200,0.12)");
      atm.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(EX, EY, ER * 1.6, 0, Math.PI * 2); ctx.fillStyle = atm; ctx.fill();

      const earth = ctx.createRadialGradient(EX - ER * 0.2, EY - ER * 0.25, ER * 0.05, EX, EY, ER);
      earth.addColorStop(0, "#7dd3fc");
      earth.addColorStop(0.3, "#3b82f6");
      earth.addColorStop(0.65, "#1d4ed8");
      earth.addColorStop(1, "#0f2d6e");
      ctx.beginPath(); ctx.arc(EX, EY, ER, 0, Math.PI * 2); ctx.fillStyle = earth; ctx.fill();

      const shimmer = ctx.createRadialGradient(EX - ER * 0.3, EY - ER * 0.35, 0, EX - ER * 0.1, EY - ER * 0.1, ER * 0.7);
      shimmer.addColorStop(0, "rgba(255,255,255,0.18)");
      shimmer.addColorStop(0.5, "rgba(255,255,255,0.04)");
      shimmer.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(EX, EY, ER, 0, Math.PI * 2); ctx.fillStyle = shimmer; ctx.fill();

      ctx.save(); ctx.translate(EX, EY); ctx.rotate(t * 0.03);
      ctx.strokeStyle = "rgba(255,255,255,0.06)"; ctx.lineWidth = 0.5;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * ER, Math.sin(a) * ER); ctx.stroke();
      }
      for (let r = ER * 0.33; r < ER; r += ER * 0.33) {
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();

      const bloom = ctx.createRadialGradient(EX, EY, ER * 0.95, EX, EY, ER * 1.08);
      bloom.addColorStop(0, "rgba(100,180,255,0.35)");
      bloom.addColorStop(0.5, "rgba(60,130,255,0.12)");
      bloom.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(EX, EY, ER * 1.08, 0, Math.PI * 2);
      ctx.fillStyle = bloom; ctx.fill();

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [mouseX, mouseY]);
  return <canvas ref={ref} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
}

/* ─── CANVAS: Cinematic Kessler Cascade ──────────────────────── */
function KesslerCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let raf;

    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener("resize", resize);

    // Orbital bodies
    let bodies = [];
    let particles = [];
    let shockwaves = [];
    let collisionFlashes = [];
    let frame = 0;
    let phase = "orbit"; // orbit → collide → cascade → reset

    const COLORS = ["#ef4444", "#f97316", "#ffdd59", "#ffffff", "#00E5FF", "#fb923c", "#fbbf24"];

    const initBodies = () => {
      bodies = [
        { x: 0, y: 0, vx: 0, vy: 0, r: 10, color: "#00E5FF",  orbitR: 0.28, orbitSpeed: 0.012, angle: 0,          label: "SATELLITE", mass: 3 },
        { x: 0, y: 0, vx: 0, vy: 0, r: 7,  color: "#ef4444",  orbitR: 0.28, orbitSpeed: 0.012, angle: Math.PI,     label: "DEBRIS",    mass: 2 },
        { x: 0, y: 0, vx: 0, vy: 0, r: 5,  color: "#f97316",  orbitR: 0.38, orbitSpeed: 0.008, angle: Math.PI / 2, label: "",          mass: 1 },
        { x: 0, y: 0, vx: 0, vy: 0, r: 4,  color: "#ffdd59",  orbitR: 0.18, orbitSpeed: 0.018, angle: Math.PI * 1.5, label: "",        mass: 1 },
      ];
      particles = [];
      shockwaves = [];
      collisionFlashes = [];
      frame = 0;
      phase = "orbit";
    };
    initBodies();

    const spawnExplosion = (x, y, count, speed, colors, life = 1) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (Math.random() * speed + speed * 0.3);
        particles.push({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          r: Math.random() * 3.5 + 0.5,
          color: colors[Math.floor(Math.random() * colors.length)],
          life,
          maxLife: life,
          decay: Math.random() * 0.008 + 0.004,
          trail: [],
          orbitR: 0,
          orbitSpeed: 0,
          angle: 0,
          orbiting: Math.random() > 0.5,
          orbitAngle: a,
          orbitRadius: (Math.random() * 0.15 + 0.08),
          orbitSpd: (Math.random() - 0.5) * 0.02,
        });
      }
    };

    const spawnShockwave = (x, y, color) => {
      shockwaves.push({ x, y, r: 0, maxR: 160, life: 1, color, speed: 4.5 });
    };

    const spawnFlash = (x, y, color) => {
      collisionFlashes.push({ x, y, r: 0, maxR: 80, life: 1, color });
    };

    let cascadeTimer = 0;
    let cascadeCount = 0;

    const draw = () => {
      frame++;
      const W = c.width, H = c.height;
      const cx = W / 2, cy = H / 2;

      // Motion blur — semi-transparent clear
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(0, 0, W, H);

      // Background nebula glow
      const nbg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * 0.6);
      nbg.addColorStop(0, "rgba(20,0,40,0.15)");
      nbg.addColorStop(0.5, "rgba(5,0,15,0.08)");
      nbg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = nbg; ctx.fillRect(0, 0, W, H);

      // ── ORBIT RINGS ──
      [0.18, 0.28, 0.38].forEach((r, i) => {
        const OR = r * Math.min(W, H) * 2;
        ctx.save();
        ctx.strokeStyle = `rgba(255,255,255,0.04)`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        ctx.ellipse(cx, cy, OR, OR * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // ── PHASE: ORBIT ──
      if (phase === "orbit") {
        bodies.forEach(b => {
          b.angle += b.orbitSpeed;
          const OR = b.orbitR * Math.min(W, H) * 2;
          b.x = cx + Math.cos(b.angle) * OR;
          b.y = cy + Math.sin(b.angle) * OR * 0.3;
        });

        // Check collision between body 0 and 1
        const b0 = bodies[0], b1 = bodies[1];
        const dist = Math.hypot(b0.x - b1.x, b0.y - b1.y);
        if (dist < b0.r + b1.r + 4) {
          phase = "collide";
          const cx2 = (b0.x + b1.x) / 2, cy2 = (b0.y + b1.y) / 2;
          spawnExplosion(cx2, cy2, 150, 7, COLORS, 1);
          spawnShockwave(cx2, cy2, "#ffffff");
          spawnShockwave(cx2, cy2, "#ef4444");
          spawnFlash(cx2, cy2, "#ffffff");
          bodies = bodies.slice(2); // remove collided pair
        }

        // Draw bodies
        bodies.forEach(b => {
          // Glow
          const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 4);
          g.addColorStop(0, b.color + "88"); g.addColorStop(1, b.color + "00");
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 4, 0, Math.PI * 2);
          ctx.fillStyle = g; ctx.fill();

          // Core
          ctx.save();
          ctx.shadowColor = b.color; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = b.color; ctx.fill();
          ctx.restore();

          // Label
          if (b.label) {
            ctx.fillStyle = b.color + "99";
            ctx.font = "8px 'Orbitron',monospace";
            ctx.textAlign = "center";
            ctx.fillText(b.label, b.x, b.y - b.r - 6);
          }

          // Velocity line
          const vDir = b.orbitSpeed > 0 ? 1 : -1;
          ctx.strokeStyle = b.color + "50"; ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x + Math.cos(b.angle + Math.PI / 2) * vDir * 30, b.y + Math.sin(b.angle + Math.PI / 2) * vDir * 10);
          ctx.stroke();
        });
      }

      // ── PHASE: CASCADE ──
      if (phase === "cascade") {
        cascadeTimer++;
        // Periodically spawn more collisions between surviving bodies
        if (cascadeTimer % 90 === 0 && bodies.length > 0 && cascadeCount < 6) {
          const b = bodies[Math.floor(Math.random() * bodies.length)];
          spawnExplosion(b.x, b.y, 60 + cascadeCount * 20, 5, COLORS, 0.9);
          spawnShockwave(b.x, b.y, COLORS[cascadeCount % COLORS.length]);
          spawnFlash(b.x, b.y, b.color);
          cascadeCount++;
          // Remove that body
          bodies = bodies.filter((_, i) => bodies[i] !== b);
        }

        // Keep orbiting surviving bodies
        bodies.forEach(b => {
          b.angle += b.orbitSpeed * 0.6;
          const OR = b.orbitR * Math.min(W, H) * 2;
          b.x = cx + Math.cos(b.angle) * OR;
          b.y = cy + Math.sin(b.angle) * OR * 0.3;

          const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 3);
          g.addColorStop(0, b.color + "88"); g.addColorStop(1, b.color + "00");
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 3, 0, Math.PI * 2);
          ctx.fillStyle = g; ctx.fill();
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = b.color; ctx.fill();
        });

        if (cascadeTimer > 700) {
          initBodies();
          cascadeTimer = 0;
          cascadeCount = 0;
        }
      }

      if (phase === "collide") {
        phase = "cascade";
        cascadeTimer = 0;
        cascadeCount = 0;
      }

      // ── SHOCKWAVES ──
      shockwaves = shockwaves.filter(s => s.life > 0);
      shockwaves.forEach(s => {
        s.r += s.speed;
        s.life = Math.max(0, 1 - s.r / s.maxR);
        ctx.save();
        ctx.globalAlpha = s.life * 0.6;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.5 * s.life;
        ctx.shadowColor = s.color; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;
      });

      // ── COLLISION FLASHES ──
      collisionFlashes = collisionFlashes.filter(f => f.life > 0);
      collisionFlashes.forEach(f => {
        f.r += 6; f.life -= 0.06;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        g.addColorStop(0, `rgba(255,255,255,${f.life * 0.9})`);
        g.addColorStop(0.3, f.color + Math.floor(f.life * 200).toString(16).padStart(2, "0"));
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = g; ctx.fill();
      });

      // ── PARTICLES ──
      particles = particles.filter(p => p.life > 0);
      particles.forEach(p => {
        // Store trail
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 8) p.trail.shift();

        // If orbiting, arc outward gradually
        if (p.orbiting) {
          p.orbitAngle += p.orbitSpd;
          p.orbitRadius += 0.0002;
          const OR = p.orbitRadius * Math.min(W, H) * 2;
          const nx = cx + Math.cos(p.orbitAngle) * OR;
          const ny = cy + Math.sin(p.orbitAngle) * OR * 0.3;
          p.vx = (nx - p.x) * 0.08;
          p.vy = (ny - p.y) * 0.08;
        }

        p.x += p.vx; p.y += p.vy;
        p.vx *= 0.97; p.vy *= 0.97;
        p.life -= p.decay;

        const alpha = Math.max(0, p.life / p.maxLife);

        // Trail
        p.trail.forEach((pt, i) => {
          const ta = (i / p.trail.length) * alpha * 0.5;
          ctx.globalAlpha = ta;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, p.r * 0.4, 0, Math.PI * 2);
          ctx.fillStyle = p.color; ctx.fill();
        });
        ctx.globalAlpha = 1;

        // Glow
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        g.addColorStop(0, p.color + Math.floor(alpha * 220).toString(16).padStart(2, "0"));
        g.addColorStop(1, p.color + "00");
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = g; ctx.fill();

        // Core
        ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "#fff"; ctx.fill();
        ctx.globalAlpha = 1;
      });

      // ── HUD OVERLAY ──
      ctx.fillStyle = "rgba(239,68,68,0.5)";
      ctx.font = "7px 'Orbitron',monospace";
      ctx.textAlign = "left";
      const statusText = phase === "orbit" ? "TRACKING OBJECTS..." : phase === "cascade" ? `CASCADE EVENT — ${cascadeCount} COLLISIONS` : "COLLISION DETECTED";
      ctx.fillText(statusText, 14, H - 14);
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.fillText(`DEBRIS: ${particles.length}`, W - 14, H - 14);

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ width: "100%", height: "100%", display: "block" }} />;
}

/* ─── CANVAS: Full-width immersive debris cloud ──────────────── */
function DebrisCloud() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let raf;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener("resize", resize);

    // Many more particles, distributed across full canvas
    const COLORS = ["#ef4444", "#f97316", "#ffdd59", "#9ca3af", "#60a5fa", "#ffffff", "#a78bfa", "#34d399"];
    const particles = Array.from({ length: 900 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.15,
      r: Math.random() * 2.2 + 0.2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      t: Math.random() * Math.PI * 2,
      s: Math.random() * 0.015 + 0.003,
      // Orbital shell layers — spread across full width
      shell: Math.floor(Math.random() * 5),
      orbitAngle: Math.random() * Math.PI * 2,
      orbitSpeed: (Math.random() - 0.5) * 0.003,
      orbitCX: 0.2 + Math.random() * 0.6, // distributed orbit centers
      orbitCY: 0.2 + Math.random() * 0.6,
      orbitRX: 0.05 + Math.random() * 0.35,
      orbitRY: 0.02 + Math.random() * 0.12,
      trail: [],
      trailMax: Math.floor(Math.random() * 8) + 3,
      glowSize: Math.random() * 4 + 1.5,
    }));

    // Larger slow nebula clouds
    const nebulae = Array.from({ length: 8 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.08 + Math.random() * 0.18,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      t: Math.random() * Math.PI * 2,
      s: Math.random() * 0.003 + 0.001,
    }));

    const draw = () => {
      const W = c.width, H = c.height;
      ctx.clearRect(0, 0, W, H);

      // Deep space gradient background
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "rgba(2,4,20,0.95)");
      bg.addColorStop(0.5, "rgba(4,2,18,0.9)");
      bg.addColorStop(1, "rgba(1,3,15,0.95)");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Nebula blobs — atmospheric depth
      nebulae.forEach(n => {
        n.t += n.s;
        const nx = n.x * W, ny = n.y * H;
        const nr = n.r * Math.min(W, H);
        const pulse = 0.7 + Math.sin(n.t) * 0.3;
        const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr * pulse);
        g.addColorStop(0, n.color + "0a");
        g.addColorStop(0.4, n.color + "05");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.beginPath(); ctx.arc(nx, ny, nr * pulse, 0, Math.PI * 2);
        ctx.fillStyle = g; ctx.fill();
      });

      // Multi-zone density heat — across full width
      [[0.15, 0.5, "#ef444408"], [0.5, 0.4, "#60a5fa06"], [0.82, 0.6, "#f9731606"]].forEach(([fx, fy, col]) => {
        const hg = ctx.createRadialGradient(W * fx, H * fy, 0, W * fx, H * fy, W * 0.3);
        hg.addColorStop(0, col);
        hg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      });

      // Particles
      particles.forEach(p => {
        p.t += p.s;
        p.orbitAngle += p.orbitSpeed;

        // Orbital drift — spread around multiple centers
        const targetX = p.orbitCX + Math.cos(p.orbitAngle) * p.orbitRX;
        const targetY = p.orbitCY + Math.sin(p.orbitAngle) * p.orbitRY;
        p.x += (targetX - p.x) * 0.008 + p.vx * 0.002;
        p.y += (targetY - p.y) * 0.008 + p.vy * 0.002;

        // Wrap edges
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;
        if (p.y < -0.05) p.y = 1.05;
        if (p.y > 1.05) p.y = -0.05;

        const px = p.x * W, py = p.y * H;

        // Trail
        p.trail.push({ x: px, y: py });
        if (p.trail.length > p.trailMax) p.trail.shift();
        p.trail.forEach((pt, i) => {
          const ta = (i / p.trail.length) * 0.25 * (0.4 + Math.sin(p.t) * 0.2);
          ctx.globalAlpha = Math.max(0, ta);
          ctx.beginPath(); ctx.arc(pt.x, pt.y, p.r * 0.35, 0, Math.PI * 2);
          ctx.fillStyle = p.color; ctx.fill();
        });
        ctx.globalAlpha = 1;

        const op = Math.max(0, 0.25 + Math.sin(p.t) * 0.35);

        // Outer bloom glow
        const g2 = ctx.createRadialGradient(px, py, 0, px, py, p.glowSize * 3);
        g2.addColorStop(0, p.color + Math.floor(op * 80).toString(16).padStart(2, "0"));
        g2.addColorStop(0.5, p.color + Math.floor(op * 30).toString(16).padStart(2, "0"));
        g2.addColorStop(1, "rgba(0,0,0,0)");
        ctx.beginPath(); ctx.arc(px, py, p.glowSize * 3, 0, Math.PI * 2);
        ctx.fillStyle = g2; ctx.fill();

        // Inner glow
        const g = ctx.createRadialGradient(px, py, 0, px, py, p.r * 2);
        g.addColorStop(0, p.color + Math.floor(op * 180).toString(16).padStart(2, "0"));
        g.addColorStop(1, p.color + "00");
        ctx.beginPath(); ctx.arc(px, py, p.r * 2, 0, Math.PI * 2);
        ctx.fillStyle = g; ctx.fill();

        // Sharp core
        ctx.globalAlpha = op;
        ctx.beginPath(); ctx.arc(px, py, p.r * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = p.r > 1.5 ? "#ffffff" : p.color;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      // Full-width scanline shimmer
      ctx.fillStyle = "rgba(255,255,255,0.008)";
      for (let y = 0; y < H; y += 4) {
        ctx.fillRect(0, y, W, 1);
      }

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />;
}

/* ─── CANVAS: Radar ──────────────────────────────────────────── */
function RadarCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); let raf, angle = 0;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener("resize", resize);

    const blips = Array.from({ length: 14 }, () => ({
      a: Math.random() * Math.PI * 2, r: 0.2 + Math.random() * 0.65,
      color: ["#ef4444", "#f97316", "#ffdd59", "#22c55e"][Math.floor(Math.random() * 4)],
      alpha: 0, fadeAt: -1, size: 3 + Math.random() * 4,
    }));

    const draw = () => {
      const W = c.width, H = c.height;
      const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.43;
      ctx.clearRect(0, 0, W, H);

      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.2);
      bg.addColorStop(0, "rgba(0,40,20,0.4)"); bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.2, 0, Math.PI * 2); ctx.fillStyle = bg; ctx.fill();

      [0.25, 0.5, 0.75, 1].forEach(f => {
        ctx.beginPath(); ctx.arc(cx, cy, R * f, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0,255,100,${0.06 + f * 0.04})`; ctx.lineWidth = 1; ctx.stroke();
      });

      for (let i = 0; i < 8; i++) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(i * Math.PI / 4);
        ctx.strokeStyle = "rgba(0,255,100,0.05)"; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(-R, 0); ctx.lineTo(R, 0); ctx.stroke();
        ctx.restore();
      }

      for (let i = 0; i < 90; i++) {
        const a = angle - (i * Math.PI / 180);
        const op = (1 - i / 90) * 0.45;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a, a + Math.PI / 180);
        ctx.fillStyle = `rgba(0,255,120,${op})`; ctx.fill();
      }

      ctx.save();
      ctx.shadowColor = "rgba(0,255,100,0.8)"; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * R, cy + Math.sin(angle) * R);
      ctx.strokeStyle = "rgba(0,255,100,0.95)"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();

      blips.forEach(b => {
        const diff = ((angle - b.a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        if (diff < 0.06) { b.fadeAt = Date.now(); b.alpha = 1; }
        if (b.fadeAt > 0) b.alpha = Math.max(0, 1 - (Date.now() - b.fadeAt) / 2200);
        if (b.alpha > 0) {
          const bx = cx + Math.cos(b.a) * b.r * R;
          const by = cy + Math.sin(b.a) * b.r * R;
          ctx.globalAlpha = b.alpha;
          ctx.save(); ctx.shadowColor = b.color; ctx.shadowBlur = 12;
          const g = ctx.createRadialGradient(bx, by, 0, bx, by, b.size * 3);
          g.addColorStop(0, b.color + "ff"); g.addColorStop(1, b.color + "00");
          ctx.beginPath(); ctx.arc(bx, by, b.size * 3, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
          ctx.beginPath(); ctx.arc(bx, by, b.size, 0, Math.PI * 2); ctx.fillStyle = b.color; ctx.fill();
          ctx.restore(); ctx.globalAlpha = 1;
        }
      });

      ctx.save(); ctx.shadowColor = "#00ff88"; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fillStyle = "#00ff88"; ctx.fill();
      ctx.restore();

      ctx.fillStyle = "rgba(0,255,100,0.4)"; ctx.font = "8px 'Orbitron',monospace";
      ctx.textAlign = "center"; ctx.fillText("CONJUNCTION DETECTION", cx, H - 12);

      angle += 0.024;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ width: "100%", height: "100%" }} />;
}

/* ─── HOOKS ──────────────────────────────────────────────────── */
function useCounter(target, duration = 2000, started = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.floor(eased * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, started]);
  return val;
}

function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

/* ─── COMPONENTS ─────────────────────────────────────────────── */
function StatCard({ value, suffix = "", label, sub, color, delay = 0 }) {
  const [ref, inView] = useInView(0.2);
  const num = useCounter(value, 2200, inView);
  return (
    <div ref={ref} style={{
      opacity: inView ? 1 : 0, transform: inView ? "translateY(0) scale(1)" : "translateY(30px) scale(0.95)",
      transition: `all 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
      background: "linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)",
      border: `1px solid ${color}40`, borderRadius: 20, padding: "32px 24px", textAlign: "center",
      backdropFilter: "blur(20px)",
      boxShadow: `0 0 40px ${color}15, inset 0 1px 0 rgba(255,255,255,0.05)`,
      cursor: "default", position: "relative", overflow: "hidden",
    }}
    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-6px) scale(1.02)"; e.currentTarget.style.boxShadow = `0 0 60px ${color}30, inset 0 1px 0 rgba(255,255,255,0.08)`; }}
    onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0) scale(1)"; e.currentTarget.style.boxShadow = `0 0 40px ${color}15, inset 0 1px 0 rgba(255,255,255,0.05)`; }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 0%, ${color}12 0%, transparent 70%)`, pointerEvents: "none" }} />
      <div style={{ fontSize: "clamp(32px,4vw,52px)", fontWeight: 700, color, marginBottom: 8, textShadow: `0 0 30px ${color}80`, letterSpacing: "-0.03em", lineHeight: 1, fontFamily: "'Space Grotesk', sans-serif" }}>
        {num.toLocaleString()}{suffix}
      </div>
      <div style={{ fontSize: 12, color: "#e4e4e7", fontWeight: 600, letterSpacing: "0.04em", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 10, color: "#52525b", lineHeight: 1.5 }}>{sub}</div>
    </div>
  );
}

function Reveal({ children, delay = 0, direction = "up", className = "" }) {
  const [ref, inView] = useInView(0.08);
  const transforms = { up: "translateY(50px)", down: "translateY(-50px)", left: "translateX(-50px)", right: "translateX(50px)", scale: "scale(0.9)" };
  return (
    <div ref={ref} className={className} style={{
      opacity: inView ? 1 : 0,
      transform: inView ? "none" : (transforms[direction] || transforms.up),
      transition: `opacity 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}s, transform 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
    }}>
      {children}
    </div>
  );
}

/* ─── MAIN ───────────────────────────────────────────────────── */
export default function AwarenessModule() {
  const navigate = useNavigate();
  const [mouseX, setMouseX] = useState(0.5);
  const [mouseY, setMouseY] = useState(0.5);
  const [scrollY, setScrollY] = useState(0);
  const [heroLoaded, setHeroLoaded] = useState(false);

  useEffect(() => {
    setTimeout(() => setHeroLoaded(true), 100);
    const onScroll = () => setScrollY(window.scrollY);
    const onMouse = (e) => { setMouseX(e.clientX / window.innerWidth); setMouseY(e.clientY / window.innerHeight); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onMouse, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("mousemove", onMouse); };
  }, []);

  // Nav CTA buttons config
  const navCTAs = [
    { label: "ENTER MONITORING", path: "/awareness/monitoring", primary: false },
    { label: "VIEW DEBRIS MAP",  path: "/awareness/debris",     primary: false },
    { label: "RISK CENTER",      path: "/awareness/risk",       primary: true  },
  ];

  return (
    <div style={{ backgroundColor: "#000", color: "#fff", fontFamily: "'Space Grotesk', 'Inter', sans-serif", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        @keyframes heroFadeUp { from { opacity:0; transform:translateY(40px); } to { opacity:1; transform:translateY(0); } }
        @keyframes glowPulse  { 0%,100% { text-shadow:0 0 30px rgba(255,221,89,0.4); } 50% { text-shadow:0 0 60px rgba(255,221,89,0.8), 0 0 100px rgba(255,221,89,0.3); } }
        @keyframes float      { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-12px); } }
        @keyframes ripple     { 0% { transform:scale(1); opacity:0.6; } 100% { transform:scale(2.5); opacity:0; } }
        @keyframes badgePulse { 0%,100% { box-shadow:0 0 10px rgba(239,68,68,0.4); } 50% { box-shadow:0 0 25px rgba(239,68,68,0.8); } }
        @keyframes urgentPulse{ 0%,100% { opacity:1; } 50% { opacity:0.6; } }
        @keyframes ticker     { 0% { transform:translateX(0); } 100% { transform:translateX(-50%); } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: linear-gradient(#ffdd59, #f59e0b); border-radius: 2px; }
        @media (max-width: 768px) {
          .two-col   { grid-template-columns: 1fr !important; gap: 32px !important; }
          .four-col  { grid-template-columns: 1fr 1fr !important; }
          .nav-ctas  { display: none !important; }
        }
      `}</style>

      {/* ── STICKY NAV — with 3 CTAs built in ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
        background: scrollY > 60 ? "rgba(0,0,0,0.88)" : "transparent",
        backdropFilter: scrollY > 60 ? "blur(20px)" : "none",
        borderBottom: scrollY > 60 ? "1px solid rgba(255,221,89,0.1)" : "none",
        transition: "all 0.4s ease",
        padding: "14px 48px", display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        {/* Logo */}
        <div onClick={() => navigate("/")} style={{ cursor: "pointer", flexShrink: 0 }}>
          <div style={{ color: "#ffdd59", fontWeight: 900, fontSize: 13, letterSpacing: "0.2em", textShadow: "0 0 20px rgba(255,221,89,0.5)", fontFamily: "'Orbitron', sans-serif" }}>SPACE DEBRIS TRACKER</div>
          <div style={{ color: "#4b5563", fontSize: 8, letterSpacing: "0.2em", fontFamily: "'Inter', sans-serif" }}>AWARENESS MODULE</div>
        </div>

        {/* ── Three CTA buttons in navbar ── */}
        <div className="nav-ctas" style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {navCTAs.map((btn, i) => (
            <button key={i} onClick={() => navigate(btn.path)}
              style={{
                background: btn.primary ? "linear-gradient(135deg, #ffdd59, #f59e0b)" : "rgba(255,255,255,0.06)",
                color: btn.primary ? "#000" : "#d4d4d8",
                border: btn.primary ? "none" : "1px solid rgba(255,255,255,0.12)",
                borderRadius: 6,
                padding: btn.primary ? "9px 20px" : "8px 16px",
                fontSize: 9, fontWeight: btn.primary ? 900 : 700,
                letterSpacing: "0.1em", cursor: "pointer",
                fontFamily: "'Orbitron', sans-serif",
                boxShadow: btn.primary ? "0 0 20px rgba(255,221,89,0.35)" : "none",
                backdropFilter: btn.primary ? "none" : "blur(10px)",
                transition: "all 0.2s",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = btn.primary ? "0 0 40px rgba(255,221,89,0.6)" : "0 4px 20px rgba(0,0,0,0.4)";
                if (!btn.primary) { e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.3)"; }
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = btn.primary ? "0 0 20px rgba(255,221,89,0.35)" : "none";
                if (!btn.primary) { e.currentTarget.style.color = "#d4d4d8"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; }
              }}>
              {btn.label}
            </button>
          ))}
        </div>
      </nav>

      {/* LIVE TICKER */}
      <div style={{ position: "fixed", top: 52, left: 0, right: 0, zIndex: 999, background: "rgba(239,68,68,0.1)", borderBottom: "1px solid rgba(239,68,68,0.2)", backdropFilter: "blur(10px)", padding: "6px 0", overflow: "hidden" }}>
        <div style={{ display: "flex", animation: "ticker 28s linear infinite", whiteSpace: "nowrap", width: "max-content" }}>
          {[...Array(2)].map((_, rep) => (
            <span key={rep} style={{ display: "inline-flex", alignItems: "center" }}>
              {["⚠ 28,000+ TRACKED DEBRIS OBJECTS IN ORBIT RIGHT NOW", "⚠ COLLISION RISK INCREASING ANNUALLY", "⚠ KESSLER SYNDROME COULD PERMANENTLY DENY ORBITAL ACCESS", "⚠ ISS PERFORMS 30+ AVOIDANCE MANEUVERS PER YEAR", "⚠ LAST MAJOR COLLISION: COSMOS-2251 × IRIDIUM-33 (2009)", "⚠ LEO CONGESTION GROWING WITH MEGACONSTELLATIONS"].map((msg, i) => (
                <span key={i} style={{ fontFamily: "'Orbitron', sans-serif", fontSize: 9, color: "#ef4444", letterSpacing: "0.15em", padding: "0 48px", opacity: 0.85 }}>{msg}</span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ── SECTION 1: HERO — no duplicate CTA buttons ── */}
      <section style={{ position: "relative", height: "100vh", minHeight: 700, overflow: "hidden", display: "flex", alignItems: "center" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img src="https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1920&q=80" alt="Earth from space"
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.35, filter: "blur(1px)" }}
            onError={e => e.target.style.display = "none"} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(0,0,0,0.9) 0%, rgba(0,5,20,0.7) 50%, rgba(0,0,0,0.85) 100%)" }} />
        </div>

        <HeroCanvas mouseX={mouseX} mouseY={mouseY} />

        <div style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none", backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.015) 0px, rgba(0,0,0,0.015) 1px, transparent 1px, transparent 3px)", backgroundSize: "100% 3px" }} />
        <div style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(0,0,0,0.4) 100%)" }} />

        {/* Hero content — NO CTA buttons (moved to navbar) */}
        <div style={{ position: "relative", zIndex: 10, padding: "0 48px 0 72px", maxWidth: 700 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, animation: heroLoaded ? "heroFadeUp 0.5s ease both" : "none" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", borderRadius: 100, padding: "6px 16px", boxShadow: "0 0 20px rgba(239,68,68,0.2)" }}>
              <span style={{ fontFamily: "'Orbitron', sans-serif", color: "#97b357", fontSize: 10, fontWeight: 700, letterSpacing: "0.2em" }}>AWARENESS MODULE</span>
            </div>
          </div>

          <h1 style={{ fontSize: "clamp(38px,5.5vw,80px)", fontWeight: 700, lineHeight: 1.04, letterSpacing: "-0.03em", marginBottom: 28, animation: heroLoaded ? "heroFadeUp 0.7s ease 0.2s both" : "none", fontFamily: "'Space Grotesk', sans-serif" }}>
            Understanding<br />Earth's Orbital<br />
            <span style={{ background: "linear-gradient(135deg, #ffdd59, #f59e0b, #ef4444)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: heroLoaded ? "glowPulse 3s ease 0.8s infinite" : "none" }}>
              Environment
            </span>
          </h1>

          <p style={{ fontFamily: "'Inter', sans-serif", color: "#a1a1aa", fontSize: 16, lineHeight: 1.85, maxWidth: 500, marginBottom: 12, animation: heroLoaded ? "heroFadeUp 0.7s ease 0.35s both" : "none", fontWeight: 400 }}>
            Over <strong style={{ color: "#ffffff", fontWeight: 600 }}>28,000 tracked objects</strong> orbit Earth at speeds up to <strong style={{ color: "#ffffff", fontWeight: 600 }}>28,000 km/h</strong>. One collision can trigger an unstoppable cascade — threatening every satellite and crewed mission in space.
          </p>
          <p style={{ fontFamily: "'Inter', sans-serif", color: "#52525b", fontSize: 11, marginBottom: 52, animation: heroLoaded ? "heroFadeUp 0.7s ease 0.4s both" : "none", letterSpacing: "0.02em" }}>
            Source: NASA Orbital Debris Program Office · ESA Space Debris Office · continuously updated
          </p>

          {/* Hint to scroll — replaces duplicate buttons */}
          <div style={{ animation: heroLoaded ? "heroFadeUp 0.7s ease 0.5s both" : "none", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: "absolute", bottom: 36, left: "50%", transform: "translateX(-50%)", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, animation: heroLoaded ? "heroFadeUp 0.7s ease 1s both" : "none" }}>
          <span style={{ color: "#4b5563", fontSize: 8, letterSpacing: "0.3em" }}>SCROLL TO EXPLORE</span>
          <div style={{ width: 24, height: 38, border: "1px solid rgba(255,255,255,0.2)", borderRadius: 12, display: "flex", justifyContent: "center", paddingTop: 6 }}>
            <div style={{ width: 4, height: 8, background: "#ffdd59", borderRadius: 2, animation: "float 1.5s ease infinite" }} />
          </div>
        </div>
      </section>

      {/* ── SECTION 2: SCALE ── */}
      <section style={{ padding: "120px 72px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img src="https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=1920&q=60" alt="Space"
            style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%) scale(1.25)", height: "119%", width: "auto", opacity: 0.15, pointerEvents: "none" }}
            onError={e => e.target.style.display = "none"} />
        </div>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 20% 50%, rgba(255,221,89,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 72 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <div style={{ width: 40, height: 1, background: "linear-gradient(to right, transparent, #ffdd59)" }} />
                <span style={{ fontFamily: "'Orbitron', sans-serif", color: "#ffdd59", fontSize: 10, letterSpacing: "0.3em", fontWeight: 700 }}>BY THE NUMBERS</span>
                <div style={{ width: 40, height: 1, background: "linear-gradient(to left, transparent, #ffdd59)" }} />
              </div>
              <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px,4vw,56px)", fontWeight: 700, letterSpacing: "-0.03em" }}>
                The Scale of the <span style={{ color: "#ffdd59" }}>Problem</span>
              </h2>
              <p style={{ fontFamily: "'Inter', sans-serif", color: "#52525b", fontSize: 12, marginTop: 12, letterSpacing: "0.03em" }}>
                Real-world estimates — Sources: NASA ODPO, ESA Space Debris Office, Space-Track.org
              </p>
            </div>
          </Reveal>

          <div className="four-col" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20 }}>
            <StatCard value={28804}  label="Tracked Objects"     sub="Objects > 10cm · Space-Track catalog"            color="#ffdd59" delay={0}   />
            <StatCard value={500}    suffix="K+" label="Untracked Objects" sub="Objects 1–10cm · estimated, untrackable" color="#f59e0b" delay={0.1} />
            <StatCard value={130}    suffix="M+" label="Debris Particles"  sub="Objects < 1cm · and increasing"          color="#ef4444" delay={0.2} />
            <StatCard value={28000}  suffix="+" label="km/h Max Speed"    sub="Average orbital velocity of debris"        color="#00E5FF" delay={0.3} />
          </div>

          <Reveal delay={0.4}>
            <div style={{ display: "flex", justifyContent: "center", gap: 32, marginTop: 40, flexWrap: "wrap" }}>
              {["NASA Orbital Debris Program Office", "ESA Space Debris Office", "Space-Track.org — real catalog data"].map((src, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 4, height: 4, borderRadius: "50%", background: "#ffdd59", opacity: 0.5 }} />
                  <span style={{ fontFamily: "'Inter', sans-serif", color: "#52525b", fontSize: 11 }}>{src}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* REALITY CHECK DIVIDER */}
      <div style={{ padding: "0 72px", position: "relative" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", borderTop: "1px solid rgba(239,68,68,0.15)", borderBottom: "1px solid rgba(239,68,68,0.15)", padding: "28px 0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 40, flexWrap: "wrap" }}>
            {[
              { color: "#ef4444", delay: "0s",   text: <>The ISS has performed <strong style={{ color: "#fff", fontWeight: 600 }}>over 30 debris avoidance maneuvers</strong> since 1999</> },
              { color: "#f59e0b", delay: "0.5s", text: <>The 2009 Iridium–Cosmos collision created <strong style={{ color: "#fff", fontWeight: 600 }}>2,300+ trackable fragments</strong></> },
              { color: "#ffdd59", delay: "1s",   text: <>China's 2007 ASAT test created <strong style={{ color: "#fff", fontWeight: 600 }}>3,000+ pieces</strong> still in orbit today</> },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: item.color, animation: `urgentPulse 2s ease ${item.delay} infinite`, flexShrink: 0 }} />
                <span style={{ fontFamily: "'Inter', sans-serif", color: "#9ca3af", fontSize: 13 }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── SECTION 3: KESSLER — cinematic cascade ── */}
      <section style={{ padding: "120px 72px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img src="https://images.unsplash.com/photo-1457364559154-aa2644600ebb?w=1920&q=60" alt="Satellite"
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.07 }}
            onError={e => e.target.style.display = "none"} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(0,0,0,0.95) 40%, rgba(0,0,0,0.5) 100%)" }} />
        </div>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 80% 50%, rgba(239,68,68,0.06) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <Reveal>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ width: 40, height: 1, background: "linear-gradient(to right, transparent, #ef4444)" }} />
              <span style={{ fontFamily: "'Orbitron', sans-serif", color: "#ef4444", fontSize: 10, letterSpacing: "0.3em", fontWeight: 700 }}>CRITICAL THREAT</span>
            </div>
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px,4vw,56px)", fontWeight: 700, marginBottom: 16, letterSpacing: "-0.03em" }}>
              The Kessler <span style={{ color: "#ef4444" }}>Syndrome</span>
            </h2>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "#a1a1aa", fontSize: 16, maxWidth: 580, lineHeight: 1.85, marginBottom: 8 }}>
              First theorized by NASA scientist Donald J. Kessler in 1978 — a catastrophic chain reaction where debris generates more debris, potentially making entire orbital zones unusable for <strong style={{ color: "#ffffff", fontWeight: 500 }}>centuries</strong>.
            </p>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "#52525b", fontSize: 11, marginBottom: 56, letterSpacing: "0.02em" }}>
              Source: Kessler, D.J. & Cour-Palais, B.G. (1978) — "Collision Frequency of Artificial Satellites" · Journal of Geophysical Research
            </p>
          </Reveal>

          <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
            {/* Cinematic Kessler canvas */}
            <div style={{ height: 420, position: "relative", borderRadius: 20, overflow: "hidden", background: "rgba(2,0,8,0.95)", border: "1px solid rgba(239,68,68,0.15)", boxShadow: "0 0 60px rgba(239,68,68,0.1)" }}>
              <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(239,68,68,0.06) 0%, transparent 70%)", pointerEvents: "none", zIndex: 1 }} />
              <KesslerCanvas />
              <div style={{ position: "absolute", top: 12, left: 14, zIndex: 2, display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#ef4444", animation: "badgePulse 1.5s ease infinite" }} />
                <span style={{ fontFamily: "'Orbitron', sans-serif", color: "rgba(239,68,68,0.7)", fontSize: 8, letterSpacing: "0.2em" }}>LIVE SIMULATION</span>
              </div>
            </div>

            {/* Steps */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { num: "01", title: "Initial Collision",  desc: "Two objects collide at 7+ km/s relative speed — each creating thousands of new fragments", color: "#ef4444" },
                { num: "02", title: "Debris Multiplies",  desc: "Each fragment becomes a new projectile capable of destroying other satellites in orbit",   color: "#f59e0b" },
                { num: "03", title: "Cascade Begins",     desc: "Fragments collide with other objects creating exponentially more debris",                  color: "#ffdd59" },
                { num: "04", title: "Orbital Denial",     desc: "The entire orbital region becomes too dangerous for any satellite or human mission",        color: "#9ca3af" },
              ].map((s, i) => (
                <Reveal key={i} delay={i * 0.1}>
                  <div style={{
                    display: "flex", gap: 20, alignItems: "flex-start",
                    background: `linear-gradient(135deg, ${s.color}08 0%, rgba(0,0,0,0) 100%)`,
                    border: `1px solid ${s.color}20`, borderRadius: 16,
                    padding: "20px 24px", transition: "all 0.3s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateX(6px)"; e.currentTarget.style.borderColor = `${s.color}50`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateX(0)"; e.currentTarget.style.borderColor = `${s.color}20`; }}>
                    <div style={{ fontSize: 32, fontWeight: 900, color: s.color, opacity: 0.4, lineHeight: 1, flexShrink: 0, minWidth: 44 }}>{s.num}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 6 }}>{s.title}</div>
                      <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.7 }}>{s.desc}</div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 4: ORBITAL ZONES ── */}
      <section style={{ padding: "120px 72px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img src="https://images.unsplash.com/photo-1534996858221-380b92700493?w=1920&q=60" alt="Orbit"
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.25 }}
            onError={e => e.target.style.display = "none"} />
        </div>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 100%, rgba(0,229,255,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 72 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <div style={{ width: 40, height: 1, background: "linear-gradient(to right, transparent, #00E5FF)" }} />
                <span style={{ fontFamily: "'Orbitron', sans-serif", color: "#00E5FF", fontSize: 10, letterSpacing: "0.3em", fontWeight: 700 }}>ORBITAL ZONES</span>
                <div style={{ width: 40, height: 1, background: "linear-gradient(to left, transparent, #00E5FF)" }} />
              </div>
              <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px,4vw,56px)", fontWeight: 700, letterSpacing: "-0.03em" }}>
                Where Debris <span style={{ color: "#00E5FF" }}>Accumulates</span>
              </h2>
              <p style={{ fontFamily: "'Inter', sans-serif", color: "#52525b", fontSize: 12, marginTop: 12 }}>
                Source: ESA MASTER model · NASA ORDEM 3.1 · object counts continuously updated
              </p>
            </div>
          </Reveal>

          <div className="four-col" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20 }}>
            {[
              { name: "LEO", range: "160–2,000 km",   color: "#ef4444", objects: "26,500+", risk: "CRITICAL", desc: "Most congested — ISS, Starlink, Earth observation. Home to 85% of all tracked debris.", pct: 100 },
              { name: "MEO", range: "2,000–35,786 km", color: "#f59e0b", objects: "4,200+",  risk: "HIGH",     desc: "GPS, navigation and communication satellite orbits. Growing rapidly.", pct: 65 },
              { name: "GEO", range: "35,786 km",       color: "#ffdd59", objects: "2,800+",  risk: "MEDIUM",   desc: "Geostationary — weather and broadcast satellites in fixed positions.", pct: 45 },
              { name: "HEO", range: "35,786 km+",      color: "#00E5FF", objects: "1,392+",  risk: "LOW",      desc: "Highly elliptical orbits used for specialized missions and research.", pct: 25 },
            ].map((o, i) => (
              <Reveal key={i} delay={i * 0.1} direction="scale">
                <div style={{
                  background: "linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0) 100%)",
                  border: `1px solid ${o.color}25`, borderRadius: 20, padding: "28px 22px",
                  transition: "all 0.35s cubic-bezier(0.16,1,0.3,1)",
                  backdropFilter: "blur(10px)", height: "100%",
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-8px)"; e.currentTarget.style.borderColor = `${o.color}60`; e.currentTarget.style.boxShadow = `0 20px 60px ${o.color}20`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = `${o.color}25`; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                    <div style={{ fontSize: 32, fontWeight: 900, color: o.color, textShadow: `0 0 20px ${o.color}60` }}>{o.name}</div>
                    <span style={{ background: `${o.color}20`, color: o.color, border: `1px solid ${o.color}40`, fontSize: 8, fontWeight: 700, padding: "3px 8px", borderRadius: 100 }}>{o.risk}</span>
                  </div>
                  <div style={{ fontSize: 9, color: "#ffdd59", marginBottom: 8, letterSpacing: "0.08em" }}>{o.range}</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#fff", marginBottom: 12 }}>{o.objects}</div>
                  <div style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.65, marginBottom: 16 }}>{o.desc}</div>
                  <div style={{ height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ height: "100%", background: `linear-gradient(to right, ${o.color}aa, ${o.color})`, borderRadius: 2, width: `${o.pct}%` }} />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 5: DEBRIS CLOUD — full-width immersive ── */}
      <section style={{ padding: "120px 0", position: "relative", overflow: "hidden", minHeight: 700 }}>
        {/* Full-width canvas background */}
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <DebrisCloud />
          {/* Left fade */}
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "35%", background: "linear-gradient(to right, rgba(0,0,0,0.92), rgba(0,0,0,0))", zIndex: 1, pointerEvents: "none" }} />
          {/* Right fade */}
          <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "35%", background: "linear-gradient(to left, rgba(0,0,0,0.92), rgba(0,0,0,0))", zIndex: 1, pointerEvents: "none" }} />
          {/* Top/bottom fades */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "15%", background: "linear-gradient(to bottom, #000, transparent)", zIndex: 1, pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "15%", background: "linear-gradient(to top, #000, transparent)", zIndex: 1, pointerEvents: "none" }} />
        </div>

        {/* Content overlaid on canvas */}
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 72px", position: "relative", zIndex: 2 }}>
          <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
            {/* Left text */}
            <div>
              <Reveal>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                  <div style={{ width: 40, height: 1, background: "linear-gradient(to right, transparent, #f59e0b)" }} />
                  <span style={{ fontFamily: "'Orbitron', sans-serif", color: "#f59e0b", fontSize: 10, letterSpacing: "0.3em", fontWeight: 700 }}>DEBRIS INTELLIGENCE</span>
                </div>
                <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px,4vw,52px)", fontWeight: 700, lineHeight: 1.1, marginBottom: 20, letterSpacing: "-0.03em" }}>
                  Visualizing the<br /><span style={{ color: "#f59e0b" }}>Debris Cloud</span>
                </h2>
                <p style={{ fontFamily: "'Inter', sans-serif", color: "#a1a1aa", fontSize: 15, lineHeight: 1.85, marginBottom: 8 }}>
                  Each particle represents real orbital debris. A 1cm fragment at orbital speed carries the kinetic energy of a hand grenade — untrackable but lethal to any satellite on impact.
                </p>
                <p style={{ fontFamily: "'Inter', sans-serif", color: "#52525b", fontSize: 11, marginBottom: 36, letterSpacing: "0.02em" }}>
                  ESA estimates · real-world data · continuously increasing
                </p>
              </Reveal>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { label: "Objects > 10cm", value: "28,804",   color: "#ef4444", note: "Tracked by radar · Space-Track.org" },
                  { label: "Objects 1–10cm", value: "~500,000", color: "#f59e0b", note: "Estimated · untrackable by current radar" },
                  { label: "Objects < 1cm",  value: "~130M",    color: "#ffdd59", note: "Microscopic · invisible but dangerous" },
                ].map((item, i) => (
                  <Reveal key={i} delay={i * 0.1}>
                    <div style={{
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      background: `linear-gradient(135deg, ${item.color}10 0%, rgba(0,0,0,0.6) 100%)`,
                      border: `1px solid ${item.color}25`, borderRadius: 14, padding: "16px 20px",
                      backdropFilter: "blur(20px)",
                      transition: "all 0.3s",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = `${item.color}50`; e.currentTarget.style.transform = "translateX(6px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = `${item.color}25`; e.currentTarget.style.transform = "translateX(0)"; }}>
                      <div>
                        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#e4e4e7", marginBottom: 3, fontWeight: 500 }}>{item.label}</div>
                        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, color: "#52525b" }}>{item.note}</div>
                      </div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: item.color, textShadow: `0 0 20px ${item.color}60`, fontFamily: "'Space Grotesk', sans-serif" }}>{item.value}</div>
                    </div>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={0.3}>
                <button onClick={() => navigate("/awareness/debris")}
                  style={{ marginTop: 32, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(20px)", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.4)", borderRadius: 8, padding: "13px 28px", fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", cursor: "pointer", fontFamily: "'Orbitron', sans-serif", transition: "all 0.25s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(245,158,11,0.12)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,0,0,0.6)"; e.currentTarget.style.transform = "translateY(0)"; }}>
                  VIEW FULL DEBRIS MAP →
                </button>
              </Reveal>
            </div>

            {/* Right — particle counter overlay */}
            <Reveal direction="right">
              <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: "32px", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(24px)", borderRadius: 24, border: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#f59e0b", animation: "badgePulse 1.5s ease infinite" }} />
                  <span style={{ fontFamily: "'Orbitron', sans-serif", color: "#4b5563", fontSize: 9, letterSpacing: "0.2em" }}>900 PARTICLES · REPRESENTATIVE SAMPLE</span>
                </div>
                {[
                  { label: "LEO Density",        value: "HIGH",    bar: 95, color: "#ef4444" },
                  { label: "MEO Density",         value: "MEDIUM",  bar: 55, color: "#f59e0b" },
                  { label: "GEO Density",         value: "MEDIUM",  bar: 45, color: "#ffdd59" },
                  { label: "Collision Frequency", value: "1/WEEK",  bar: 70, color: "#00E5FF" },
                  { label: "Growth Rate",         value: "+3%/YR",  bar: 60, color: "#a78bfa" },
                ].map((row, i) => (
                  <div key={i}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontFamily: "'Inter', sans-serif", color: "#9ca3af", fontSize: 11 }}>{row.label}</span>
                      <span style={{ fontFamily: "'Space Grotesk', sans-serif", color: row.color, fontSize: 11, fontWeight: 700 }}>{row.value}</span>
                    </div>
                    <div style={{ height: 2, background: "rgba(255,255,255,0.06)", borderRadius: 1 }}>
                      <div style={{ height: "100%", width: `${row.bar}%`, background: `linear-gradient(to right, ${row.color}80, ${row.color})`, borderRadius: 1, boxShadow: `0 0 6px ${row.color}60` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── SECTION 6: DETECTION ── */}
      <section style={{ padding: "120px 72px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 60% 50%, rgba(0,255,100,0.04) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
            <Reveal direction="left">
              <div style={{ height: 440, borderRadius: 24, overflow: "hidden", position: "relative", background: "rgba(0,10,5,0.8)", border: "1px solid rgba(0,255,100,0.1)" }}>
                <RadarCanvas />
              </div>
            </Reveal>

            <div>
              <Reveal>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                  <div style={{ width: 40, height: 1, background: "linear-gradient(to right, transparent, #22c55e)" }} />
                  <span style={{ fontFamily: "'Orbitron', sans-serif", color: "#22c55e", fontSize: 10, letterSpacing: "0.3em", fontWeight: 700 }}>AI DETECTION</span>
                </div>
                <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px,4vw,52px)", fontWeight: 700, lineHeight: 1.1, marginBottom: 20, letterSpacing: "-0.03em" }}>
                  ML-Powered<br /><span style={{ color: "#22c55e" }}>Conjunction</span><br />Detection
                </h2>
                <p style={{ fontFamily: "'Inter', sans-serif", color: "#a1a1aa", fontSize: 15, lineHeight: 1.85, marginBottom: 8 }}>
                  Our Logistic Regression model processes 16 orbital parameters to predict collision probability — trained on 162,634 real conjunction events from Space-Track.
                </p>
                <p style={{ fontFamily: "'Inter', sans-serif", color: "#52525b", fontSize: 11, marginBottom: 36 }}>
                  Dataset: Space-Track.org conjunction data · ESA SOCRATES methodology · 99.5% ROC-AUC
                </p>
              </Reveal>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 32 }}>
                {[
                  { label: "ROC-AUC Score",     value: "99.5%",   color: "#22c55e" },
                  { label: "Detection Accuracy", value: "97.16%",  color: "#00E5FF" },
                  { label: "Training Events",    value: "162,634", color: "#ffdd59" },
                  { label: "Input Features",     value: "16",      color: "#f59e0b" },
                ].map((s, i) => (
                  <Reveal key={i} delay={i * 0.08}>
                    <div style={{ background: `${s.color}08`, border: `1px solid ${s.color}25`, borderRadius: 12, padding: "16px 18px", textAlign: "center", transition: "all 0.3s" }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = `${s.color}50`; e.currentTarget.style.transform = "scale(1.03)"; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = `${s.color}25`; e.currentTarget.style.transform = "scale(1)"; }}>
                      <div style={{ fontSize: 22, fontWeight: 900, color: s.color, marginBottom: 4 }}>{s.value}</div>
                      <div style={{ fontSize: 9, color: "#6b7280", letterSpacing: "0.08em" }}>{s.label}</div>
                    </div>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={0.3}>
                <button onClick={() => navigate("/awareness/risk")}
                  style={{ background: "linear-gradient(135deg, rgba(34,197,94,0.2), rgba(34,197,94,0.05))", color: "#22c55e", border: "1px solid rgba(34,197,94,0.4)", borderRadius: 8, padding: "13px 28px", fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", cursor: "pointer", fontFamily: "inherit", transition: "all 0.25s", backdropFilter: "blur(10px)" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(34,197,94,0.15)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "linear-gradient(135deg, rgba(34,197,94,0.2), rgba(34,197,94,0.05))"; e.currentTarget.style.transform = "translateY(0)"; }}>
                  OPEN RISK CENTER →
                </button>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 7: MITIGATION ── */}
      <section style={{ padding: "120px 72px", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 30% 50%, rgba(155,89,182,0.05) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 72 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <div style={{ width: 40, height: 1, background: "linear-gradient(to right, transparent, #9B59B6)" }} />
                <span style={{ fontFamily: "'Orbitron', sans-serif", color: "#9B59B6", fontSize: 10, letterSpacing: "0.3em", fontWeight: 700 }}>SOLUTIONS</span>
                <div style={{ width: 40, height: 1, background: "linear-gradient(to left, transparent, #9B59B6)" }} />
              </div>
              <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px,4vw,56px)", fontWeight: 700, letterSpacing: "-0.03em" }}>
                Mitigation <span style={{ color: "#9B59B6" }}>Strategies</span>
              </h2>
            </div>
          </Reveal>

          <div className="two-col" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16, maxWidth: 900, margin: "0 auto" }}>
            {[
              { num: "01", title: "Post-Mission Disposal",   desc: "Satellites must deorbit within 25 years under the internationally accepted 25-year rule — preventing long-lived debris accumulation", color: "#9B59B6" },
              { num: "02", title: "Passivation",             desc: "Depleting residual energy sources — batteries, pressurized vessels and propellant tanks — to prevent post-mission explosions in orbit", color: "#8e44ad" },
              { num: "03", title: "Active Debris Removal",   desc: "Emerging technologies including robotic arms, nets, harpoons and laser ablation to capture and deorbit existing large debris objects", color: "#7d3c98" },
              { num: "04", title: "Collision Avoidance CAM", desc: "Small thruster burns calculated days in advance to safely avoid predicted conjunction events before they become collision risks", color: "#6c3483" },
            ].map((m, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div style={{
                  display: "flex", gap: 20, alignItems: "flex-start",
                  background: `linear-gradient(135deg, ${m.color}08 0%, rgba(0,0,0,0) 100%)`,
                  border: `1px solid ${m.color}20`, borderRadius: 18, padding: "24px 26px",
                  transition: "all 0.3s", height: "100%",
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateX(6px)"; e.currentTarget.style.borderColor = `${m.color}50`; e.currentTarget.style.boxShadow = `0 10px 40px ${m.color}15`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateX(0)"; e.currentTarget.style.borderColor = `${m.color}20`; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ fontSize: 36, fontWeight: 900, color: m.color, opacity: 0.35, lineHeight: 1, flexShrink: 0 }}>{m.num}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 8 }}>{m.title}</div>
                    <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.75 }}>{m.desc}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 8: GLOBAL GUIDELINES ── */}
      <section style={{ padding: "120px 72px", position: "relative" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 72 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <div style={{ width: 40, height: 1, background: "linear-gradient(to right, transparent, #60a5fa)" }} />
                <span style={{ fontFamily: "'Orbitron', sans-serif", color: "#60a5fa", fontSize: 10, letterSpacing: "0.3em", fontWeight: 700 }}>INTERNATIONAL POLICY</span>
                <div style={{ width: 40, height: 1, background: "linear-gradient(to left, transparent, #60a5fa)" }} />
              </div>
              <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(28px,4vw,56px)", fontWeight: 700, letterSpacing: "-0.03em" }}>
                Global <span style={{ color: "#60a5fa" }}>Guidelines</span>
              </h2>
            </div>
          </Reveal>

          <div className="two-col" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16, maxWidth: 960, margin: "0 auto" }}>
            {[
              { org: "ESA",    full: "European Space Agency",              color: "#60a5fa", title: "Space Debris Mitigation Guidelines",   desc: "European framework for responsible satellite operations, debris monitoring and prevention strategies across all mission phases" },
              { org: "NASA",   full: "National Aeronautics & Space Admin", color: "#34d399", title: "Orbital Debris Program Office",          desc: "US government program for tracking, monitoring and mitigating the impact and risk of orbital debris on operational missions" },
              { org: "COPUOS", full: "UN Committee — Peaceful Uses",       color: "#a78bfa", title: "Long-term Sustainability Guidelines",    desc: "United Nations framework ensuring the sustainable, responsible and equitable use of outer space for all present and future generations" },
              { org: "IADC",   full: "Inter-Agency Space Debris Coord.",   color: "#fb923c", title: "Space Debris Mitigation Guidelines",     desc: "International coordination among 13 space agencies to share conjunction data and develop unified debris mitigation standards" },
            ].map((p, i) => (
              <Reveal key={i} delay={i * 0.1} direction="scale">
                <div style={{
                  background: "linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0) 100%)",
                  border: `1px solid ${p.color}20`, borderRadius: 20, padding: "28px 26px",
                  backdropFilter: "blur(10px)", transition: "all 0.35s", height: "100%",
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.borderColor = `${p.color}50`; e.currentTarget.style.boxShadow = `0 20px 60px ${p.color}15`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = `${p.color}20`; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                    <div style={{ background: `${p.color}20`, color: p.color, border: `1px solid ${p.color}40`, fontSize: 11, fontWeight: 900, padding: "5px 12px", borderRadius: 100, letterSpacing: "0.1em" }}>{p.org}</div>
                    <div style={{ fontSize: 9, color: "#4b5563" }}>{p.full}</div>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 10 }}>{p.title}</div>
                  <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.75 }}>{p.desc}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 9: FINAL CTA ── */}
      <section style={{ padding: "160px 72px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img src="https://images.unsplash.com/photo-1538370965046-79c0d6907d47?w=1920&q=60" alt="Space"
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.08 }}
            onError={e => e.target.style.display = "none"} />
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.95) 100%)" }} />
        </div>
        {[1, 2, 3].map(i => (
          <div key={i} style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: `${i * 280}px`, height: `${i * 280}px`, borderRadius: "50%", border: "1px solid rgba(255,221,89,0.06)", animation: `ripple ${i * 1.5 + 1}s ease-out ${i * 0.5}s infinite`, pointerEvents: "none", zIndex: 1 }} />
        ))}
        <div style={{ position: "relative", zIndex: 2 }}>
          <Reveal>
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(32px,5vw,72px)", fontWeight: 700, lineHeight: 1.06, marginBottom: 20, letterSpacing: "-0.03em" }}>
              Monitor and Predict<br />
              <span style={{ background: "linear-gradient(135deg, #ffdd59, #f59e0b)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>with AI</span>
            </h2>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "#a1a1aa", fontSize: 16, lineHeight: 1.85, maxWidth: 520, margin: "0 auto 16px", fontWeight: 400 }}>
              Every day without action increases the risk. Our ML-powered system uses real Space-Track data and 162,634 conjunction events to predict collisions before they happen.
            </p>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "#52525b", fontSize: 11, marginBottom: 52, letterSpacing: "0.02em" }}>
              Data: Space-Track.org · NASA ODPO · ESA Space Debris Office · Updated continuously
            </p>
            <div style={{ display: "flex", gap: 24, justifyContent: "center", marginBottom: 52, flexWrap: "wrap" }}>
              {[
                { v: "1 in 3", l: "chance Kessler begins this century", c: "#ef4444" },
                { v: "~30",    l: "ISS avoidance maneuvers per year",   c: "#f59e0b" },
                { v: "5+",     l: "major debris events since 2007",     c: "#ffdd59" },
              ].map((s, i) => (
                <div key={i} style={{ textAlign: "center", padding: "0 16px", borderRight: i < 2 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                  <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 28, fontWeight: 700, color: s.c, marginBottom: 4 }}>{s.v}</div>
                  <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: "#6b7280", maxWidth: 120 }}>{s.l}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "32px 72px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 24, marginBottom: 24 }}>
          <div>
            <div style={{ fontFamily: "'Orbitron', sans-serif", color: "#ffdd59", fontSize: 11, fontWeight: 700, letterSpacing: "0.15em", marginBottom: 6 }}>SPACE DEBRIS TRACKER</div>
            <div style={{ fontFamily: "'Inter', sans-serif", color: "#52525b", fontSize: 12, lineHeight: 1.6, maxWidth: 320 }}>
              An educational awareness platform using real orbital data and ML prediction to visualize the growing threat of space debris.
            </div>
          </div>
          <div style={{ display: "flex", gap: 40 }}>
            <div>
              <div style={{ fontFamily: "'Orbitron', sans-serif", color: "#374151", fontSize: 9, letterSpacing: "0.15em", marginBottom: 12 }}>DATA SOURCES</div>
              {["NASA ODPO", "ESA Space Debris Office", "Space-Track.org", "IADC Guidelines"].map((s, i) => (
                <div key={i} style={{ fontFamily: "'Inter', sans-serif", color: "#4b5563", fontSize: 11, marginBottom: 6 }}>{s}</div>
              ))}
            </div>
            <div>
              <div style={{ fontFamily: "'Orbitron', sans-serif", color: "#374151", fontSize: 9, letterSpacing: "0.15em", marginBottom: 12 }}>EXPLORE</div>
              {[
                { label: "Live Tracker", path: "/tracking" },
                { label: "Monitoring",   path: "/awareness/monitoring" },
                { label: "Debris Map",   path: "/awareness/debris" },
                { label: "Risk Center",  path: "/awareness/risk" },
              ].map((l, i) => (
                <div key={i} onClick={() => navigate(l.path)}
                  style={{ fontFamily: "'Inter', sans-serif", color: "#4b5563", fontSize: 11, marginBottom: 6, cursor: "pointer", transition: "color 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.color = "#ffdd59"}
                  onMouseLeave={e => e.currentTarget.style.color = "#4b5563"}>
                  {l.label}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <span style={{ fontFamily: "'Inter', sans-serif", color: "#27272a", fontSize: 11 }}>Data: Space-Track.org · NASA ODPO · ESA Space Debris Office · Real-world estimates</span>
          <button onClick={() => navigate("/")} style={{ background: "none", border: "none", color: "#4b5563", cursor: "pointer", fontFamily: "'Inter', sans-serif", fontSize: 12, letterSpacing: "0.04em", transition: "color 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.color = "#ffdd59"} onMouseLeave={e => e.currentTarget.style.color = "#4b5563"}>
            ← Back to Home
          </button>
        </div>
      </footer>
    </div>
  );
}