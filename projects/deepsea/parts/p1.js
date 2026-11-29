// ===================== THE OCEAN vs ONE DYING ANT =====================
// ---------- new meshes ----------
// sandy deep-sea floor tile
function seaCol(x,z){const n=fbm(x*0.05+3,z*0.05,3),q=fbm(x*0.5,z*0.5+7,2);const c=mix3(hx('#5e5a4a'),hx('#a89a76'),clamp(0.3+n*0.9,0,1));return mix3(c,hx('#3e4a52'),clamp((q-0.6)*1.6,0,0.45))}
function buildSeaTile(){const T=200,m=new MB();const r=rngG(23);
  ground(m,-60,-T,60,0,null,0,6,(x,z)=>seaCol(x,z));
  for(const s of[-1,1])ground(m,s>0?60:-400,-T,s>0?400:-60,0,null,0,20,(x,z)=>V.sc(seaCol(x,z),0.9));
  // sea grass / tube worms tufts
  for(let i=0;i<1100;i++){const x=(r()<0.5?-1:1)*(0.55+Math.pow(r(),1.4)*16),z=-r()*T;if(r()<0.55)continue;const n=3+Math.floor(r()*4);const worm=r()<0.25;
    for(let j=0;j<n;j++){const h=(worm?0.18:0.1)+r()*0.25,yaw=r()*TAU2,w=0.012+r()*0.012,lx=(r()-0.5)*h*0.5,lz=(r()-0.5)*h*0.5;const xx=x+(r()-0.5)*0.12,zz=z+(r()-0.5)*0.12;
      const b0=[xx+Math.cos(yaw)*w,0,zz+Math.sin(yaw)*w],b1=[xx-Math.cos(yaw)*w,0,zz-Math.sin(yaw)*w],tip=[xx+lx,h,zz+lz];
      m.tri(b0,b1,tip,[hx('#2a4a3a'),hx('#2a4a3a'),hx(worm?'#ff5a6a':(r()<0.5?'#5aa070':'#3e8a6a'))],worm?MAT.emis:0)}}
  // rocks with coral / sponge bits
  const CO=['#ff7a5a','#ff5a8a','#ffb04a','#c070ff','#5af0c0'];
  for(let i=0;i<170;i++){const x=(r()<0.5?-1:1)*(1.4+Math.pow(r(),1.4)*70),z=-r()*T,s=0.05+Math.pow(r(),3)*0.9;m.ico([x,0,z],s,mix3(hx('#2a3038'),hx('#4e5866'),r()),0,0.55,[5,7]);
    if(r()<0.7)for(let k=0;k<3;k++){const a=r()*TAU2;m.ico([x+Math.cos(a)*s*0.5,s*0.4+r()*s*0.2,z+Math.sin(a)*s*0.5],s*(0.18+r()*0.18),hx(CO[Math.floor(r()*5)]),r()<0.4?MAT.emis:0,1,[4,6])}}
  for(let i=0;i<40;i++){const x=(r()-0.5)*2.6,z=-r()*T;if(Math.abs(x)<0.45)continue;m.ico([x,0,z],0.02+r()*0.04,mix3(hx('#3a3e48'),hx('#6a707a'),r()),0,0.6,[4,6])}
  // little shells
  for(let i=0;i<80;i++){const x=(r()<0.5?-1:1)*(0.5+r()*4),z=-r()*T;m.ico([x,0,z],0.03+r()*0.03,hx(r()<0.5?'#f4e2c8':'#f0b8a0'),0,0.4,[4,6])}
  // soft sand mounds
  for(let i=0;i<60;i++){const x=(r()<0.5?-1:1)*(1.2+r()*30),z=-r()*T,s=0.3+r()*1.4;m.ico([x,-s*0.2,z],s,hx('#9a8e6c'),0,0.25,[7,10])}
  // bioluminescent specks (emissive)
  for(let i=0;i<700;i++){const x=(r()-0.5)*14,z=-r()*T;m.box([x,0.004,z],[0.012,0.006,0.012],r()<0.5?[0.4,1,0.95]:[0.5,0.8,1],MAT.emis)}
  return{mesh:m.build(0.45),T}}
const MTILE=buildSeaTile();
// soft cloud blob (unlit, tintable) for plumes / silt
const HCLOUD=um(m=>blob(m,[0,0,0],1,p=>{const n=vnoise(p[0]*3+1,p[1]*3+p[2]*2.4);const y=clamp(p[1]*0.55+0.5,0,1);return V.sc(mix3([0.55,0.6,0.68],[0.92,0.94,0.97],Math.pow(y,1.2)),0.85+0.25*n)},7,0.62,[12,18],MAT.glass),0.6);
// sinking rock (hook)
const SHARD=um(m=>m.ico([0,0,0],1,hx('#3a4048'),0,0.8,[4,6]));
// ---------- black smoker chimney (fg units, height 1, radius ~0.3 at base) ----------
const SMOKER=um(m=>{const N=14;for(let j=0;j<N;j++){const y0=j/N,y1=(j+1)/N;const r0=0.32-0.16*y0+0.05*Math.sin(j*2.1),r1=0.32-0.16*y1+0.05*Math.sin(j*2.1+2.1);
    const c0=mix3(hx('#1a1612'),hx('#5a4430'),hsh(j,3)),c1=mix3(hx('#1a1612'),hx('#6a4a2a'),hsh(j+1,3));m.prism([0.02*Math.sin(j),y0,0.02*Math.cos(j*1.3)],r0,r1,1/N+0.005,12,mix3(c0,c1,0.5))}
  for(let i=0;i<26;i++){const y=hsh(i,4)*0.95,a=hsh(i,5)*TAU2;const rr=0.32-0.16*y;m.ico([Math.cos(a)*rr,y,Math.sin(a)*rr],0.06+hsh(i,6)*0.07,mix3(hx('#2a2018'),hx('#8a6a3a'),hsh(i,7)),0,0.8,[4,6])}
  // glowing hot rim + tube worms at the base
  m.prism([0,0.995,0],0.17,0.15,0.02,12,[1,0.45,0.1],MAT.emis);
  for(let i=0;i<34;i++){const a=hsh(i,8)*TAU2,d=0.34+hsh(i,9)*0.25;const x=Math.cos(a)*d,z=Math.sin(a)*d;const h=0.08+hsh(i,10)*0.16;m.prism([x,0,z],0.012,0.012,h,6,[0.95,0.92,0.85]);m.ico([x,h,z],0.022,[1,0.2,0.25],MAT.emis,1,[4,6])}},0.5);
// ---------- colossal squid tentacle (fg, tip at origin pointing down, length 12) ----------
const TENT=um(m=>{const pts=[];for(let i=0;i<=30;i++){const f=i/30;pts.push([0.9*Math.sin(f*2.2)*(1-f)+f*0.6,f*12,0.6*Math.sin(f*1.4)*(1-f)])}
  tubeP(m,pts,f=>0.18+0.85*Math.pow(f,0.6),f=>mix3(hx('#ff7a50'),hx('#b8303a'),f),MAT.glass,14);
  for(let i=1;i<22;i++){const f=i/24;const p=pts[Math.round(f*30)];const rr=0.18+0.85*Math.pow(f,0.6);for(const s of[-0.35,0.35]){m.ico([p[0]-rr*0.92,p[1]+s*rr*0.6,p[2]+s*rr*0.5],rr*0.22,hx('#ffd0c0'),MAT.glass,0.55,[5,7])}}},0.5);
// ---------- colossal squid (bg meters, faces -z, ~10 m long) ----------
const SQSKIN=um(m=>blob(m,[0,0,0],1,p=>{const n=vnoise(p[0]*5+2,p[1]*5+p[2]*4);return mix3(mix3(hx('#7a1a22'),hx('#e0503a'),clamp(p[1]*0.5+0.5,0,1)),hx('#ff8a5a'),clamp((n-0.55)*2,0,0.6))},4,1,[14,20]),0.6);
const SQEYE=um(m=>{m.ico([0,0,0],1,hx('#e8f0ff'),0,1,[12,18]);m.ico([0,0,-0.62],0.55,hx('#0a0a14'),0,1,[10,14]);m.ico([0.12,0.18,-0.98],0.14,[0.7,0.95,1],MAT.emis,1,[6,8])},0.4);
const sqArm=(seed,len)=>um(m=>{const pts=[];for(let i=0;i<=22;i++){const f=i/22;pts.push([0.5*Math.sin(f*3+seed)*f,-f*len*0.55-0.4*Math.sin(f*2+seed*2)*f,-f*len*0.8])}tubeP(m,pts,f=>0.32*(1-f*0.88),f=>mix3(hx('#c83a30'),hx('#ff7a5a'),f),0,10)},0.6);
const SQARMS=[];for(let i=0;i<10;i++)SQARMS.push(sqArm(i*1.7,i>=8?11:6.5));
// ---------- blue whale (bg meters, length ~28, nose at -z) ----------
const WHALE=um(m=>{const NZ=40,NA=20,LEN=28;const prof=f=>{if(f<0.12)return 2.0*Math.sqrt(f/0.12)*0.85+0.2;if(f<0.55)return 2.0;return lerp(2.0,0.35,Math.pow((f-0.55)/0.45,0.9))};
  const P=(i,j)=>{const f=i/NZ,a=j/NA*TAU2;const r=prof(f);const sq=0.82;return[Math.cos(a)*r,Math.sin(a)*r*sq-(f<0.3?0.15*(1-f/0.3):0),-LEN/2+f*LEN]};
  const C=(i,j)=>{const a=j/NA*TAU2;const s=Math.sin(a);const n=vnoise(i*0.7,j*0.9);const ca=Math.cos(a);let c=mix3(hx('#5e7a90'),hx('#1a2e44'),clamp(s*0.9+0.5,0,1));c=V.sc(c,0.85+0.15*Math.abs(ca));c=mix3(c,hx('#3a566e'),clamp((n-0.6)*2,0,0.5));if(s<-0.3&&i/NZ<0.45&&(j%2===0))c=V.sc(c,0.85);return c};
  for(let i=0;i<NZ;i++)for(let j=0;j<NA;j++)m.quad(P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j),[C(i,j),C(i,j+1),C(i+1,j+1),C(i+1,j)],MAT.glass);
  const tz=LEN/2;for(const s of[-1,1]){m.tri([0,0,tz-0.6],[s*4.6,0.1,tz+2.2],[s*1.2,0,tz+0.6],hx('#24384e'),MAT.glass);m.tri([0,0,tz-0.6],[s*1.2,0,tz+0.6],[s*4.6,0.1,tz+2.2],hx('#24384e'),MAT.glass)}
  for(const s of[-1,1]){const b=[s*1.8,-0.9,-LEN/2+7];m.tri(b,[s*5,-2.2,-LEN/2+10],[s*1.8,-0.9,-LEN/2+9],hx('#2a4058'),MAT.glass);m.tri(b,[s*1.8,-0.9,-LEN/2+9],[s*5,-2.2,-LEN/2+10],hx('#2a4058'),MAT.glass)}
  m.tri([0,1.5,LEN*0.22],[0,2.3,LEN*0.27],[0,1.2,LEN*0.28],hx('#2e4a62'),MAT.glass);m.tri([0,1.5,LEN*0.22],[0,1.2,LEN*0.28],[0,2.3,LEN*0.27],hx('#2e4a62'),MAT.glass);
  for(const s of[-1,1])m.ico([s*1.55,0.2,-LEN/2+4.2],0.18,[0.05,0.05,0.07],0,1,[6,8])},0.7);
// ---------- Irukandji jellyfish (fg, bell radius 1, emissive) ----------
const JELLY=um(m=>{sphC(m,[0,0,0],1,p=>p[1]>0?mix3([0.85,0.25,0.65],[0.45,0.75,0.95],clamp(p[1],0,1)):[0.9,0.3,0.7],[12,18],MAT.glass,1);
  for(let i=0;i<4;i++){const a=i/4*TAU2+0.4;const pts=[];for(let k=0;k<=14;k++){const f=k/14;pts.push([Math.cos(a)*0.55+0.25*Math.sin(f*6+i)*f,-0.1-f*3.2,Math.sin(a)*0.55+0.25*Math.cos(f*5+i)*f])}tubeP(m,pts,f=>0.07*(1-f*0.6),f=>[0.6,0.8,1],MAT.glass,6)}},0.4);
// ---------- timeline ----------
const R=[3.0,13.5,24.5,35.5,46.0,61.0];
const EV={h0:0.5,h1:1.45,e1:4.0,hit1:7.2,crk1:8.7,res1:9.9,
  s2:14.2,hit2:17.4,boom2:18.8,res2:20.4,
  b3:25.0,hit3:28.2,crk3:29.0,res3:30.5,
  k4:36.0,c4:39.0,res4:41.6,
  dot5:48.4,look5:50.4,hit5:53.0,fall5:53.9,res5:54.3,loop:65.5};
const ROUNDS=[['ROUND 1','11 KM DEEP PRESSURE 🌊','Ant: just chilling 😎',EV.res1],['ROUND 2','400 °C BLACK SMOKER 🌋','Ant: spa day 😎',EV.res2],['ROUND 3','COLOSSAL SQUID 🦑','Ant: missed by 2 cm 😎',EV.res3],['ROUND 4','30 M BLUE WHALE 🐋','Ant: not on the menu 😎',EV.res4],['FINAL ROUND','ONE tiny jellyfish','Cause of death: ONE jellyfish 💀',EV.res5]];
function roundAt(t){for(let i=4;i>=0;i--)if(t>=R[i])return i;return -1}
function sjSpd(t){if(t<R[0])return 0.8;if(t<R[1])return t<EV.e1+0.6?0.8:(t>=EV.res1+1.0?0.9:0);if(t<R[2])return t<EV.s2+1.0?0.8:0;
  if(t<R[3])return t<EV.b3+0.8?0.9:(t>=EV.res3+1.2?0.9:0);if(t<R[4])return t<EV.c4-0.4?0.6:(t>=EV.res4-1.0?1.1:0);if(t<R[5])return t<EV.look5&&t>=R[4]+0.3?0.75:0;return 0}
const SJ_DT=1/120,SJ_TAB=[0];for(let i=1;i<=DUR/SJ_DT+10;i++){const tm=(i-0.5)*SJ_DT;SJ_TAB.push(SJ_TAB[i-1]+sjSpd(tm)*SJ_DT*1.1)}
function sjD(t){t=clamp(t,0,DUR+0.05);const f=t/SJ_DT,i=Math.floor(f);return lerp(SJ_TAB[i],SJ_TAB[i+1],f-i)}
function sceneT(t){return t>=EV.loop?t-EV.loop:t}
// current streaks 0..1
function windAt(t){const rn=roundAt(t);if(rn===1&&t>=EV.hit2-0.3&&t<EV.boom2)return 0.8;return 0.12}
// marine snow amount 0..1
function snowAt(t){return 0.55}
// depth gauge (m) during R1
function depthAt(t){if(roundAt(t)!==0)return null;return Math.round(10935*easeOut(clamp((t-R[0]-0.3)/(EV.hit1-R[0]-0.5),0,1)))}
// ---------- environments (underwater) ----------
function envBase(o){return Object.assign({sun:[0.2,1,0.1],sunCol:hx('#bfefff'),sky:hx('#22587a'),gnd:hx('#2a3a40'),fog:hx('#0b3550'),fogD:5000,zen:hx('#020a1e'),hor:hx('#0b3550'),stars:0,night:0,emis:1.4,ground:1,gndCol:hx('#0b3550'),sunSize:0.01},o||{})}
function mixEnv(a,b,k){const o={};for(const key in a){const va=a[key],vb=b[key];o[key]=Array.isArray(va)?mix3(va,vb,k):(typeof va==='number'?lerp(va,vb,k):va)}return o}
const HSUN=V.norm([0.25,1,0.2]),SUNDIR5=HSUN;
const E_SEA=envBase({});
const E_DEEP=envBase({sunCol:hx('#7ab0d0'),sky:hx('#163e58'),fog:hx('#061e30'),fogD:2600,zen:hx('#010612'),hor:hx('#061e30'),gndCol:hx('#061e30'),night:0.25,emis:1.8});
const E_VENT=envBase({sunCol:hx('#c8a890'),sky:hx('#3a3a48'),fog:hx('#141a26'),fogD:3000,zen:hx('#04060e'),hor:hx('#141a26'),gndCol:hx('#141a26'),night:0.15,emis:1.8});
const E_HOT=envBase({sunCol:hx('#ffb080'),sky:hx('#6a3a2a'),fog:hx('#3a1a10'),fogD:2600,zen:hx('#1a0804'),hor:hx('#3a1a10'),gndCol:hx('#3a1a10')});
const E_BLUE=envBase({sunCol:hx('#e0faff'),sky:hx('#3a8ab0'),fog:hx('#1a6a8e'),fogD:7000,zen:hx('#0a3a6a'),hor:hx('#1a6a8e'),gndCol:hx('#1a6a8e')});
const E_FLASH=envBase({sunCol:hx('#ffffff'),sky:hx('#a0e0ff'),fog:hx('#6ab8d8'),zen:hx('#5aa0d0'),hor:hx('#6ab8d8'),gndCol:hx('#6ab8d8')});
const BOLTS=[];
function envAt(t){const rn=roundAt(t);let e=E_SEA;const fl=(t0,a,d,E)=>{const k=t-t0;if(k>0&&k<d)e=mixEnv(e,E||E_FLASH,a*(1-k/d))};
  if(rn===0)e=mixEnv(E_SEA,E_DEEP,ease((t-R[0]-0.3)/3.5)*(1-ease((t-EV.res1)/1.5)*0.6));
  if(rn===1){e=mixEnv(mixEnv(E_SEA,E_DEEP,0.4),E_VENT,ease((t-R[1])/1.0));fl(EV.hit2,0.7,1.2,E_HOT)}
  if(rn===2)e=mixEnv(E_VENT,E_DEEP,ease((t-R[2])/1.0));
  if(rn===3)e=mixEnv(E_DEEP,E_BLUE,ease((t-R[3])/1.2));
  if(rn===4)e=mixEnv(E_BLUE,E_SEA,ease((t-R[4])/1.5));
  fl(EV.crk1,0.4,0.4);fl(EV.hit3,0.4,0.4);
  return e}
