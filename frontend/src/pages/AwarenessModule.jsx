import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

/* ─── CANVAS: Hero Earth with orbiting debris ────────────────── */
const earthTexture = new Image();
earthTexture.crossOrigin = "anonymous";
earthTexture.src = "/images/earthtexture.jpg";
// Prepare a reusable offscreen canvas (set once after image loads)
let texCanvas = null, texData = null;
earthTexture.onload = () => {
  texCanvas = document.createElement("canvas");
  texCanvas.width = 1024; texCanvas.height = 512;
  const octx = texCanvas.getContext("2d");
  octx.drawImage(earthTexture, 0, 0, 1024, 512);
  texData = octx.getImageData(0, 0, 1024, 512);
};

function HeroCanvas({ mouseX, mouseY }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let raf, t = 0;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener("resize", resize);
    const stars = Array.from({ length: 500 }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + 0.2,
      layer: Math.floor(Math.random() * 3), t: Math.random() * Math.PI * 2, s: Math.random() * 0.004 + 0.001,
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
      x: Math.random(), y: Math.random(), vx: (Math.random()-0.5)*0.3, vy: (Math.random()-0.5)*0.15,
      r: Math.random()*2.2+0.2, color: COLORS[Math.floor(Math.random()*COLORS.length)],
      t: Math.random()*Math.PI*2, s: Math.random()*0.015+0.003,
      orbitAngle: Math.random()*Math.PI*2, orbitSpeed: (Math.random()-0.5)*0.003,
      orbitCX: 0.2+Math.random()*0.6, orbitCY: 0.2+Math.random()*0.6,
      orbitRX: 0.05+Math.random()*0.35, orbitRY: 0.02+Math.random()*0.12,
      trail: [], trailMax: Math.floor(Math.random()*8)+3, glowSize: Math.random()*4+1.5,
    }));
    const nebulae = Array.from({length:8},()=>({x:Math.random(),y:Math.random(),r:0.08+Math.random()*0.18,color:COLORS[Math.floor(Math.random()*COLORS.length)],t:Math.random()*Math.PI*2,s:Math.random()*0.003+0.001}));
    const draw = () => {
      const W=c.width,H=c.height; ctx.clearRect(0,0,W,H);
      const bg=ctx.createLinearGradient(0,0,W,H); bg.addColorStop(0,"rgba(2,4,20,0.95)"); bg.addColorStop(0.5,"rgba(4,2,18,0.9)"); bg.addColorStop(1,"rgba(1,3,15,0.95)"); ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
      nebulae.forEach(n=>{n.t+=n.s;const nx=n.x*W,ny=n.y*H,nr=n.r*Math.min(W,H),pulse=0.7+Math.sin(n.t)*0.3;const g=ctx.createRadialGradient(nx,ny,0,nx,ny,nr*pulse);g.addColorStop(0,n.color+"0a");g.addColorStop(0.4,n.color+"05");g.addColorStop(1,"rgba(0,0,0,0)");ctx.beginPath();ctx.arc(nx,ny,nr*pulse,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();});
      particles.forEach(p=>{
        p.t+=p.s; p.orbitAngle+=p.orbitSpeed;
        const tX=p.orbitCX+Math.cos(p.orbitAngle)*p.orbitRX, tY=p.orbitCY+Math.sin(p.orbitAngle)*p.orbitRY;
        p.x+=(tX-p.x)*0.008+p.vx*0.002; p.y+=(tY-p.y)*0.008+p.vy*0.002;
        if(p.x<-0.05)p.x=1.05; if(p.x>1.05)p.x=-0.05; if(p.y<-0.05)p.y=1.05; if(p.y>1.05)p.y=-0.05;
        const px=p.x*W,py=p.y*H;
        p.trail.push({x:px,y:py}); if(p.trail.length>p.trailMax)p.trail.shift();
        p.trail.forEach((pt,i)=>{const ta=(i/p.trail.length)*0.25*(0.4+Math.sin(p.t)*0.2);ctx.globalAlpha=Math.max(0,ta);ctx.beginPath();ctx.arc(pt.x,pt.y,p.r*0.35,0,Math.PI*2);ctx.fillStyle=p.color;ctx.fill();});ctx.globalAlpha=1;
        const op=Math.max(0,0.25+Math.sin(p.t)*0.35);
        const g2=ctx.createRadialGradient(px,py,0,px,py,p.glowSize*3);g2.addColorStop(0,p.color+Math.floor(op*80).toString(16).padStart(2,"0"));g2.addColorStop(0.5,p.color+Math.floor(op*30).toString(16).padStart(2,"0"));g2.addColorStop(1,"rgba(0,0,0,0)");ctx.beginPath();ctx.arc(px,py,p.glowSize*3,0,Math.PI*2);ctx.fillStyle=g2;ctx.fill();
        const g=ctx.createRadialGradient(px,py,0,px,py,p.r*2);g.addColorStop(0,p.color+Math.floor(op*180).toString(16).padStart(2,"0"));g.addColorStop(1,p.color+"00");ctx.beginPath();ctx.arc(px,py,p.r*2,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
        ctx.globalAlpha=op; ctx.beginPath(); ctx.arc(px,py,p.r*0.55,0,Math.PI*2); ctx.fillStyle=p.r>1.5?"#ffffff":p.color; ctx.fill(); ctx.globalAlpha=1;
      });
      raf=requestAnimationFrame(draw);
    };
    draw();
    return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);};
  },[]);
  return <canvas ref={ref} style={{position:"absolute",inset:0,width:"100%",height:"100%",display:"block"}}/>;
}

/* ─── HOOKS ──────────────────────────────────────────────────── */
function useCounter(target,duration=2000,started=false){
  const[val,setVal]=useState(0);
  useEffect(()=>{if(!started)return;let start=null;const step=(ts)=>{if(!start)start=ts;const p=Math.min((ts-start)/duration,1),eased=1-Math.pow(1-p,3);setVal(Math.floor(eased*target));if(p<1)requestAnimationFrame(step);};requestAnimationFrame(step);},[target,duration,started]);
  return val;
}
function useInView(threshold=0.1){
  const ref=useRef(null);const[inView,setInView]=useState(false);
  useEffect(()=>{const el=ref.current;if(!el)return;const obs=new IntersectionObserver(([e])=>{if(e.isIntersecting){setInView(true);obs.disconnect();}},{threshold});obs.observe(el);return()=>obs.disconnect();},[threshold]);
  return[ref,inView];
}

/* ─── SHARED COMPONENTS ──────────────────────────────────────── */
function StatCard({value,suffix="",label,sub,delay=0}){
  const[ref,inView]=useInView(0.2);const num=useCounter(value,2200,inView);
  return(
    <div ref={ref} style={{opacity:inView?1:0,transform:inView?"translateY(0)":"translateY(30px)",transition:`all 0.8s ease ${delay}s`,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:4,padding:"28px 20px",textAlign:"center",backdropFilter:"blur(10px)"}}
      onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.14)";e.currentTarget.style.transform="translateY(-4px)";}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.07)";e.currentTarget.style.transform="translateY(0)";}}>
      <div style={{fontSize:"clamp(28px,3.5vw,48px)",fontWeight:400,color:"rgba(255,255,255,0.88)",marginBottom:8,letterSpacing:"-0.03em",lineHeight:1,fontFamily:"'Cormorant Garamond',serif"}}>{num.toLocaleString()}{suffix}</div>
      <div style={{fontSize:9,color:"rgba(255,255,255,0.4)",fontWeight:400,letterSpacing:"0.18em",marginBottom:4,fontFamily:"'Jost',sans-serif",textTransform:"uppercase"}}>{label}</div>
      <div style={{fontSize:10,color:"rgba(255,255,255,0.18)",fontFamily:"'Jost',sans-serif",lineHeight:1.5,fontWeight:300}}>{sub}</div>
    </div>
  );
}

function Reveal({children,delay=0,direction="up"}){
  const[ref,inView]=useInView(0.08);
  const T={up:"translateY(40px)",left:"translateX(-40px)",right:"translateX(40px)",scale:"scale(0.95)"};
  return(
    <div ref={ref} style={{opacity:inView?1:0,transform:inView?"none":(T[direction]||T.up),transition:`opacity 0.9s ease ${delay}s, transform 0.9s ease ${delay}s`}}>
      {children}
    </div>
  );
}

const SectionLabel = ({children}) => (
  <div style={{display:"inline-flex",alignItems:"center",gap:12,marginBottom:18}}>
    <div style={{width:28,height:1,background:"linear-gradient(to right,transparent,rgba(255,255,255,0.22))"}}/>
    <span style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.32)",fontSize:9,letterSpacing:"0.32em",fontWeight:300,textTransform:"uppercase"}}>{children}</span>
    <div style={{width:28,height:1,background:"linear-gradient(to left,transparent,rgba(255,255,255,0.22))"}}/>
  </div>
);

const GlassCard = ({children, style={}, ...props}) => (
  <div style={{background:"linear-gradient(135deg,rgba(255,255,255,0.03) 0%,rgba(0,0,0,0) 100%)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:4,backdropFilter:"blur(10px)",...style}} {...props}>
    {children}
  </div>
);

/* ─── MAIN ───────────────────────────────────────────────────── */
export default function AwarenessModule({ isLoggedIn = false, onRegisterClick = () => {} }) {
  const navigate = useNavigate();
  const [mouseX,setMouseX]=useState(0.5);
  const [mouseY,setMouseY]=useState(0.5);
  const [scrollY,setScrollY]=useState(0);
  const [heroLoaded,setHeroLoaded]=useState(false);

  useEffect(()=>{
    setTimeout(()=>setHeroLoaded(true),100);
    const onScroll=()=>setScrollY(window.scrollY);
    const onMouse=(e)=>{setMouseX(e.clientX/window.innerWidth);setMouseY(e.clientY/window.innerHeight);};
    window.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("mousemove",onMouse,{passive:true});
    return()=>{window.removeEventListener("scroll",onScroll);window.removeEventListener("mousemove",onMouse);};
  },[]);

  return(
    <div style={{backgroundColor:"#000",color:"#fff",fontFamily:"'Jost','Inter',sans-serif",overflowX:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        html{scroll-behavior:smooth;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(40px);}to{opacity:1;transform:translateY(0);}}
        @keyframes float{0%,100%{transform:translateY(0);}50%{transform:translateY(-10px);}}
        @keyframes ripple{0%{transform:scale(1);opacity:0.3;}100%{transform:scale(2.8);opacity:0;}}
        @keyframes ticker{0%{transform:translateX(0);}100%{transform:translateX(-50%);}}
        @keyframes pulse{0%,100%{opacity:0.5;}50%{opacity:1;}}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-track{background:#000;}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:2px;}
        @media(max-width:900px){
          .two-col{grid-template-columns:1fr !important;gap:32px !important;}
          .three-col{grid-template-columns:1fr !important;}
          .four-col{grid-template-columns:1fr 1fr !important;}
          .page-pad{padding-left:24px !important;padding-right:24px !important;}
        }
        @media(max-width:600px){.four-col{grid-template-columns:1fr !important;}}
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:1000,background:scrollY>60?"rgba(0,0,0,0.88)":"transparent",backdropFilter:scrollY>60?"blur(20px)":"none",borderBottom:scrollY>60?"1px solid rgba(255,255,255,0.05)":"none",transition:"all 0.4s ease",padding:"20px 52px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div onClick={()=>navigate("/")} style={{cursor:"pointer"}}>
          <span style={{color:"#ffffff",fontWeight:600,fontSize:11,letterSpacing:"0.2em",fontFamily:"'Orbitron',sans-serif",opacity:0.6,whiteSpace:"nowrap",transition:"opacity 0.2s"}} onMouseEnter={e=>e.target.style.opacity="1"} onMouseLeave={e=>e.target.style.opacity="0.6"}>SPACE DEBRIS TRACKER</span> 
        </div>
        <div style={{display:"flex",gap:40,alignItems:"center"}}>
          {[{label:"HOME",path:"/"},{label:"TRACKER",path:"/tracking"},{label:"HELP",path:"/help"}].map((item,i)=>(
            <span key={i} onClick={()=>navigate(item.path)}
            style={{color:"rgba(255,255,255,0.75)",fontSize:11,letterSpacing:"0.15em",fontWeight:600,cursor:"pointer",transition:"color 0.2s",userSelect:"none",whiteSpace:"nowrap",fontFamily:"'Montserrat','Helvetica Neue',Arial,sans-serif"}}
              onMouseEnter={e=>e.target.style.color="rgba(255,255,255,0.88)"}
              onMouseLeave={e=>e.target.style.color="rgba(255,255,255,0.38)"}>
              {item.label}
            </span>
          ))}
        </div>
      </nav>

      {/* LIVE TICKER */}
      <div style={{position:"fixed",top:58,left:0,right:0,zIndex:999,background:"rgba(150,30,30,0.06)",borderBottom:"1px solid rgba(255,255,255,0.04)",backdropFilter:"blur(10px)",padding:"5px 0",overflow:"hidden"}}>
        <div style={{display:"flex",animation:"ticker 30s linear infinite",whiteSpace:"nowrap",width:"max-content"}}>
          {[...Array(2)].map((_,rep)=>(
            <span key={rep} style={{display:"inline-flex",alignItems:"center"}}>
              {["28,000+ TRACKED DEBRIS OBJECTS IN ORBIT RIGHT NOW","ONE COLLISION CAN TRIGGER AN UNSTOPPABLE CASCADE","KESSLER SYNDROME COULD MAKE LOW EARTH ORBIT UNUSABLE","ISS HAS PERFORMED 30+ AVOIDANCE MANEUVERS SINCE 1999","2009: COSMOS-2251 AND IRIDIUM-33 COLLIDED AT 42,000 KM/H","EVERY LAUNCH ADDS MORE OBJECTS TO AN ALREADY CROWDED SKY"].map((msg,i)=>(
                <span key={i} style={{fontFamily:"'Jost',sans-serif",fontSize:9,color:"rgba(255,255,255,0.28)",letterSpacing:"0.14em",padding:"0 52px",fontWeight:300}}>{msg}</span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════
          HERO — What is space debris?
          ══════════════════════════════════════════ */}
      <section style={{position:"relative",height:"100vh",minHeight:700,overflow:"hidden",display:"flex",alignItems:"center"}}>
        <div style={{position:"absolute",inset:0,zIndex:0}}>
          <img src="https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1920&q=80" alt="Earth from space"
            style={{width:"100%",height:"100%",objectFit:"cover",opacity:0.3,filter:"blur(1px)"}}
            onError={e=>e.target.style.display="none"}/>
          <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,rgba(0,0,0,0.92) 0%,rgba(0,5,20,0.72) 50%,rgba(0,0,0,0.88) 100%)"}}/>
        </div>

        <HeroCanvas mouseX={mouseX} mouseY={mouseY}/>

        <div style={{position:"absolute",inset:0,zIndex:2,pointerEvents:"none",backgroundImage:"repeating-linear-gradient(0deg,rgba(0,0,0,0.012) 0px,rgba(0,0,0,0.012) 1px,transparent 1px,transparent 3px)",backgroundSize:"100% 3px"}}/>

        <div style={{position:"relative",zIndex:10,padding:"0 48px 0 72px",maxWidth:680}}>
          <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:22,animation:heroLoaded?"fadeUp 0.6s ease both":"none"}}>
            <div style={{width:26,height:1,background:"rgba(255,255,255,0.22)"}}/>
            <span style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.38)",fontSize:9,fontWeight:300,letterSpacing:"0.3em",textTransform:"uppercase"}}>Space Debris Awareness</span>
            <div style={{width:26,height:1,background:"rgba(255,255,255,0.22)"}}/>
          </div>

          <h1 style={{fontSize:"clamp(40px,5.5vw,82px)",fontWeight:300,lineHeight:1.03,letterSpacing:"-0.02em",marginBottom:28,animation:heroLoaded?"fadeUp 0.8s ease 0.15s both":"none",fontFamily:"'Cormorant Garamond',serif",color:"#fff"}}>
            The Silent Crisis<br />
            <em style={{fontStyle:"italic",color:"rgba(255,255,255,0.68)",fontWeight:300}}>Above Our Heads</em>
          </h1>

          <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.48)",fontSize:16,lineHeight:1.9,maxWidth:520,marginBottom:12,animation:heroLoaded?"fadeUp 0.8s ease 0.3s both":"none",fontWeight:300}}>
            Since Sputnik 1 launched in 1957, humanity has sent thousands of objects into orbit. Not everything comes back. Today, Earth is surrounded by a growing cloud of defunct satellites, rocket stages, and collision fragments — travelling at speeds up to <strong style={{color:"rgba(255,255,255,0.82)",fontWeight:400}}>28,000 km/h</strong>.
          </p>
          <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.18)",fontSize:10,animation:heroLoaded?"fadeUp 0.8s ease 0.45s both":"none",letterSpacing:"0.08em",fontWeight:300}}>
            Source: NASA Orbital Debris Program Office · ESA Space Debris Office · Space-Track.org
          </p>
        </div>

        <div style={{position:"absolute",bottom:36,left:"50%",transform:"translateX(-50%)",zIndex:10,display:"flex",flexDirection:"column",alignItems:"center",gap:8,animation:heroLoaded?"fadeUp 0.8s ease 1s both":"none"}}>
          <span style={{color:"rgba(255,255,255,0.18)",fontSize:8,letterSpacing:"0.3em",fontFamily:"'Jost',sans-serif",textTransform:"uppercase"}}>Scroll to Explore</span>
          <div style={{width:24,height:38,border:"1px solid rgba(255,255,255,0.14)",borderRadius:12,display:"flex",justifyContent:"center",paddingTop:6}}>
            <div style={{width:4,height:8,background:"rgba(255,255,255,0.35)",borderRadius:2,animation:"float 1.5s ease infinite"}}/>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SCALE — The numbers
          ══════════════════════════════════════════ */}
      <section className="page-pad" style={{padding:"120px 72px",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,zIndex:0}}>
          <img src="https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=1920&q=60" alt="Space"
            style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%) scale(1.2)",height:"115%",width:"auto",opacity:0.1,pointerEvents:"none"}}
            onError={e=>e.target.style.display="none"}/>
        </div>
        <div style={{maxWidth:1200,margin:"0 auto",position:"relative",zIndex:1}}>
          <Reveal>
            <div style={{textAlign:"center",marginBottom:72}}>
              <SectionLabel>By the Numbers</SectionLabel>
              <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(32px,4vw,60px)",fontWeight:300,letterSpacing:"-0.02em",color:"#fff",marginBottom:16}}>
                How Much is Up There?
              </h2>
              <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.35)",fontSize:14,maxWidth:560,margin:"0 auto",lineHeight:1.85,fontWeight:300}}>
                Most people look up and see a clear sky. But in orbit, a different reality exists — one invisible to the naked eye but tracked by radar networks around the world.
              </p>
            </div>
          </Reveal>

          <div className="four-col" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:40}}>
            <StatCard value={28804}  label="Tracked Objects"    sub="Objects larger than 10cm detected by radar"   delay={0}   />
            <StatCard value={500}    suffix="K+" label="Untracked Objects"  sub="Objects 1–10cm — too small to track"          delay={0.1} />
            <StatCard value={130}    suffix="M+" label="Debris Fragments"   sub="Objects under 1cm — invisible but lethal"     delay={0.2} />
            <StatCard value={28000}  suffix="+"  label="km/h Orbital Speed" sub="Average speed of debris in low Earth orbit"   delay={0.3} />
          </div>

          <Reveal delay={0.3}>
            <GlassCard style={{padding:"32px 40px",maxWidth:900,margin:"0 auto"}}>
              <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.45)",fontSize:14,lineHeight:2,fontWeight:300,textAlign:"center"}}>
                A 1cm fragment travelling at orbital speed carries the kinetic energy of a <strong style={{color:"rgba(255,255,255,0.75)",fontWeight:400}}>hand grenade</strong>. At 10cm, it can completely destroy a satellite. These objects cannot be tracked — and there are half a million of them.
              </p>
            </GlassCard>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          HISTORY — How did we get here?
          ══════════════════════════════════════════ */}
      <section className="page-pad" style={{padding:"120px 72px",position:"relative",borderTop:"1px solid rgba(255,255,255,0.04)"}}>
        <div style={{maxWidth:1200,margin:"0 auto"}}>
          <Reveal>
            <div style={{textAlign:"center",marginBottom:80}}>
              <SectionLabel>A Brief History</SectionLabel>
              <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(32px,4vw,60px)",fontWeight:300,letterSpacing:"-0.02em",color:"#fff",marginBottom:16}}>
                How We Got <em style={{fontStyle:"italic",color:"rgba(255,255,255,0.55)"}}>Here</em>
              </h2>
              <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.35)",fontSize:14,maxWidth:560,margin:"0 auto",lineHeight:1.85,fontWeight:300}}>
                Sixty-seven years of space activity without a plan for what happens when it ends.
              </p>
            </div>
          </Reveal>

          <div style={{position:"relative",maxWidth:860,margin:"0 auto"}}>
            {/* Timeline line */}
            <div style={{position:"absolute",left:0,top:0,bottom:0,width:1,background:"rgba(255,255,255,0.07)"}}/>

            {[
              { year: "1957", title: "Sputnik 1 — The Beginning", desc: "The Soviet Union launches the first artificial satellite. The space age begins. No one thinks about what happens when it stops working." },
              { year: "1961", title: "First Space Debris", desc: "Vanguard 1, launched in 1958, becomes one of the earliest pieces of debris still in orbit today — expected to remain for another 180 years." },
              { year: "1978", title: "Kessler Publishes His Warning", desc: "NASA scientist Donald Kessler theorizes that collisions in orbit could create a self-sustaining cascade of debris — eventually making entire orbital zones unusable." },
              { year: "1996", title: "First Known Debris Collision", desc: "A fragment from an Ariane rocket stage collides with the French CERISE satellite — the first confirmed collision between a catalogued debris object and an operational spacecraft." },
              { year: "2007", title: "China's ASAT Test", desc: "China destroys its own Fengyun-1C weather satellite with a missile, creating over 3,000 trackable fragments and dramatically increasing the debris population in low Earth orbit." },
              { year: "2009", title: "Iridium–Cosmos Collision", desc: "Iridium 33 and Cosmos 2251 collide at 42,120 km/h — the first accidental hypervelocity collision between two intact satellites. Over 2,300 trackable fragments are created." },
              { year: "2023+", title: "Megaconstellations Arrive", desc: "Companies launch thousands of satellites simultaneously. Starlink alone has over 5,000 in orbit. The number of active and defunct satellites grows faster than ever before." },
            ].map((event, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <div style={{display:"flex",gap:0,marginBottom:0,paddingLeft:40,paddingBottom:40,position:"relative"}}>
                  {/* Dot on timeline */}
                  <div style={{position:"absolute",left:-4,top:6,width:9,height:9,borderRadius:"50%",background:"rgba(255,255,255,0.25)",border:"1px solid rgba(255,255,255,0.4)",flexShrink:0}}/>

                  <div style={{flex:1,padding:"24px 28px",background:"rgba(255,255,255,0.018)",border:"1px solid rgba(255,255,255,0.06)",borderRadius:4,transition:"all 0.3s"}}
                    onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.032)";e.currentTarget.style.borderColor="rgba(255,255,255,0.12)";}}
                    onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.018)";e.currentTarget.style.borderColor="rgba(255,255,255,0.06)";}}>
                    <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:13,color:"rgba(255,255,255,0.35)",marginBottom:6,letterSpacing:"0.08em"}}>{event.year}</div>
                    <div style={{fontFamily:"'Jost',sans-serif",fontSize:14,color:"rgba(255,255,255,0.78)",fontWeight:400,marginBottom:10}}>{event.title}</div>
                    <div style={{fontFamily:"'Jost',sans-serif",fontSize:13,color:"rgba(255,255,255,0.32)",lineHeight:1.8,fontWeight:300}}>{event.desc}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          KESSLER SYNDROME — The biggest threat
          ══════════════════════════════════════════ */}
      <section className="page-pad" style={{padding:"120px 72px",position:"relative",overflow:"hidden",borderTop:"1px solid rgba(255,255,255,0.04)"}}>
        <div style={{position:"absolute",inset:0,zIndex:0}}>
          <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:800,height:800,background:"radial-gradient(circle,rgba(255,255,255,0.02) 0%,transparent 65%)",borderRadius:"50%",pointerEvents:"none"}}/>
        </div>
        <div style={{maxWidth:1200,margin:"0 auto",position:"relative",zIndex:1}}>
          <div className="two-col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:80,alignItems:"flex-start"}}>
            <Reveal>
              <div>
                <SectionLabel>The Biggest Threat</SectionLabel>
                <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(40px,5vw,72px)",fontWeight:300,lineHeight:0.98,letterSpacing:"-0.03em",color:"#fff",marginBottom:28}}>
                  The Kessler<br/><em style={{fontStyle:"italic",color:"rgba(255,255,255,0.55)"}}>Syndrome</em>
                </h2>
                <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.45)",fontSize:15,lineHeight:1.9,marginBottom:20,fontWeight:300}}>
                  In 1978, NASA scientist Donald J. Kessler published a paper that changed how we think about space. He described a scenario where the density of objects in low Earth orbit becomes high enough that collisions cascade — each one creating more debris that causes more collisions.
                </p>
                <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.45)",fontSize:15,lineHeight:1.9,marginBottom:20,fontWeight:300}}>
                  Unlike most environmental crises, Kessler Syndrome has no off switch. Once it begins, it is self-sustaining. The debris cloud would persist for <strong style={{color:"rgba(255,255,255,0.75)",fontWeight:400}}>centuries</strong> — long after the satellites that created it are gone.
                </p>
                <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.45)",fontSize:15,lineHeight:1.9,fontWeight:300}}>
                  Some scientists argue we may already be in the early stages. The question is whether we can slow it down before it becomes irreversible.
                </p>
                <div style={{marginTop:28,padding:"18px 24px",border:"1px solid rgba(255,255,255,0.08)",borderRadius:4,background:"rgba(255,255,255,0.02)"}}>
                  <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.22)",fontSize:11,fontWeight:300,fontStyle:"italic",letterSpacing:"0.02em"}}>
                    "The cascade process could make the use of low Earth orbit impractical for decades." — Kessler & Cour-Palais, 1978
                  </p>
                </div>
              </div>
            </Reveal>

            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              {[
                { num:"01", title:"A Single Collision", desc:"At orbital velocities, even a 10cm object striking a satellite releases energy equivalent to a small explosive. The satellite shatters into thousands of fragments." },
                { num:"02", title:"Fragments Enter Orbit", desc:"Unlike ground explosions, debris in orbit doesn't fall — it keeps moving. Each fragment now occupies its own orbital path, crossing others continuously." },
                { num:"03", title:"Probability Rises", desc:"More debris means higher collision probability for every other object in the same orbital band. The environment becomes statistically more dangerous over time." },
                { num:"04", title:"Cascade Becomes Unstoppable", desc:"Beyond a critical density threshold, collisions happen faster than natural orbital decay removes debris. The zone becomes permanently hazardous." },
              ].map((s,i)=>(
                <Reveal key={i} delay={i*0.1}>
                  <div style={{display:"flex",gap:20,padding:"22px 26px",border:"1px solid rgba(255,255,255,0.06)",borderRadius:4,background:"rgba(255,255,255,0.015)",transition:"all 0.3s"}}
                    onMouseEnter={e=>{e.currentTarget.style.transform="translateX(6px)";e.currentTarget.style.borderColor="rgba(255,255,255,0.12)";e.currentTarget.style.background="rgba(255,255,255,0.025)";}}
                    onMouseLeave={e=>{e.currentTarget.style.transform="translateX(0)";e.currentTarget.style.borderColor="rgba(255,255,255,0.06)";e.currentTarget.style.background="rgba(255,255,255,0.015)";}}>
                    <div style={{fontSize:26,fontWeight:300,color:"rgba(255,255,255,0.1)",lineHeight:1,flexShrink:0,fontFamily:"'Cormorant Garamond',serif"}}>{s.num}</div>
                    <div>
                      <div style={{fontSize:13,fontWeight:400,color:"rgba(255,255,255,0.75)",marginBottom:7,fontFamily:"'Jost',sans-serif"}}>{s.title}</div>
                      <div style={{fontSize:12,color:"rgba(255,255,255,0.3)",lineHeight:1.8,fontFamily:"'Jost',sans-serif",fontWeight:300}}>{s.desc}</div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          WHY IT MATTERS — Real consequences
          ══════════════════════════════════════════ */}
      <section className="page-pad" style={{padding:"120px 72px",position:"relative",borderTop:"1px solid rgba(255,255,255,0.04)"}}>
        <div style={{maxWidth:1200,margin:"0 auto"}}>
          <Reveal>
            <div style={{textAlign:"center",marginBottom:72}}>
              <SectionLabel>Why It Matters</SectionLabel>
              <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(32px,4vw,60px)",fontWeight:300,letterSpacing:"-0.02em",color:"#fff",marginBottom:16}}>
                What We Stand to <em style={{fontStyle:"italic",color:"rgba(255,255,255,0.55)"}}>Lose</em>
              </h2>
              <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.35)",fontSize:14,maxWidth:600,margin:"0 auto",lineHeight:1.85,fontWeight:300}}>
                Space infrastructure is no longer a luxury — it underpins nearly every aspect of modern life.
              </p>
            </div>
          </Reveal>

          <div className="three-col" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:48}}>
            {[
              { icon:"🌐", title:"GPS Navigation",        desc:"Every GPS receiver on Earth depends on satellites in medium Earth orbit. Debris-caused failures would cripple navigation for aviation, shipping, emergency services, and everyday life." },
              { icon:"🌦", title:"Weather Forecasting",   desc:"Meteorological satellites provide the data behind every weather forecast. Without them, warning systems for hurricanes, droughts, and floods would be severely degraded." },
              { icon:"📡", title:"Global Communications", desc:"Internet, mobile networks, television, and banking rely on satellite infrastructure. A cascade event could disrupt communications for billions of people simultaneously." },
              { icon:"🚀", title:"Future Space Access",   desc:"A Kessler cascade doesn't just threaten existing satellites — it would make launching new ones effectively impossible through the affected orbital bands for generations." },
              { icon:"🔬", title:"Scientific Research",   desc:"Earth observation satellites monitor deforestation, sea level rise, polar ice, and climate change. Their loss would create irreplaceable gaps in our understanding of our own planet." },
              { icon:"👨‍🚀", title:"Human Spaceflight",    desc:"The International Space Station regularly manoeuvres to avoid debris. In a cascade scenario, crewed orbital flight — including the ISS — would become too dangerous to sustain." },
            ].map((item,i)=>(
              <Reveal key={i} delay={i*0.07}>
                <GlassCard style={{padding:"28px 24px",transition:"all 0.3s",height:"100%"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.13)";e.currentTarget.style.transform="translateY(-5px)";e.currentTarget.style.boxShadow="0 16px 48px rgba(0,0,0,0.4)";}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.07)";e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none";}}>
                  <div style={{fontSize:28,marginBottom:16}}>{item.icon}</div>
                  <div style={{fontFamily:"'Jost',sans-serif",fontSize:13,color:"rgba(255,255,255,0.78)",fontWeight:500,marginBottom:10}}>{item.title}</div>
                  <div style={{fontFamily:"'Jost',sans-serif",fontSize:12,color:"rgba(255,255,255,0.3)",lineHeight:1.8,fontWeight:300}}>{item.desc}</div>
                </GlassCard>
              </Reveal>
            ))}
          </div>

          {/* Real incidents */}
          <Reveal delay={0.2}>
            <div style={{borderTop:"1px solid rgba(255,255,255,0.06)",paddingTop:40}}>
              <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.25)",fontSize:9,letterSpacing:"0.28em",textTransform:"uppercase",textAlign:"center",marginBottom:28,fontWeight:300}}>Notable Incidents</p>
              <div className="three-col" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
                {[
                  { year:"2009", event:"Iridium–Cosmos", detail:"First accidental satellite-to-satellite collision. 2,300+ new trackable fragments created instantly at 42,120 km/h." },
                  { year:"2021", event:"Russian ASAT Test", detail:"Russia destroys Cosmos 1408 with a missile. 1,500+ trackable fragments force ISS crew to shelter in Soyuz capsules." },
                  { year:"2022", event:"ISS Manoeuvre", detail:"The ISS fires thrusters to avoid a debris fragment from the 2021 Russian test — one of over 30 avoidance manoeuvres performed since 1999." },
                ].map((inc,i)=>(
                  <div key={i} style={{padding:"20px 24px",border:"1px solid rgba(255,255,255,0.06)",borderRadius:4,background:"rgba(255,255,255,0.015)"}}>
                    <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:22,color:"rgba(255,255,255,0.35)",marginBottom:6,fontWeight:300}}>{inc.year}</div>
                    <div style={{fontFamily:"'Jost',sans-serif",fontSize:13,color:"rgba(255,255,255,0.72)",fontWeight:400,marginBottom:8}}>{inc.event}</div>
                    <div style={{fontFamily:"'Jost',sans-serif",fontSize:12,color:"rgba(255,255,255,0.28)",lineHeight:1.75,fontWeight:300}}>{inc.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          ORBITAL ZONES
          ══════════════════════════════════════════ */}
      <section className="page-pad" style={{padding:"120px 72px",position:"relative",overflow:"hidden",borderTop:"1px solid rgba(255,255,255,0.04)"}}>
        <div style={{position:"absolute",inset:0,zIndex:0}}>
          <img src="https://images.unsplash.com/photo-1534996858221-380b92700493?w=1920&q=60" alt="Orbit"
            style={{width:"100%",height:"100%",objectFit:"cover",opacity:0.14}}
            onError={e=>e.target.style.display="none"}/>
          <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.7)"}}/>
        </div>
        <div style={{maxWidth:1200,margin:"0 auto",position:"relative",zIndex:1}}>
          <Reveal>
            <div style={{textAlign:"center",marginBottom:72}}>
              <SectionLabel>Orbital Zones</SectionLabel>
              <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(32px,4vw,60px)",fontWeight:300,letterSpacing:"-0.02em",color:"#fff",marginBottom:16}}>
                Where the Debris <em style={{fontStyle:"italic",color:"rgba(255,255,255,0.55)"}}>Lives</em>
              </h2>
              <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.35)",fontSize:14,maxWidth:560,margin:"0 auto",lineHeight:1.85,fontWeight:300}}>
                Not all orbits are equally congested. Each altitude band has different debris densities, different decay rates, and different risks.
              </p>
            </div>
          </Reveal>
          <div className="four-col" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
            {[
              { name:"LEO", full:"Low Earth Orbit", range:"160–2,000 km", objects:"26,500+", risk:"Critical", desc:"Home to the ISS, Starlink, and 85% of all tracked debris. Objects naturally decay within years to decades due to atmospheric drag — but new objects arrive faster than old ones fall.", pct:100 },
              { name:"MEO", full:"Medium Earth Orbit", range:"2,000–35,786 km", objects:"4,200+", risk:"High", desc:"Where GPS and navigation satellites orbit. Less dense than LEO but objects here can remain for thousands of years — there is no atmospheric drag to bring them down.", pct:65 },
              { name:"GEO", full:"Geostationary Orbit", range:"35,786 km", objects:"2,800+", risk:"Medium", desc:"A single orbital ring where satellites appear stationary from Earth. Heavily used for communications. Dead satellites here can remain for billions of years.", pct:45 },
              { name:"HEO", full:"Highly Elliptical Orbit", range:"35,786 km+", objects:"1,392+", risk:"Low", desc:"Used for specialist missions covering polar regions. Less congested but debris here follows elongated paths that cross multiple altitude bands repeatedly.", pct:25 },
            ].map((o,i)=>(
              <Reveal key={i} delay={i*0.1} direction="scale">
                <GlassCard style={{padding:"28px 22px",transition:"all 0.35s",height:"100%"}}
                  onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-8px)";e.currentTarget.style.borderColor="rgba(255,255,255,0.14)";e.currentTarget.style.boxShadow="0 20px 60px rgba(0,0,0,0.4)";}}
                  onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.borderColor="rgba(255,255,255,0.07)";e.currentTarget.style.boxShadow="none";}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                    <div style={{fontSize:30,fontWeight:300,color:"rgba(255,255,255,0.88)",fontFamily:"'Cormorant Garamond',serif"}}>{o.name}</div>
                    <span style={{background:"rgba(255,255,255,0.06)",color:"rgba(255,255,255,0.38)",border:"1px solid rgba(255,255,255,0.09)",fontSize:8,fontWeight:300,padding:"3px 8px",borderRadius:2,fontFamily:"'Jost',sans-serif",letterSpacing:"0.1em",textTransform:"uppercase"}}>{o.risk}</span>
                  </div>
                  <div style={{fontFamily:"'Jost',sans-serif",fontSize:9,color:"rgba(255,255,255,0.28)",marginBottom:4,letterSpacing:"0.06em",fontWeight:300}}>{o.full}</div>
                  <div style={{fontFamily:"'Jost',sans-serif",fontSize:9,color:"rgba(255,255,255,0.22)",marginBottom:10,letterSpacing:"0.04em",fontWeight:300}}>{o.range}</div>
                  <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:24,fontWeight:400,color:"rgba(255,255,255,0.82)",marginBottom:12}}>{o.objects}</div>
                  <div style={{fontFamily:"'Jost',sans-serif",fontSize:11,color:"rgba(255,255,255,0.28)",lineHeight:1.7,marginBottom:16,fontWeight:300}}>{o.desc}</div>
                  <div style={{height:1,background:"rgba(255,255,255,0.06)"}}>
                    <div style={{height:"100%",background:"rgba(255,255,255,0.22)",width:`${o.pct}%`,transition:"width 1s ease"}}/>
                  </div>
                </GlassCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          DEBRIS CLOUD — Visual section
          ══════════════════════════════════════════ */}
      <section style={{padding:"120px 0",position:"relative",overflow:"hidden",minHeight:680,borderTop:"1px solid rgba(255,255,255,0.04)"}}>
        <div style={{position:"absolute",inset:0,zIndex:0}}>
          <DebrisCloud/>
          <div style={{position:"absolute",left:0,top:0,bottom:0,width:"35%",background:"linear-gradient(to right,rgba(0,0,0,0.94),rgba(0,0,0,0))",zIndex:1,pointerEvents:"none"}}/>
          <div style={{position:"absolute",right:0,top:0,bottom:0,width:"35%",background:"linear-gradient(to left,rgba(0,0,0,0.94),rgba(0,0,0,0))",zIndex:1,pointerEvents:"none"}}/>
          <div style={{position:"absolute",top:0,left:0,right:0,height:"14%",background:"linear-gradient(to bottom,#000,transparent)",zIndex:1,pointerEvents:"none"}}/>
          <div style={{position:"absolute",bottom:0,left:0,right:0,height:"14%",background:"linear-gradient(to top,#000,transparent)",zIndex:1,pointerEvents:"none"}}/>
        </div>
        <div style={{maxWidth:1200,margin:"0 auto",padding:"0 72px",position:"relative",zIndex:2}}>
          <div className="two-col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:80,alignItems:"center"}}>
            <div>
              <Reveal>
                <SectionLabel>Visualised</SectionLabel>
                <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(28px,4vw,52px)",fontWeight:300,lineHeight:1.08,marginBottom:20,letterSpacing:"-0.02em",color:"#fff"}}>
                  What the Debris<br/><em style={{fontStyle:"italic",color:"rgba(255,255,255,0.55)"}}>Cloud Looks Like</em>
                </h2>
                <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.4)",fontSize:14,lineHeight:1.88,marginBottom:12,fontWeight:300}}>
                  If you could see every piece of tracked debris simultaneously, this is what it would look like — 900 particles representing a fraction of what surrounds us. Each dot follows a real orbital pattern.
                </p>
                <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.2)",fontSize:11,fontWeight:300,marginBottom:32}}>
                  The actual number of objects is estimated to be 130 million. This visualisation shows fewer than 0.001% of them.
                </p>
              </Reveal>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {[
                  {label:"Objects > 10cm", value:"28,804",   note:"Tracked by radar — Space-Track.org catalog"},
                  {label:"Objects 1–10cm", value:"~500,000", note:"Statistical estimate — too small to track reliably"},
                  {label:"Objects < 1cm",  value:"~130M",    note:"Microscopic — paint flecks, solid fuel particles"},
                ].map((item,i)=>(
                  <Reveal key={i} delay={i*0.1}>
                    <GlassCard style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 18px",transition:"all 0.3s"}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.12)";e.currentTarget.style.transform="translateX(6px)";}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.07)";e.currentTarget.style.transform="translateX(0)";}}>
                      <div>
                        <div style={{fontFamily:"'Jost',sans-serif",fontSize:12,color:"rgba(255,255,255,0.65)",marginBottom:2,fontWeight:400}}>{item.label}</div>
                        <div style={{fontFamily:"'Jost',sans-serif",fontSize:10,color:"rgba(255,255,255,0.18)",fontWeight:300}}>{item.note}</div>
                      </div>
                      <div style={{fontSize:18,fontWeight:400,color:"rgba(255,255,255,0.82)",fontFamily:"'Cormorant Garamond',serif"}}>{item.value}</div>
                    </GlassCard>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal direction="right">
              <GlassCard style={{padding:"32px",display:"flex",flexDirection:"column",gap:16}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                  <div style={{width:4,height:4,borderRadius:"50%",background:"rgba(255,255,255,0.3)",animation:"pulse 1.5s ease infinite"}}/>
                  <span style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.2)",fontSize:9,letterSpacing:"0.2em",textTransform:"uppercase",fontWeight:300}}>Debris Density by Region</span>
                </div>
                {[
                  {label:"LEO — 160 to 2,000 km",    value:"Critical", bar:95, note:"Most dangerous zone"},
                  {label:"MEO — 2,000 to 35,786 km",  value:"High",     bar:55, note:"GPS satellite band"},
                  {label:"GEO — 35,786 km",           value:"Medium",   bar:42, note:"Communications ring"},
                  {label:"Natural orbital decay",     value:"<10 years", bar:30, note:"Only in very low LEO"},
                  {label:"Annual debris growth rate", value:"+3–5%",    bar:65, note:"Increasing each year"},
                ].map((row,i)=>(
                  <div key={i}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                      <div>
                        <span style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.42)",fontSize:11,fontWeight:300}}>{row.label}</span>
                        <span style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.16)",fontSize:9,fontWeight:300,marginLeft:8}}>{row.note}</span>
                      </div>
                      <span style={{fontFamily:"'Cormorant Garamond',serif",color:"rgba(255,255,255,0.6)",fontSize:12,fontWeight:400}}>{row.value}</span>
                    </div>
                    <div style={{height:1,background:"rgba(255,255,255,0.06)"}}>
                      <div style={{height:"100%",width:`${row.bar}%`,background:"rgba(255,255,255,0.2)"}}/>
                    </div>
                  </div>
                ))}
              </GlassCard>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          WHAT IS BEING DONE — Solutions
          ══════════════════════════════════════════ */}
      <section className="page-pad" style={{padding:"120px 72px",position:"relative",borderTop:"1px solid rgba(255,255,255,0.04)"}}>
        <div style={{maxWidth:1200,margin:"0 auto"}}>
          <Reveal>
            <div style={{textAlign:"center",marginBottom:72}}>
              <SectionLabel>What Is Being Done</SectionLabel>
              <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(32px,4vw,60px)",fontWeight:300,letterSpacing:"-0.02em",color:"#fff",marginBottom:16}}>
                Mitigation and <em style={{fontStyle:"italic",color:"rgba(255,255,255,0.55)"}}>Solutions</em>
              </h2>
              <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.35)",fontSize:14,maxWidth:580,margin:"0 auto",lineHeight:1.85,fontWeight:300}}>
                The international space community has developed guidelines, technologies, and treaties to address the growing debris problem — though implementation remains uneven.
              </p>
            </div>
          </Reveal>

          <div className="two-col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:48}}>
            {/* Prevention */}
            <div>
              <Reveal>
                <h3 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:28,fontWeight:300,color:"rgba(255,255,255,0.75)",marginBottom:24,letterSpacing:"-0.01em"}}>Prevention</h3>
              </Reveal>
              <div style={{display:"flex",flexDirection:"column",gap:12}}>
                {[
                  { title:"25-Year Deorbit Rule", desc:"Satellites in LEO must be designed to reenter the atmosphere within 25 years of end-of-mission. Adopted by most major space agencies but not legally binding internationally." },
                  { title:"Passivation", desc:"At end-of-life, spacecraft must vent residual propellant, discharge batteries, and release pressurised vessels to prevent post-mission explosions that create debris clouds." },
                  { title:"Collision Avoidance Manoeuvres", desc:"Operators use radar tracking data to predict potential collisions and fire thrusters days in advance to change orbital paths — a practice now performed routinely." },
                  { title:"Responsible Launch Practices", desc:"Modern megaconstellations are designed with propulsion systems and approved end-of-life disposal plans before launch — a significant improvement over older satellites." },
                ].map((item,i)=>(
                  <Reveal key={i} delay={i*0.08}>
                    <GlassCard style={{padding:"20px 24px",transition:"all 0.3s"}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.12)";e.currentTarget.style.transform="translateX(5px)";}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.07)";e.currentTarget.style.transform="translateX(0)";}}>
                      <div style={{fontFamily:"'Jost',sans-serif",fontSize:12,color:"rgba(255,255,255,0.72)",fontWeight:400,marginBottom:7}}>{item.title}</div>
                      <div style={{fontFamily:"'Jost',sans-serif",fontSize:11,color:"rgba(255,255,255,0.28)",lineHeight:1.8,fontWeight:300}}>{item.desc}</div>
                    </GlassCard>
                  </Reveal>
                ))}
              </div>
            </div>

            {/* Removal */}
            <div>
              <Reveal>
                <h3 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:28,fontWeight:300,color:"rgba(255,255,255,0.75)",marginBottom:24,letterSpacing:"-0.01em"}}>Active Removal</h3>
              </Reveal>
              <div style={{display:"flex",flexDirection:"column",gap:12}}>
                {[
                  { title:"Robotic Capture", desc:"ESA's ClearSpace-1 mission, planned for 2026, will use a robotic arm to capture and deorbit a defunct rocket adapter — the first active debris removal mission in history." },
                  { title:"Harpoon and Net Systems", desc:"Experimental technologies tested by RemoveDEBRIS (UK) in 2019 demonstrated harpoon capture and net deployment in orbit — key milestones in debris removal research." },
                  { title:"Laser Ablation", desc:"Ground-based or space-based lasers can vaporise the surface of debris objects, creating thrust that alters their orbit and accelerates atmospheric reentry — no physical contact required." },
                  { title:"Drag Augmentation", desc:"Attaching large sails or inflatable structures to defunct satellites massively increases atmospheric drag, causing the satellite to deorbit years or decades sooner than it naturally would." },
                ].map((item,i)=>(
                  <Reveal key={i} delay={i*0.08}>
                    <GlassCard style={{padding:"20px 24px",transition:"all 0.3s"}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.12)";e.currentTarget.style.transform="translateX(5px)";}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.07)";e.currentTarget.style.transform="translateX(0)";}}>
                      <div style={{fontFamily:"'Jost',sans-serif",fontSize:12,color:"rgba(255,255,255,0.72)",fontWeight:400,marginBottom:7}}>{item.title}</div>
                      <div style={{fontFamily:"'Jost',sans-serif",fontSize:11,color:"rgba(255,255,255,0.28)",lineHeight:1.8,fontWeight:300}}>{item.desc}</div>
                    </GlassCard>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          INTERNATIONAL POLICY
          ══════════════════════════════════════════ */}
      <section className="page-pad" style={{padding:"120px 72px",position:"relative",borderTop:"1px solid rgba(255,255,255,0.04)"}}>
        <div style={{maxWidth:1200,margin:"0 auto"}}>
          <Reveal>
            <div style={{textAlign:"center",marginBottom:72}}>
              <SectionLabel>International Policy</SectionLabel>
              <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(32px,4vw,60px)",fontWeight:300,letterSpacing:"-0.02em",color:"#fff",marginBottom:16}}>
                Who Governs <em style={{fontStyle:"italic",color:"rgba(255,255,255,0.55)"}}>Outer Space?</em>
              </h2>
              <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.35)",fontSize:14,maxWidth:620,margin:"0 auto",lineHeight:1.85,fontWeight:300}}>
                Space is governed by a patchwork of voluntary guidelines and international treaties — none of which are legally enforceable. The result is a tragedy of the commons.
              </p>
            </div>
          </Reveal>
          <div className="two-col" style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:12,maxWidth:960,margin:"0 auto"}}>
            {[
              { org:"Outer Space Treaty (1967)", desc:"The foundational document of international space law. Bans weapons of mass destruction in space but contains no provisions about debris, megaconstellations, or end-of-life disposal." },
              { org:"IADC Guidelines (2002)",    desc:"The Inter-Agency Space Debris Coordination Committee — representing 13 space agencies — publishes voluntary mitigation guidelines. Adoption is inconsistent across operators." },
              { org:"UN COPUOS (ongoing)",        desc:"The UN Committee on the Peaceful Uses of Outer Space develops Long-Term Sustainability Guidelines. These are recommendations, not obligations, and lack enforcement mechanisms." },
              { org:"FCC Orbital Rule (2022)",    desc:"The US Federal Communications Commission reduced the post-mission deorbit requirement from 25 to 5 years for US-licensed satellites below 2,000km — a significant tightening of standards." },
            ].map((p,i)=>(
              <Reveal key={i} delay={i*0.1} direction="scale">
                <GlassCard style={{padding:"28px 26px",transition:"all 0.35s",height:"100%"}}
                  onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-5px)";e.currentTarget.style.borderColor="rgba(255,255,255,0.12)";}}
                  onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.borderColor="rgba(255,255,255,0.07)";}}>
                  <div style={{fontFamily:"'Jost',sans-serif",fontSize:12,color:"rgba(255,255,255,0.72)",fontWeight:500,marginBottom:12,letterSpacing:"0.01em"}}>{p.org}</div>
                  <div style={{fontFamily:"'Jost',sans-serif",fontSize:12,color:"rgba(255,255,255,0.3)",lineHeight:1.8,fontWeight:300}}>{p.desc}</div>
                </GlassCard>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.3}>
            <GlassCard style={{padding:"28px 36px",maxWidth:860,margin:"32px auto 0",textAlign:"center"}}>
              <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.35)",fontSize:14,lineHeight:1.9,fontWeight:300}}>
                The fundamental challenge is that <strong style={{color:"rgba(255,255,255,0.62)",fontWeight:400}}>space belongs to no one</strong>, which means responsibility for protecting it belongs to everyone — yet the costs of responsible behaviour fall on individual operators competing commercially. Without binding international law, the incentive structure works against sustainability.
              </p>
            </GlassCard>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          CLOSING — The future
          ══════════════════════════════════════════ */}
      <section className="page-pad" style={{padding:"160px 72px",textAlign:"center",position:"relative",overflow:"hidden",borderTop:"1px solid rgba(255,255,255,0.04)"}}>
        <div style={{position:"absolute",inset:0,zIndex:0}}>
          <img src="https://images.unsplash.com/photo-1538370965046-79c0d6907d47?w=1920&q=60" alt="Space"
            style={{width:"100%",height:"100%",objectFit:"cover",opacity:0.07}}
            onError={e=>e.target.style.display="none"}/>
          <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0.4) 0%,rgba(0,0,0,0.95) 100%)"}}/>
        </div>
        {[1,2,3].map(i=>(
          <div key={i} style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:`${i*300}px`,height:`${i*300}px`,borderRadius:"50%",border:"1px solid rgba(255,255,255,0.03)",animation:`ripple ${i*1.6+1}s ease-out ${i*0.5}s infinite`,pointerEvents:"none",zIndex:1}}/>
        ))}
        <div style={{position:"relative",zIndex:2,maxWidth:720,margin:"0 auto"}}>
          <Reveal>
            <SectionLabel>The Future</SectionLabel>
            <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(36px,5vw,72px)",fontWeight:300,lineHeight:1.04,marginBottom:24,letterSpacing:"-0.02em",color:"#fff"}}>
              The Window is <em style={{fontStyle:"italic",color:"rgba(255,255,255,0.52)"}}>Still Open</em>
            </h2>
            <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.42)",fontSize:16,lineHeight:1.9,marginBottom:20,fontWeight:300}}>
              We have not yet crossed the point of no return. The technologies exist. The guidelines exist. What is missing is the collective will to enforce them globally — and the recognition that orbital space is a shared resource, not a dumping ground.
            </p>
            <p style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.28)",fontSize:14,lineHeight:1.85,marginBottom:52,fontWeight:300}}>
              The choices made in the next decade will determine whether low Earth orbit remains accessible for the next century — or becomes a cautionary tale about the consequences of treating something finite as if it were infinite.
            </p>
            <div style={{display:"flex",gap:16,justifyContent:"center",flexWrap:"wrap"}}>
              <button onClick={()=>navigate(isLoggedIn ? "/tracking" : "/register")}
                style={{background:"transparent",color:"rgba(255,255,255,0.82)",border:"1px solid rgba(255,255,255,0.25)",borderRadius:2,padding:"13px 44px",fontSize:10,fontWeight:300,letterSpacing:"0.24em",cursor:"pointer",fontFamily:"'Jost',sans-serif",textTransform:"uppercase",transition:"all 0.3s"}}
                onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.07)";e.currentTarget.style.borderColor="rgba(255,255,255,0.5)";}}
                onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.borderColor="rgba(255,255,255,0.25)";}}>
                Explore Live Tracker
              </button>
              <button onClick={()=>navigate("/")}
                style={{background:"transparent",color:"rgba(255,255,255,0.35)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:2,padding:"13px 32px",fontSize:10,fontWeight:300,letterSpacing:"0.2em",cursor:"pointer",fontFamily:"'Jost',sans-serif",textTransform:"uppercase",transition:"all 0.3s"}}
                onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.04)";e.currentTarget.style.color="rgba(255,255,255,0.72)";}}
                onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color="rgba(255,255,255,0.35)";}}>
                ← Back to Home
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{borderTop:"1px solid rgba(255,255,255,0.05)",padding:"48px 72px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:24,marginBottom:28}}>
          <div>
            <div style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.5)",fontSize:11,fontWeight:400,letterSpacing:"0.22em",textTransform:"uppercase",marginBottom:10}}>Space Debris Tracker</div>
            <div style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.18)",fontSize:12,lineHeight:1.8,maxWidth:300,fontWeight:300}}>
              An educational awareness platform using real orbital data to visualize the growing challenge of space debris.
            </div>
          </div>
          <div style={{display:"flex",gap:48}}>
            <div>
              <div style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.18)",fontSize:9,letterSpacing:"0.22em",textTransform:"uppercase",marginBottom:14,fontWeight:400}}>Data Sources</div>
              {["NASA ODPO","ESA Space Debris Office","Space-Track.org","IADC Guidelines","UN COPUOS"].map((s,i)=>(
                <div key={i} style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.18)",fontSize:11,marginBottom:7,fontWeight:300}}>{s}</div>
              ))}
            </div>
            <div>
              <div style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.18)",fontSize:9,letterSpacing:"0.22em",textTransform:"uppercase",marginBottom:14,fontWeight:400}}>Navigate</div>
              {[{label:"Home",path:"/"},{label:"Live Tracker",path:"/tracking"},{label:"Help",path:"/help"}].map((l,i)=>(
                <div key={i} onClick={()=>navigate(l.path)}
                  style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.18)",fontSize:11,marginBottom:7,cursor:"pointer",transition:"color 0.2s",fontWeight:300}}
                  onMouseEnter={e=>e.currentTarget.style.color="rgba(255,255,255,0.6)"}
                  onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.18)"}>
                  {l.label}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{borderTop:"1px solid rgba(255,255,255,0.04)",paddingTop:18,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
          <span style={{fontFamily:"'Jost',sans-serif",color:"rgba(255,255,255,0.1)",fontSize:10,fontWeight:300,letterSpacing:"0.04em"}}>
            Data: Space-Track.org · NASA ODPO · ESA Space Debris Office · Real-world estimates
          </span>
          <button onClick={()=>navigate("/")}
            style={{background:"none",border:"none",color:"rgba(255,255,255,0.18)",cursor:"pointer",fontFamily:"'Jost',sans-serif",fontSize:11,letterSpacing:"0.1em",transition:"color 0.2s",fontWeight:300}}
            onMouseEnter={e=>e.currentTarget.style.color="rgba(255,255,255,0.6)"}
            onMouseLeave={e=>e.currentTarget.style.color="rgba(255,255,255,0.18)"}>
            ← Back to Home
          </button>
        </div>
      </footer>
    </div>
  );
}