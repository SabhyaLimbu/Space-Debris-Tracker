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
      { r: 0.31, speed: 0.006, color: "#e8d5b7", count: 36, size: 1.5 },
      { r: 0.38, speed: 0.004, color: "#4ade80", count: 44, size: 1.2 },
      { r: 0.46, speed: 0.002, color: "#60a5fa", count: 55, size: 1 },
    ];
    const dots = shells.flatMap(s =>
      Array.from({ length: s.count }, (_, i) => ({
        baseR: s.r, speed: s.speed * (0.7 + Math.random() * 0.6),
        angle: (i / s.count) * Math.PI * 2 + Math.random() * 0.3,
        color: s.color, size: s.size * (0.6 + Math.random() * 0.8), trail: [],
      }))
    );
    const draw = () => {
      t += 0.012;
      ctx.clearRect(0, 0, c.width, c.height);
      const W = c.width, H = c.height;
      const mx = (mouseX - 0.5) * 0.03, my = (mouseY - 0.5) * 0.03;
      const EX = W * (0.62 + mx), EY = H * (0.46 + my);
      const ER = Math.min(W, H) * 0.22;
      const bg = ctx.createRadialGradient(EX, EY, ER * 0.5, EX, EY, W * 0.8);
      bg.addColorStop(0, "rgba(10,20,60,0.6)"); bg.addColorStop(0.4, "rgba(5,10,30,0.4)"); bg.addColorStop(1, "rgba(0,0,0,0)");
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
        ctx.save(); ctx.strokeStyle = s.color + "18"; ctx.lineWidth = 0.8; ctx.setLineDash([3, 6]);
        ctx.beginPath(); ctx.ellipse(EX, EY, R, R * 0.28, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      });
      dots.forEach(d => {
        d.angle += d.speed;
        const R = d.baseR * Math.min(W, H) * 2.1;
        const dx = EX + Math.cos(d.angle) * R, dy = EY + Math.sin(d.angle) * R * 0.28;
        d.trail.push({ x: dx, y: dy }); if (d.trail.length > 12) d.trail.shift();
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
      atm.addColorStop(0, "rgba(60,140,255,0.25)"); atm.addColorStop(0.4, "rgba(30,80,200,0.12)"); atm.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(EX, EY, ER * 1.6, 0, Math.PI * 2); ctx.fillStyle = atm; ctx.fill();
      const earth = ctx.createRadialGradient(EX - ER * 0.2, EY - ER * 0.25, ER * 0.05, EX, EY, ER);
      earth.addColorStop(0, "#7dd3fc"); earth.addColorStop(0.3, "#3b82f6"); earth.addColorStop(0.65, "#1d4ed8"); earth.addColorStop(1, "#0f2d6e");
      ctx.beginPath(); ctx.arc(EX, EY, ER, 0, Math.PI * 2); ctx.fillStyle = earth; ctx.fill();
      const shimmer = ctx.createRadialGradient(EX - ER * 0.3, EY - ER * 0.35, 0, EX - ER * 0.1, EY - ER * 0.1, ER * 0.7);
      shimmer.addColorStop(0, "rgba(255,255,255,0.18)"); shimmer.addColorStop(0.5, "rgba(255,255,255,0.04)"); shimmer.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(EX, EY, ER, 0, Math.PI * 2); ctx.fillStyle = shimmer; ctx.fill();
      ctx.save(); ctx.translate(EX, EY); ctx.rotate(t * 0.03);
      ctx.strokeStyle = "rgba(255,255,255,0.06)"; ctx.lineWidth = 0.5;
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * ER, Math.sin(a) * ER); ctx.stroke(); }
      for (let r = ER * 0.33; r < ER; r += ER * 0.33) { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
      const bloom = ctx.createRadialGradient(EX, EY, ER * 0.95, EX, EY, ER * 1.08);
      bloom.addColorStop(0, "rgba(100,180,255,0.35)"); bloom.addColorStop(0.5, "rgba(60,130,255,0.12)"); bloom.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(EX, EY, ER * 1.08, 0, Math.PI * 2); ctx.fillStyle = bloom; ctx.fill();
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [mouseX, mouseY]);
  return <canvas ref={ref} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
}

/* ─── CANVAS: Kessler ────────────────────────────────────────── */
function KesslerCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); let raf;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener("resize", resize);
    let bodies = [], particles = [], shockwaves = [], collisionFlashes = [], frame = 0, phase = "orbit";
    const COLORS = ["#ef4444","#f97316","#e8d5b7","#ffffff","#00E5FF","#fb923c","#fbbf24"];
    const initBodies = () => {
      bodies = [
        { x:0,y:0,vx:0,vy:0,r:10,color:"#00E5FF",orbitR:0.28,orbitSpeed:0.012,angle:0,label:"SATELLITE",mass:3 },
        { x:0,y:0,vx:0,vy:0,r:7,color:"#ef4444",orbitR:0.28,orbitSpeed:0.012,angle:Math.PI,label:"DEBRIS",mass:2 },
        { x:0,y:0,vx:0,vy:0,r:5,color:"#f97316",orbitR:0.38,orbitSpeed:0.008,angle:Math.PI/2,label:"",mass:1 },
        { x:0,y:0,vx:0,vy:0,r:4,color:"#e8d5b7",orbitR:0.18,orbitSpeed:0.018,angle:Math.PI*1.5,label:"",mass:1 },
      ];
      particles=[]; shockwaves=[]; collisionFlashes=[]; frame=0; phase="orbit";
    };
    initBodies();
    const spawnExplosion=(x,y,count,speed,colors,life=1)=>{
      for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,spd=Math.random()*speed+speed*0.3;particles.push({x,y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,r:Math.random()*3.5+0.5,color:colors[Math.floor(Math.random()*colors.length)],life,maxLife:life,decay:Math.random()*0.008+0.004,trail:[],orbiting:Math.random()>0.5,orbitAngle:a,orbitRadius:Math.random()*0.15+0.08,orbitSpd:(Math.random()-0.5)*0.02});}
    };
    const spawnShockwave=(x,y,color)=>shockwaves.push({x,y,r:0,maxR:160,life:1,color,speed:4.5});
    const spawnFlash=(x,y,color)=>collisionFlashes.push({x,y,r:0,maxR:80,life:1,color});
    let cascadeTimer=0,cascadeCount=0;
    const draw=()=>{
      frame++;
      const W=c.width,H=c.height,cx=W/2,cy=H/2;
      ctx.fillStyle="rgba(0,0,0,0.18)"; ctx.fillRect(0,0,W,H);
      const nbg=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.min(W,H)*0.6);
      nbg.addColorStop(0,"rgba(20,0,40,0.15)"); nbg.addColorStop(0.5,"rgba(5,0,15,0.08)"); nbg.addColorStop(1,"rgba(0,0,0,0)");
      ctx.fillStyle=nbg; ctx.fillRect(0,0,W,H);
      [0.18,0.28,0.38].forEach(r=>{const OR=r*Math.min(W,H)*2;ctx.save();ctx.strokeStyle="rgba(255,255,255,0.04)";ctx.lineWidth=1;ctx.setLineDash([4,8]);ctx.beginPath();ctx.ellipse(cx,cy,OR,OR*0.3,0,0,Math.PI*2);ctx.stroke();ctx.restore();});
      if(phase==="orbit"){
        bodies.forEach(b=>{b.angle+=b.orbitSpeed;const OR=b.orbitR*Math.min(W,H)*2;b.x=cx+Math.cos(b.angle)*OR;b.y=cy+Math.sin(b.angle)*OR*0.3;});
        const b0=bodies[0],b1=bodies[1];
        if(b0&&b1&&Math.hypot(b0.x-b1.x,b0.y-b1.y)<b0.r+b1.r+4){
          phase="collide";const cx2=(b0.x+b1.x)/2,cy2=(b0.y+b1.y)/2;
          spawnExplosion(cx2,cy2,150,7,COLORS,1);spawnShockwave(cx2,cy2,"#ffffff");spawnShockwave(cx2,cy2,"#ef4444");spawnFlash(cx2,cy2,"#ffffff");bodies=bodies.slice(2);
        }
        bodies.forEach(b=>{
          const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r*4);g.addColorStop(0,b.color+"88");g.addColorStop(1,b.color+"00");
          ctx.beginPath();ctx.arc(b.x,b.y,b.r*4,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
          ctx.save();ctx.shadowColor=b.color;ctx.shadowBlur=12;ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fillStyle=b.color;ctx.fill();ctx.restore();
          if(b.label){ctx.fillStyle=b.color+"99";ctx.font="8px 'Jost',monospace";ctx.textAlign="center";ctx.fillText(b.label,b.x,b.y-b.r-6);}
          const vDir=b.orbitSpeed>0?1:-1;ctx.strokeStyle=b.color+"50";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x+Math.cos(b.angle+Math.PI/2)*vDir*30,b.y+Math.sin(b.angle+Math.PI/2)*vDir*10);ctx.stroke();
        });
      }
      if(phase==="cascade"){
        cascadeTimer++;
        if(cascadeTimer%90===0&&bodies.length>0&&cascadeCount<6){
          const b=bodies[Math.floor(Math.random()*bodies.length)];
          spawnExplosion(b.x,b.y,60+cascadeCount*20,5,COLORS,0.9);spawnShockwave(b.x,b.y,COLORS[cascadeCount%COLORS.length]);spawnFlash(b.x,b.y,b.color);cascadeCount++;
          bodies=bodies.filter((_,i)=>bodies[i]!==b);
        }
        bodies.forEach(b=>{
          b.angle+=b.orbitSpeed*0.6;const OR=b.orbitR*Math.min(W,H)*2;b.x=cx+Math.cos(b.angle)*OR;b.y=cy+Math.sin(b.angle)*OR*0.3;
          const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r*3);g.addColorStop(0,b.color+"88");g.addColorStop(1,b.color+"00");
          ctx.beginPath();ctx.arc(b.x,b.y,b.r*3,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
          ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fillStyle=b.color;ctx.fill();
        });
        if(cascadeTimer>700){initBodies();cascadeTimer=0;cascadeCount=0;}
      }
      if(phase==="collide"){phase="cascade";cascadeTimer=0;cascadeCount=0;}
      shockwaves=shockwaves.filter(s=>s.life>0);
      shockwaves.forEach(s=>{s.r+=s.speed;s.life=Math.max(0,1-s.r/s.maxR);ctx.save();ctx.globalAlpha=s.life*0.6;ctx.strokeStyle=s.color;ctx.lineWidth=2.5*s.life;ctx.shadowColor=s.color;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.stroke();ctx.restore();ctx.globalAlpha=1;});
      collisionFlashes=collisionFlashes.filter(f=>f.life>0);
      collisionFlashes.forEach(f=>{f.r+=6;f.life-=0.06;const g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r);g.addColorStop(0,`rgba(255,255,255,${f.life*0.9})`);g.addColorStop(0.3,f.color+Math.floor(f.life*200).toString(16).padStart(2,"0"));g.addColorStop(1,"rgba(0,0,0,0)");ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();});
      particles=particles.filter(p=>p.life>0);
      particles.forEach(p=>{
        p.trail.push({x:p.x,y:p.y});if(p.trail.length>8)p.trail.shift();
        if(p.orbiting){p.orbitAngle+=p.orbitSpd;p.orbitRadius+=0.0002;const OR=p.orbitRadius*Math.min(W,H)*2;const nx=cx+Math.cos(p.orbitAngle)*OR,ny=cy+Math.sin(p.orbitAngle)*OR*0.3;p.vx=(nx-p.x)*0.08;p.vy=(ny-p.y)*0.08;}
        p.x+=p.vx;p.y+=p.vy;p.vx*=0.97;p.vy*=0.97;p.life-=p.decay;
        const alpha=Math.max(0,p.life/p.maxLife);
        p.trail.forEach((pt,i)=>{const ta=(i/p.trail.length)*alpha*0.5;ctx.globalAlpha=ta;ctx.beginPath();ctx.arc(pt.x,pt.y,p.r*0.4,0,Math.PI*2);ctx.fillStyle=p.color;ctx.fill();});ctx.globalAlpha=1;
        const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*3);g.addColorStop(0,p.color+Math.floor(alpha*220).toString(16).padStart(2,"0"));g.addColorStop(1,p.color+"00");
        ctx.beginPath();ctx.arc(p.x,p.y,p.r*3,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
        ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();ctx.globalAlpha=1;
      });
      ctx.fillStyle="rgba(200,190,170,0.4)";ctx.font="7px 'Jost',monospace";ctx.textAlign="left";
      ctx.fillText(phase==="orbit"?"TRACKING OBJECTS...":phase==="cascade"?`CASCADE EVENT — ${cascadeCount} COLLISIONS`:"COLLISION DETECTED",14,H-14);
      ctx.textAlign="right";ctx.fillStyle="rgba(255,255,255,0.2)";ctx.fillText(`DEBRIS: ${particles.length}`,W-14,H-14);
      raf=requestAnimationFrame(draw);
    };
    draw();
    return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);};
  },[]);
  return <canvas ref={ref} style={{width:"100%",height:"100%",display:"block"}}/>;
}

/* ─── CANVAS: Debris Cloud ───────────────────────────────────── */
function DebrisCloud() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); let raf;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener("resize", resize);
    const COLORS = ["#ef4444","#f97316","#e8d5b7","#9ca3af","#60a5fa","#ffffff","#a78bfa","#34d399"];
    const particles = Array.from({ length: 900 }, () => ({
      x:Math.random(),y:Math.random(),vx:(Math.random()-0.5)*0.3,vy:(Math.random()-0.5)*0.15,
      r:Math.random()*2.2+0.2,color:COLORS[Math.floor(Math.random()*COLORS.length)],
      t:Math.random()*Math.PI*2,s:Math.random()*0.015+0.003,
      orbitAngle:Math.random()*Math.PI*2,orbitSpeed:(Math.random()-0.5)*0.003,
      orbitCX:0.2+Math.random()*0.6,orbitCY:0.2+Math.random()*0.6,
      orbitRX:0.05+Math.random()*0.35,orbitRY:0.02+Math.random()*0.12,
      trail:[],trailMax:Math.floor(Math.random()*8)+3,glowSize:Math.random()*4+1.5,
    }));
    const nebulae = Array.from({length:8},()=>({x:Math.random(),y:Math.random(),r:0.08+Math.random()*0.18,color:COLORS[Math.floor(Math.random()*COLORS.length)],t:Math.random()*Math.PI*2,s:Math.random()*0.003+0.001}));
    const draw = () => {
      const W=c.width,H=c.height;
      ctx.clearRect(0,0,W,H);
      const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,"rgba(2,4,20,0.95)");bg.addColorStop(0.5,"rgba(4,2,18,0.9)");bg.addColorStop(1,"rgba(1,3,15,0.95)");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
      nebulae.forEach(n=>{n.t+=n.s;const nx=n.x*W,ny=n.y*H,nr=n.r*Math.min(W,H),pulse=0.7+Math.sin(n.t)*0.3;const g=ctx.createRadialGradient(nx,ny,0,nx,ny,nr*pulse);g.addColorStop(0,n.color+"0a");g.addColorStop(0.4,n.color+"05");g.addColorStop(1,"rgba(0,0,0,0)");ctx.beginPath();ctx.arc(nx,ny,nr*pulse,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();});
      [[0.15,0.5,"#ef444408"],[0.5,0.4,"#60a5fa06"],[0.82,0.6,"#f9731606"]].forEach(([fx,fy,col])=>{const hg=ctx.createRadialGradient(W*fx,H*fy,0,W*fx,H*fy,W*0.3);hg.addColorStop(0,col);hg.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=hg;ctx.fillRect(0,0,W,H);});
      particles.forEach(p=>{
        p.t+=p.s;p.orbitAngle+=p.orbitSpeed;
        const targetX=p.orbitCX+Math.cos(p.orbitAngle)*p.orbitRX,targetY=p.orbitCY+Math.sin(p.orbitAngle)*p.orbitRY;
        p.x+=(targetX-p.x)*0.008+p.vx*0.002;p.y+=(targetY-p.y)*0.008+p.vy*0.002;
        if(p.x<-0.05)p.x=1.05;if(p.x>1.05)p.x=-0.05;if(p.y<-0.05)p.y=1.05;if(p.y>1.05)p.y=-0.05;
        const px=p.x*W,py=p.y*H;
        p.trail.push({x:px,y:py});if(p.trail.length>p.trailMax)p.trail.shift();
        p.trail.forEach((pt,i)=>{const ta=(i/p.trail.length)*0.25*(0.4+Math.sin(p.t)*0.2);ctx.globalAlpha=Math.max(0,ta);ctx.beginPath();ctx.arc(pt.x,pt.y,p.r*0.35,0,Math.PI*2);ctx.fillStyle=p.color;ctx.fill();});ctx.globalAlpha=1;
        const op=Math.max(0,0.25+Math.sin(p.t)*0.35);
        const g2=ctx.createRadialGradient(px,py,0,px,py,p.glowSize*3);g2.addColorStop(0,p.color+Math.floor(op*80).toString(16).padStart(2,"0"));g2.addColorStop(0.5,p.color+Math.floor(op*30).toString(16).padStart(2,"0"));g2.addColorStop(1,"rgba(0,0,0,0)");ctx.beginPath();ctx.arc(px,py,p.glowSize*3,0,Math.PI*2);ctx.fillStyle=g2;ctx.fill();
        const g=ctx.createRadialGradient(px,py,0,px,py,p.r*2);g.addColorStop(0,p.color+Math.floor(op*180).toString(16).padStart(2,"0"));g.addColorStop(1,p.color+"00");ctx.beginPath();ctx.arc(px,py,p.r*2,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
        ctx.globalAlpha=op;ctx.beginPath();ctx.arc(px,py,p.r*0.55,0,Math.PI*2);ctx.fillStyle=p.r>1.5?"#ffffff":p.color;ctx.fill();ctx.globalAlpha=1;
      });
      raf=requestAnimationFrame(draw);
    };
    draw();
    return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);};
  },[]);
  return <canvas ref={ref} style={{position:"absolute",inset:0,width:"100%",height:"100%",display:"block"}}/>;
}

/* ─── CANVAS: Radar ──────────────────────────────────────────── */
function RadarCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); let raf, angle = 0;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener("resize", resize);

    const blips = Array.from({length:14},()=>({a:Math.random()*Math.PI*2,r:0.2+Math.random()*0.65,alpha:0,fadeAt:-1,size:2+Math.random()*3}));

    const draw = () => {
      const W=c.width,H=c.height,cx=W/2,cy=H/2,R=Math.min(W,H)*0.42;

      ctx.clearRect(0,0,W,H);

      const bg=ctx.createRadialGradient(cx,cy,0,cx,cy,R*1.3);
      bg.addColorStop(0,"rgba(255,255,255,0.03)");
      bg.addColorStop(1,"rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(cx,cy,R*1.3,0,Math.PI*2); ctx.fillStyle=bg; ctx.fill();

      [0.25,0.5,0.75,1].forEach(f=>{ctx.beginPath();ctx.arc(cx,cy,R*f,0,Math.PI*2);ctx.strokeStyle=`rgba(255,255,255,${0.03+f*0.03})`;ctx.lineWidth=1;ctx.stroke();});

      for(let i=0;i<8;i++){ctx.save();ctx.translate(cx,cy);ctx.rotate(i*Math.PI/4);ctx.strokeStyle="rgba(255,255,255,0.035)";ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(-R,0);ctx.lineTo(R,0);ctx.stroke();ctx.restore();}

      for(let i=0;i<90;i++){const a=angle-(i*Math.PI/180),op=(1-i/90)*0.16;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,R,a,a+Math.PI/180);ctx.fillStyle=`rgba(255,255,255,${op})`;ctx.fill();}

      ctx.save();ctx.shadowColor="rgba(255,255,255,0.35)";ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(angle)*R,cy+Math.sin(angle)*R);ctx.strokeStyle="rgba(255,255,255,0.45)";ctx.lineWidth=1.2;ctx.stroke();ctx.restore();

      blips.forEach(b=>{
        const diff=((angle-b.a)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
        if(diff<0.06){b.fadeAt=Date.now();b.alpha=1;}
        if(b.fadeAt>0)b.alpha=Math.max(0,1-(Date.now()-b.fadeAt)/2200);

        if(b.alpha>0){
          const bx=cx+Math.cos(b.a)*b.r*R,by=cy+Math.sin(b.a)*b.r*R;
          ctx.globalAlpha=b.alpha;

          ctx.save();
          ctx.shadowColor="rgba(255,255,255,0.45)";
          ctx.shadowBlur=16;

          const g=ctx.createRadialGradient(bx,by,0,bx,by,b.size*4);
          g.addColorStop(0,"rgba(255,255,255,0.9)");
          g.addColorStop(1,"rgba(255,255,255,0)");

          ctx.beginPath();ctx.arc(bx,by,b.size*4,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
          ctx.beginPath();ctx.arc(bx,by,b.size,0,Math.PI*2);ctx.fillStyle="rgba(255,255,255,0.75)";ctx.fill();

          ctx.restore();
          ctx.globalAlpha=1;
        }
      });

      ctx.save();ctx.shadowColor="rgba(255,255,255,0.5)";ctx.shadowBlur=14;ctx.beginPath();ctx.arc(cx,cy,4,0,Math.PI*2);ctx.fillStyle="rgba(255,255,255,0.75)";ctx.fill();ctx.restore();

      ctx.fillStyle="rgba(255,255,255,0.18)";
      ctx.font="300 9px 'Jost', sans-serif";
      ctx.textAlign="center";
      ctx.fillText("CONJUNCTION DETECTION",cx,H-14);

      angle+=0.018;
      raf=requestAnimationFrame(draw);
    };

    draw();
    return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);};
  },[]);

  return <canvas ref={ref} style={{width:"100%",height:"100%",display:"block"}}/>;
}

/* ─── HOOKS ──────────────────────────────────────────────────── */
function useCounter(target,duration=2000,started=false){
  const [val,setVal]=useState(0);
  useEffect(()=>{
    if(!started)return;let start=null;
    const step=(ts)=>{if(!start)start=ts;const p=Math.min((ts-start)/duration,1),eased=1-Math.pow(1-p,3);setVal(Math.floor(eased*target));if(p<1)requestAnimationFrame(step);};
    requestAnimationFrame(step);
  },[target,duration,started]);
  return val;
}
function useInView(threshold=0.1){
  const ref=useRef(null);const[inView,setInView]=useState(false);
  useEffect(()=>{const el=ref.current;if(!el)return;const obs=new IntersectionObserver(([e])=>{if(e.isIntersecting){setInView(true);obs.disconnect();}},{threshold});obs.observe(el);return()=>obs.disconnect();},[threshold]);
  return [ref,inView];
}

/* ─── COMPONENTS ─────────────────────────────────────────────── */
function StatCard({value,suffix="",label,sub,color,delay=0}){
  const[ref,inView]=useInView(0.2);const num=useCounter(value,2200,inView);
  return(
    <div ref={ref} style={{opacity:inView?1:0,transform:inView?"translateY(0) scale(1)":"translateY(30px) scale(0.95)",transition:`all 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}s`,background:"linear-gradient(135deg,rgba(255,255,255,0.03) 0%,rgba(255,255,255,0.01) 100%)",border:`1px solid rgba(255,255,255,0.08)`,borderRadius:4,padding:"32px 24px",textAlign:"center",backdropFilter:"blur(20px)",cursor:"default",position:"relative",overflow:"hidden"}}
    onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-6px) scale(1.02)";e.currentTarget.style.borderColor="rgba(255,255,255,0.15)";}}
    onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0) scale(1)";e.currentTarget.style.borderColor="rgba(255,255,255,0.08)";}}>
      <div style={{fontSize:"clamp(32px,4vw,52px)",fontWeight:400,color:"rgba(255,255,255,0.9)",marginBottom:8,letterSpacing:"-0.03em",lineHeight:1,fontFamily:"'Cormorant Garamond',serif"}}>{num.toLocaleString()}{suffix}</div>
      <div style={{fontSize:10,color:"rgba(255,255,255,0.45)",fontWeight:400,letterSpacing:"0.18em",marginBottom:6,fontFamily:"'Jost',sans-serif",textTransform:"uppercase"}}>{label}</div>
      <div style={{fontSize:10,color:"rgba(255,255,255,0.2)",fontFamily:"'Jost',sans-serif",lineHeight:1.5,fontWeight:300}}>{sub}</div>
    </div>
  );
}

function Reveal({children,delay=0,direction="up",className=""}){
  const[ref,inView]=useInView(0.08);
  const transforms={up:"translateY(50px)",down:"translateY(-50px)",left:"translateX(-50px)",right:"translateX(50px)",scale:"scale(0.9)"};
  return(
    <div ref={ref} className={className} style={{opacity:inView?1:0,transform:inView?"none":(transforms[direction]||transforms.up),transition:`opacity 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}s, transform 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}s`}}>
      {children}
    </div>
  );
}

/* ─── LABEL helper ───────────────────────────────────────────── */
const Label = ({ children, color = "rgba(255,255,255,0.35)" }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
    <div style={{ width: 32, height: 1, background: `linear-gradient(to right, transparent, ${color})` }} />
    <span style={{ fontFamily: "'Jost',sans-serif", color, fontSize: 9, letterSpacing: "0.3em", fontWeight: 400, textTransform: "uppercase" }}>{children}</span>
    <div style={{ width: 32, height: 1, background: `linear-gradient(to left, transparent, ${color})` }} />
  </div>
);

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
    const onMouse  = (e) => { setMouseX(e.clientX / window.innerWidth); setMouseY(e.clientY / window.innerHeight); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onMouse, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("mousemove", onMouse); };
  }, []);

  return (
    <div style={{ backgroundColor: "#000", color: "#fff", fontFamily: "'Jost','Inter',sans-serif", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500&family=Jost:wght@200;300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }

        @keyframes heroFadeUp { from{opacity:0;transform:translateY(40px);}to{opacity:1;transform:translateY(0);} }
        @keyframes glowPulse  { 0%,100%{opacity:0.85;}50%{opacity:1;} }
        @keyframes float      { 0%,100%{transform:translateY(0);}50%{transform:translateY(-12px);} }
        @keyframes ripple     { 0%{transform:scale(1);opacity:0.4;}100%{transform:scale(2.5);opacity:0;} }
        @keyframes badgePulse { 0%,100%{opacity:0.5;}50%{opacity:1;} }
        @keyframes urgentPulse{ 0%,100%{opacity:0.7;}50%{opacity:0.3;} }
        @keyframes ticker     { 0%{transform:translateX(0);}100%{transform:translateX(-50%);} }

        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 2px; }

        .glass-card {
          background: linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0) 100%);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 4px;
          backdrop-filter: blur(10px);
        }

        @media (max-width: 768px) {
          .two-col  { grid-template-columns: 1fr !important; gap: 32px !important; }
          .four-col { grid-template-columns: 1fr 1fr !important; }
          .nav-ctas { display: none !important; }
        }
      `}</style>

      {/* ── NAVBAR — transparent, minimal, no buttons ── */}
      <nav style={{
        position:      "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
        background:    scrollY > 60 ? "rgba(0,0,0,0.88)" : "transparent",
        backdropFilter:scrollY > 60 ? "blur(20px)" : "none",
        borderBottom:  scrollY > 60 ? "1px solid rgba(255,255,255,0.06)" : "none",
        transition:    "all 0.4s ease",
        padding:       "20px 52px",
        display:       "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        {/* Logo */}
        <div onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
          <span style={{ color: "rgba(255,255,255,0.55)", fontWeight: 300, fontSize: 11, letterSpacing: "0.22em", fontFamily: "'Jost',sans-serif", textTransform: "uppercase" }}
            onMouseEnter={e => e.target.style.color = "rgba(255,255,255,0.9)"}
            onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.55)"}>
            Space Debris Tracker
          </span>
        </div>

        {/* Nav links — text only, no buttons */}
        <div className="nav-ctas" style={{ display: "flex", gap: 40, alignItems: "center" }}>
          {[
            { label: "Monitoring", path: "/awareness/monitoring" },
            { label: "Debris Map", path: "/awareness/debris"     },
            { label: "Risk Center",path: "/awareness/risk"       },
            { label: "Tracker",    path: "/tracking"             },
          ].map((item, i) => (
            <span key={i} onClick={() => navigate(item.path)}
              style={{ color: "rgba(255,255,255,0.45)", fontSize: 11, letterSpacing: "0.18em", fontWeight: 300, cursor: "pointer", transition: "color 0.2s", fontFamily: "'Jost',sans-serif", textTransform: "uppercase", whiteSpace: "nowrap" }}
              onMouseEnter={e => e.target.style.color = "rgba(255,255,255,0.9)"}
              onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.45)"}>
              {item.label}
            </span>
          ))}
        </div>
      </nav>

      {/* LIVE TICKER */}
      <div style={{ position: "fixed", top: 58, left: 0, right: 0, zIndex: 999, background: "rgba(200,50,50,0.08)", borderBottom: "1px solid rgba(255,255,255,0.05)", backdropFilter: "blur(10px)", padding: "6px 0", overflow: "hidden" }}>
        <div style={{ display: "flex", animation: "ticker 28s linear infinite", whiteSpace: "nowrap", width: "max-content" }}>
          {[...Array(2)].map((_, rep) => (
            <span key={rep} style={{ display: "inline-flex", alignItems: "center" }}>
              {["28,000+ TRACKED DEBRIS OBJECTS IN ORBIT RIGHT NOW","COLLISION RISK INCREASING ANNUALLY"," KESSLER SYNDROME COULD PERMANENTLY DENY ORBITAL ACCESS"," ISS PERFORMS 30+ AVOIDANCE MANEUVERS PER YEAR","LAST MAJOR COLLISION: COSMOS-2251 × IRIDIUM-33 (2009)"," LEO CONGESTION GROWING WITH MEGACONSTELLATIONS"].map((msg, i) => (
                <span key={i} style={{ fontFamily: "'Jost',sans-serif", fontSize: 9, color: "rgba(255,255,255,0.35)", letterSpacing: "0.15em", padding: "0 48px", fontWeight: 300 }}>{msg}</span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ── SECTION 1: HERO ── */}
      <section style={{ position: "relative", height: "100vh", minHeight: 700, overflow: "hidden", display: "flex", alignItems: "center" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img src="https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1920&q=80" alt="Earth from space"
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.35, filter: "blur(1px)" }}
            onError={e => e.target.style.display = "none"} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,rgba(0,0,0,0.9) 0%,rgba(0,5,20,0.7) 50%,rgba(0,0,0,0.85) 100%)" }} />
        </div>

        <HeroCanvas mouseX={mouseX} mouseY={mouseY} />

        <div style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none", backgroundImage: "repeating-linear-gradient(0deg,rgba(0,0,0,0.015) 0px,rgba(0,0,0,0.015) 1px,transparent 1px,transparent 3px)", backgroundSize: "100% 3px" }} />
        <div style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%,transparent 50%,rgba(0,0,0,0.4) 100%)" }} />

        <div style={{ position: "relative", zIndex: 10, padding: "0 48px 0 72px", maxWidth: 700 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, animation: heroLoaded ? "heroFadeUp 0.5s ease both" : "none" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 28, height: 1, background: "rgba(255,255,255,0.25)" }} />
              <span style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.4)", fontSize: 9, fontWeight: 300, letterSpacing: "0.3em", textTransform: "uppercase" }}>Awareness Module</span>
              <div style={{ width: 28, height: 1, background: "rgba(255,255,255,0.25)" }} />
            </div>
          </div>

          <h1 style={{ fontSize: "clamp(38px,5.5vw,80px)", fontWeight: 300, lineHeight: 1.04, letterSpacing: "-0.02em", marginBottom: 28, animation: heroLoaded ? "heroFadeUp 0.7s ease 0.2s both" : "none", fontFamily: "'Cormorant Garamond',serif", color: "#fff" }}>
            Understanding<br />Earth's Orbital<br />
            <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.72)", fontWeight: 300 }}>
              Environment
            </em>
          </h1>

          <p style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.5)", fontSize: 15, lineHeight: 1.85, maxWidth: 500, marginBottom: 12, animation: heroLoaded ? "heroFadeUp 0.7s ease 0.35s both" : "none", fontWeight: 300 }}>
            Over <strong style={{ color: "rgba(255,255,255,0.85)", fontWeight: 400 }}>28,000 tracked objects</strong> orbit Earth at speeds up to <strong style={{ color: "rgba(255,255,255,0.85)", fontWeight: 400 }}>28,000 km/h</strong>. One collision can trigger an unstoppable cascade.
          </p>
          <p style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.2)", fontSize: 10, marginBottom: 52, animation: heroLoaded ? "heroFadeUp 0.7s ease 0.4s both" : "none", letterSpacing: "0.08em", fontWeight: 300 }}>
            Source: NASA Orbital Debris Program Office · ESA Space Debris Office
          </p>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: "absolute", bottom: 36, left: "50%", transform: "translateX(-50%)", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, animation: heroLoaded ? "heroFadeUp 0.7s ease 1s both" : "none" }}>
          <span style={{ color: "rgba(255,255,255,0.2)", fontSize: 8, letterSpacing: "0.3em", fontFamily: "'Jost',sans-serif", textTransform: "uppercase" }}>Scroll to Explore</span>
          <div style={{ width: 24, height: 38, border: "1px solid rgba(255,255,255,0.15)", borderRadius: 12, display: "flex", justifyContent: "center", paddingTop: 6 }}>
            <div style={{ width: 4, height: 8, background: "rgba(255,255,255,0.4)", borderRadius: 2, animation: "float 1.5s ease infinite" }} />
          </div>
        </div>
      </section>

      {/* ── SECTION 2: SCALE ── */}
      <section style={{ padding: "120px 72px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img src="https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=1920&q=60" alt="Space"
            style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%) scale(1.25)", height: "119%", width: "auto", opacity: 0.12, pointerEvents: "none" }}
            onError={e => e.target.style.display = "none"} />
        </div>
        <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 72 }}>
              <Label>By the Numbers</Label>
              <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(28px,4vw,56px)", fontWeight: 300, letterSpacing: "-0.02em", color: "#fff" }}>
                The Scale of the <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.65)" }}>Problem</em>
              </h2>
              <p style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.2)", fontSize: 11, marginTop: 12, letterSpacing: "0.08em", fontWeight: 300 }}>
                Real-world estimates — NASA ODPO, ESA Space Debris Office, Space-Track.org
              </p>
            </div>
          </Reveal>

          <div className="four-col" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
            <StatCard value={28804} label="Tracked Objects"   sub="Objects > 10cm · Space-Track" delay={0} />
            <StatCard value={500} suffix="K+" label="Untracked Objects" sub="Objects 1–10cm · estimated" delay={0.1} />
            <StatCard value={130} suffix="M+" label="Debris Particles"  sub="Objects < 1cm · increasing" delay={0.2} />
            <StatCard value={28000} suffix="+" label="km/h Max Speed"  sub="Average orbital velocity" delay={0.3} />
          </div>

          <Reveal delay={0.4}>
            <div style={{ display: "flex", justifyContent: "center", gap: 32, marginTop: 40, flexWrap: "wrap" }}>
              {["NASA Orbital Debris Program Office","ESA Space Debris Office","Space-Track.org"].map((src, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 3, height: 3, borderRadius: "50%", background: "rgba(255,255,255,0.2)" }} />
                  <span style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.2)", fontSize: 10, fontWeight: 300 }}>{src}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* REALITY CHECK DIVIDER */}
      <div style={{ padding: "0 72px", position: "relative" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", borderTop: "1px solid rgba(255,255,255,0.06)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "28px 0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 40, flexWrap: "wrap" }}>
            {[
              { text: <>The ISS has performed <strong style={{ color: "rgba(255,255,255,0.8)", fontWeight: 500 }}>over 30 debris avoidance maneuvers</strong> since 1999</> },
              { text: <>The 2009 Iridium–Cosmos collision created <strong style={{ color: "rgba(255,255,255,0.8)", fontWeight: 500 }}>2,300+ trackable fragments</strong></> },
              { text: <>China's 2007 ASAT test created <strong style={{ color: "rgba(255,255,255,0.8)", fontWeight: 500 }}>3,000+ pieces</strong> still in orbit</> },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(255,255,255,0.2)", flexShrink: 0, animation: `urgentPulse 2s ease ${i * 0.5}s infinite` }} />
                <span style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.42)", fontSize: 13, fontWeight: 300 }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

            {/* ── SECTION 3: KESSLER ── */}
      <section style={{ position: "relative", overflow: "hidden", padding: "160px 72px", borderTop: "1px solid rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>

        {/* Background */}
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img
            src="https://images.unsplash.com/photo-1457364559154-aa2644600ebb?w=1920&q=60"
            alt="Satellite"
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.04, filter: "grayscale(100%)" }}
            onError={e => e.target.style.display = "none"}
          />

          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,rgba(0,0,0,0.96) 0%,rgba(0,0,0,0.72) 50%,rgba(0,0,0,0.96) 100%)" }} />

          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 900, height: 900, background: "radial-gradient(circle,rgba(255,255,255,0.025) 0%,transparent 70%)", borderRadius: "50%" }} />
        </div>

        <div style={{ maxWidth: 1380, margin: "0 auto", position: "relative", zIndex: 1 }}>

          {/* Heading */}
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 90 }}>

              <div style={{ width: 34, height: 1, background: "rgba(255,255,255,0.16)", margin: "0 auto 24px" }} />

              <p style={{ color: "rgba(255,255,255,0.28)", fontSize: 9, letterSpacing: "0.34em", marginBottom: 22, textTransform: "uppercase", fontWeight: 300, fontFamily: "'Jost',sans-serif" }}>
                Critical Threat
              </p>

              <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(54px,6vw,96px)", fontWeight: 300, lineHeight: 0.95, letterSpacing: "-0.04em", color: "#fff", marginBottom: 26 }}>
                The Kessler
                <br />
                <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.5)", fontWeight: 300 }}>
                  Syndrome
                </em>
              </h2>

              <p style={{ maxWidth: 760, margin: "0 auto", color: "rgba(255,255,255,0.38)", fontSize: 15, lineHeight: 2, fontWeight: 300, fontFamily: "'Jost',sans-serif" }}>
                First theorized by NASA scientist Donald J. Kessler in 1978 — a catastrophic chain reaction where debris generates more debris, potentially making entire orbital zones unusable for centuries.
              </p>

              <p style={{ marginTop: 18, color: "rgba(255,255,255,0.14)", fontSize: 10, letterSpacing: "0.08em", fontWeight: 300, fontFamily: "'Jost',sans-serif", textTransform: "uppercase" }}>
                Collision Frequency of Artificial Satellites · 1978
              </p>

            </div>
          </Reveal>

          {/* Content */}
          <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1.08fr 0.92fr", gap: 72, alignItems: "center" }}>

            {/* Simulation */}
            <Reveal delay={0.1}>
              <div style={{ height: 560, position: "relative", border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.015)", overflow: "hidden", backdropFilter: "blur(10px)" }}>

                <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at center,rgba(255,255,255,0.03) 0%,transparent 70%)", pointerEvents: "none", zIndex: 1 }} />

                <KesslerCanvas />

                <div style={{ position: "absolute", top: 18, left: 20, zIndex: 5, display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "rgba(255,255,255,0.5)", boxShadow: "0 0 18px rgba(255,255,255,0.35)", animation: "badgePulse 1.5s ease infinite" }} />
                  <span style={{ color: "rgba(255,255,255,0.24)", fontSize: 9, letterSpacing: "0.24em", textTransform: "uppercase", fontWeight: 300, fontFamily: "'Jost',sans-serif" }}>
                    Live Simulation
                  </span>
                </div>

              </div>
            </Reveal>

            {/* Steps */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

              {[
                { title: "Initial Collision", desc: "Two high-velocity objects collide in orbit creating thousands of new fragments instantly." },
                { title: "Debris Multiplies", desc: "Every fragment becomes another projectile capable of damaging operational satellites." },
                { title: "Cascade Begins", desc: "Collisions continue exponentially increasing the density of orbital debris fields." },
                { title: "Orbital Denial", desc: "Entire orbital pathways eventually become unsafe for future missions and spacecraft." },
              ].map((s, i) => (

                <Reveal key={i} delay={i * 0.1}>

                  <div
                    style={{
                      position: "relative",
                      padding: "28px 34px",
                      border: "1px solid rgba(255,255,255,0.06)",
                      background: "rgba(255,255,255,0.012)",
                      overflow: "hidden",
                      transition: "all 0.45s ease",
                      backdropFilter: "blur(6px)"
                    }}

                    onMouseEnter={e => {
                      e.currentTarget.style.transform = "translateX(10px)";
                      e.currentTarget.style.background = "rgba(255,255,255,0.025)";
                      e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)";
                    }}

                    onMouseLeave={e => {
                      e.currentTarget.style.transform = "translateX(0)";
                      e.currentTarget.style.background = "rgba(255,255,255,0.012)";
                      e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
                    }}
                  >

                    {/* Glow */}
                    <div style={{ position: "absolute", top: -120, right: -120, width: 240, height: 240, background: "radial-gradient(circle,rgba(255,255,255,0.04) 0%,transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />

                    {/* Minus */}
                    <div style={{ width: 22, height: 1, background: "rgba(255,255,255,0.18)", marginBottom: 18 }} />

                    <h3 style={{ color: "rgba(255,255,255,0.88)", fontSize: 18, marginBottom: 12, fontWeight: 300, letterSpacing: "-0.01em", fontFamily: "'Cormorant Garamond',serif" }}>
                      {s.title}
                    </h3>

                    <p style={{ color: "rgba(255,255,255,0.34)", fontSize: 13, lineHeight: 2, fontWeight: 300, fontFamily: "'Jost',sans-serif" }}>
                      {s.desc}
                    </p>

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
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.18 }}
            onError={e => e.target.style.display = "none"} />
        </div>
        <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 72 }}>
              <Label>Orbital Zones</Label>
              <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(28px,4vw,56px)", fontWeight: 300, letterSpacing: "-0.02em", color: "#fff" }}>
                Where Debris <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.55)" }}>Accumulates</em>
              </h2>
              <p style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.2)", fontSize: 11, marginTop: 12, fontWeight: 300 }}>
                ESA MASTER model · NASA ORDEM 3.1 · continuously updated
              </p>
            </div>
          </Reveal>

          <div className="four-col" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
            {[
              { name: "LEO", range: "160–2,000 km",   objects: "26,500+", risk: "Critical", desc: "Most congested — ISS, Starlink, Earth observation. Home to 85% of all tracked debris.", pct: 100 },
              { name: "MEO", range: "2,000–35,786 km", objects: "4,200+",  risk: "High",     desc: "GPS, navigation and communication satellite orbits. Growing rapidly.", pct: 65 },
              { name: "GEO", range: "35,786 km",       objects: "2,800+",  risk: "Medium",   desc: "Geostationary — weather and broadcast satellites in fixed positions.", pct: 45 },
              { name: "HEO", range: "35,786 km+",      objects: "1,392+",  risk: "Low",      desc: "Highly elliptical orbits used for specialized missions and research.", pct: 25 },
            ].map((o, i) => (
              <Reveal key={i} delay={i * 0.1} direction="scale">
                <div className="glass-card" style={{ padding: "28px 22px", transition: "all 0.35s", height: "100%" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-8px)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)"; e.currentTarget.style.boxShadow = "0 20px 60px rgba(0,0,0,0.4)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                    <div style={{ fontSize: 32, fontWeight: 300, color: "rgba(255,255,255,0.9)", fontFamily: "'Cormorant Garamond',serif" }}>{o.name}</div>
                    <span style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)", border: "1px solid rgba(255,255,255,0.1)", fontSize: 8, fontWeight: 400, padding: "3px 8px", borderRadius: 2, fontFamily: "'Jost',sans-serif", letterSpacing: "0.1em", textTransform: "uppercase" }}>{o.risk}</span>
                  </div>
                  <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", marginBottom: 8, letterSpacing: "0.08em", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{o.range}</div>
                  <div style={{ fontSize: 26, fontWeight: 400, color: "rgba(255,255,255,0.85)", marginBottom: 12, fontFamily: "'Cormorant Garamond',serif" }}>{o.objects}</div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", lineHeight: 1.65, marginBottom: 16, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{o.desc}</div>
                  <div style={{ height: 1, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                    <div style={{ height: "100%", background: "rgba(255,255,255,0.25)", width: `${o.pct}%` }} />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 5: DEBRIS CLOUD ── */}
      <section style={{ padding: "120px 0", position: "relative", overflow: "hidden", minHeight: 700 }}>
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <DebrisCloud />
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "35%", background: "linear-gradient(to right,rgba(0,0,0,0.92),rgba(0,0,0,0))", zIndex: 1, pointerEvents: "none" }} />
          <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "35%", background: "linear-gradient(to left,rgba(0,0,0,0.92),rgba(0,0,0,0))", zIndex: 1, pointerEvents: "none" }} />
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "15%", background: "linear-gradient(to bottom,#000,transparent)", zIndex: 1, pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "15%", background: "linear-gradient(to top,#000,transparent)", zIndex: 1, pointerEvents: "none" }} />
        </div>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 72px", position: "relative", zIndex: 2 }}>
          <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
            <div>
              <Reveal>
                <Label>Debris Intelligence</Label>
                <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(28px,4vw,52px)", fontWeight: 300, lineHeight: 1.1, marginBottom: 20, letterSpacing: "-0.02em", color: "#fff" }}>
                  Visualizing the<br /><em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.65)" }}>Debris Cloud</em>
                </h2>
                <p style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.45)", fontSize: 14, lineHeight: 1.85, marginBottom: 36, fontWeight: 300 }}>
                  Each particle represents real orbital debris. A 1cm fragment at orbital speed carries the kinetic energy of a hand grenade — untrackable but lethal to any satellite on impact.
                </p>
              </Reveal>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { label: "Objects > 10cm", value: "28,804",   note: "Tracked by radar · Space-Track.org" },
                  { label: "Objects 1–10cm", value: "~500,000", note: "Estimated · untrackable by current radar" },
                  { label: "Objects < 1cm",  value: "~130M",    note: "Microscopic · invisible but dangerous" },
                ].map((item, i) => (
                  <Reveal key={i} delay={i * 0.1}>
                    <div className="glass-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", transition: "all 0.3s" }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; e.currentTarget.style.transform = "translateX(6px)"; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.transform = "translateX(0)"; }}>
                      <div>
                        <div style={{ fontFamily: "'Jost',sans-serif", fontSize: 13, color: "rgba(255,255,255,0.7)", marginBottom: 3, fontWeight: 400 }}>{item.label}</div>
                        <div style={{ fontFamily: "'Jost',sans-serif", fontSize: 10, color: "rgba(255,255,255,0.2)", fontWeight: 300 }}>{item.note}</div>
                      </div>
                      <div style={{ fontSize: 20, fontWeight: 400, color: "rgba(255,255,255,0.85)", fontFamily: "'Cormorant Garamond',serif" }}>{item.value}</div>
                    </div>
                  </Reveal>
                ))}
              </div>
              <Reveal delay={0.3}>
                <button onClick={() => navigate("/awareness/debris")}
                  style={{ marginTop: 28, background: "transparent", backdropFilter: "blur(20px)", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 2, padding: "12px 28px", fontSize: 10, fontWeight: 400, letterSpacing: "0.18em", cursor: "pointer", fontFamily: "'Jost',sans-serif", textTransform: "uppercase", transition: "all 0.25s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "rgba(255,255,255,0.85)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.5)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; }}>
                  View Full Debris Map →
                </button>
              </Reveal>
            </div>

            <Reveal direction="right">
              <div style={{ display: "flex", flexDirection: "column", gap: 18, padding: "32px", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(24px)", borderRadius: 4, border: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <div style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(255,255,255,0.25)", animation: "badgePulse 1.5s ease infinite" }} />
                  <span style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.2)", fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase", fontWeight: 300 }}>900 Particles · Representative Sample</span>
                </div>
                {[
                  { label: "LEO Density",        value: "High",   bar: 95 },
                  { label: "MEO Density",         value: "Medium", bar: 55 },
                  { label: "GEO Density",         value: "Medium", bar: 45 },
                  { label: "Collision Frequency", value: "1/Week", bar: 70 },
                  { label: "Growth Rate",         value: "+3%/yr", bar: 60 },
                ].map((row, i) => (
                  <div key={i}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.35)", fontSize: 11, fontWeight: 300 }}>{row.label}</span>
                      <span style={{ fontFamily: "'Cormorant Garamond',serif", color: "rgba(255,255,255,0.65)", fontSize: 13, fontWeight: 400 }}>{row.value}</span>
                    </div>
                    <div style={{ height: 1, background: "rgba(255,255,255,0.06)" }}>
                      <div style={{ height: "100%", width: `${row.bar}%`, background: "rgba(255,255,255,0.2)" }} />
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
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>
            <Reveal direction="left">
              <div style={{ height: 440, borderRadius: 4, overflow: "hidden", position: "relative", background: "rgba(0,10,5,0.8)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <RadarCanvas />
              </div>
            </Reveal>

            <div>
              <Reveal>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 26 }}>
                  <div style={{ width: 38, height: 1, background: "rgba(255,255,255,0.14)" }} />
                  <span style={{ color: "rgba(255,255,255,0.42)", fontSize: 9, letterSpacing: "0.32em", textTransform: "uppercase", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>
                    AI Detection
                  </span>
                  <div style={{ width: 38, height: 1, background: "rgba(255,255,255,0.14)" }} />
                </div>

                <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(52px,6vw,92px)", fontWeight: 300, lineHeight: 0.95, letterSpacing: "-0.04em", marginBottom: 30, color: "#fff" }}>
                  ML-Powered
                  <br />
                  <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.78)", fontWeight: 300 }}>
                    Conjunction
                  </em>
                  <br />
                  Detection
                </h2>

                <p style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.34)", fontSize: 17, lineHeight: 2, maxWidth: 760, fontWeight: 300 }}>
                  Our Logistic Regression model processes 16 orbital parameters to predict collision probability — trained on 162,634 real conjunction events from Space-Track.
                </p>
              </Reveal>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 28 }}>
                {[
                  { label: "ROC-AUC Score",     value: "99.5%"   },
                  { label: "Detection Accuracy", value: "97.16%"  },
                  { label: "Training Events",    value: "162,634" },
                  { label: "Input Features",     value: "16"      },
                ].map((s, i) => (
                  <Reveal key={i} delay={i * 0.08}>
                    <div className="glass-card" style={{ padding: "16px 18px", textAlign: "center", transition: "all 0.3s" }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; e.currentTarget.style.transform = "scale(1.03)"; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.transform = "scale(1)"; }}>
                      <div style={{ fontSize: 22, fontWeight: 400, color: "rgba(255,255,255,0.85)", marginBottom: 4, fontFamily: "'Cormorant Garamond',serif" }}>{s.value}</div>
                      <div style={{ fontSize: 9, color: "rgba(255,255,255,0.25)", letterSpacing: "0.1em", fontFamily: "'Jost',sans-serif", textTransform: "uppercase", fontWeight: 300 }}>{s.label}</div>
                    </div>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={0.3}>
                <button onClick={() => navigate("/awareness/risk")}
                  style={{ background: "transparent", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 2, padding: "12px 28px", fontSize: 10, fontWeight: 400, letterSpacing: "0.18em", cursor: "pointer", fontFamily: "'Jost',sans-serif", textTransform: "uppercase", transition: "all 0.25s", backdropFilter: "blur(10px)" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "rgba(255,255,255,0.85)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.5)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; }}>
                  Open Risk Center →
                </button>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 7: MITIGATION ── */}
      <section style={{ padding: "120px 72px", position: "relative" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 72 }}>
              <Label>Solutions</Label>
              <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(28px,4vw,56px)", fontWeight: 300, letterSpacing: "-0.02em", color: "#fff" }}>
                Mitigation <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.55)" }}>Strategies</em>
              </h2>
            </div>
          </Reveal>

          <div className="two-col" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12, maxWidth: 900, margin: "0 auto" }}>
            {[
              { num: "01", title: "Post-Mission Disposal",   desc: "Satellites must deorbit within 25 years — preventing long-lived debris accumulation in critical orbital zones" },
              { num: "02", title: "Passivation",             desc: "Depleting residual energy sources to prevent post-mission explosions that create thousands of new debris fragments" },
              { num: "03", title: "Active Debris Removal",   desc: "Emerging technologies including robotic arms, nets, harpoons and laser ablation to capture and deorbit existing debris" },
              { num: "04", title: "Collision Avoidance CAM", desc: "Small thruster burns calculated days in advance to safely avoid predicted conjunction events before they become collisions" },
            ].map((m, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className="glass-card" style={{ display: "flex", gap: 20, alignItems: "flex-start", padding: "24px 26px", transition: "all 0.3s", height: "100%" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateX(6px)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateX(0)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.background = "linear-gradient(135deg,rgba(255,255,255,0.03) 0%,rgba(0,0,0,0) 100%)"; }}>
                  <div style={{ fontSize: 32, fontWeight: 300, color: "rgba(255,255,255,0.12)", lineHeight: 1, flexShrink: 0, fontFamily: "'Cormorant Garamond',serif" }}>{m.num}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 400, color: "rgba(255,255,255,0.8)", marginBottom: 8, fontFamily: "'Jost',sans-serif" }}>{m.title}</div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", lineHeight: 1.75, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{m.desc}</div>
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
              <Label>International Policy</Label>
              <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(28px,4vw,56px)", fontWeight: 300, letterSpacing: "-0.02em", color: "#fff" }}>
                Global <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.55)" }}>Guidelines</em>
              </h2>
            </div>
          </Reveal>

          <div className="two-col" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12, maxWidth: 960, margin: "0 auto" }}>
            {[
              { org: "ESA",    full: "European Space Agency",              title: "Space Debris Mitigation Guidelines",   desc: "European framework for responsible satellite operations, debris monitoring and prevention strategies across all mission phases" },
              { org: "NASA",   full: "National Aeronautics & Space Admin", title: "Orbital Debris Program Office",          desc: "US government program for tracking, monitoring and mitigating the impact and risk of orbital debris on operational missions" },
              { org: "COPUOS", full: "UN Committee — Peaceful Uses",       title: "Long-term Sustainability Guidelines",    desc: "United Nations framework ensuring the sustainable, responsible and equitable use of outer space for all present and future generations" },
              { org: "IADC",   full: "Inter-Agency Space Debris Coord.",   title: "Space Debris Mitigation Guidelines",     desc: "International coordination among 13 space agencies to share conjunction data and develop unified debris mitigation standards" },
            ].map((p, i) => (
              <Reveal key={i} delay={i * 0.1} direction="scale">
                <div className="glass-card" style={{ padding: "28px 26px", transition: "all 0.35s", height: "100%" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; e.currentTarget.style.boxShadow = "0 20px 60px rgba(0,0,0,0.4)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                    <div style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.1)", fontSize: 11, fontWeight: 400, padding: "5px 12px", borderRadius: 2, letterSpacing: "0.1em", fontFamily: "'Jost',sans-serif" }}>{p.org}</div>
                    <div style={{ fontSize: 9, color: "rgba(255,255,255,0.2)", fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{p.full}</div>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 400, color: "rgba(255,255,255,0.8)", marginBottom: 10, fontFamily: "'Jost',sans-serif" }}>{p.title}</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", lineHeight: 1.75, fontFamily: "'Jost',sans-serif", fontWeight: 300 }}>{p.desc}</div>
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
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.07 }}
            onError={e => e.target.style.display = "none"} />
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0.5) 0%,rgba(0,0,0,0.95) 100%)" }} />
        </div>
        {[1,2,3].map(i => (
          <div key={i} style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: `${i*280}px`, height: `${i*280}px`, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.04)", animation: `ripple ${i*1.5+1}s ease-out ${i*0.5}s infinite`, pointerEvents: "none", zIndex: 1 }} />
        ))}
        <div style={{ position: "relative", zIndex: 2 }}>
          <Reveal>
            <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(32px,5vw,72px)", fontWeight: 300, lineHeight: 1.06, marginBottom: 20, letterSpacing: "-0.02em", color: "#fff" }}>
              Monitor and Predict<br />
              <em style={{ fontStyle: "italic", color: "rgba(255,255,255,0.55)", fontWeight: 300 }}>with AI</em>
            </h2>
            <p style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.4)", fontSize: 15, lineHeight: 1.85, maxWidth: 520, margin: "0 auto 16px", fontWeight: 300 }}>
              Every day without action increases the risk. Our ML-powered system uses real Space-Track data and 162,634 conjunction events to predict collisions before they happen.
            </p>
            <p style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.15)", fontSize: 10, marginBottom: 52, letterSpacing: "0.08em", fontWeight: 300 }}>
              Data: Space-Track.org · NASA ODPO · ESA Space Debris Office
            </p>
            <div style={{ display: "flex", gap: 24, justifyContent: "center", marginBottom: 52, flexWrap: "wrap" }}>
              {[
                { v: "1 in 3", l: "chance Kessler begins this century" },
                { v: "~30",    l: "ISS avoidance maneuvers per year"   },
                { v: "5+",     l: "major debris events since 2007"     },
              ].map((s, i) => (
                <div key={i} style={{ textAlign: "center", padding: "0 16px", borderRight: i < 2 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                  <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 28, fontWeight: 400, color: "rgba(255,255,255,0.8)", marginBottom: 4 }}>{s.v}</div>
                  <div style={{ fontFamily: "'Jost',sans-serif", fontSize: 10, color: "rgba(255,255,255,0.25)", maxWidth: 120, fontWeight: 300 }}>{s.l}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={() => navigate("/tracking")}
                style={{ background: "transparent", color: "rgba(255,255,255,0.85)", border: "1px solid rgba(255,255,255,0.28)", borderRadius: 2, padding: "14px 52px", fontSize: 10, fontWeight: 400, letterSpacing: "0.25em", cursor: "pointer", fontFamily: "'Jost',sans-serif", textTransform: "uppercase", transition: "all 0.3s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.07)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.55)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.28)"; }}>
                Open Live Tracker
              </button>
              <button onClick={() => navigate("/prediction")}
                style={{ background: "transparent", color: "rgba(255,255,255,0.4)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 2, padding: "14px 36px", fontSize: 10, fontWeight: 400, letterSpacing: "0.2em", cursor: "pointer", fontFamily: "'Jost',sans-serif", textTransform: "uppercase", transition: "all 0.3s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "rgba(255,255,255,0.8)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.4)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; }}>
                Run Prediction →
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── FOOTER — same as homepage ── */}
      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "48px 72px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 24, marginBottom: 32 }}>
          <div>
            <div style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.55)", fontSize: 11, fontWeight: 400, letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: 10 }}>
              Space Debris Tracker
            </div>
            <div style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.2)", fontSize: 12, lineHeight: 1.8, maxWidth: 320, fontWeight: 300 }}>
              An educational awareness platform using real orbital data and ML prediction to visualize the growing threat of space debris.
            </div>
          </div>
          <div style={{ display: "flex", gap: 48 }}>
            <div>
              <div style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.2)", fontSize: 9, letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: 14, fontWeight: 400 }}>Data Sources</div>
              {["NASA ODPO","ESA Space Debris Office","Space-Track.org","IADC Guidelines"].map((s, i) => (
                <div key={i} style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.2)", fontSize: 11, marginBottom: 8, fontWeight: 300 }}>{s}</div>
              ))}
            </div>
            <div>
              <div style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.2)", fontSize: 9, letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: 14, fontWeight: 400 }}>Explore</div>
              {[
                { label: "Live Tracker", path: "/tracking"              },
                { label: "Monitoring",   path: "/awareness/monitoring"  },
                { label: "Debris Map",   path: "/awareness/debris"      },
                { label: "Risk Center",  path: "/awareness/risk"        },
              ].map((l, i) => (
                <div key={i} onClick={() => navigate(l.path)}
                  style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.2)", fontSize: 11, marginBottom: 8, cursor: "pointer", transition: "color 0.2s", fontWeight: 300 }}
                  onMouseEnter={e => e.currentTarget.style.color = "rgba(255,255,255,0.65)"}
                  onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.2)"}>
                  {l.label}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <span style={{ fontFamily: "'Jost',sans-serif", color: "rgba(255,255,255,0.12)", fontSize: 10, fontWeight: 300, letterSpacing: "0.05em" }}>
            Data: Space-Track.org · NASA ODPO · ESA Space Debris Office · Real-world estimates
          </span>
          <button onClick={() => navigate("/")}
            style={{ background: "none", border: "none", color: "rgba(255,255,255,0.2)", cursor: "pointer", fontFamily: "'Jost',sans-serif", fontSize: 11, letterSpacing: "0.1em", transition: "color 0.2s", fontWeight: 300 }}
            onMouseEnter={e => e.currentTarget.style.color = "rgba(255,255,255,0.65)"}
            onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.2)"}>
            ← Back to Home
          </button>
        </div>
      </footer>
    </div>
  );
}