import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

// ── Debris field canvas ───────────────────────────────────────────────────────
function DebrisField() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let raf;
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener("resize", resize);

    const X = () => c.width/2, Y = () => c.height/2;

    // Generate debris in multiple orbital shells
    const debris = Array.from({length:350}, () => {
      const shell = Math.floor(Math.random()*5);
      const radii = [65, 100, 140, 185, 230];
      return {
        r: radii[shell] + (Math.random()-0.5)*20,
        angle: Math.random()*Math.PI*2,
        speed: (0.002+Math.random()*0.008) * (Math.random()>0.5?1:-1),
        size: Math.random()*2+0.5,
        color: ["#ef4444","#f87171","#f97316","#ffdd59","#9ca3af"][shell],
        blink: Math.random()*Math.PI*2,
        blinkSpeed: Math.random()*0.05+0.01,
      };
    });

    const draw = () => {
      ctx.clearRect(0,0,c.width,c.height);
      const cx = X(), cy = Y();

      // Orbit rings
      [65,100,140,185,230].forEach((r,i) => {
        ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2);
        ctx.strokeStyle = ["#ef4444","#f97316","#ffdd59","#4ade80","#60a5fa"][i]+"15";
        ctx.lineWidth = 1; ctx.stroke();
      });

      // Earth
      const g = ctx.createRadialGradient(cx-10,cy-10,5,cx,cy,58);
      g.addColorStop(0,"#5a9fd4"); g.addColorStop(0.5,"#2563eb"); g.addColorStop(1,"#1e3a6e");
      ctx.beginPath(); ctx.arc(cx,cy,58,0,Math.PI*2); ctx.fillStyle=g; ctx.fill();

      // Earth grid lines
      ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth=0.5;
      for(let i=0;i<6;i++){
        ctx.beginPath(); ctx.arc(cx,cy,58,i*Math.PI/3,(i+1)*Math.PI/3); ctx.stroke();
      }

      // Debris particles
      debris.forEach(d => {
        d.angle += d.speed; d.blink += d.blinkSpeed;
        const dx = cx + Math.cos(d.angle)*d.r;
        const dy = cy + Math.sin(d.angle)*d.r;
        const op = 0.5 + Math.sin(d.blink)*0.4;
        ctx.beginPath(); ctx.arc(dx,dy,d.size,0,Math.PI*2);
        ctx.fillStyle = d.color + Math.floor(op*255).toString(16).padStart(2,"0");
        ctx.fill();
      });

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize",resize); };
  },[]);
  return <canvas ref={ref} style={{width:"100%",height:"100%"}} />;
}

// ── Collision risk animation ───────────────────────────────────────────────────
function CollisionAnim() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    let raf, t=0;
    const resize = () => { c.width=c.offsetWidth; c.height=c.offsetHeight; };
    resize(); window.addEventListener("resize",resize);

    let phase="approach", explosion=null;

    const draw = () => {
      t++;
      ctx.clearRect(0,0,c.width,c.height);
      const cx=c.width/2, cy=c.height/2;

      if(phase==="approach") {
        const prog = (t%240)/240;
        const s1x = cx - 150*(1-prog) - 20;
        const s2x = cx + 150*(1-prog) + 20;
        // Satellite 1
        ctx.beginPath(); ctx.arc(s1x,cy,10,0,Math.PI*2); ctx.fillStyle="#00E5FF"; ctx.fill();
        const g1=ctx.createRadialGradient(s1x,cy,0,s1x,cy,20);
        g1.addColorStop(0,"rgba(0,229,255,0.3)"); g1.addColorStop(1,"rgba(0,229,255,0)");
        ctx.beginPath(); ctx.arc(s1x,cy,20,0,Math.PI*2); ctx.fillStyle=g1; ctx.fill();
        // Debris
        ctx.beginPath(); ctx.arc(s2x,cy,6,0,Math.PI*2); ctx.fillStyle="#ef4444"; ctx.fill();
        // Velocity arrows
        ctx.strokeStyle="#00E5FF44"; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(s1x-25,cy); ctx.lineTo(s1x-5,cy); ctx.stroke();
        ctx.strokeStyle="#ef444444";
        ctx.beginPath(); ctx.moveTo(s2x+25,cy); ctx.lineTo(s2x+5,cy); ctx.stroke();

        if(Math.abs(s1x-s2x)<30 && t%240>200) { phase="explode"; explosion={x:cx,y:cy,particles:[],t:0}; }
      }

      if(phase==="explode" && explosion) {
        explosion.t++;
        if(explosion.t===1) {
          for(let i=0;i<60;i++){
            const a=Math.random()*Math.PI*2, s=Math.random()*5+1;
            explosion.particles.push({x:cx,y:cy,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:Math.random()*4+1,color:["#ef4444","#f97316","#ffdd59"][Math.floor(Math.random()*3)],life:1});
          }
        }
        explosion.particles.forEach(p=>{
          p.x+=p.vx; p.y+=p.vy; p.life-=0.015; p.vx*=0.98; p.vy*=0.98;
          const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*2);
          g.addColorStop(0,p.color+Math.floor(p.life*255).toString(16).padStart(2,"0"));
          g.addColorStop(1,p.color+"00");
          ctx.beginPath(); ctx.arc(p.x,p.y,p.r*2,0,Math.PI*2); ctx.fillStyle=g; ctx.fill();
          ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fillStyle=p.color; ctx.fill();
        });
        explosion.particles = explosion.particles.filter(p=>p.life>0);
        if(explosion.particles.length===0) { phase="approach"; t=0; explosion=null; }
      }

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize",resize); };
  },[]);
  return <canvas ref={ref} style={{width:"100%",height:"100%"}} />;
}

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".rv");
    const obs = new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.style.opacity="1";e.target.style.transform="translateY(0)";obs.unobserve(e.target);}});},{threshold:0.08});
    els.forEach(el=>obs.observe(el));
    return ()=>obs.disconnect();
  });
}
const R=(d=0)=>({className:"rv",style:{opacity:0,transform:"translateY(40px)",transition:`opacity 0.9s ease ${d}s,transform 0.9s ease ${d}s`}});

const densityData=[
  {name:"LEO",debris:26500},{name:"MEO",debris:4200},{name:"GEO",debris:2800},{name:"HEO",debris:1392}
];
const typeData=[
  {name:"Debris",value:2629,color:"#ef4444"},{name:"R/Body",value:1048,color:"#f59e0b"},
  {name:"Satellite",value:872,color:"#22d3ee"},{name:"Unknown",value:451,color:"#9ca3af"},
];

export default function DebrisModule() {
  const navigate = useNavigate();
  useReveal();

  return (
    <div style={{backgroundColor:"#000",color:"#fff",fontFamily:"'Orbitron',sans-serif",overflowX:"hidden"}}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
        .card-h:hover{transform:translateY(-5px)!important;border-color:rgba(239,68,68,0.5)!important}
        ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-thumb{background:rgba(255,221,89,0.2);border-radius:2px}
      `}</style>

      {/* NAV */}
      <nav style={{position:"sticky",top:0,zIndex:100,backgroundColor:"rgba(0,0,0,0.92)",borderBottom:"1px solid rgba(255,221,89,0.15)",backdropFilter:"blur(12px)",padding:"14px 48px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div onClick={()=>navigate("/awareness")} style={{cursor:"pointer"}}>
          <div style={{color:"#ffdd59",fontWeight:700,fontSize:12,letterSpacing:"0.15em"}}>SPACE DEBRIS TRACKER</div>
          <div style={{color:"#4b5563",fontSize:9,letterSpacing:"0.12em"}}>SPACE DEBRIS AWARENESS</div>
        </div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={()=>navigate("/awareness")} style={{background:"transparent",color:"#9ca3af",border:"1px solid rgba(255,255,255,0.15)",borderRadius:4,padding:"7px 16px",fontSize:9,fontWeight:700,letterSpacing:"0.1em",cursor:"pointer",fontFamily:"inherit"}}>← BACK</button>
          <button onClick={()=>navigate("/tracking")} style={{background:"#ffdd59",color:"#000",border:"none",borderRadius:4,padding:"7px 16px",fontSize:9,fontWeight:700,letterSpacing:"0.1em",cursor:"pointer",fontFamily:"inherit"}}>LIVE TRACKER</button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{minHeight:"100vh",display:"grid",gridTemplateColumns:"1fr 1fr",alignItems:"center",padding:"80px 48px",gap:40,borderBottom:"1px solid rgba(255,221,89,0.08)"}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20,animation:"fadeUp 0.6s ease 0.1s both"}}>
            <div style={{width:40,height:2,backgroundColor:"#ef4444"}} />
            <span style={{color:"#ef4444",fontSize:10,letterSpacing:"0.25em",fontWeight:700}}>SPACE DEBRIS AWARENESS</span>
          </div>
          <h1 style={{fontSize:"clamp(30px,4vw,60px)",fontWeight:800,lineHeight:1.08,marginBottom:24,animation:"fadeUp 0.7s ease 0.2s both"}}>
            Visualizing the<br />Debris<br /><span style={{color:"#ef4444"}}>Cloud</span>
          </h1>
          <p style={{color:"#6b7280",fontSize:14,lineHeight:1.85,maxWidth:420,marginBottom:40,animation:"fadeUp 0.7s ease 0.3s both"}}>
            Each particle in this visualization represents real tracked debris orbiting Earth. Most debris travels at 7-8 km/s — fast enough to destroy a satellite on impact.
          </p>
          <div style={{display:"flex",flexDirection:"column",gap:10,animation:"fadeUp 0.7s ease 0.4s both"}}>
            {[{v:"28,804",l:"Tracked objects > 10cm",c:"#ef4444"},{v:"~500,000",l:"Objects 1-10cm (untracked)",c:"#f59e0b"},{v:"~130M",l:"Objects < 1cm (untracked)",c:"#ffdd59"}].map((s,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",backgroundColor:"rgba(0,0,0,0.7)",border:"1px solid rgba(239,68,68,0.15)",borderRadius:8,padding:"12px 16px"}}>
                <span style={{fontSize:11,color:"#9ca3af"}}>{s.l}</span>
                <span style={{fontSize:16,fontWeight:800,color:s.c}}>{s.v}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{height:520,animation:"fadeUp 1s ease 0.3s both",position:"relative",borderRadius:20,overflow:"hidden"}}>
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Low_earth_orbit_space_debris.jpg/1280px-Low_earth_orbit_space_debris.jpg"
            alt="Space debris" style={{width:"100%",height:"100%",objectFit:"cover",opacity:0.5,position:"absolute",inset:0}}
            onError={e=>e.target.style.display="none"} />
          <div style={{position:"absolute",inset:0}}><DebrisField /></div>
        </div>
      </section>

      {/* COLLISION ANIMATION */}
      <section style={{padding:"100px 48px",borderBottom:"1px solid rgba(255,221,89,0.08)",background:"radial-gradient(ellipse at 70% 50%,rgba(239,68,68,0.08) 0%,transparent 70%)",display:"grid",gridTemplateColumns:"1fr 1fr",gap:60,alignItems:"center"}}>
        <div {...R(0)} style={{...R(0).style,height:340,borderRadius:20,overflow:"hidden",position:"relative"}}>
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/The_earth_at_night.jpg/1280px-The_earth_at_night.jpg"
            alt="Earth night" style={{width:"100%",height:"100%",objectFit:"cover",opacity:0.3,position:"absolute",inset:0}}
            onError={e=>e.target.style.display="none"} />
          <div style={{position:"absolute",inset:0}}><CollisionAnim /></div>
        </div>
        <div {...R(0.15)}>
          <div style={{width:40,height:2,backgroundColor:"#ef4444",marginBottom:16}} />
          <p style={{color:"#ef4444",fontSize:10,letterSpacing:"0.25em",marginBottom:12,fontWeight:700}}>IMPACT PHYSICS</p>
          <h2 style={{fontSize:"clamp(24px,3vw,40px)",fontWeight:800,lineHeight:1.1,marginBottom:20}}>
            What Happens<br /><span style={{color:"#ef4444"}}>On Impact</span>
          </h2>
          <p style={{color:"#6b7280",fontSize:13,lineHeight:1.85,marginBottom:28}}>
            At orbital velocities of 7-8 km/s relative speed, even a 1cm fragment carries the kinetic energy of a hand grenade. A collision destroys both objects and creates thousands of new fragments.
          </p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            {[{l:"Relative Speed",v:"7-8 km/s"},{l:"Energy Released",v:"~1 TNT/kg"},{l:"New Fragments",v:"1,000s"},{l:"Orbital Lifetime",v:"Years+"}].map((s,i)=>(
              <div key={i} style={{backgroundColor:"rgba(239,68,68,0.06)",border:"1px solid rgba(239,68,68,0.2)",borderRadius:8,padding:"12px 14px"}}>
                <div style={{fontSize:9,color:"#9ca3af",letterSpacing:"0.1em",marginBottom:4}}>{s.l}</div>
                <div style={{fontSize:16,fontWeight:800,color:"#ef4444"}}>{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DENSITY CHART */}
      <section style={{padding:"100px 48px",borderBottom:"1px solid rgba(255,221,89,0.08)"}}>
        <div {...R(0)} style={{...R(0).style,marginBottom:48}}>
          <div style={{width:40,height:2,backgroundColor:"#ffdd59",marginBottom:16}} />
          <p style={{color:"#ffdd59",fontSize:10,letterSpacing:"0.25em",marginBottom:12,fontWeight:700}}>DENSITY ANALYSIS</p>
          <h2 style={{fontSize:"clamp(24px,3vw,44px)",fontWeight:800}}>Debris by Orbital Region</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:24,maxWidth:1000}}>
          <div {...R(0.1)} style={{...R(0.1).style,backgroundColor:"rgba(10,10,10,0.8)",border:"1px solid rgba(255,221,89,0.15)",borderRadius:16,padding:"28px 20px"}}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={densityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
                <XAxis dataKey="name" stroke="#4b5563" style={{fontSize:11}} />
                <YAxis stroke="#4b5563" style={{fontSize:10}} />
                <Tooltip contentStyle={{backgroundColor:"#0a0a0a",border:"1px solid #ffdd59",borderRadius:8,fontSize:11}} />
                <Bar dataKey="debris" fill="#ef4444" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div {...R(0.2)} style={{...R(0.2).style,backgroundColor:"rgba(10,10,10,0.8)",border:"1px solid rgba(255,221,89,0.15)",borderRadius:16,padding:"28px 20px"}}>
            <PieChart width={200} height={200} style={{margin:"0 auto"}}>
              <Pie data={typeData} cx={100} cy={100} innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
                {typeData.map((t,i)=><Cell key={i} fill={t.color} />)}
              </Pie>
              <Tooltip contentStyle={{backgroundColor:"#0a0a0a",border:"1px solid #ffdd59",fontSize:10}} />
            </PieChart>
            <div style={{display:"flex",flexDirection:"column",gap:6,marginTop:8}}>
              {typeData.map((t,i)=>(
                <div key={i} style={{display:"flex",alignItems:"center",gap:8,fontSize:10}}>
                  <div style={{width:8,height:8,borderRadius:2,backgroundColor:t.color,flexShrink:0}} />
                  <span style={{color:"#9ca3af"}}>{t.name}</span>
                  <span style={{color:"#fff",marginLeft:"auto",fontWeight:700}}>{t.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* NOTABLE EVENTS */}
      <section style={{padding:"100px 48px",borderBottom:"1px solid rgba(255,221,89,0.08)",background:"radial-gradient(ellipse at 40% 50%,rgba(239,68,68,0.06) 0%,transparent 70%)"}}>
        <div {...R(0)} style={{...R(0).style,marginBottom:48}}>
          <div style={{width:40,height:2,backgroundColor:"#ef4444",marginBottom:16}} />
          <p style={{color:"#ef4444",fontSize:10,letterSpacing:"0.25em",marginBottom:12,fontWeight:700}}>HISTORICAL EVENTS</p>
          <h2 style={{fontSize:"clamp(24px,3vw,44px)",fontWeight:800}}>Major Debris Events</h2>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:12,maxWidth:800}}>
          {[
            {year:"1978",event:"Cosmos 954 Reentry",desc:"Soviet satellite carrying nuclear reactor reentered over Canada scattering radioactive debris",color:"#f59e0b"},
            {year:"2007",event:"Chinese ASAT Test",desc:"China destroyed its own weather satellite Fengyun-1C creating over 3,000 trackable debris pieces",color:"#ef4444"},
            {year:"2009",event:"Iridium-Cosmos Collision",desc:"First accidental collision between two satellites — Iridium 33 and Cosmos 2251 — creating 2,000+ fragments",color:"#ef4444"},
            {year:"2021",event:"Russian ASAT Test",desc:"Russia destroyed Cosmos 1408 creating over 1,500 trackable fragments threatening the ISS crew",color:"#dc2626"},
          ].map((e,i)=>(
            <div key={i} {...R(i*0.08)} className="card-h"
              style={{...R(i*0.08).style,backgroundColor:"rgba(0,0,0,0.8)",border:`1px solid ${e.color}30`,borderRadius:12,padding:"18px 22px",display:"flex",gap:20,alignItems:"flex-start",transition:"all 0.3s"}}>
              <div style={{fontSize:14,fontWeight:800,color:e.color,flexShrink:0,minWidth:40}}>{e.year}</div>
              <div>
                <div style={{fontSize:12,fontWeight:700,color:"#fff",marginBottom:6}}>{e.event}</div>
                <div style={{fontSize:11,color:"#6b7280",lineHeight:1.65}}>{e.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{padding:"100px 48px",textAlign:"center"}}>
        <div {...R(0)} style={{...R(0).style}}>
          <h2 style={{fontSize:"clamp(24px,3vw,44px)",fontWeight:800,marginBottom:20}}>
            Track Debris <span style={{color:"#ef4444"}}>Live</span>
          </h2>
          <p style={{color:"#6b7280",fontSize:14,maxWidth:400,margin:"0 auto 40px",lineHeight:1.8}}>
            See all 28,804 tracked objects on our real-time 3D globe with color-coded orbital inclination.
          </p>
          <div style={{display:"flex",gap:12,justifyContent:"center"}}>
            <button onClick={()=>navigate("/tracking")}
              style={{backgroundColor:"#ffdd59",color:"#000",border:"none",borderRadius:4,padding:"14px 40px",fontSize:11,fontWeight:700,letterSpacing:"0.15em",cursor:"pointer",fontFamily:"inherit",boxShadow:"0 0 40px rgba(255,221,89,0.5)",transition:"all 0.25s"}}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";}}
              onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";}}>
              OPEN LIVE TRACKER
            </button>
            <button onClick={()=>navigate("/awareness/risk")}
              style={{background:"transparent",color:"#ef4444",border:"1px solid rgba(239,68,68,0.4)",borderRadius:4,padding:"14px 28px",fontSize:11,fontWeight:700,letterSpacing:"0.1em",cursor:"pointer",fontFamily:"inherit",transition:"all 0.25s"}}
              onMouseEnter={e=>{e.currentTarget.style.backgroundColor="rgba(239,68,68,0.08)";}}
              onMouseLeave={e=>{e.currentTarget.style.backgroundColor="transparent";}}>
              VIEW RISK CENTER →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}