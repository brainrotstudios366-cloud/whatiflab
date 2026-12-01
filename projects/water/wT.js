// ================= WATER DISAPPEARS 5s: meshes + timeline =================
const seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
// ---------- dry Earth: oceans become sunken, salty sea floor ----------
function wDeep(n){return clamp((0.5-sLand(n))/0.14,0,1)}
function wDryCol(n){const v=sLand(n);const deep=wDeep(n);
  const ridge=1-clamp(Math.abs(fbm(n[0]*5+3,n[2]*5+n[1]*2,4)-0.5)*9,0,1);
  let fl=mix3(HC('#a89478'),HC('#3c3330'),Math.pow(deep,0.6));fl=mix3(fl,HC('#c9b89a'),ridge*0.35*(1-deep*0.5));
  const salt=clamp((fbm(n[0]*9+1,n[1]*9-n[2]*5,3)-0.52)*4,0,1)*(1-deep*0.7);fl=mix3(fl,HC('#ece6da'),salt*0.55);
  const dry=clamp((fbm(n[0]*3+11,n[2]*3+n[1],3)-0.45)*3+0.15,0,1);const hi=clamp((v-0.57)*6,0,1);
  let land=mix3(HC('#5d7a3a'),HC('#cfa86a'),dry*0.9);land=mix3(land,HC('#7a6644'),hi*0.45);
  return mix3(fl,land,sst(0.497,0.507,v))}
function wsph(m,NA,NO,colFn,rFn){const P=(i,j)=>{const th=i/NA*Math.PI,ph=j/NO*TAU2;return[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)]};
  for(let i=0;i<NA;i++)for(let j=0;j<NO;j++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);const S=p=>V.sc(p,rFn(p));const ca=colFn(a),cb=colFn(b),cc=colFn(c),cd=colFn(d);
    if(i===0)m.tri(S(a),S(c),S(b),[ca,cc,cb],0);else if(i===NA-1)m.tri(S(a),S(d),S(b),[ca,cd,cb],0);else m.quad(S(a),S(d),S(c),S(b),[ca,cd,cc,cb],0)}}
const W_DRY=um(m=>wsph(m,140,280,wDryCol,n=>1-0.022*Math.pow(wDeep(n),0.7)),0.3);
// water ball (all of Earth's water: 1,385 km / 12,742 km)
const W_BALL=um(m=>sph(m,1,48,96,n=>{const d=Math.max(0,V.dot(n,V.norm([0.5,0.6,0.6])));return mix3(HC('#0d3f9a'),HC('#6fd0ff'),Math.pow(d,0.8))},0),0.3);
// deepest spot (Earth-local) on the camera-facing hemisphere, for the trench pin
let W_TR=[0,0,1];{let best=1;for(let i=0;i<63;i++)for(let j=0;j<40;j++){const a=-1.2+2.4*i/63,b=-0.5+1.0*j/40;const n=V.norm([Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)]);const v=sLand(n);if(v<best){best=v;W_TR=n}}}
// ---------- ocean scene ----------
const WF_Y=-650;
function wFloorH(x,z){return WF_Y+fbm(x*0.008+3,z*0.008,4)*38+fbm(x*0.05,z*0.05,2)*4}
const W_SEA=um(m=>{for(let i=-30;i<30;i++)for(let j=-60;j<14;j++){const x=i*14,z=j*14;m.quad([x,0,z],[x,0,z+14],[x+14,0,z+14],[x+14,0,z],HC('#1a5f96'),MAT.water)}});
const W_FLOOR=um(m=>{const S=12;const c=(x,z)=>{const n=fbm(x*0.02+7,z*0.02,3);const s=clamp((fbm(x*0.04+1,z*0.04+5,3)-0.55)*5,0,1);return mix3(mix3(HC('#7d6c58'),HC('#b3a083'),n),HC('#ebe4d6'),s*0.7)};
  const P=(x,z)=>[x,wFloorH(x,z),z];for(let i=-45;i<45;i++)for(let j=-80;j<20;j++){const x0=i*S,z0=j*S;m.quad(P(x0,z0),P(x0,z0+S),P(x0+S,z0+S),P(x0+S,z0),[c(x0,z0),c(x0,z0+S),c(x0+S,z0+S),c(x0+S,z0)],0)}
  const r=rngG(5);for(let k=0;k<160;k++){const x=(r()-0.5)*1000,z=-r()*900+150;const sh=r();blob(m,[x,wFloorH(x,z),z],2+r()*7,()=>mix3(HC('#4a4038'),HC('#6e6252'),sh),k,0.6,[6,9],0)}},0.5);
const W_SHIP=um(m=>{const hullR=HC('#a8302a'),hullB=HC('#1d2230');
  m.box([0,-2.2,0],[9,4.4,48],hullR);m.box([0,1.4,0],[9.2,2.8,48],hullB);
  for(let k=0;k<5;k++){const w=9-k*1.7,l=2.2;m.box([0,0,24+k*l-0.2],[w,7.2-k*0.6,l],k%2?hullR:hullB)}
  m.box([0,2.95,1],[8.6,0.3,52],HC('#6a6e78'));
  const cc=[HC('#e2483a'),HC('#2f7fe0'),HC('#f2cf2e'),HC('#3f9a5a'),HC('#f08a2a'),HC('#e8e8e8')];const r=rngG(8);
  for(let z=-14;z<22;z+=6.2)for(let x=-3;x<=3;x+=3){const n=1+Math.floor(r()*3);for(let y=0;y<n;y++)m.box([x,4.4+y*2.6,z],[2.8,2.5,6],cc[Math.floor(r()*6)])}
  m.box([0,7,-20],[8.4,8,6],HC('#f2f2f2'));m.box([0,11.6,-20],[10,1.2,4],HC('#f2f2f2'));m.box([0,11.0,-17.9],[9.6,0.8,0.15],HC('#16203a'),MAT.glass);
  m.prism([0,11,-22],0.9,0.8,5,10,HC('#2a2f45'));m.box([0,16.2,-22],[1.9,0.6,1.9],HC('#e2483a'))},0.4);
const W_FISH=um(m=>{m.ico([0,0,0],1,HC('#ff9a3a'),0,1,[6,10]);m.tri([0,0,-0.9],[0,0.7,-1.7],[0,-0.7,-1.7],HC('#ff7a1a'))},0.5);
// ---------- snowman ----------
const SN_BODY=um(m=>{m.ico([0,0.55,0],0.62,HC('#f4f8ff'),0,1,[14,20]);m.ico([0,1.45,0],0.45,HC('#f4f8ff'),0,1,[12,18]);m.ico([0,2.12,0],0.33,HC('#f4f8ff'),0,1,[12,18]);
  for(const y of[1.3,1.5,1.7])m.ico([0,y,0.44-(y-1.5)*0.2],0.045,HC('#1a1a22'),0,1,[4,6])},0.5);
const SN_HAT=um(m=>{m.prism([0,0,0],0.34,0.34,0.05,16,HC('#15151c'));m.prism([0,0.05,0],0.22,0.22,0.36,16,HC('#15151c'));m.prism([0,0.08,0],0.226,0.226,0.07,16,HC('#c8302a'))},0.6);
const SN_NOSE=um(m=>{const s=12;for(let i=0;i<s;i++){const a=i/s*TAU2,b=(i+1)/s*TAU2;m.tri([Math.cos(a)*0.06,Math.sin(a)*0.06,0],[Math.cos(b)*0.06,Math.sin(b)*0.06,0],[0,0,0.32],HC('#ff7a1a'))}},0.6);
const SN_EYE=um(m=>m.ico([0,0,0],0.045,HC('#14141a'),0,1,[4,6]));
const SN_SCARF=um(m=>{const s=20,R=0.37;for(let i=0;i<s;i++){const a=i/s*TAU2,b=(i+1)/s*TAU2;m.quad([Math.cos(a)*R,-0.07,Math.sin(a)*R],[Math.cos(b)*R,-0.07,Math.sin(b)*R],[Math.cos(b)*R,0.07,Math.sin(b)*R],[Math.cos(a)*R,0.07,Math.sin(a)*R],HC('#e2483a'))}m.box([0.16,-0.26,0.31],[0.13,0.44,0.05],HC('#e2483a'))},0.5);
// ================= timeline =================
const EV={gone:1.25,idea:3.5,vanish:9.0,r1:9.6,r2:17.0,r3:24.0,r4:31.0,r5:37.4,back:41.0,never:43.6,day:51.6,endc:58.6,loop:66.0};
function scn(t){if(t<EV.idea)return'hook';if(t<EV.r1)return'idea';if(t<EV.r2)return'r1';if(t<EV.r3)return'r2';if(t<EV.r4)return'r3';if(t<EV.r5)return'r4';if(t<EV.back)return'r5';if(t<EV.never)return'back';if(t<EV.day)return'never';if(t<EV.endc)return'day';return'end'}
function isEarth(S){return S==='hook'||S==='idea'||S==='r3'||S==='r5'||S==='back'||S==='never'||S==='day'||S==='end'}
function isTown(S){return S==='r2'||S==='r4'}
function wetAt(t){const S=scn(t);if(S==='hook')return t<EV.gone?1:0;if(S==='idea')return t<EV.vanish?1:0;if(S==='back')return t<EV.back+0.15?0:1;if(S==='day'||S==='end')return 1;return 0}
function envSpace(){return{sun:V.norm([0.55,0.45,0.75]),sunCol:V.sc(hx('#fff1e0'),1.3),sky:[0.02,0.025,0.05],gnd:[0.008,0.008,0.015],fog:[0,0,0.01],fogD:1e7,zen:hx('#02030c'),hor:hx('#060820'),stars:0.9,night:0,emis:1.0,ground:0,sunSize:0.02,fillD:[-0.6,0.3,0.7],fillC:[0.07,0.09,0.15]}}
function envAt(t){const S=scn(t);if(S==='r1'){const wet=t<EV.r1+0.8;return envDay({sun:V.norm([-0.4,0.7,0.5]),fogD:wet?700:900,fog:hx(wet?'#bcd4ea':'#d8cbb4'),zen:hx('#3a78d0'),hor:hx('#cfe2f2')})}
  if(S==='r2')return envDay({sun:V.norm([-0.35,0.75,0.55]),fogD:320,fog:hx('#cfe0f0')});
  if(S==='r4')return envDay({sun:V.norm([-0.3,0.6,0.6]),fogD:240,fog:hx('#dfe6f0'),zen:hx('#7d9cc8'),hor:hx('#e4ebf4'),sunCol:hx('#f4f2ee')});
  const e=envSpace();if(S==='r3'||S==='r5'||S==='never'||S==='back'){const c=camAt(t);const f=V.norm(c.eye);e.sun=V.norm(V.add(f,[0.45,0.55,0.1]));e.sunCol=V.sc(hx('#fff1e0'),1.0)}return e}
function eCam(d,yaw,pit,ty){const dir=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)];return{eye:V.add(V.sc(dir,d),[0,ty||0,0]),at:[0,ty||0,0]}}
const SHIP_P=[0,0,-40];
function shipFall(t){const k=t-(EV.r1+0.8);if(k<=0)return 0;const ts=Math.min(k/6.4,1)*5;return 0.5*9.81*ts*ts}
function camAt(t){const S=scn(t);let c={eye:[0,0.35,4.4],at:[0,0,0]},fov=0.9;
  if(S==='hook'){const k=ease(seg(t,0,EV.idea));c=eCam(lerp(2.75,3.05,k),lerp(0.35,0.25,k),0.22,0.08)}
  if(S==='idea'){const k=ease(seg(t,EV.idea,EV.r1));c=eCam(lerp(3.7,3.1,k),lerp(-0.1,0.15,k),lerp(0.3,0.2,k),0.06)}
  if(S==='r1'){const k=seg(t,EV.r1,EV.r2);const y=-shipFall(t);
    const ey=lerp(14,34,ease(seg(t,EV.r1+0.8,EV.r2)))+y*0.85;c={eye:[lerp(70,60,k),ey,lerp(30,12,k)],at:[0,y-lerp(4,28,ease(seg(t,EV.r1+1.2,EV.r2))),-40]};fov=0.82}
  if(S==='r2'){const k=ease(seg(t,EV.r2,EV.r3));c={eye:[lerp(1.0,0.4,k),lerp(1.5,1.35,k),lerp(10.6,9.4,k)],at:[0,1.05,5.2]};fov=0.8}
  if(S==='r3'){const k=ease(seg(t,EV.r3,EV.r4));const r0=earthRot(t);const tr=[Math.cos(r0)*W_TR[0]+Math.sin(r0)*W_TR[2],W_TR[1],-Math.sin(r0)*W_TR[0]+Math.cos(r0)*W_TR[2]];
    const yaw=Math.atan2(tr[0],tr[2]),pit=Math.asin(clamp(tr[1],-1,1));c=eCam(lerp(2.5,2.0,k),yaw+lerp(-0.15,0.0,k),pit+0.18,-0.12)}
  if(S==='r4'){const k=ease(seg(t,EV.r4,EV.r5));c={eye:[lerp(-1.2,-0.4,k),lerp(1.7,1.5,k),lerp(10.4,9.2,k)],at:[0.6,1.05,5.2]};fov=0.8}
  if(S==='r5'){const k=seg(t,EV.r5,EV.back);c=eCam(lerp(3.0,2.8,k),lerp(0.6,0.75,k),0.15,0)}
  if(S==='back'){const k=ease(seg(t,EV.back,EV.never));c=eCam(lerp(2.9,3.2,k),lerp(0.75,0.8,k),0.18,0.05)}
  if(S==='never'){const k=ease(seg(t,EV.never,EV.day));c=eCam(lerp(3.2,3.9,k),lerp(-0.4,-0.1,k),lerp(0.1,0.3,k),0.15)}
  if(S==='day'){const k=ease(seg(t,EV.day,EV.endc));c={eye:[lerp(1.1,1.0,k),lerp(0.35,0.3,k),lerp(6.6,6.0,k)],at:[1.0,0.1,0]};fov=0.85}
  if(S==='end'){const k=ease(seg(t,EV.endc,EV.loop));c=eCam(lerp(3.6,2.75,k),lerp(0.6,0.35,k),0.22,lerp(0.15,0.08,k))}
  return{eye:c.eye,at:c.at,fov}}
let EARTHS=[],WSHIPM=null;
function earthRot(t){return t*0.05}
function wEarth(items,t,o){o=o||{};const wet=o.wet==null?wetAt(t):o.wet;const p=o.p||[0,0,0];const M=M4.trs(p,earthRot(t),0,0,o.s||1);
  if(wet){items.push({mesh:SPE,M});items.push({mesh:SPCLOUD,M:M4.trs(p,earthRot(t)*1.15,0,0,o.s||1)})}
  else{const it={mesh:W_DRY,M};if(o.tint){it.tint=o.tint;it.tintAmt=o.ta}items.push(it)}
  EARTHS.push({p,s:o.s||1,a:wet?1:0.35})}
function thinM(M,base,sx,sy,sz){const T=M4.trs(base,0,0,0,[sx,sy,sz]),Ti=M4.trs(V.sc(base,-1),0,0,0,1);return M4.mul(M4.mul(T,Ti),M)}
function fgItems(t){const items=[];const S=scn(t);const cm=camAt(t);QR=null;EARTHS=[];WSHIPM=null;
  if(isEarth(S)&&S!=='day'&&S!=='never')wEarth(items,t);
  if(S==='never'){const mk=ease(seg(t,EV.never+3.6,EV.never+6.0));wEarth(items,t,{wet:0,tint:HC('#c4603a'),ta:mk*0.45})}
  if(S==='day'){wEarth(items,t,{wet:1});const g=easeOut(seg(t,EV.day+1.0,EV.day+1.8));if(g>0)items.push({mesh:W_BALL,M:M4.trs([1.4,0.15,0.3],t*0.3,0,0,0.1087*g)});
    const mg=easeOut(seg(t,EV.day+4.0,EV.day+4.8));if(mg>0)items.push({mesh:SMOONM,M:M4.trs([2.1,0.15,0.1],t*0.1,0,0,0.273*mg)})}
  if(S==='r1'){const wv=1-seg(t,EV.r1+0.8,EV.r1+1.05);if(wv>0)items.push({mesh:W_SEA,M:ID4,alpha:wv,noShadow:true});items.push({mesh:W_FLOOR,M:ID4,noShadow:true});
    const y=-shipFall(t);const bob=t<EV.r1+0.8?Math.sin(t*1.6)*0.4:0;const tilt=seg(t,EV.r1+1.0,EV.r2)*0.12;WSHIPM=M4.trs([SHIP_P[0],y+bob,SHIP_P[2]],0.35,tilt*0.4,tilt,1);items.push({mesh:W_SHIP,M:WSHIPM});
    if(t>=EV.r1+0.8)for(let i=0;i<16;i++){const fx=(hsh(i,1)-0.5)*90,fz=-40+(hsh(i,2)-0.5)*90,fy=-3-hsh(i,3)*12;
      {const fs=1.3+hsh(i,6);items.push({mesh:W_FISH,M:M4.trs([fx,fy-shipFall(t),fz],hsh(i,4)*6+t*(1+hsh(i,5)),Math.sin(t*9+i)*0.4,0,[fs*0.42,fs*0.6,fs*1.1])})}}}
  if(S==='r2'){items.push({mesh:SPTOWN,M:ID4});const k=ease(seg(t,EV.r2+1.6,EV.r2+3.6));const base=[0,0,5.2];const sx=lerp(1,0.5,k),sy=lerp(1,0.9,k);
    for(const it of jumperItems(base,0.15+Math.sin(t*1.3)*0.05,k*0.25,0.06+k*0.05,0,1)){it.M=thinM(it.M,base,sx,sy,sx);if(it.tint)it.tint=mix3(it.tint,HC('#a8845a'),k*0.3);items.push(it)}
    const q=seg(t,EV.r2+4.2,EV.r2+4.5);if(q>0)qItems(items,t,cm,{x:-0.6,y:-0.48,s:0.07,d:1.5,pop:easeOut(q),expr:'wide'})}
  if(S==='r4'){items.push({mesh:SPTOWN,M:ID4,tint:[0.93,0.96,1],tintAmt:0.62});const B=[0.9,0,5.0],ry=0.3;const gone=t>=EV.r4+2.2;
    if(!gone){const wob=t>EV.r4+1.6?Math.sin(t*60)*0.03:0;items.push({mesh:SN_BODY,M:M4.trs(B,ry+wob,0,0,1)})}
    const fall=(h,d)=>{if(!gone)return h;const k=t-EV.r4-2.2-(d||0);if(k<0)return h;const tf=Math.sqrt(2*h/9.81);if(k<tf)return h-0.5*9.81*k*k;const kb=k-tf;return Math.abs(Math.sin(kb*9))*0.22*Math.exp(-kb*4)};
    const P=(dx,dz)=>[B[0]+Math.cos(ry)*dx+Math.sin(ry)*dz,0,B[2]-Math.sin(ry)*dx+Math.cos(ry)*dz];const gk=seg(t,EV.r4+2.2,EV.r4+2.8);
    const hp=P(gone?0.3*gk:0,0);items.push({mesh:SN_HAT,M:M4.trs([hp[0],fall(2.4,0),hp[2]],ry,0,gk*0.6,1)});
    const np=P(0,0.32*(1-gk)+0.1*gk);items.push({mesh:SN_NOSE,M:M4.trs([np[0],fall(2.12,0.05)+gk*0.06,np[2]],ry+gk*1.2,0,0,1)});
    for(const ex of[-0.11,0.11]){const ep=P(ex,0.29);items.push({mesh:SN_EYE,M:M4.trs([ep[0],fall(2.2,0.08)+gk*0.045,ep[2]],0,0,0,1)})}
    items.push({mesh:SN_SCARF,M:M4.trs([B[0],fall(1.86,0.1)+gk*0.07,B[2]],ry,0,0,[lerp(1,1.15,gk),lerp(1,0.5,gk),lerp(1,1.15,gk)])});
    for(const it of jumperItems([-0.8,0,5.4],0.5,0,t>EV.r4+2.4?0.6:0.05,0,1))items.push(it)}
  if(S==='idea'){const k=seg(t,EV.idea+3.0,EV.idea+3.3);if(k>0&&t<EV.vanish)qItems(items,t,cm,{x:0.62,y:-0.52,s:0.07,d:1.5,pop:easeOut(k),expr:'wide'})}
  if(S==='never'){const k=seg(t,EV.never+5.0,EV.never+5.3);if(k>0)qItems(items,t,cm,{x:-0.6,y:-0.3,s:0.07,d:1.5,pop:easeOut(k),expr:'wide'})}
  return items}
function renderScene(t){const tt=t>=EV.loop?t-EV.loop:t;const S=scn(tt);const env=envAt(tt);const cm=camAt(tt);const items=fgItems(tt);
  const town=isTown(S),sea=S==='r1';if(!town&&!sea)items.unshift({mesh:STARFIELD,M:M4.trs(cm.eye,0,0,0,1),noShadow:true});
  const shc=town?{center:[0,0,6],radius:30}:{center:[0,-9999,0],radius:1};
  if(town){env.ground=1;env.gndCol=S==='r4'?hx('#e8eef6'):hx('#4f7d3c')}
  LASTVP=renderGL(env,{eye:cm.eye,at:cm.at,fov:cm.fov,near:town?0.05:sea?0.5:0.02,far:sea?4000:3000},shc,items,tt)}
function shakeAmt(t){if(t>=EV.loop)t-=EV.loop;let a=0;const S=(t0,amp,d)=>{const k=t-t0;if(k>=0&&k<d)a+=amp*(1-k/d)};S(EV.gone,16,0.7);S(EV.vanish,12,0.6);S(EV.r1+0.8,10,0.6);S(EV.r2+1.6,6,0.5);S(EV.r3+0.4,5,0.4);S(EV.r4+2.2,8,0.5);S(EV.r5+0.3,6,0.5);S(EV.back+0.15,18,1.0);S(EV.never,8,0.6);
  if(t>EV.r5+0.3&&t<EV.back)a+=3;return a}
