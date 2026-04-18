import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

// ── Live satellite tracker animation ─────────────────────────────────────────
function SatTracker() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let raf;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener("resize", resize);

    const sats = Array.from({ length: 40 }, (_, i) => ({
      orbitR: 60 + Math.random() * 180, angle: Math.random() * Math.PI * 2,
      speed: 0.003 + Math.random() * 0.015, incline: Math.random() * 0.6 - 0.3,
      color: ["#ffdd59","#00E5FF","#22c55e","#f59e0b"][Math.floor(Math.random()*4)],
      trail: [], size: 2 + Math.random() * 2,
    }));

    const draw = () => {
      ctx.clearRect(0,0,c.width,c.height);
      const X = c.width/2, Y = c.height/2;

      // Earth
      const g = ctx.createRadialGradient(X,Y,10,X,Y,55);
      g.addColorStop(0,"#4a90d9"); g.addColorStop(0.6,"#2563eb"); g.addColorStop(1,"#1e3a6e");
      ctx.beginPath(); ctx.arc(X,Y,55,0,Math.PI*2); ctx.fillStyle=g; ctx.fill();
      // Atmosphere
      const ag = ctx.createRadialGradient(X,Y,55,X,Y,68);
      ag.addColorStop(0,"rgba(100,180,255,0.3)"); ag.addColorStop(1,"rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(X,Y,68,0,Math.PI*2); ctx.fillStyle=ag; ctx.fill();

      sats.forEach(s => {
        s.angle += s.speed;
        const sx = X + Math.cos(s.angle) * s.orbitR;
        const sy = Y + Math.sin(s.angle) * s.orbitR * (0.35 + Math.abs(s.incline));
        s.trail.push({x:sx,y:sy}); if(s.trail.length>18) s.trail.shift();

        // Trail
        s.trail.forEach((pt, i) => {
          ctx.beginPath(); ctx.arc(pt.x,pt.y,s.size*0.5,0,Math.PI*2);
          ctx.fillStyle = s.color+Math.floor((i/s.trail.length)*100).toString(16).padStart(2,"0");
          ctx.fill();
        });

        // Satellite
        const sg = ctx.createRadialGradient(sx,sy,0,sx,sy,s.size*2.5);
        sg.addColorStop(0,s.color+"ff"); sg.addColorStop(1,s.color+"00");
        ctx.beginPath(); ctx.arc(sx,sy,s.size*2.5,0,Math.PI*2); ctx.fillStyle=sg; ctx.fill();
        ctx.beginPath(); ctx.arc(sx,sy,s.size,0,Math.PI*2); ctx.fillStyle=s.color; ctx.fill();
      });

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize",resize); };
  },[]);
  return <canvas ref={ref} style={{width:"100%",height:"100%"}} />;
}

function useReveal() {
  useEffect(() => {
    const observe = () => {
      const els = document.querySelectorAll(".rv");
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if(e.isIntersecting){e.target.style.opacity="1";e.target.style.transform="translateY(0)";obs.unobserve(e.target);} });
      }, { threshold: 0.05, rootMargin: "0px 0px -60px 0px" });
      els.forEach(el => obs.observe(el));
      return obs;
    };
    const obs1 = observe();
    const t = setTimeout(() => { obs1.disconnect(); observe(); }, 400);
    return () => { clearTimeout(t); obs1.disconnect(); };
  }, []);
}
const R = (d=0) => ({ className:"rv", style:{opacity:0,transform:"translateY(40px)",transition:`opacity 0.9s ease ${d}s,transform 0.9s ease ${d}s`} });

const debrisData = [
  {year:"2000",count:8500},{year:"2005",count:10200},{year:"2007",count:12800},
  {year:"2009",count:15400},{year:"2012",count:18900},{year:"2015",count:22100},
  {year:"2018",count:26300},{year:"2020",count:29800},{year:"2022",count:32400},{year:"2024",count:34892},
];

const orbitData = [
  {name:"LEO",value:26500,color:"#ef4444"},{name:"MEO",value:4200,color:"#f59e0b"},
  {name:"GEO",value:2800,color:"#ffdd59"},{name:"HEO",value:1392,color:"#00E5FF"},
];

export default function MonitoringModule() {
  const navigate = useNavigate();
  useReveal();

  return (
    <div style={{backgroundColor:"#000",color:"#fff",fontFamily:"'Orbitron',sans-serif",overflowX:"hidden"}}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:0.6}50%{opacity:1}}
        .card-h:hover{transform:translateY(-5px)!important;border-color:rgba(255,221,89,0.5)!important}
        ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-thumb{background:rgba(255,221,89,0.2);border-radius:2px}
      `}</style>

      {/* NAV */}
      <nav style={{position:"sticky",top:0,zIndex:100,backgroundColor:"rgba(0,0,0,0.92)",borderBottom:"1px solid rgba(255,221,89,0.15)",backdropFilter:"blur(12px)",padding:"14px 48px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div onClick={() => navigate("/awareness")} style={{cursor:"pointer"}}>
          <div style={{color:"#ffdd59",fontWeight:700,fontSize:12,letterSpacing:"0.15em"}}>SPACE DEBRIS TRACKER</div>
          <div style={{color:"#4b5563",fontSize:9,letterSpacing:"0.12em"}}>ORBITAL TRAFFIC MONITORING</div>
        </div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={() => navigate("/awareness")} style={{background:"transparent",color:"#9ca3af",border:"1px solid rgba(255,255,255,0.15)",borderRadius:4,padding:"7px 16px",fontSize:9,fontWeight:700,letterSpacing:"0.1em",cursor:"pointer",fontFamily:"inherit"}}>← BACK</button>
          <button onClick={() => navigate("/tracking")} style={{background:"#ffdd59",color:"#000",border:"none",borderRadius:4,padding:"7px 16px",fontSize:9,fontWeight:700,letterSpacing:"0.1em",cursor:"pointer",fontFamily:"inherit"}}>LIVE TRACKER</button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{minHeight:"100vh",display:"grid",gridTemplateColumns:"1fr 1fr",alignItems:"center",padding:"80px 48px",gap:40,borderBottom:"1px solid rgba(255,221,89,0.08)"}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20,animation:"fadeUp 0.6s ease 0.1s both"}}>
            <div style={{width:40,height:2,backgroundColor:"#ffdd59"}} />
            <span style={{color:"#ffdd59",fontSize:10,letterSpacing:"0.25em",fontWeight:700}}>ORBITAL TRAFFIC MONITORING</span>
          </div>
          <h1 style={{fontSize:"clamp(30px,4vw,60px)",fontWeight:800,lineHeight:1.08,marginBottom:24,animation:"fadeUp 0.7s ease 0.2s both"}}>
            Real-Time<br />Satellite<br /><span style={{color:"#ffdd59"}}>Tracking</span>
          </h1>
          <p style={{color:"#6b7280",fontSize:14,lineHeight:1.85,maxWidth:420,marginBottom:40,animation:"fadeUp 0.7s ease 0.3s both"}}>
            Track active satellites, monitor orbital density, and analyze object movement across different orbital regions using real Space-Track catalog data.
          </p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,maxWidth:380,animation:"fadeUp 0.7s ease 0.4s both"}}>
            {[{v:"28,804",l:"Objects"},{v:"872",l:"Active Sats"},{v:"2,629",l:"Debris"}].map((s,i)=>(
              <div key={i} style={{backgroundColor:"rgba(255,221,89,0.05)",border:"1px solid rgba(255,221,89,0.2)",borderRadius:10,padding:"14px 12px",textAlign:"center"}}>
                <div style={{fontSize:20,fontWeight:800,color:"#ffdd59",marginBottom:4}}>{s.v}</div>
                <div style={{fontSize:9,color:"#6b7280",letterSpacing:"0.1em"}}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{height:500,animation:"fadeUp 1s ease 0.3s both",position:"relative",borderRadius:20,overflow:"hidden"}}>
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/The_Earth_seen_from_Apollo_17.jpg/1200px-The_Earth_seen_from_Apollo_17.jpg"
            alt="Earth" style={{width:"100%",height:"100%",objectFit:"cover",opacity:0.5,position:"absolute",inset:0}}
            onError={e=>e.target.style.display="none"} />
          <div style={{position:"absolute",inset:0}}><SatTracker /></div>
        </div>
      </section>

      {/* DEBRIS GROWTH CHART */}
      <section style={{padding:"100px 48px",borderBottom:"1px solid rgba(255,221,89,0.08)",background:"radial-gradient(ellipse at 30% 50%,rgba(255,221,89,0.05) 0%,transparent 70%)"}}>
        <div {...R(0)} style={{...R(0).style,marginBottom:48}}>
          <div style={{width:40,height:2,backgroundColor:"#ffdd59",marginBottom:16}} />
          <p style={{color:"#ffdd59",fontSize:10,letterSpacing:"0.25em",marginBottom:12,fontWeight:700}}>HISTORICAL DATA</p>
          <h2 style={{fontSize:"clamp(24px,3vw,44px)",fontWeight:800,marginBottom:12}}>Debris Growth Trend</h2>
          <p style={{color:"#6b7280",fontSize:13,maxWidth:480}}>The number of tracked objects has grown by over 300% since 2000 driven by satellite launches, fragmentation events and deliberate anti-satellite tests.</p>
        </div>
        <div {...R(0.2)} style={{...R(0.2).style,backgroundColor:"rgba(10,10,10,0.8)",border:"1px solid rgba(255,221,89,0.15)",borderRadius:16,padding:"32px 24px"}}>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={debrisData}>
              <defs>
                <linearGradient id="dg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ffdd59" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#ffdd59" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
              <XAxis dataKey="year" stroke="#4b5563" style={{fontSize:10}} />
              <YAxis stroke="#4b5563" style={{fontSize:10}} />
              <Tooltip contentStyle={{backgroundColor:"#0a0a0a",border:"1px solid #ffdd59",borderRadius:8,fontSize:11}} />
              <Area type="monotone" dataKey="count" stroke="#ffdd59" strokeWidth={2} fill="url(#dg)" />
            </AreaChart>
          </ResponsiveContainer>
          <div style={{display:"flex",justifyContent:"space-between",marginTop:16,padding:"0 8px"}}>
            <span style={{fontSize:10,color:"#4b5563"}}>Year 2000</span>
            <span style={{color:"#ffdd59",fontWeight:700,fontSize:13}}>+310% Growth since 2000</span>
            <span style={{fontSize:10,color:"#4b5563"}}>Year 2024</span>
          </div>
        </div>
      </section>

      {/* ORBIT DISTRIBUTION */}
      <section style={{padding:"100px 48px",borderBottom:"1px solid rgba(255,221,89,0.08)"}}>
        <div {...R(0)} style={{...R(0).style,marginBottom:48}}>
          <div style={{width:40,height:2,backgroundColor:"#00E5FF",marginBottom:16}} />
          <p style={{color:"#00E5FF",fontSize:10,letterSpacing:"0.25em",marginBottom:12,fontWeight:700}}>ORBIT DISTRIBUTION</p>
          <h2 style={{fontSize:"clamp(24px,3vw,44px)",fontWeight:800}}>Objects by Orbital Region</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,maxWidth:1000,marginBottom:40}}>
          {orbitData.map((o,i)=>(
            <div key={i} {...R(i*0.1)} className="card-h"
              style={{...R(i*0.1).style,backgroundColor:"rgba(0,0,0,0.8)",border:`1px solid ${o.color}30`,borderRadius:14,padding:24,transition:"all 0.3s"}}>
              <div style={{fontSize:24,fontWeight:800,color:o.color,marginBottom:8}}>{o.name}</div>
              <div style={{fontSize:28,fontWeight:900,color:"#fff",marginBottom:4}}>{o.value.toLocaleString()}</div>
              <div style={{fontSize:9,color:"#6b7280",letterSpacing:"0.1em"}}>TRACKED OBJECTS</div>
              <div style={{marginTop:12,height:3,backgroundColor:"rgba(255,255,255,0.1)",borderRadius:2}}>
                <div style={{height:"100%",backgroundColor:o.color,borderRadius:2,width:`${(o.value/26500)*100}%`,transition:"width 1s ease"}} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* OBJECT TYPES */}
      <section style={{padding:"100px 48px",borderBottom:"1px solid rgba(255,221,89,0.08)",background:"radial-gradient(ellipse at 60% 50%,rgba(0,229,255,0.05) 0%,transparent 70%)"}}>
        <div {...R(0)} style={{...R(0).style,textAlign:"center",marginBottom:64}}>
          <div style={{width:40,height:2,backgroundColor:"#00E5FF",margin:"0 auto 16px"}} />
          <p style={{color:"#00E5FF",fontSize:10,letterSpacing:"0.25em",marginBottom:12,fontWeight:700}}>OBJECT CLASSIFICATION</p>
          <h2 style={{fontSize:"clamp(24px,3vw,44px)",fontWeight:800}}>What We Track</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20,maxWidth:900,margin:"0 auto"}}>
          {[
            {type:"PAYLOAD",label:"Active Satellites",count:"872",color:"#22d3ee",desc:"Operational satellites currently providing services including communication, navigation, Earth observation and science missions"},
            {type:"DEBRIS",label:"Debris Objects",count:"2,629",color:"#f87171",desc:"Non-functional fragments from satellite explosions, collisions and degradation — the primary collision threat to operational missions"},
            {type:"ROCKET BODY",label:"Rocket Bodies",count:"1,048",color:"#fb923c",desc:"Spent upper stages from launch vehicles remaining in orbit after delivering their payloads to the target orbit"},
          ].map((t,i)=>(
            <div key={i} {...R(i*0.12)} className="card-h"
              style={{...R(i*0.12).style,backgroundColor:"rgba(0,0,0,0.8)",border:`1px solid ${t.color}30`,borderRadius:16,padding:28,transition:"all 0.3s"}}>
              <span style={{backgroundColor:`${t.color}20`,color:t.color,border:`1px solid ${t.color}40`,fontSize:9,fontWeight:700,padding:"3px 8px",borderRadius:4,display:"inline-block",marginBottom:16}}>{t.type}</span>
              <div style={{fontSize:36,fontWeight:900,color:t.color,marginBottom:6,textShadow:`0 0 20px ${t.color}60`}}>{t.count}</div>
              <div style={{fontSize:13,fontWeight:700,color:"#fff",marginBottom:12}}>{t.label}</div>
              <div style={{fontSize:11,color:"#6b7280",lineHeight:1.7}}>{t.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{padding:"100px 48px",textAlign:"center"}}>
        <div {...R(0)} style={{...R(0).style}}>
          <h2 style={{fontSize:"clamp(24px,3vw,44px)",fontWeight:800,marginBottom:20}}>
            See It Live on the <span style={{color:"#ffdd59"}}>3D Globe</span>
          </h2>
          <p style={{color:"#6b7280",fontSize:14,maxWidth:400,margin:"0 auto 40px",lineHeight:1.8}}>
            Visualize all 28,804 tracked objects in real-time on our interactive CesiumJS globe.
          </p>
          <button onClick={() => navigate("/tracking")}
            style={{backgroundColor:"#ffdd59",color:"#000",border:"none",borderRadius:4,padding:"14px 44px",fontSize:11,fontWeight:700,letterSpacing:"0.15em",cursor:"pointer",fontFamily:"inherit",boxShadow:"0 0 40px rgba(255,221,89,0.5)",transition:"all 0.25s"}}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 0 70px rgba(255,221,89,0.8)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 0 40px rgba(255,221,89,0.5)";}}>
            OPEN LIVE TRACKER
          </button>
        </div>
      </section>
    </div>
  );
}