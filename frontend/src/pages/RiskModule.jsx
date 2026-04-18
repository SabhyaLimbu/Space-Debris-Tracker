import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";

// ── Radar sweep animation ─────────────────────────────────────────────────────
function RadarAnim() {
  const ref = useRef(null);
  useEffect(()=>{
    const c=ref.current; if(!c) return;
    const ctx=c.getContext("2d"); let raf, angle=0;
    const resize=()=>{c.width=c.offsetWidth;c.height=c.offsetHeight;};
    resize(); window.addEventListener("resize",resize);

    const blips=[
      {a:0.8,r:90,color:"#ef4444",size:5},{a:2.1,r:60,color:"#ef4444",size:4},
      {a:4.5,r:120,color:"#f59e0b",size:4},{a:1.3,r:80,color:"#f59e0b",size:3},
      {a:3.7,r:140,color:"#ffdd59",size:3},{a:5.2,r:70,color:"#ffdd59",size:3},
      {a:0.3,r:110,color:"#22c55e",size:2},{a:2.9,r:95,color:"#22c55e",size:2},
      {a:4.1,r:55,color:"#22c55e",size:2},{a:1.8,r:130,color:"#22c55e",size:2},
    ].map(b=>({...b,alpha:0,fadeAt:-1}));

    const draw=()=>{
      const X=c.width/2,Y=c.height/2,R=Math.min(X,Y)*0.88;
      ctx.clearRect(0,0,c.width,c.height);

      // Rings
      [0.25,0.5,0.75,1].forEach(f=>{
        ctx.beginPath();ctx.arc(X,Y,R*f,0,Math.PI*2);
        ctx.strokeStyle="rgba(0,229,255,0.1)";ctx.lineWidth=1;ctx.stroke();
      });
      // Cross lines
      ctx.strokeStyle="rgba(0,229,255,0.08)";ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(X-R,Y);ctx.lineTo(X+R,Y);ctx.stroke();
      ctx.beginPath();ctx.moveTo(X,Y-R);ctx.lineTo(X,Y+R);ctx.stroke();
      // Diagonal lines
      [45,135].forEach(deg=>{
        const rad=deg*Math.PI/180;
        ctx.beginPath();ctx.moveTo(X-Math.cos(rad)*R,Y-Math.sin(rad)*R);ctx.lineTo(X+Math.cos(rad)*R,Y+Math.sin(rad)*R);ctx.stroke();
      });

      // Sweep trail
      for(let i=0;i<80;i++){
        const a=angle-(i*Math.PI/180);
        const op=(1-i/80)*0.4;
        ctx.beginPath();ctx.moveTo(X,Y);ctx.arc(X,Y,R,a,a+Math.PI/180);
        ctx.fillStyle=`rgba(0,229,255,${op})`;ctx.fill();
      }
      // Sweep line
      ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X+Math.cos(angle)*R,Y+Math.sin(angle)*R);
      ctx.strokeStyle="rgba(0,229,255,0.95)";ctx.lineWidth=1.5;ctx.stroke();

      // Blips
      blips.forEach(b=>{
        const diff=((angle-b.a)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
        if(diff<0.06){b.fadeAt=Date.now();b.alpha=1;}
        if(b.fadeAt>0)b.alpha=Math.max(0,1-(Date.now()-b.fadeAt)/2500);
        if(b.alpha>0){
          const bx=X+Math.cos(b.a)*b.r*(R/155);
          const by=Y+Math.sin(b.a)*b.r*(R/155);
          ctx.globalAlpha=b.alpha;
          const g=ctx.createRadialGradient(bx,by,0,bx,by,b.size*3);
          g.addColorStop(0,b.color+"ff");g.addColorStop(1,b.color+"00");
          ctx.beginPath();ctx.arc(bx,by,b.size*3,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
          ctx.beginPath();ctx.arc(bx,by,b.size,0,Math.PI*2);ctx.fillStyle=b.color;ctx.fill();
          ctx.globalAlpha=1;
        }
      });

      // Labels
      ctx.fillStyle="rgba(0,229,255,0.4)";ctx.font="8px 'Orbitron',monospace";
      ["LEO","MEO","GEO","HEO"].forEach((l,i)=>{
        ctx.fillText(l,X+R*(i+1)*0.22+2,Y-4);
      });

      // Center
      ctx.beginPath();ctx.arc(X,Y,5,0,Math.PI*2);ctx.fillStyle="#00E5FF";ctx.fill();

      angle+=0.022;
      raf=requestAnimationFrame(draw);
    };
    draw();
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);};
  },[]);
  return <canvas ref={ref} style={{width:"100%",height:"100%"}} />;
}

// ── Risk gauge animation ──────────────────────────────────────────────────────
function RiskGauge({value=0.963, label="HIGH RISK", color="#ef4444"}) {
  const ref = useRef(null);
  useEffect(()=>{
    const c=ref.current; if(!c) return;
    const ctx=c.getContext("2d"); let raf,t=0;
    c.width=200;c.height=120;

    const draw=()=>{
      t=Math.min(t+0.03,1);
      ctx.clearRect(0,0,200,120);
      const X=100,Y=110,R=80;
      const startA=Math.PI,endA=2*Math.PI;

      // Background arc
      ctx.beginPath();ctx.arc(X,Y,R,startA,endA);
      ctx.strokeStyle="rgba(255,255,255,0.08)";ctx.lineWidth=12;ctx.stroke();

      // Value arc
      const progress=startA+(endA-startA)*value*t;
      const g=ctx.createLinearGradient(X-R,Y,X+R,Y);
      g.addColorStop(0,"#22c55e");g.addColorStop(0.5,"#f59e0b");g.addColorStop(1,color);
      ctx.beginPath();ctx.arc(X,Y,R,startA,progress);
      ctx.strokeStyle=g;ctx.lineWidth=12;ctx.lineCap="round";ctx.stroke();

      // Value text
      ctx.fillStyle="#fff";ctx.font=`bold 22px 'Orbitron',monospace`;ctx.textAlign="center";
      ctx.fillText((value*100*t).toFixed(1)+"%",X,Y-18);
      ctx.fillStyle=color;ctx.font=`bold 9px 'Orbitron',monospace`;
      ctx.fillText(label,X,Y-4);

      if(t<1) raf=requestAnimationFrame(draw);
    };
    draw();
    return ()=>cancelAnimationFrame(raf);
  },[value]);
  return <canvas ref={ref} style={{width:200,height:120}} />;
}

function useReveal(){
  useEffect(()=>{
    const els=document.querySelectorAll(".rv");
    const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.style.opacity="1";e.target.style.transform="translateY(0)";obs.unobserve(e.target);}});},{threshold:0.08});
    els.forEach(el=>obs.observe(el));
    return ()=>obs.disconnect();
  });
}
const R=(d=0)=>({className:"rv",style:{opacity:0,transform:"translateY(40px)",transition:`opacity 0.9s ease ${d}s,transform 0.9s ease ${d}s`}});

const trendData=[
  {t:"T-5",pc:0.001},{t:"T-4",pc:0.003},{t:"T-3",pc:0.012},{t:"T-2",pc:0.08},{t:"T-1",pc:0.35},{t:"TCA",pc:0.963}
];
const modelData=[
  {metric:"Accuracy",LogReg:87,LLM:91},{metric:"Precision",LogReg:84,LLM:89},
  {metric:"Recall",LogReg:81,LLM:88},{metric:"F1",LogReg:82,LLM:88},{metric:"ROC-AUC",LogReg:99.5,LLM:92},
];

export default function RiskModule() {
  const navigate=useNavigate();
  useReveal();

  return (
    <div style={{backgroundColor:"#000",color:"#fff",fontFamily:"'Orbitron',sans-serif",overflowX:"hidden"}}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:0.6}50%{opacity:1}}
        .card-h:hover{transform:translateY(-5px)!important;border-color:rgba(239,68,68,0.5)!important}
        ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-thumb{background:rgba(255,221,89,0.2);border-radius:2px}
      `}</style>

      {/* NAV */}
      <nav style={{position:"sticky",top:0,zIndex:100,backgroundColor:"rgba(0,0,0,0.92)",borderBottom:"1px solid rgba(255,221,89,0.15)",backdropFilter:"blur(12px)",padding:"14px 48px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div onClick={()=>navigate("/awareness")} style={{cursor:"pointer"}}>
          <div style={{color:"#ffdd59",fontWeight:700,fontSize:12,letterSpacing:"0.15em"}}>SPACE DEBRIS TRACKER</div>
          <div style={{color:"#4b5563",fontSize:9,letterSpacing:"0.12em"}}>COLLISION & RISK ALERTS</div>
        </div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={()=>navigate("/awareness")} style={{background:"transparent",color:"#9ca3af",border:"1px solid rgba(255,255,255,0.15)",borderRadius:4,padding:"7px 16px",fontSize:9,fontWeight:700,letterSpacing:"0.1em",cursor:"pointer",fontFamily:"inherit"}}>← BACK</button>
          <button onClick={()=>navigate("/collisions")} style={{background:"#ef4444",color:"#fff",border:"none",borderRadius:4,padding:"7px 16px",fontSize:9,fontWeight:700,letterSpacing:"0.1em",cursor:"pointer",fontFamily:"inherit"}}>LIVE ALERTS</button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{minHeight:"100vh",display:"grid",gridTemplateColumns:"1fr 1fr",alignItems:"center",padding:"80px 48px",gap:40,borderBottom:"1px solid rgba(255,221,89,0.08)"}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20,animation:"fadeUp 0.6s ease 0.1s both"}}>
            <div style={{width:40,height:2,backgroundColor:"#ef4444"}} />
            <span style={{color:"#ef4444",fontSize:10,letterSpacing:"0.25em",fontWeight:700}}>COLLISION & RISK ALERTS</span>
          </div>
          <h1 style={{fontSize:"clamp(30px,4vw,60px)",fontWeight:800,lineHeight:1.08,marginBottom:24,animation:"fadeUp 0.7s ease 0.2s both"}}>
            AI-Powered<br />Collision<br /><span style={{color:"#ef4444"}}>Prediction</span>
          </h1>
          <p style={{color:"#6b7280",fontSize:14,lineHeight:1.85,maxWidth:420,marginBottom:40,animation:"fadeUp 0.7s ease 0.3s both"}}>
            Our Logistic Regression model processes 16 conjunction parameters to predict collision probability in real time with 99.5% ROC-AUC score.
          </p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,maxWidth:360,animation:"fadeUp 0.7s ease 0.4s both"}}>
            {[{v:"99.5%",l:"ROC-AUC Score"},{v:"87%",l:"Model Accuracy"},{v:"162,634",l:"Training Events"},{v:"16",l:"Input Features"}].map((s,i)=>(
              <div key={i} style={{backgroundColor:"rgba(239,68,68,0.06)",border:"1px solid rgba(239,68,68,0.2)",borderRadius:10,padding:"14px 12px",textAlign:"center"}}>
                <div style={{fontSize:20,fontWeight:800,color:"#ef4444",marginBottom:4}}>{s.v}</div>
                <div style={{fontSize:9,color:"#6b7280",letterSpacing:"0.1em"}}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{height:500,animation:"fadeUp 1s ease 0.3s both",position:"relative",borderRadius:20,overflow:"hidden"}}>
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/The_Earth_seen_from_Apollo_17.jpg/1200px-The_Earth_seen_from_Apollo_17.jpg"
            alt="Earth" style={{width:"100%",height:"100%",objectFit:"cover",opacity:0.25,position:"absolute",inset:0}}
            onError={e=>e.target.style.display="none"} />
          <div style={{position:"absolute",inset:0}}><RadarAnim /></div>
        </div>
      </section>

      {/* RISK GAUGES */}
      <section style={{padding:"100px 48px",borderBottom:"1px solid rgba(255,221,89,0.08)",background:"radial-gradient(ellipse at 50% 50%,rgba(239,68,68,0.06) 0%,transparent 70%)"}}>
        <div {...R(0)} style={{...R(0).style,textAlign:"center",marginBottom:64}}>
          <div style={{width:40,height:2,backgroundColor:"#ef4444",margin:"0 auto 16px"}} />
          <p style={{color:"#ef4444",fontSize:10,letterSpacing:"0.25em",marginBottom:12,fontWeight:700}}>REAL PREDICTIONS</p>
          <h2 style={{fontSize:"clamp(24px,3vw,44px)",fontWeight:800}}>Sample Collision Probabilities</h2>
          <p style={{color:"#6b7280",fontSize:13,maxWidth:500,margin:"16px auto 0"}}>These are real outputs from our Logistic Regression model on actual conjunction events from our dataset.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20,maxWidth:900,margin:"0 auto"}}>
          {[
            {value:0.963,label:"HIGH RISK",color:"#ef4444",id:"CONJ-7",miss:"21 km",speed:"13,342 m/s"},
            {value:0.201,label:"MEDIUM RISK",color:"#f59e0b",id:"CONJ-45",miss:"1,200 km",speed:"9,800 m/s"},
            {value:0.021,label:"LOW RISK",color:"#22c55e",id:"CONJ-102",miss:"14,923 km",speed:"7,500 m/s"},
          ].map((g,i)=>(
            <div key={i} {...R(i*0.12)} className="card-h"
              style={{...R(i*0.12).style,backgroundColor:"rgba(0,0,0,0.8)",border:`1px solid ${g.color}30`,borderRadius:16,padding:"24px 20px",textAlign:"center",transition:"all 0.3s"}}>
              <div style={{margin:"0 auto 16px",width:"fit-content"}}><RiskGauge value={g.value} label={g.label} color={g.color} /></div>
              <div style={{fontSize:12,fontWeight:700,color:"#fff",marginBottom:8}}>{g.id}</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                <div style={{fontSize:10,color:"#6b7280"}}>Miss Dist<br /><span style={{color:"#fff",fontWeight:700}}>{g.miss}</span></div>
                <div style={{fontSize:10,color:"#6b7280"}}>Rel Speed<br /><span style={{color:"#fff",fontWeight:700}}>{g.speed}</span></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PC TREND */}
      <section style={{padding:"100px 48px",borderBottom:"1px solid rgba(255,221,89,0.08)"}}>
        <div {...R(0)} style={{...R(0).style,marginBottom:48}}>
          <div style={{width:40,height:2,backgroundColor:"#ffdd59",marginBottom:16}} />
          <p style={{color:"#ffdd59",fontSize:10,letterSpacing:"0.25em",marginBottom:12,fontWeight:700}}>RISK TREND</p>
          <h2 style={{fontSize:"clamp(24px,3vw,44px)",fontWeight:800,marginBottom:12}}>Probability Over Time</h2>
          <p style={{color:"#6b7280",fontSize:13,maxWidth:480}}>Collision probability increases as two objects approach closest approach — called TCA (Time of Closest Approach). Our system tracks this trend in real time.</p>
        </div>
        <div {...R(0.1)} style={{...R(0.1).style,backgroundColor:"rgba(10,10,10,0.8)",border:"1px solid rgba(255,221,89,0.15)",borderRadius:16,padding:"32px 24px",maxWidth:800}}>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
              <XAxis dataKey="t" stroke="#4b5563" style={{fontSize:11}} label={{value:"Days to TCA",position:"insideBottom",offset:-5,style:{fill:"#6b7280",fontSize:10}}} />
              <YAxis stroke="#4b5563" style={{fontSize:10}} tickFormatter={v=>`${(v*100).toFixed(0)}%`} />
              <Tooltip contentStyle={{backgroundColor:"#0a0a0a",border:"1px solid #ffdd59",borderRadius:8,fontSize:11}} formatter={v=>[`${(v*100).toFixed(1)}%`,"Collision Probability"]} />
              <Line type="monotone" dataKey="pc" stroke="#ef4444" strokeWidth={2.5} dot={{fill:"#ef4444",r:5}} />
            </LineChart>
          </ResponsiveContainer>
          <div style={{marginTop:16,padding:"12px 16px",backgroundColor:"rgba(239,68,68,0.06)",border:"1px solid rgba(239,68,68,0.2)",borderRadius:8}}>
            <div style={{fontSize:10,color:"#ef4444",fontWeight:700,marginBottom:4}}>PC THRESHOLD: 1×10⁻⁴</div>
            <div style={{fontSize:11,color:"#6b7280"}}>When collision probability exceeds 1 in 10,000 — the international standard used by NASA and ESA — a Collision Avoidance Maneuver must be planned.</div>
          </div>
        </div>
      </section>

      {/* ML FEATURES */}
      <section style={{padding:"100px 48px",borderBottom:"1px solid rgba(255,221,89,0.08)",background:"radial-gradient(ellipse at 60% 50%,rgba(0,229,255,0.05) 0%,transparent 70%)"}}>
        <div {...R(0)} style={{...R(0).style,marginBottom:48}}>
          <div style={{width:40,height:2,backgroundColor:"#00E5FF",marginBottom:16}} />
          <p style={{color:"#00E5FF",fontSize:10,letterSpacing:"0.25em",marginBottom:12,fontWeight:700}}>ML PIPELINE</p>
          <h2 style={{fontSize:"clamp(24px,3vw,44px)",fontWeight:800}}>16 Input Features</h2>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,maxWidth:1000}}>
          {[
            {g:"Conjunction Geometry",items:["miss_distance","relative_speed","time_to_tca","mahalanobis_distance"],color:"#ef4444"},
            {g:"Relative Position (RTN)",items:["relative_position_r","relative_position_t","relative_position_n"],color:"#f59e0b"},
            {g:"Relative Velocity (RTN)",items:["relative_velocity_r","relative_velocity_t","relative_velocity_n"],color:"#ffdd59"},
            {g:"Uncertainty (Sigma)",items:["t_sigma_r","t_sigma_t","t_sigma_n","c_sigma_r","c_sigma_t","c_sigma_n"],color:"#00E5FF"},
          ].map((group,i)=>(
            <div key={i} {...R(i*0.1)} className="card-h"
              style={{...R(i*0.1).style,backgroundColor:"rgba(0,0,0,0.8)",border:`1px solid ${group.color}25`,borderRadius:14,padding:20,transition:"all 0.3s"}}>
              <div style={{fontSize:10,fontWeight:700,color:group.color,marginBottom:12,letterSpacing:"0.06em"}}>{group.g}</div>
              {group.items.map((item,j)=>(
                <div key={j} style={{fontSize:10,color:"#6b7280",padding:"4px 8px",backgroundColor:"rgba(255,255,255,0.03)",borderRadius:4,marginBottom:4,fontFamily:"monospace"}}>{item}</div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{padding:"100px 48px",textAlign:"center"}}>
        <div {...R(0)} style={{...R(0).style}}>
          <h2 style={{fontSize:"clamp(24px,3vw,44px)",fontWeight:800,marginBottom:20}}>
            Run Your Own <span style={{color:"#ef4444"}}>Prediction</span>
          </h2>
          <p style={{color:"#6b7280",fontSize:14,maxWidth:400,margin:"0 auto 40px",lineHeight:1.8}}>
            Input conjunction parameters and get real-time ML risk prediction from our trained Logistic Regression model.
          </p>
          <div style={{display:"flex",gap:12,justifyContent:"center"}}>
            <button onClick={()=>navigate("/prediction")}
              style={{backgroundColor:"#ef4444",color:"#fff",border:"none",borderRadius:4,padding:"14px 40px",fontSize:11,fontWeight:700,letterSpacing:"0.15em",cursor:"pointer",fontFamily:"inherit",boxShadow:"0 0 40px rgba(239,68,68,0.4)",transition:"all 0.25s"}}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";}}
              onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";}}>
              RUN PREDICTION
            </button>
            <button onClick={()=>navigate("/collisions")}
              style={{background:"transparent",color:"#ffdd59",border:"1px solid rgba(255,221,89,0.4)",borderRadius:4,padding:"14px 28px",fontSize:11,fontWeight:700,letterSpacing:"0.1em",cursor:"pointer",fontFamily:"inherit",transition:"all 0.25s"}}
              onMouseEnter={e=>{e.currentTarget.style.backgroundColor="rgba(255,221,89,0.08)";}}
              onMouseLeave={e=>{e.currentTarget.style.backgroundColor="transparent";}}>
              LIVE COLLISION ALERTS →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}