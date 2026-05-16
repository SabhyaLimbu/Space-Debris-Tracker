import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

// ─── Load Three.js once from CDN ────────────────────────────────
let _threeP = null;
function ensureThree() {
  if (_threeP) return _threeP;
  _threeP = new Promise((res) => {
    if (window.THREE) return res(window.THREE);
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    s.onload = () => res(window.THREE);
    document.head.appendChild(s);
  });
  return _threeP;
}

// ─── Earth Day Texture (procedural) ─────────────────────────────
function makeEarthDay(THREE) {
  const W = 2048, H = 1024;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d");
  const og = c.createLinearGradient(0, 0, 0, H);
  og.addColorStop(0, "#020c1a"); og.addColorStop(0.5, "#030f22"); og.addColorStop(1, "#020a16");
  c.fillStyle = og; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 10000; i++) {
    const x = Math.random() * W, y = Math.random() * H;
    c.fillStyle = `rgba(15,65,140,${Math.random() * 0.016})`;
    c.fillRect(x, y, Math.random() * 3 + 1, Math.random() * 2 + 1);
  }
  const L = [28, 55, 20];
  const blob = (pts) => {
    if (!pts.length) return;
    c.beginPath();
    c.moveTo(pts[0][0] / 2048 * W, pts[0][1] / 1024 * H);
    for (let i = 1; i < pts.length; i++) {
      const px = pts[i][0] / 2048 * W, py = pts[i][1] / 1024 * H;
      const ppx = pts[i-1][0] / 2048 * W, ppy = pts[i-1][1] / 1024 * H;
      c.quadraticCurveTo((ppx+px)/2+(Math.random()-0.5)*12,(ppy+py)/2+(Math.random()-0.5)*10,px,py);
    }
    c.closePath();
    c.fillStyle = `rgb(${L[0]+Math.random()*9|0},${L[1]+Math.random()*9|0},${L[2]+Math.random()*7|0})`;
    c.fill();
  };
  blob([[70,155],[210,125],[300,140],[330,195],[310,275],[270,340],[200,390],[135,375],[80,310],[55,230]]);
  blob([[185,380],[230,375],[250,420],[230,460],[195,445],[175,415]]);
  blob([[195,455],[265,440],[310,480],[325,580],[305,690],[265,775],[200,790],[165,720],[168,630],[185,540]]);
  blob([[235,55],[305,45],[345,70],[325,125],[275,140],[225,118],[220,80]]);
  blob([[415,148],[442,135],[458,152],[450,172],[428,174],[412,162]]);
  blob([[418,188],[470,175],[490,195],[480,228],[445,238],[418,218]]);
  blob([[455,165],[520,155],[545,175],[538,205],[505,220],[468,210],[450,192]]);
  blob([[475,90],[512,75],[540,90],[535,138],[505,152],[470,140],[462,112]]);
  blob([[505,155],[590,148],[620,168],[610,205],[575,218],[535,208],[508,188]]);
  blob([[445,238],[540,218],[605,232],[645,278],[660,385],[638,488],[595,568],[528,595],[458,572],[415,515],[405,428],[418,335],[435,272]]);
  blob([[590,98],[710,82],[840,88],[960,112],[1025,155],[1040,220],[998,272],[905,285],[820,268],[730,248],[665,225],[615,198],[580,162]]);
  blob([[688,255],[748,248],[778,278],[768,362],[738,408],[700,408],[672,378],[658,318],[660,278]]);
  blob([[808,268],[875,260],[912,288],[898,348],[855,358],[808,338],[788,308]]);
  blob([[948,158],[972,148],[988,165],[978,192],[952,198],[938,182]]);
  blob([[808,422],[905,402],[978,422],[1002,488],[975,565],[900,590],[815,568],[768,518],[775,460]]);
  blob([[0,935],[2048,935],[2048,1024],[0,1024]]);
  for (let i = 0; i < 12000; i++) {
    const x = Math.random()*W, y = Math.random()*H, v = Math.random();
    c.fillStyle = `rgba(${20+v*28|0},${38+v*32|0},${10+v*16|0},${Math.random()*0.03})`;
    c.fillRect(x, y, 2, 2);
  }
  const CITIES = [
    [296,200,26,0.95],[285,204,15,0.80],[308,196,11,0.70],[276,208,8,0.62],
    [112,198,20,0.88],[118,210,11,0.66],[218,198,13,0.70],[162,288,11,0.62],
    [248,578,15,0.78],[228,665,9,0.60],
    [468,162,24,0.95],[482,157,15,0.80],[496,162,12,0.74],[462,170,9,0.62],
    [432,150,13,0.76],[432,195,9,0.56],[502,192,9,0.60],[568,138,13,0.66],
    [548,265,11,0.63],[698,288,15,0.80],[718,308,10,0.66],[668,268,9,0.58],
    [882,198,20,0.90],[896,210,13,0.74],[875,178,11,0.68],
    [928,182,13,0.78],[955,175,20,0.92],[963,183,12,0.76],
    [852,302,9,0.63],[608,228,12,0.66],[922,508,13,0.70],
  ];
  CITIES.forEach(([gx,gy,gr,op]) => {
    const cx2=gx/2048*W, cy2=gy/1024*H, cr=gr/2048*W;
    const g1=c.createRadialGradient(cx2,cy2,0,cx2,cy2,cr);
    g1.addColorStop(0,`rgba(255,192,62,${op})`); g1.addColorStop(0.3,`rgba(255,150,32,${op*0.72})`);
    g1.addColorStop(0.7,`rgba(228,98,12,${op*0.32})`); g1.addColorStop(1,`rgba(175,58,0,0)`);
    c.fillStyle=g1; c.beginPath(); c.arc(cx2,cy2,cr,0,Math.PI*2); c.fill();
    const g2=c.createRadialGradient(cx2,cy2,0,cx2,cy2,cr*2.6);
    g2.addColorStop(0,`rgba(255,158,38,${op*0.14})`); g2.addColorStop(1,`rgba(255,98,8,0)`);
    c.fillStyle=g2; c.beginPath(); c.arc(cx2,cy2,cr*2.6,0,Math.PI*2); c.fill();
  });
  return new THREE.CanvasTexture(cv);
}

function makeNightTex(THREE) {
  const W=1024, H=512;
  const cv=document.createElement("canvas"); cv.width=W; cv.height=H;
  const c=cv.getContext("2d"); c.fillStyle="#000"; c.fillRect(0,0,W,H);
  [[148,100,18,0.95],[143,102,11,0.80],[55,100,16,0.86],[109,99,11,0.68],
   [234,81,20,0.92],[240,82,11,0.74],[462,80,16,0.88],[471,76,8,0.65],
   [300,89,7,0.62],[284,84,6,0.56],[441,89,8,0.58],[349,90,6,0.58]
  ].forEach(([gx,gy,gr,op]) => {
    const cx=gx/1024*W, cy=gy/512*H, cr=gr/1024*W;
    const g=c.createRadialGradient(cx,cy,0,cx,cy,cr);
    g.addColorStop(0,`rgba(255,192,62,${op})`); g.addColorStop(0.45,`rgba(255,138,28,${op*0.52})`);
    g.addColorStop(1,`rgba(198,78,0,0)`);
    c.fillStyle=g; c.beginPath(); c.arc(cx,cy,cr,0,Math.PI*2); c.fill();
  });
  return new THREE.CanvasTexture(cv);
}

function makeCloudTex(THREE) {
  const W=1024, H=512;
  const cv=document.createElement("canvas"); cv.width=W; cv.height=H;
  const c=cv.getContext("2d"); c.fillStyle="#000"; c.fillRect(0,0,W,H);
  [[60,22,[28,62],[0.10,0.26]],[145,38,[18,50],[0.07,0.20]],
   [225,32,[22,56],[0.09,0.23]],[305,28,[18,46],[0.07,0.18]],
   [385,34,[20,52],[0.08,0.22]],[445,20,[28,62],[0.10,0.25]]
  ].forEach(([cy,cnt,[sMin,sMax],[aMin,aMax]]) => {
    for(let i=0;i<cnt;i++){
      const cx=Math.random()*W, ccy=cy+(Math.random()-0.5)*55;
      const r=sMin+Math.random()*(sMax-sMin), a=aMin+Math.random()*(aMax-aMin);
      const g=c.createRadialGradient(cx,ccy,0,cx,ccy,r);
      g.addColorStop(0,`rgba(255,255,255,${a})`); g.addColorStop(0.55,`rgba(228,236,255,${a*0.4})`);
      g.addColorStop(1,`rgba(205,222,255,0)`);
      c.fillStyle=g; c.beginPath(); c.arc(cx,ccy,r,0,Math.PI*2); c.fill();
    }
  });
  return new THREE.CanvasTexture(cv);
}

function makeSpecTex(THREE) {
  const W=512, H=256;
  const cv=document.createElement("canvas"); cv.width=W; cv.height=H;
  const c=cv.getContext("2d");
  c.fillStyle="#336688"; c.fillRect(0,0,W,H);
  c.fillStyle="#111a0f";
  [[35,76,155,195],[95,227,155,390],[215,70,295,120],[222,119,320,295],
   [290,49,512,140],[340,128,380,204],[400,212,490,292],[117,27,160,65]
  ].forEach(([x1,y1,x2,y2]) => {
    c.fillRect(x1/1024*W, y1/512*H, (x2-x1)/1024*W, (y2-y1)/512*H);
  });
  return new THREE.CanvasTexture(cv);
}

function makeStarfield(THREE) {
  const n=5000;
  const geo=new THREE.BufferGeometry();
  const pos=new Float32Array(n*3), col=new Float32Array(n*3);
  for(let i=0;i<n;i++){
    const r=88+Math.random()*62, t=Math.random()*Math.PI*2;
    const p=Math.acos(2*Math.random()-1);
    pos[i*3]=r*Math.sin(p)*Math.cos(t); pos[i*3+1]=r*Math.sin(p)*Math.sin(t); pos[i*3+2]=r*Math.cos(p);
    const w=Math.random();
    col[i*3]=0.82+w*0.18; col[i*3+1]=0.84+Math.random()*0.12; col[i*3+2]=0.84+(1-w)*0.16;
  }
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  geo.setAttribute("color",new THREE.BufferAttribute(col,3));
  return new THREE.Points(geo,new THREE.PointsMaterial({size:0.13,vertexColors:true,transparent:true,opacity:0.85}));
}

function makeDebris(THREE, scene) {
  const RINGS=[
    {r:1.25,n:150,sp:0.0016,sz:0.004,col:0xffcc44,ix:0.12,iz:0.06,op:0.92},
    {r:1.48,n:220,sp:0.0010,sz:0.003,col:0x44ffcc,ix:0.50,iz:-0.18,op:0.70},
    {r:1.78,n:120,sp:0.0006,sz:0.005,col:0x88ddff,ix:-0.28,iz:0.30,op:0.62},
    {r:2.15,n:80, sp:0.0003,sz:0.006,col:0xffaa55,ix:0.72,iz:-0.22,op:0.50},
    {r:2.60,n:55, sp:0.00015,sz:0.008,col:0xffffff,ix:-0.52,iz:0.18,op:0.40},
  ];
  return RINGS.map(ring => {
    const grp=new THREE.Group();
    grp.rotation.x=ring.ix; grp.rotation.z=ring.iz;
    for(let i=0;i<ring.n;i++){
      const angle=(i/ring.n)*Math.PI*2+Math.random()*0.22;
      const rr=ring.r+(Math.random()-0.5)*0.14;
      const tilt=(Math.random()-0.5)*0.22;
      const sz=ring.sz*(0.5+Math.random()*1.0);
      const op=ring.op*(0.35+Math.random()*0.65);
      const mesh=new THREE.Mesh(
        new THREE.SphereGeometry(sz,3,3),
        new THREE.MeshBasicMaterial({color:ring.col,transparent:true,opacity:op})
      );
      mesh.position.set(Math.cos(angle)*rr,tilt,Math.sin(angle)*rr);
      mesh.userData={angle,r:rr,tilt,sp:ring.sp*(0.6+Math.random()*0.8)};
      grp.add(mesh);
    }
    scene.add(grp);
    return grp;
  });
}

function makeOrbitalRings(THREE, scene) {
  [[1.25,0xffcc44,0.18,0.12,0.06],[1.48,0x00ffcc,0.14,0.50,-0.18],[1.78,0x44aaff,0.10,-0.28,0.30]]
  .forEach(([r,col,op,ix,iz]) => {
    const pts=[];
    for(let i=0;i<=128;i++){const a=(i/128)*Math.PI*2; pts.push(new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r));}
    const line=new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op})
    );
    line.rotation.x=ix; line.rotation.z=iz;
    scene.add(line);
  });
}

function makeScanBeam(THREE, scene) {
  const verts=[];
  for(let i=0;i<=60;i++){const a=(i/60)*Math.PI*0.5; verts.push(Math.cos(a)*2.8,0,Math.sin(a)*2.8);}
  verts.push(0,0,0);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(new Float32Array(verts),3));
  const beam=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0x00ffcc,transparent:true,opacity:0.12}));
  beam.rotation.x=-0.3; scene.add(beam); return beam;
}

function makeGlowSprites(THREE, scene) {
  const cv=document.createElement("canvas"); cv.width=cv.height=32;
  const ctx=cv.getContext("2d");
  const g=ctx.createRadialGradient(16,16,0,16,16,16);
  g.addColorStop(0,"rgba(255,200,68,1)"); g.addColorStop(0.4,"rgba(255,148,32,0.55)"); g.addColorStop(1,"rgba(255,80,0,0)");
  ctx.fillStyle=g; ctx.fillRect(0,0,32,32);
  const N=280, pos=new Float32Array(N*3);
  for(let i=0;i<N;i++){
    const a=Math.random()*Math.PI*2, r=1.15+Math.random()*1.8;
    pos[i*3]=Math.cos(a)*r; pos[i*3+1]=(Math.random()-0.5)*0.95; pos[i*3+2]=Math.sin(a)*r;
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({
    map:new THREE.CanvasTexture(cv),size:0.04,transparent:true,
    opacity:0.50,depthWrite:false,blending:THREE.AdditiveBlending,
  }));
  scene.add(pts); return pts;
}

// ─── Three.js Earth Canvas ───────────────────────────────────────
function EarthCanvas({mouseRef}) {
  const mountRef=useRef(null);
  const cleanRef=useRef(null);
  useEffect(()=>{
    const el=mountRef.current; if(!el) return;
    let animId, camX=0, camY=0, t=0;
    ensureThree().then(THREE=>{
      if(!mountRef.current) return;
      const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
      renderer.setSize(el.clientWidth,el.clientHeight);
      el.appendChild(renderer.domElement);
      const scene=new THREE.Scene();
      const camera=new THREE.PerspectiveCamera(42,el.clientWidth/el.clientHeight,0.1,500);
      camera.position.set(0,0.08,4.25);
      const sun=new THREE.DirectionalLight(0xfff5e0,2.7); sun.position.set(5,2,2.5); scene.add(sun);
      const fill=new THREE.DirectionalLight(0x182860,0.36); fill.position.set(-4,-1.5,-2); scene.add(fill);
      scene.add(new THREE.AmbientLight(0x060a14,1.5));
      const earthGeo=new THREE.SphereGeometry(1,128,64);
      const earthMat=new THREE.MeshPhongMaterial({
        map:makeEarthDay(THREE),specularMap:makeSpecTex(THREE),
        specular:new THREE.Color(0x224466),shininess:32,
        emissiveMap:makeNightTex(THREE),emissive:new THREE.Color(0xffaa33),emissiveIntensity:0.20,
      });
      const earth=new THREE.Mesh(earthGeo,earthMat);
      earth.rotation.x=0.41; earth.rotation.y=-0.55; scene.add(earth);
      scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.016,64,32),new THREE.MeshPhongMaterial({color:0x1a5fff,transparent:true,opacity:0.055,depthWrite:false})));
      scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.065,64,32),new THREE.MeshPhongMaterial({color:0x2266ff,transparent:true,opacity:0.115,side:THREE.BackSide,depthWrite:false})));
      scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.115,64,32),new THREE.MeshBasicMaterial({color:0x0033aa,transparent:true,opacity:0.030,side:THREE.BackSide,depthWrite:false})));
      const clouds=new THREE.Mesh(new THREE.SphereGeometry(1.007,64,32),new THREE.MeshPhongMaterial({map:makeCloudTex(THREE),transparent:true,opacity:0.40,depthWrite:false,blending:THREE.AdditiveBlending}));
      clouds.rotation.x=0.41; clouds.rotation.y=-0.38; scene.add(clouds);
      scene.add(makeStarfield(THREE));
      const debris=makeDebris(THREE,scene);
      makeOrbitalRings(THREE,scene);
      const scanBeam=makeScanBeam(THREE,scene);
      const glowPts=makeGlowSprites(THREE,scene);
      const onResize=()=>{renderer.setSize(el.clientWidth,el.clientHeight);camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();};
      window.addEventListener("resize",onResize);
      const tick=()=>{
        animId=requestAnimationFrame(tick); t+=0.004;
        earth.rotation.y+=0.00095; clouds.rotation.y+=0.00118;
        scanBeam.rotation.y+=0.006; glowPts.rotation.y+=0.00038;
        debris.forEach(grp=>{grp.children.forEach(m=>{m.userData.angle+=m.userData.sp;const a=m.userData.angle;m.position.set(Math.cos(a)*m.userData.r,m.userData.tilt,Math.sin(a)*m.userData.r);});});
        camera.position.z+=(4.25+Math.sin(t*0.11)*0.07-camera.position.z)*0.018;
        const m=mouseRef.current;
        camX+=(m.x*0.14-camX)*0.035; camY+=(-m.y*0.09-camY)*0.035;
        camera.position.x=camX; camera.position.y=0.08+camY+Math.sin(t*0.075)*0.022;
        camera.lookAt(0,0,0); renderer.render(scene,camera);
      };
      tick();
      cleanRef.current=()=>{cancelAnimationFrame(animId);window.removeEventListener("resize",onResize);renderer.dispose();if(el.contains(renderer.domElement))el.removeChild(renderer.domElement);};
    });
    return ()=>cleanRef.current?.();
  },[]);
  return <div ref={mountRef} style={{position:"absolute",inset:0}}/>;
}

// ─── Orbital Diagram (canvas 2D) ────────────────────────────────
function OrbitalDiagram() {
  const ref=useRef(null);
  useEffect(()=>{
    const cv=ref.current; if(!cv) return;
    const ctx=cv.getContext("2d"); let raf,t=0;
    const resize=()=>{cv.width=cv.offsetWidth;cv.height=cv.offsetHeight;}; resize();
    const ro=new ResizeObserver(resize); ro.observe(cv);
    const tick=()=>{
      raf=requestAnimationFrame(tick); t+=0.008;
      const W=cv.width,H=cv.height,cx=W/2,cy=H/2;
      ctx.clearRect(0,0,W,H);
      // Earth
      const eg=ctx.createRadialGradient(cx,cy,0,cx,cy,H*0.22);
      eg.addColorStop(0,"rgba(15,55,120,0.95)"); eg.addColorStop(0.6,"rgba(8,30,70,0.90)"); eg.addColorStop(1,"rgba(2,10,25,0)");
      ctx.beginPath(); ctx.arc(cx,cy,H*0.22,0,Math.PI*2); ctx.fillStyle=eg; ctx.fill();
      const ag=ctx.createRadialGradient(cx,cy,H*0.20,cx,cy,H*0.28);
      ag.addColorStop(0,"rgba(40,100,255,0.18)"); ag.addColorStop(1,"rgba(20,60,200,0)");
      ctx.beginPath(); ctx.arc(cx,cy,H*0.28,0,Math.PI*2); ctx.fillStyle=ag; ctx.fill();
      // Rings
      [[H*0.32,"rgba(255,204,68,",0.35,0.5],[H*0.42,"rgba(0,255,200,",0.25,0.32],[H*0.53,"rgba(68,170,255,",0.18,0.20]].forEach(([r,col,op,speed])=>{
        ctx.beginPath(); ctx.ellipse(cx,cy,r,r*0.35,0,0,Math.PI*2);
        ctx.strokeStyle=`${col}${op})`; ctx.lineWidth=1; ctx.setLineDash([4,8]); ctx.stroke(); ctx.setLineDash([]);
        const a=t*speed;
        const dx=cx+Math.cos(a)*r, dy=cy+Math.sin(a)*r*0.35;
        for(let i=1;i<=12;i++){const ta=a-i*0.08;ctx.beginPath();ctx.arc(cx+Math.cos(ta)*r,cy+Math.sin(ta)*r*0.35,2*(1-i/13),0,Math.PI*2);ctx.fillStyle=`${col}${op*(1-i/13)})`; ctx.fill();}
        const dg=ctx.createRadialGradient(dx,dy,0,dx,dy,7);
        dg.addColorStop(0,`${col}1)`); dg.addColorStop(1,`${col}0)`);
        ctx.beginPath(); ctx.arc(dx,dy,7,0,Math.PI*2); ctx.fillStyle=dg; ctx.fill();
        ctx.beginPath(); ctx.arc(dx,dy,2.5,0,Math.PI*2); ctx.fillStyle=`${col}1)`; ctx.fill();
      });
      // Scan sweep
      const sa=t*0.6, sweepR=H*0.56;
      const sweepGrad=ctx.createLinearGradient(cx,cy,cx+Math.cos(sa)*sweepR,cy+Math.sin(sa)*sweepR*0.35);
      sweepGrad.addColorStop(0,"rgba(0,255,200,0)"); sweepGrad.addColorStop(1,"rgba(0,255,200,0.22)");
      ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(sa)*sweepR,cy+Math.sin(sa)*sweepR*0.35);
      ctx.strokeStyle=sweepGrad; ctx.lineWidth=1.5; ctx.stroke();
      ctx.globalAlpha=0.04;
      for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(0,cy+i*H*0.12);ctx.lineTo(W,cy+i*H*0.12);ctx.strokeStyle="#00ffcc";ctx.lineWidth=0.5;ctx.stroke();}
      ctx.globalAlpha=1;
    };
    tick();
    return ()=>{cancelAnimationFrame(raf);ro.disconnect();};
  },[]);
  return <canvas ref={ref} style={{width:"100%",height:"100%",display:"block"}}/>;
}

// ─── AI Pulse Visualizer ─────────────────────────────────────────
function AIPulse() {
  const ref=useRef(null);
  useEffect(()=>{
    const cv=ref.current; if(!cv) return;
    const ctx=cv.getContext("2d"); let raf,t=0;
    const resize=()=>{cv.width=cv.offsetWidth;cv.height=cv.offsetHeight;}; resize();
    const ro=new ResizeObserver(resize); ro.observe(cv);
    const tick=()=>{
      raf=requestAnimationFrame(tick); t+=0.006;
      const W=cv.width,H=cv.height,cx=W/2,cy=H/2;
      ctx.clearRect(0,0,W,H);
      ctx.globalAlpha=0.05;
      for(let i=0;i<W;i+=32){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,H);ctx.strokeStyle="#00ffcc";ctx.lineWidth=0.5;ctx.stroke();}
      for(let j=0;j<H;j+=32){ctx.beginPath();ctx.moveTo(0,j);ctx.lineTo(W,j);ctx.strokeStyle="#00ffcc";ctx.lineWidth=0.5;ctx.stroke();}
      ctx.globalAlpha=1;
      [[H*0.36,-Math.PI*0.2,Math.PI*0.5,"rgba(255,68,68,"],[H*0.28,Math.PI*0.5,Math.PI*1.1,"rgba(255,204,68,"],[H*0.20,Math.PI*1.1,Math.PI*1.8,"rgba(0,255,200,"]].forEach(([r,a0,a1,col])=>{
        ctx.beginPath(); ctx.arc(cx,cy,r,a0,a1); ctx.strokeStyle=`${col}0.35)`; ctx.lineWidth=2; ctx.stroke();
        const a=a0+(a1-a0)*((Math.sin(t+(r*0.1))*0.5+0.5));
        const dx=cx+Math.cos(a)*r, dy=cy+Math.sin(a)*r;
        const pg=ctx.createRadialGradient(dx,dy,0,dx,dy,8);
        pg.addColorStop(0,`${col}1)`); pg.addColorStop(1,`${col}0)`);
        ctx.beginPath(); ctx.arc(dx,dy,8,0,Math.PI*2); ctx.fillStyle=pg; ctx.fill();
        ctx.beginPath(); ctx.arc(dx,dy,2.5,0,Math.PI*2); ctx.fillStyle=`${col}1)`; ctx.fill();
      });
      const pulse=0.5+0.5*Math.sin(t*2.2);
      const cg=ctx.createRadialGradient(cx,cy,0,cx,cy,H*0.12);
      cg.addColorStop(0,`rgba(0,255,200,${0.25*pulse})`); cg.addColorStop(1,"rgba(0,255,200,0)");
      ctx.beginPath(); ctx.arc(cx,cy,H*0.12,0,Math.PI*2); ctx.fillStyle=cg; ctx.fill();
      for(let i=0;i<8;i++){
        const a=(i/8)*Math.PI*2+t*0.15, progress=((t*0.5+(i*0.7))%1);
        const r0=H*0.12, r1=H*0.12+progress*H*0.28, alpha=Math.max(0,0.4*(1-progress));
        ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0); ctx.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);
        ctx.strokeStyle=`rgba(0,255,200,${alpha})`; ctx.lineWidth=1; ctx.stroke();
      }
      ctx.font="9px 'Courier New',monospace";
      ctx.fillStyle="rgba(255,204,68,0.7)"; ctx.fillText("COLLISION RISK",cx-38,cy-H*0.38);
      ctx.fillStyle="rgba(0,255,200,0.5)"; ctx.fillText("AI ANALYSIS",cx-30,cy+6);
    };
    tick();
    return ()=>{cancelAnimationFrame(raf);ro.disconnect();};
  },[]);
  return <canvas ref={ref} style={{width:"100%",height:"100%",display:"block"}}/>;
}

// ─── Wireframe Satellite ─────────────────────────────────────────
function WireframeSatellite({size=120}) {
  const ref=useRef(null);
  useEffect(()=>{
    const cv=ref.current; if(!cv) return;
    cv.width=cv.height=size*2;
    const ctx=cv.getContext("2d"); let raf,t=0;
    const tick=()=>{
      raf=requestAnimationFrame(tick); t+=0.012;
      ctx.clearRect(0,0,cv.width,cv.height);
      const cx=cv.width/2, cy=cv.height/2, s=size*0.7;
      const rx=Math.sin(t*0.5)*0.3, ry=t;
      const cos=Math.cos(ry), sin=Math.sin(ry);
      const pts3d=[[-s*0.22,-s*0.12,-s*0.08],[s*0.22,-s*0.12,-s*0.08],[s*0.22,s*0.12,-s*0.08],[-s*0.22,s*0.12,-s*0.08],[-s*0.22,-s*0.12,s*0.08],[s*0.22,-s*0.12,s*0.08],[s*0.22,s*0.12,s*0.08],[-s*0.22,s*0.12,s*0.08]];
      const proj=pts3d.map(([x,y,z])=>{const nx=x*cos-z*sin,nz=x*sin+z*cos,ny=y*Math.cos(rx)-nz*Math.sin(rx),nz2=y*Math.sin(rx)+nz*Math.cos(rx),fov=200/(200+nz2);return[cx+nx*fov,cy+ny*fov];});
      const glow=ctx.createLinearGradient(0,0,cv.width,0);
      glow.addColorStop(0,"rgba(0,255,200,0.6)"); glow.addColorStop(0.5,"rgba(68,200,255,0.9)"); glow.addColorStop(1,"rgba(0,255,200,0.6)");
      [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([a,b])=>{
        ctx.beginPath(); ctx.moveTo(proj[a][0],proj[a][1]); ctx.lineTo(proj[b][0],proj[b][1]);
        ctx.strokeStyle=glow; ctx.lineWidth=1.2; ctx.stroke();
      });
      [[-1],[1]].forEach(([dir])=>{
        const px=cx+dir*s*0.55*cos, py=cy-Math.sin(rx)*s*0.15, pw=s*0.5, ph=s*0.14;
        ctx.save(); ctx.translate(px,py);
        ctx.beginPath(); ctx.rect(-pw/2,-ph/2,pw,ph);
        ctx.strokeStyle="rgba(255,204,68,0.75)"; ctx.lineWidth=1.0; ctx.stroke();
        ctx.fillStyle="rgba(255,204,68,0.08)"; ctx.fill();
        for(let gi=1;gi<4;gi++){ctx.beginPath();ctx.moveTo(-pw/2+gi*(pw/4),-ph/2);ctx.lineTo(-pw/2+gi*(pw/4),ph/2);ctx.strokeStyle="rgba(255,204,68,0.30)";ctx.lineWidth=0.5;ctx.stroke();}
        ctx.restore();
      });
      const pulse=0.5+0.5*Math.sin(t*3);
      const dg=ctx.createRadialGradient(cx,cy,0,cx,cy,10);
      dg.addColorStop(0,`rgba(0,255,200,${0.8*pulse})`); dg.addColorStop(1,"rgba(0,255,200,0)");
      ctx.beginPath(); ctx.arc(cx,cy,10,0,Math.PI*2); ctx.fillStyle=dg; ctx.fill();
      ctx.beginPath(); ctx.arc(cx,cy,2.5,0,Math.PI*2); ctx.fillStyle=`rgba(0,255,200,${0.9*pulse})`; ctx.fill();
    };
    tick();
    return ()=>cancelAnimationFrame(raf);
  },[size]);
  return <canvas ref={ref} style={{width:size,height:size}}/>;
}

// ─── Particle Field background ───────────────────────────────────
function ParticleField() {
  const ref=useRef(null);
  useEffect(()=>{
    const cv=ref.current; if(!cv) return;
    const ctx=cv.getContext("2d"); let raf;
    const resize=()=>{cv.width=cv.offsetWidth;cv.height=cv.offsetHeight;}; resize();
    const ro=new ResizeObserver(resize); ro.observe(cv);
    const P=Array.from({length:90},()=>({x:Math.random(),y:Math.random(),vx:(Math.random()-0.5)*0.0003,vy:(Math.random()-0.5)*0.0002,r:Math.random()*1.4+0.4,t:Math.random()*Math.PI*2,s:Math.random()*0.012+0.004,col:Math.random()<0.5?"rgba(255,204,68,":"rgba(0,255,200,"}));
    const tick=()=>{
      raf=requestAnimationFrame(tick);
      const W=cv.width,H=cv.height; ctx.clearRect(0,0,W,H);
      P.forEach(p=>{
        p.x=(p.x+p.vx+1)%1; p.y=(p.y+p.vy+1)%1; p.t+=p.s;
        const op=Math.max(0,0.06+Math.sin(p.t)*0.14);
        ctx.beginPath(); ctx.arc(p.x*W,p.y*H,p.r,0,Math.PI*2); ctx.fillStyle=`${p.col}${op})`; ctx.fill();
      });
      P.forEach((a,i)=>{P.slice(i+1,i+4).forEach(b=>{const dx=(a.x-b.x)*W,dy=(a.y-b.y)*H,dist=Math.sqrt(dx*dx+dy*dy);if(dist<90){ctx.beginPath();ctx.moveTo(a.x*W,a.y*H);ctx.lineTo(b.x*W,b.y*H);ctx.strokeStyle=`rgba(255,204,68,${0.03*(1-dist/90)})`;ctx.lineWidth=0.4;ctx.stroke();}});});
    };
    tick();
    return ()=>{cancelAnimationFrame(raf);ro.disconnect();};
  },[]);
  return <canvas ref={ref} style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}}/>;
}

// ═══════════════════════════════════════════════════════════════════
//  MAIN HOMEPAGE
// ═══════════════════════════════════════════════════════════════════
const Homepage = ({ onGetStarted }) => {
  const navigate = useNavigate();
  const mouseRef = useRef({ x: 0, y: 0 });
  const [news, setNews] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState(false);

  useEffect(() => {
    const h=(e)=>{mouseRef.current={x:(e.clientX/window.innerWidth)*2-1,y:(e.clientY/window.innerHeight)*2-1};};
    window.addEventListener("mousemove",h);
    return ()=>window.removeEventListener("mousemove",h);
  }, []);

  useEffect(() => {
    fetch("https://api.spaceflightnewsapi.net/v4/articles/?limit=20")
      .then(r=>r.json())
      .then(data=>{setNews((data.results||[]).sort(()=>0.5-Math.random()).slice(0,4));setNewsLoading(false);})
      .catch(()=>{setNewsError(true);setNewsLoading(false);});
  }, []);

  useEffect(() => {
    const observe=()=>{
      const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.style.opacity="1";e.target.style.transform="translateY(0)";obs.unobserve(e.target);}});},{threshold:0.08});
      document.querySelectorAll(".reveal").forEach(el=>obs.observe(el));
      return obs;
    };
    const obs=observe();
    const timer=setTimeout(()=>{obs.disconnect();observe();},500);
    return ()=>{obs.disconnect();clearTimeout(timer);};
  }, [news]);

  const R=(delay=0)=>({className:"reveal",style:{opacity:0,transform:"translateY(36px)",transition:`opacity 0.9s ease ${delay}s, transform 0.9s ease ${delay}s`}});

  return (
    <div style={{backgroundColor:"#000",color:"#fff",fontFamily:"'Inter','Helvetica Neue',Arial,sans-serif",overflowX:"hidden",position:"relative"}}>

      {/* ══ HERO ══ */}
      <section style={{position:"relative",zIndex:10,minHeight:"100vh",display:"grid",gridTemplateColumns:"1fr 1fr",alignItems:"center",padding:"60px 48px",overflow:"hidden"}}>
        <div style={{position:"relative",zIndex:2}}>

          {/* Badge */}
          <div className="hero-tag" style={{display:"inline-flex",alignItems:"center",gap:"8px",background:"rgba(255,204,68,0.07)",border:"1px solid rgba(255,204,68,0.2)",borderRadius:"3px",padding:"6px 14px",marginBottom:"28px"}}>
            <span style={{width:6,height:6,borderRadius:"50%",backgroundColor:"#ffcc44",boxShadow:"0 0 6px rgba(255,204,68,0.8)",display:"inline-block",animation:"blink 2s ease-in-out infinite"}}/>
            <span style={{color:"#ffcc44",fontSize:"10px",letterSpacing:"0.24em",fontWeight:600}}>ORBITAL AWARENESS PLATFORM</span>
          </div>

          <h1 className="hero-h1" style={{fontSize:"clamp(30px,3.6vw,54px)",fontWeight:800,lineHeight:1.10,letterSpacing:"-0.02em",marginBottom:"24px",color:"#fff"}}>
            Visualizing Earth's<br/>
            <span style={{color:"#ffcc44"}}>Orbital Environment</span>
          </h1>

          <p className="hero-p" style={{color:"#9ca3af",fontSize:"15px",lineHeight:1.85,maxWidth:"420px",marginBottom:"40px",fontWeight:400}}>
            An AI-assisted educational platform for orbital awareness and space sustainability. Explore dataset-driven simulations of debris distribution, visualize orbital trajectories, and understand collision risk estimation.
          </p>

          <div className="hero-cta" style={{display:"flex",gap:"20px",alignItems:"center",flexWrap:"wrap"}}>
            <span onClick={onGetStarted} style={{color:"#000",backgroundColor:"#ffcc44",padding:"13px 34px",borderRadius:"3px",fontSize:"11px",fontWeight:700,letterSpacing:"0.12em",cursor:"pointer",boxShadow:"0 0 32px rgba(255,204,68,0.38)",transition:"all 0.25s",userSelect:"none",display:"inline-block"}}
              onMouseEnter={e=>{e.target.style.boxShadow="0 0 52px rgba(255,204,68,0.68)";e.target.style.transform="translateY(-2px)";}}
              onMouseLeave={e=>{e.target.style.boxShadow="0 0 32px rgba(255,204,68,0.38)";e.target.style.transform="translateY(0)";}}>
              EXPLORE PLATFORM
            </span>
            <span onClick={()=>navigate("/mission")} style={{color:"#6b7280",fontSize:"11px",letterSpacing:"0.1em",cursor:"pointer",transition:"color 0.2s",userSelect:"none",fontWeight:500}}
              onMouseEnter={e=>e.target.style.color="#ffcc44"}
              onMouseLeave={e=>e.target.style.color="#6b7280"}>
              OUR MISSION →
            </span>
          </div>

          <div className="hero-stats" style={{display:"flex",gap:"36px",marginTop:"56px",paddingTop:"28px",borderTop:"1px solid rgba(255,255,255,0.05)",flexWrap:"wrap"}}>
            {[["27,000+","TRACKED OBJECTS"],["5 SHELLS","ORBITAL ALTITUDES"],["AI-ASSISTED","RISK ESTIMATION"]].map(([val,lbl])=>(
              <div key={lbl}>
                <div style={{fontSize:"18px",fontWeight:800,color:"#fff",letterSpacing:"-0.02em"}}>{val}</div>
                <div style={{fontSize:"9px",color:"#4b5563",letterSpacing:"0.2em",marginTop:"4px",fontFamily:"'Courier New',monospace"}}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Globe */}
        <div className="hero-globe" style={{position:"relative",width:"100%",height:"100vh",minHeight:"500px",zIndex:1}}>
          <div style={{position:"absolute",inset:0,zIndex:3,background:"radial-gradient(ellipse 60% 60% at 58% 50%, transparent 32%, #000 80%)",pointerEvents:"none"}}/>
          <div style={{position:"absolute",inset:0,zIndex:4,background:"linear-gradient(to right, #000 0%, transparent 26%)",pointerEvents:"none"}}/>
          <div style={{position:"absolute",inset:0,zIndex:4,background:"linear-gradient(to bottom, #000 0%, transparent 14%)",pointerEvents:"none"}}/>
          <div style={{position:"absolute",inset:0,zIndex:4,background:"linear-gradient(to top, #000 0%, transparent 20%)",pointerEvents:"none"}}/>
          <div style={{position:"absolute",top:"50%",left:"52%",transform:"translate(-50%,-50%)",width:"480px",height:"480px",background:"radial-gradient(circle, rgba(255,150,30,0.07) 0%, rgba(255,80,10,0.03) 42%, transparent 68%)",borderRadius:"50%",pointerEvents:"none",zIndex:2}}/>
          <div style={{position:"absolute",top:"50%",left:"54%",transform:"translate(-50%,-50%)",width:"560px",height:"560px",background:"radial-gradient(circle, rgba(0,255,200,0.025) 0%, transparent 60%)",borderRadius:"50%",pointerEvents:"none",zIndex:2}}/>
          <div style={{position:"absolute",inset:0,zIndex:1}}><EarthCanvas mouseRef={mouseRef}/></div>
          {/* HUD chips */}
          <div style={{position:"absolute",top:"18%",right:"12%",zIndex:6,pointerEvents:"none"}}>
            <div style={{border:"1px solid rgba(0,255,200,0.25)",borderRadius:"4px",padding:"8px 14px",background:"rgba(0,0,0,0.45)",backdropFilter:"blur(4px)"}}>
              <div style={{fontSize:"8px",color:"rgba(0,255,200,0.6)",letterSpacing:"0.2em",fontFamily:"'Courier New',monospace",marginBottom:"4px"}}>ORBIT TRACK</div>
              <div style={{fontSize:"11px",color:"rgba(255,204,68,0.9)",fontFamily:"'Courier New',monospace",fontWeight:700}}>LEO · ALT 550km</div>
            </div>
          </div>
          <div style={{position:"absolute",bottom:"28%",right:"8%",zIndex:6,pointerEvents:"none"}}>
            <div style={{border:"1px solid rgba(255,204,68,0.18)",borderRadius:"4px",padding:"8px 14px",background:"rgba(0,0,0,0.45)",backdropFilter:"blur(4px)"}}>
              <div style={{fontSize:"8px",color:"rgba(255,204,68,0.55)",letterSpacing:"0.2em",fontFamily:"'Courier New',monospace",marginBottom:"4px"}}>RISK ESTIMATE</div>
              <div style={{fontSize:"11px",color:"rgba(255,255,255,0.85)",fontFamily:"'Courier New',monospace",fontWeight:700}}>ANALYSIS ACTIVE</div>
            </div>
          </div>
        </div>

        <div style={{position:"absolute",bottom:"-100px",left:"50%",transform:"translateX(-50%)",width:"800px",height:"300px",background:"radial-gradient(ellipse, rgba(255,204,68,0.04) 0%, transparent 70%)",pointerEvents:"none",zIndex:0}}/>
      </section>

      <div style={{height:"1px",background:"rgba(255,204,68,0.08)",margin:"0 48px",position:"relative",zIndex:10}}/>

      {/* ══ OUR MISSION ══ */}
      <section style={{position:"relative",zIndex:10,padding:"120px 48px",maxWidth:"1200px",margin:"0 auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"80px",alignItems:"center"}}>
          <div {...R(0)}>
            <div style={{width:"40px",height:"2px",backgroundColor:"#ffcc44",marginBottom:"20px"}}/>
            <p style={{color:"#ffcc44",fontSize:"11px",letterSpacing:"0.25em",marginBottom:"16px",fontWeight:600}}>OUR MISSION</p>
            <h2 style={{fontSize:"clamp(24px,2.8vw,42px)",fontWeight:800,lineHeight:1.12,marginBottom:"22px",letterSpacing:"-0.01em"}}>
              Space Sustainability<br/>Through<br/>
              <span style={{color:"#ffcc44"}}>Orbital Awareness</span>
            </h2>
            <p style={{color:"#9ca3af",fontSize:"15px",lineHeight:1.88,marginBottom:"28px"}}>
              As the orbital environment grows increasingly congested, this platform provides students, researchers, and educators with an accessible, dataset-driven space to explore debris distribution, simulate orbital dynamics, and learn about collision risk estimation through AI-assisted visualization tools.
            </p>
            <span onClick={()=>navigate("/mission")} style={{color:"#ffcc44",fontSize:"12px",letterSpacing:"0.1em",cursor:"pointer",transition:"opacity 0.2s",userSelect:"none",fontWeight:600}}
              onMouseEnter={e=>e.target.style.opacity="0.65"}
              onMouseLeave={e=>e.target.style.opacity="1"}>
              EXPLORE MISSION →
            </span>
          </div>
          <div {...R(0.15)}>
            <div style={{borderRadius:"12px",overflow:"hidden",aspectRatio:"4/3",position:"relative",border:"1px solid rgba(255,204,68,0.08)"}}>
              <img src="/images/Our_Mission.png" alt="Our Mission" style={{width:"100%",height:"100%",objectFit:"cover",display:"block",opacity:0.85}} onError={e=>{e.target.style.display="none";}}/>
              <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,#000 0%,transparent 45%),linear-gradient(to bottom,#000 0%,transparent 25%),linear-gradient(to right,#000 0%,transparent 25%),linear-gradient(to left,#000 0%,transparent 25%)",pointerEvents:"none"}}/>
              {/* Corner brackets */}
              {[["top:12px","left:12px","borderTop","borderLeft"],["top:12px","right:12px","borderTop","borderRight"],["bottom:12px","left:12px","borderBottom","borderLeft"],["bottom:12px","right:12px","borderBottom","borderRight"]].map(([t,s,b1,b2],i)=>(
                <div key={i} style={{position:"absolute",[t.split(":")[0]]:t.split(":")[1],[s.split(":")[0]]:s.split(":")[1],width:"20px",height:"20px",[b1]:"1px solid rgba(255,204,68,0.4)",[b2]:"1px solid rgba(255,204,68,0.4)",pointerEvents:"none"}}/>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div style={{height:"1px",background:"rgba(255,204,68,0.08)",margin:"0 48px",position:"relative",zIndex:10}}/>

      {/* ══ ORBITAL AWARENESS ══ */}
      <section style={{position:"relative",zIndex:10,padding:"120px 48px",maxWidth:"1200px",margin:"0 auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"80px",alignItems:"center"}}>
          <div {...R(0)}>
            <div style={{borderRadius:"12px",overflow:"hidden",aspectRatio:"4/3",position:"relative",border:"1px solid rgba(0,255,200,0.08)"}}>
              <img src="/images/satellite-wireframe.png" alt="Orbital Awareness" style={{width:"100%",height:"100%",objectFit:"cover",display:"block",opacity:0.82}} onError={e=>{e.target.style.display="none";}}/>
              <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,#000 0%,transparent 45%),linear-gradient(to bottom,#000 0%,transparent 25%),linear-gradient(to right,#000 0%,transparent 25%),linear-gradient(to left,#000 0%,transparent 25%)",pointerEvents:"none"}}/>
              {[["top:12px","left:12px","borderTop","borderLeft"],["top:12px","right:12px","borderTop","borderRight"],["bottom:12px","left:12px","borderBottom","borderLeft"],["bottom:12px","right:12px","borderBottom","borderRight"]].map(([t,s,b1,b2],i)=>(
                <div key={i} style={{position:"absolute",[t.split(":")[0]]:t.split(":")[1],[s.split(":")[0]]:s.split(":")[1],width:"20px",height:"20px",[b1]:"1px solid rgba(0,255,200,0.4)",[b2]:"1px solid rgba(0,255,200,0.4)",pointerEvents:"none"}}/>
              ))}
            </div>
          </div>
          <div {...R(0.15)}>
            <div style={{width:"40px",height:"2px",backgroundColor:"#ffcc44",marginBottom:"20px"}}/>
            <p style={{color:"#ffcc44",fontSize:"11px",letterSpacing:"0.25em",marginBottom:"16px",fontWeight:600}}>ORBITAL AWARENESS</p>
            <h2 style={{fontSize:"clamp(24px,2.8vw,42px)",fontWeight:800,lineHeight:1.12,marginBottom:"22px",letterSpacing:"-0.01em"}}>
              Simulation-Based<br/>Visualization of<br/>
              <span style={{color:"#ffcc44"}}>Earth's Orbital Shell</span>
            </h2>
            <p style={{color:"#9ca3af",fontSize:"15px",lineHeight:1.88,marginBottom:"28px"}}>
              A dataset-driven platform enabling users to visualize debris concentration across orbital altitudes, analyze object behavior patterns, and explore proximity events through interactive 3D simulations — designed for space sustainability education and research.
            </p>
            <span onClick={()=>navigate("/awareness")} style={{color:"#ffcc44",fontSize:"12px",letterSpacing:"0.1em",cursor:"pointer",transition:"opacity 0.2s",userSelect:"none",fontWeight:600}}
              onMouseEnter={e=>e.target.style.opacity="0.65"}
              onMouseLeave={e=>e.target.style.opacity="1"}>
              VIEW AWARENESS MODULE →
            </span>
          </div>
        </div>
      </section>

      <div style={{height:"1px",background:"rgba(255,204,68,0.08)",margin:"0 48px",position:"relative",zIndex:10}}/>

      {/* ══ HOW IT WORKS ══ */}
      <section style={{position:"relative",zIndex:10,padding:"110px 48px",backgroundColor:"rgba(255,204,68,0.012)",overflow:"hidden"}}>
        <ParticleField/>
        <div style={{maxWidth:"1200px",margin:"0 auto",position:"relative",zIndex:2}}>
          <div {...R(0)} style={{...(R(0).style),textAlign:"center",marginBottom:"80px"}}>
            <div style={{width:"40px",height:"2px",backgroundColor:"#ffcc44",margin:"0 auto 20px"}}/>
            <p style={{color:"#ffcc44",fontSize:"11px",letterSpacing:"0.25em",marginBottom:"14px",fontWeight:600}}>HOW IT WORKS</p>
            <h2 style={{fontSize:"clamp(24px,2.8vw,42px)",fontWeight:800,letterSpacing:"-0.01em",color:"#fff"}}>From Dataset to Insight</h2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"0"}}>

            {/* Step 01 */}
            <div {...R(0)} style={{...(R(0).style),padding:"40px",borderRight:"1px solid rgba(255,204,68,0.08)"}}>
              <div style={{marginBottom:"24px",height:"180px",position:"relative",borderRadius:"8px",overflow:"hidden",background:"rgba(255,204,68,0.03)",border:"1px solid rgba(255,204,68,0.08)"}}>
                <OrbitalDiagram/>
                <div style={{position:"absolute",bottom:"8px",right:"10px",fontSize:"8px",color:"rgba(0,255,200,0.5)",fontFamily:"'Courier New',monospace",letterSpacing:"0.12em"}}>TLE DATASET</div>
              </div>
              <div style={{fontSize:"32px",fontWeight:800,color:"rgba(255,204,68,0.10)",marginBottom:"14px",letterSpacing:"0.02em",fontFamily:"'Courier New',monospace"}}>01</div>
              <h3 style={{color:"#fff",fontSize:"15px",fontWeight:700,marginBottom:"12px",letterSpacing:"0.02em"}}>Data Collection</h3>
              <p style={{color:"#9ca3af",fontSize:"13px",lineHeight:1.88}}>
                Orbital parameters sourced from publicly available TLE datasets — altitude, inclination, velocity, and proximity features for thousands of catalogued objects across LEO, MEO, and GEO shells.
              </p>
            </div>

            {/* Step 02 */}
            <div {...R(0.12)} style={{...(R(0.12).style),padding:"40px",borderRight:"1px solid rgba(255,204,68,0.08)"}}>
              <div style={{marginBottom:"24px",height:"180px",position:"relative",borderRadius:"8px",overflow:"hidden",background:"rgba(0,255,200,0.02)",border:"1px solid rgba(0,255,200,0.08)"}}>
                <AIPulse/>
                <div style={{position:"absolute",bottom:"8px",right:"10px",fontSize:"8px",color:"rgba(255,204,68,0.5)",fontFamily:"'Courier New',monospace",letterSpacing:"0.12em"}}>ML MODEL</div>
              </div>
              <div style={{fontSize:"32px",fontWeight:800,color:"rgba(255,204,68,0.10)",marginBottom:"14px",letterSpacing:"0.02em",fontFamily:"'Courier New',monospace"}}>02</div>
              <h3 style={{color:"#fff",fontSize:"15px",fontWeight:700,marginBottom:"12px",letterSpacing:"0.02em"}}>AI-Assisted Analysis</h3>
              <p style={{color:"#9ca3af",fontSize:"13px",lineHeight:1.88}}>
                Machine learning models — Logistic Regression, Linear Regression, and an LLM-based classifier — process structured orbital data to provide risk estimation scores and identify behavioral patterns in debris populations.
              </p>
            </div>

            {/* Step 03 */}
            <div {...R(0.24)} style={{...(R(0.24).style),padding:"40px"}}>
              <div style={{marginBottom:"24px",height:"180px",position:"relative",borderRadius:"8px",overflow:"hidden",background:"rgba(68,170,255,0.02)",border:"1px solid rgba(68,170,255,0.08)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                <WireframeSatellite size={80}/>
                <div style={{position:"absolute",bottom:"8px",right:"10px",fontSize:"8px",color:"rgba(68,170,255,0.5)",fontFamily:"'Courier New',monospace",letterSpacing:"0.12em"}}>3D SIMULATION</div>
              </div>
              <div style={{fontSize:"32px",fontWeight:800,color:"rgba(255,204,68,0.10)",marginBottom:"14px",letterSpacing:"0.02em",fontFamily:"'Courier New',monospace"}}>03</div>
              <h3 style={{color:"#fff",fontSize:"15px",fontWeight:700,marginBottom:"12px",letterSpacing:"0.02em"}}>Interactive Exploration</h3>
              <p style={{color:"#9ca3af",fontSize:"13px",lineHeight:1.88}}>
                Explore 3D orbital visualizations, review AI risk estimation results, simulate proximity events and avoidance scenarios, and access educational modules covering space sustainability and debris mitigation.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div style={{height:"1px",background:"rgba(255,204,68,0.08)",margin:"0 48px",position:"relative",zIndex:10}}/>

      {/* ══ LATEST NEWS ══ */}
      <section style={{position:"relative",zIndex:10,padding:"120px 48px",maxWidth:"1200px",margin:"0 auto"}}>
        <div {...R(0)} style={{...(R(0).style),textAlign:"center",marginBottom:"72px"}}>
          <div style={{width:"40px",height:"2px",backgroundColor:"#ffcc44",margin:"0 auto 20px"}}/>
          <p style={{color:"#ffcc44",fontSize:"11px",letterSpacing:"0.25em",marginBottom:"14px",fontWeight:600}}>LIVE FEED</p>
          <h2 style={{fontSize:"clamp(24px,2.8vw,42px)",fontWeight:800,letterSpacing:"-0.01em",color:"#fff",marginBottom:"12px"}}>
            Latest Space <span style={{color:"#ffcc44"}}>Intelligence</span>
          </h2>
          <p style={{color:"#4b5563",fontSize:"13px"}}>Real-time articles · Spaceflight News API · refreshed on every visit</p>
        </div>

        {newsLoading && (
          <div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:12,padding:"60px 0",color:"#4b5563"}}>
            <div style={{width:18,height:18,border:"1.5px solid #111",borderTopColor:"#ffcc44",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>
            <span style={{fontSize:13}}>Fetching intelligence feed...</span>
          </div>
        )}
        {newsError && <div style={{textAlign:"center",padding:"60px 0",color:"#4b5563",fontSize:13}}>Could not load feed. Please check your connection.</div>}

        {!newsLoading && !newsError && news.length > 0 && (
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"20px"}}>
            {news.map((article,i)=>(
              <div key={article.id} className="reveal"
                style={{opacity:0,transform:"translateY(36px)",transition:`opacity 0.85s ease ${i*0.1}s, transform 0.85s ease ${i*0.1}s, border-color 0.3s, box-shadow 0.3s`,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,204,68,0.10)",borderRadius:"10px",overflow:"hidden",cursor:"pointer",display:"flex",flexDirection:"column"}}
                onClick={()=>window.open(article.url,"_blank")}
                onMouseEnter={e=>{const el=e.currentTarget;el.style.borderColor="rgba(255,204,68,0.32)";el.style.boxShadow="0 18px 55px rgba(255,204,68,0.07)";el.style.transform="translateY(-5px)";}}
                onMouseLeave={e=>{const el=e.currentTarget;el.style.borderColor="rgba(255,204,68,0.10)";el.style.boxShadow="none";el.style.transform="translateY(0)";}}>
                {article.image_url && (
                  <div style={{height:"145px",overflow:"hidden",position:"relative",flexShrink:0}}>
                    <img src={article.image_url} alt={article.title} style={{width:"100%",height:"100%",objectFit:"cover",display:"block",transition:"transform 0.4s ease"}}
                      onError={e=>{e.target.parentElement.style.display="none";}}
                      onMouseEnter={e=>e.target.style.transform="scale(1.05)"}
                      onMouseLeave={e=>e.target.style.transform="scale(1)"}/>
                    <div style={{position:"absolute",inset:0,background:"linear-gradient(to top, rgba(0,0,0,0.70), transparent)",pointerEvents:"none"}}/>
                  </div>
                )}
                <div style={{padding:"18px 20px",flex:1,display:"flex",flexDirection:"column"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"10px"}}>
                    <span style={{color:"#ffcc44",fontSize:"9px",letterSpacing:"0.18em",fontWeight:700}}>{article.news_site?.toUpperCase()||"SPACE NEWS"}</span>
                    <span style={{color:"#374151",fontSize:"9px"}}>{new Date(article.published_at).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</span>
                  </div>
                  <h3 style={{fontSize:"13px",fontWeight:700,color:"#e4e4e7",lineHeight:1.55,marginBottom:"10px",flex:1}}>{article.title}</h3>
                  <p style={{fontSize:"11px",color:"#6b7280",lineHeight:1.75,marginBottom:"14px",display:"-webkit-box",WebkitLineClamp:3,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{article.summary}</p>
                  <div style={{display:"flex",alignItems:"center",gap:"6px",color:"#ffcc44",fontSize:"9px",fontWeight:700,letterSpacing:"0.1em"}}>READ ARTICLE <span>→</span></div>
                </div>
              </div>
            ))}
          </div>
        )}
        {!newsLoading && !newsError && news.length===0 && <div style={{textAlign:"center",padding:"60px 0",color:"#4b5563",fontSize:13}}>No articles found.</div>}
      </section>

      <div style={{height:"1px",background:"rgba(255,204,68,0.08)",margin:"0 48px",position:"relative",zIndex:10}}/>

      {/* ══ CTA ══ */}
      <section style={{position:"relative",zIndex:10,padding:"140px 48px",textAlign:"center",overflow:"hidden"}}>
        <ParticleField/>
        <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:"600px",height:"600px",background:"radial-gradient(circle, rgba(255,204,68,0.045) 0%, transparent 65%)",borderRadius:"50%",pointerEvents:"none"}}/>
        <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:"400px",height:"400px",background:"radial-gradient(circle, rgba(0,255,200,0.022) 0%, transparent 65%)",borderRadius:"50%",pointerEvents:"none"}}/>
        <div {...R(0)} style={{...(R(0).style),position:"relative",zIndex:2}}>
          <div style={{width:"40px",height:"2px",backgroundColor:"#ffcc44",margin:"0 auto 22px"}}/>
          <h2 style={{fontSize:"clamp(26px,3.5vw,52px)",fontWeight:800,lineHeight:1.1,marginBottom:"18px",letterSpacing:"-0.01em"}}>
            Begin Your Exploration<br/>
            <span style={{color:"#ffcc44"}}>Beyond the Atmosphere</span>
          </h2>
          <p style={{color:"#9ca3af",fontSize:"15px",lineHeight:1.85,maxWidth:"420px",margin:"0 auto 44px"}}>
            Create an account to access the full orbital simulation dashboard, AI-assisted risk estimation tools, and space sustainability education modules.
          </p>
          <span onClick={onGetStarted} style={{color:"#000",backgroundColor:"#ffcc44",padding:"14px 48px",borderRadius:"3px",fontSize:"11px",fontWeight:700,letterSpacing:"0.14em",cursor:"pointer",display:"inline-block",boxShadow:"0 0 44px rgba(255,204,68,0.42)",transition:"all 0.25s",userSelect:"none"}}
            onMouseEnter={e=>{e.target.style.boxShadow="0 0 68px rgba(255,204,68,0.68)";e.target.style.transform="translateY(-3px)";}}
            onMouseLeave={e=>{e.target.style.boxShadow="0 0 44px rgba(255,204,68,0.42)";e.target.style.transform="translateY(0)";}}>
            GET STARTED FREE
          </span>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer style={{position:"relative",zIndex:10,borderTop:"1px solid rgba(255,204,68,0.08)",padding:"28px 48px",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"16px",backgroundColor:"rgba(0,0,0,0.95)"}}>
        <span style={{color:"rgba(255,255,255,0.15)",fontSize:"11px",letterSpacing:"0.08em",fontFamily:"'Courier New',monospace"}}>© 2025 SPACE DEBRIS TRACKER</span>
        <span style={{color:"rgba(255,204,68,0.25)",fontSize:"10px",letterSpacing:"0.12em",fontFamily:"'Courier New',monospace"}}>ORBITAL AWARENESS PLATFORM · EDUCATIONAL USE</span>
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        html{scroll-behavior:smooth;}
        .hero-tag   {opacity:0;transform:translateY(18px);animation:hFadeUp 0.65s ease 0.10s forwards;}
        .hero-h1    {opacity:0;transform:translateY(24px);animation:hFadeUp 0.75s ease 0.30s forwards;}
        .hero-p     {opacity:0;transform:translateY(22px);animation:hFadeUp 0.75s ease 0.52s forwards;}
        .hero-cta   {opacity:0;transform:translateY(18px);animation:hFadeUp 0.75s ease 0.72s forwards;}
        .hero-stats {opacity:0;transform:translateY(14px);animation:hFadeUp 0.75s ease 1.00s forwards;}
        .hero-globe {opacity:0;transform:scale(0.96) translateX(18px);animation:hGlobeIn 1.3s cubic-bezier(0.22,1,0.36,1) 0.22s forwards;}
        @keyframes hFadeUp  {to{opacity:1;transform:translateY(0);}}
        @keyframes hGlobeIn {to{opacity:1;transform:scale(1) translateX(0);}}
        @keyframes spin     {to{transform:rotate(360deg);}}
        @keyframes blink    {0%,100%{opacity:1}50%{opacity:0.35}}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-track{background:#000;}
        ::-webkit-scrollbar-thumb{background:rgba(255,204,68,0.22);border-radius:2px;}
        ::-webkit-scrollbar-thumb:hover{background:rgba(255,204,68,0.45);}
        @media(max-width:900px){
          section{padding-left:22px!important;padding-right:22px!important;}
          section>div[style*="grid-template-columns: 1fr 1fr"]{grid-template-columns:1fr!important;gap:44px!important;}
          section>div[style*="grid-template-columns: repeat(3"]{grid-template-columns:1fr!important;}
          section>div[style*="grid-template-columns: repeat(4"]{grid-template-columns:repeat(2,1fr)!important;}
          .hero-globe{min-height:300px!important;}
        }
        @media(max-width:540px){
          section>div[style*="grid-template-columns: repeat(4"]{grid-template-columns:1fr!important;}
        }
      `}</style>
    </div>
  );
};

export default Homepage;
