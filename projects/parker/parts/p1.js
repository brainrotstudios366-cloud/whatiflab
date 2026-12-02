// ===================== THE SUN vs ONE DYING ANT (riding NASA's Parker Solar Probe) =====================
// ---------- new meshes ----------
// Parker Solar Probe: ant stands on the top deck (y=0) of the octagonal bus; heat shield below (faces the Sun, which is BELOW us)
const PS=1.6,PK_SHR=1.95,PK_SHY=-0.78,PK_PX0=0.92,PK_PX1=2.38,PK_PW=0.34;
const MPROBE=um(m=>{
  // bus: octagonal prism, gold MLI blanket sides, dark top deck with panel lines
  const BR=1.0;m.prism([0,-0.55,0],BR,BR,0.55,8,hx('#c89a3a'),0,Math.PI/8);
  for(let k=0;k<8;k++){const a=k/8*TAU2+Math.PI/8,a2=(k+1)/8*TAU2+Math.PI/8;const p0=[Math.cos(a)*BR,0,Math.sin(a)*BR],p1=[Math.cos(a2)*BR,0,Math.sin(a2)*BR];
    {const dc=mix3(hx('#3a4050'),hx('#4a5266'),k%2);m.tri([0,0.002,0],[p0[0],0.002,p0[2]],[p1[0],0.002,p1[2]],dc);m.tri([0,0.002,0],[p1[0],0.002,p1[2]],[p0[0],0.002,p0[2]],dc)}
    m.box([p0[0]*1.005,-0.28,p0[2]*1.005],[0.05,0.5,0.05],hx('#e8c870'))}
  for(let k=-2;k<=2;k++){m.box([k*0.33,0.004,0],[0.012,0.004,1.7],hx('#6a7488'));m.box([0,0.004,k*0.33],[1.7,0.004,0.012],hx('#6a7488'))}
  // struts down to the shield
  for(let k=0;k<6;k++){const a=k/6*TAU2;tubeP(m,[[Math.cos(a)*0.85,-0.55,Math.sin(a)*0.85],[Math.cos(a)*1.25,PK_SHY+0.12,Math.sin(a)*1.25]],f=>0.03,f=>hx('#c0c4cc'),0,6)}
  // heat shield (Thermal Protection System): carbon-foam sandwich, white sun side, dark back side
  m.prism([0,PK_SHY,0],PK_SHR,PK_SHR,0.12,48,hx('#e6e2da'));
  for(let i=0;i<48;i++){const a=i/48*TAU2,a2=(i+1)/48*TAU2;const r=PK_SHR;
    {const Y=PK_SHY+0.123,sc=mix3(hx('#2a2c34'),hx('#3a3c46'),i%2);m.tri([0,Y,0],[Math.cos(a)*r*0.998,Y,Math.sin(a)*r*0.998],[Math.cos(a2)*r*0.998,Y,Math.sin(a2)*r*0.998],sc);m.tri([0,Y,0],[Math.cos(a2)*r*0.998,Y,Math.sin(a2)*r*0.998],[Math.cos(a)*r*0.998,Y,Math.sin(a)*r*0.998],sc)}
    {const Y=PK_SHY-0.003;m.tri([0,Y,0],[Math.cos(a2)*r*0.998,Y,Math.sin(a2)*r*0.998],[Math.cos(a)*r*0.998,Y,Math.sin(a)*r*0.998],[1,0.97,0.9],MAT.glass);m.tri([0,Y,0],[Math.cos(a)*r*0.998,Y,Math.sin(a)*r*0.998],[Math.cos(a2)*r*0.998,Y,Math.sin(a2)*r*0.998],[1,0.97,0.9],MAT.glass)}}
  // solar panel wings at deck level along +x / -x; the +x tip pokes past the shield edge (= into sunlight, glowing hot)
  for(const s of[1,-1]){const x0=PK_PX0*s,x1=(s>0?PK_PX1:1.75)*s;
    m.box([(x0+x1)/2,-0.03,0],[Math.abs(x1-x0),0.05,PK_PW*2+0.04],hx('#8a8e98'));
    const N=10;for(let i=0;i<N;i++){const u0=x0+(x1-x0)*i/N,u1=x0+(x1-x0)*(i+1)/N;const hot=s>0&&Math.max(Math.abs(u0),Math.abs(u1))>PK_SHR+0.05;
      const c=hot?[1,0.62,0.25]:mix3(hx('#14205a'),hx('#2a3c8a'),(i%2)*0.5);
      m.quad([u0+0.01*s,0.0,-PK_PW],[u0+0.01*s,0.0,PK_PW],[u1-0.01*s,0.0,PK_PW],[u1-0.01*s,0.0,-PK_PW],c,hot?MAT.glass:MAT.win)}}
  // radiators (sticking up, white)
  for(const x of[-0.45,0.45]){m.box([x,0.32,0.82],[0.6,0.6,0.03],hx('#e8eaee'));for(let k=0;k<5;k++)m.box([x,0.08+k*0.12,0.8],[0.58,0.012,0.012],hx('#9aa0aa'))}
  // magnetometer boom (points away from the Sun) with sensor + antenna
  tubeP(m,[[-0.7,0,0.55],[-0.95,1.4,1.05],[-1.15,2.6,1.45]],f=>0.03,f=>hx('#d0d4da'),0,6);m.box([-1.15,2.65,1.45],[0.16,0.12,0.16],hx('#e8c870'));
  
},0.5);
const BEAMC=um(m=>m.prism([0,-0.5,0],1,1,1,32,[1,1,1],MAT.glass));
// Venus: cream cloud planet with BAKED light (glass) – lit from the Sun below
const VEN_L=V.norm([0.3,-0.85,-0.2]);
const VENUS=um(m=>sphC(m,[0,0,0],1,p=>{const n=fbm(p[0]*2+5,p[1]*5+p[2]*1.5,5),b=vnoise(p[1]*14+n*3,p[0]*2);const dl=V.dot(V.norm(p),VEN_L);
  let c=mix3(hx('#c8a060'),hx('#f4dcaa'),clamp(n*1.2+(b-0.5)*0.3,0,1));const sh=clamp(0.08+1.1*Math.max(0,dl),0.08,1.15);return V.add(V.sc(c,sh),V.sc([1,0.7,0.35],Math.pow(clamp(1-Math.abs(dl),0,1),4)*0.25))},[56,84],MAT.glass));
// ---------- timeline ----------
const R=[3.0,13.5,24.5,35.5,46.0,61.0];
const EV={h0:0.45,h1:1.35,e1:4.0,hit1:7.4,res1:9.9,
  s2:14.2,hit2:17.6,boom2:18.6,res2:20.6,
  b3:25.0,hit3:28.4,crk3:30.0,res3:30.7,
  k4:36.0,c4:39.0,res4:41.6,
  dot5:48.6,look5:50.0,hit5:53.0,fall5:53.7,res5:54.1,loop:65.5};
const ROUNDS=[['ROUND 1','690,000 KM/H ⚡','Ant: antennae blown back 😎',EV.res1],['ROUND 2','A VENUS SLINGSHOT 🪐','Ant: did a backflip 😎',EV.res2],['ROUND 3','THE SUN’S CORONA 🔥','Ant: chilling in the shade 😎',EV.res3],['ROUND 4','A BILLION-TON CME 💥','Ant: free surfing 🏄',EV.res4],['FINAL ROUND','ONE step out of the shadow ☀️','Cause of death: ONE step 🦶💀',EV.res5]];
function roundAt(t){for(let i=4;i>=0;i--)if(t>=R[i])return i;return -1}
function sjSpd(t){return 0}
function sjD(t){return 0}
function sceneT(t){return t>=EV.loop?t-EV.loop:t}
// ---------- environments (deep space, the Sun BELOW) ----------
function envBase(o){return Object.assign({sun:[0.45,0.75,-0.5],sunCol:hx('#fff1d8'),sky:hx('#3a4a7a'),gnd:hx('#1a1a2a'),fog:hx('#05061a'),fogD:1e7,zen:hx('#020310'),hor:hx('#0a0c26'),stars:1,night:0.8,emis:1,ground:0,gndCol:hx('#05061a'),sunSize:0.6},o||{})}
function mixEnv(a,b,k){const o={};for(const key in a){const va=a[key],vb=b[key];o[key]=Array.isArray(va)?mix3(va,vb,k):(typeof va==='number'?lerp(va,vb,k):va)}return o}
const DG=Math.PI/180;function D(az,el){return[Math.sin(az*DG)*Math.cos(el*DG),Math.sin(el*DG),Math.cos(az*DG)*Math.cos(el*DG)]}
const SUNDIR=V.norm(D(-10,-42));
const KEYD=V.norm([0.45,0.8,-0.55]);
const E_SPACE=envBase({sun:KEYD,sunCol:hx('#fff0dc'),sky:hx('#4a4a78'),gnd:hx('#8a4a20'),hor:hx('#1a0c1a'),zen:hx('#030208'),sunSize:0.01});
const E_HOT=envBase({sun:KEYD,sunCol:hx('#ffe2b8'),sky:hx('#7a4a50'),gnd:hx('#c86a20'),hor:hx('#3a1408'),zen:hx('#0a0304'),sunSize:0.01});
const E_CORONA=envBase({sun:KEYD,sunCol:hx('#fff0d0'),sky:hx('#a86a50'),gnd:hx('#ff9a3a'),hor:hx('#6a2a0a'),zen:hx('#1a0804'),sunSize:0.01});
const E_CME=envBase({sun:KEYD,sunCol:hx('#ffffff'),sky:hx('#ffc8d8'),gnd:hx('#ff7a9a'),hor:hx('#7a2a4a'),zen:hx('#2a0a18'),sunSize:0.01});
const E_FLASH=envBase({sun:KEYD,sunCol:hx('#ffffff'),sky:hx('#fff0d8'),zen:hx('#3a1a08'),hor:hx('#8a4a1a'),gnd:hx('#ffd8a0'),sunSize:0.01});
function envAt(t){const rn=roundAt(t);let e=E_SPACE;const fl=(t0,a,d,E)=>{const k=t-t0;if(k>0&&k<d)e=mixEnv(e,E||E_FLASH,a*(1-k/d))};
  if(rn<=0){fl(EV.h0,0.35,0.4);fl(EV.h1,0.35,0.4);fl(EV.hit1,0.4,0.8);if(t>=EV.hit1)e=mixEnv(e,E_HOT,0.3*ease((t-EV.hit1)/2))}
  else if(rn===1){e=mixEnv(E_SPACE,E_HOT,0.3);fl(EV.hit2,0.3,0.4);fl(EV.boom2,0.25,0.4)}
  else if(rn===2){e=mixEnv(mixEnv(E_SPACE,E_HOT,0.3),E_HOT,ease((t-EV.b3)/3));if(t>=EV.hit3)e=mixEnv(e,E_CORONA,0.85*ease((t-EV.hit3)/0.5)*(1-0.5*ease((t-EV.res3)/1.5)))}
  else if(rn===3){e=mixEnv(E_HOT,E_CORONA,0.4);if(t>=EV.c4)e=mixEnv(e,E_CME,0.95*(1-ease((t-EV.c4-0.4)/2.4)))}
  else{e=mixEnv(E_HOT,E_CORONA,0.3);fl(EV.hit5,0.4,0.8)}
  return e}
// ---------- camera ----------
function antX(t){if(t<EV.dot5)return 0;const k=clamp((t-EV.dot5)/(EV.hit5-EV.dot5),0,1);return (PK_SHR+0.22)*PS*k}
function camAt(t){let eye=[1.4,1.5,-3.3],at=[0,0.4,0.4];const rn=roundAt(t);const sway=Math.sin(t*0.35)*0.2;
  const to=(e2,a2,k)=>{eye=[lerp(eye[0],e2[0],k),lerp(eye[1],e2[1],k),lerp(eye[2],e2[2],k)];at=[lerp(at[0],a2[0],k),lerp(at[1],a2[1],k),lerp(at[2],a2[2],k)]};
  if(t<R[0]){const k=t/R[0];eye=[1.55-k*0.25,1.65-k*0.15,-3.6+k*0.3];at=[0.05,0.4,0.4]}
  if(rn===0){eye=[1.3+sway*0.2,1.5,-3.3];at=[0.05,0.4,0.4];
    if(t>=EV.e1+1.2)to([1.0,1.05,-2.7],[0.05,0.4,0.3],ease((t-EV.e1-1.2)/1.6));
    if(t>=EV.hit1)to([1.6,1.8,-3.7],[0.0,0.3,0.4],easeOut((t-EV.hit1)/0.6));
    if(t>=EV.res1)to([1.25,1.0,-2.9],[0.1,0.5,0.2],ease((t-EV.res1)/0.8))}
  if(rn===1){const k=ease((t-R[1])/1.2);eye=[lerp(1.25,-1.8,k)+sway*0.2,lerp(1.0,1.2,k),lerp(-2.9,-2.9,k)];at=[lerp(0.1,0.15,k),lerp(0.5,0.75,k),lerp(0.2,0.4,k)];
    if(t>=EV.hit2-0.5&&t<EV.res2)to([-1.5,1.0,-2.4],[0.1,0.6,0.3],ease((t-EV.hit2+0.5)/0.6));
    if(t>=EV.res2)to([-1.7,1.1,-2.7],[0.15,0.6,0.3],ease((t-EV.res2)/0.8))}
  if(rn===2){const k=ease((t-R[2])/1.4);eye=[lerp(-1.7,1.2,k)+sway*0.15,lerp(1.1,1.9,k),lerp(-2.7,-3.4,k)];at=[lerp(0.15,0.0,k),lerp(0.6,0.1,k),lerp(0.3,0.5,k)];
    if(t>=EV.hit3-0.4&&t<EV.res3)to([0.9,1.2,-2.6],[0.0,0.45,0.2],ease((t-EV.hit3+0.4)/0.7));
    if(t>=EV.res3)to([1.2,1.6,-3.2],[0.0,0.3,0.4],ease((t-EV.res3)/0.9))}
  if(rn===3){eye=[1.2+sway*0.15,1.6,-3.3];at=[0.0,0.3,0.4];
    if(t>=EV.c4-0.3&&t<EV.res4+0.5)to([0.85,1.1,-2.8],[0.0,0.45,0.3],ease((t-EV.c4+0.3)/0.5));
    if(t>=EV.res4+0.5)to([1.1,1.0,-2.9],[0.05,0.5,0.3],ease((t-EV.res4-0.5)/0.8))}
  if(rn===4){const k=ease((t-R[4])/1.2);eye=[lerp(1.1,1.0,k)+sway*0.2,lerp(1.0,1.3,k),lerp(-2.9,-3.3,k)];at=[lerp(0.05,0.2,k),lerp(0.5,0.4,k),lerp(0.3,0.3,k)];
    const AXE=(PK_SHR+0.22)*PS;if(t>=EV.dot5){const ax=antX(t);const k2=ease((t-EV.dot5)/1.5);to([ax*0.8+0.9,1.0,-3.0],[ax*0.85+0.1,0.0,0.2],k2)}
    if(t>=EV.fall5-0.2)to([AXE+0.8,1.0,-3.0],[AXE-0.2,-0.3,0.1],ease((t-EV.fall5+0.2)/0.9))}
  if(t>=R[5]){const AXE=(PK_SHR+0.22)*PS;eye=[AXE+0.8,1.0,-3.0],at=[AXE-0.2,-0.3,0.1]}
  eye=V.add(at,V.sc(V.sub(eye,at),1.55));eye[1]+=0.25;return{eye,at}}
// ---------- helpers ----------
function streak(items,head,d,len,w,col,a){const c=V.sub(head,V.sc(d,len/2));items.push({mesh:SPARK,M:M4.mul(M4.trs(c,Math.atan2(d[0],d[2]),-Math.asin(clamp(d[1],-1,1)),0,1),M4.trs([0,0,0],0,0,0,[w/0.06,w/0.06,len])),tint:col,tintAmt:1,alpha:a,add:1,noShadow:true})}
function burst(items,p,k,n,seed,sc,col,grav){for(let i=0;i<n;i++){const d=V.norm([hsh(i,seed)-0.5,0.25+hsh(i,seed+1)*0.9,hsh(i,seed+2)-0.5]);const v=(0.6+hsh(i,seed+3))*sc;const g=grav==null?4.9:grav;
  const q=[p[0]+d[0]*v*k,p[1]+d[1]*v*k-g*k*k*sc*0.3,p[2]+d[2]*v*k];const vel=V.norm([d[0],d[1]-g*0.6*k/v*sc,d[2]]);streak(items,q,vel,0.25*sc*Math.max(0.2,1-k),0.03*sc,col||mix3([1,1,0.85],[1,0.5,0.15],clamp(k,0,1)),Math.max(0,1-k/1.2))}}
function puff(items,p,k,n,sc,col,a0){for(let j=0;j<n;j++){const a=j/n*TAU2+hsh(j,9);if(k<0||k>1.6)continue;const d=easeOut(k/1.0)*sc*(0.8+0.4*hsh(j,3));items.push({mesh:USPH,M:M4.trs([p[0]+Math.cos(a)*d,p[1]+0.1*sc+k*0.35*sc,p[2]+Math.sin(a)*d],0,0,0,(0.12+k*0.25)*sc),tint:col||[0.72,0.68,0.6],tintAmt:1,alpha:Math.max(0,(a0||0.7)*(1-k/1.6)),noShadow:true})}}
