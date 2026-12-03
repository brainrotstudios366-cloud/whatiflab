// ================= ICE DISAPPEARS 5s: meshes + timeline =================
const seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
function mApply(M,p){return[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]]}
// ---------- Earth with / without ice ----------
function iAntEdge(n){return -0.85+0.07*(fbm(n[0]*3.2+4,n[2]*3.2+1,4)-0.5)*2}
function iIsAnt(n){return sst(iAntEdge(n)+0.012,iAntEdge(n)-0.012,n[1])}
function iBasin(n){return clamp((fbm(n[0]*6.5+2,n[2]*6.5-3,4)-0.5)*5,0,1)*sst(-0.87,-0.91,n[1]+0.05*(n[0]>0?1:0))}
function iNorthIce(n){const e=0.86+0.05*(fbm(n[0]*3+9,n[2]*3+2,4)-0.5)*2;return sst(e-0.012,e+0.012,n[1])}
function iBaseCol(n){const v=sLand(n);const lat=Math.abs(n[1]);const deep=clamp((0.5-v)/0.14,0,1);const ocean=mix3(HC('#2c8ad4'),HC('#0a2766'),Math.pow(deep,0.55));
  const dry=clamp((fbm(n[0]*3+11,n[2]*3+n[1],3)-0.45)*3+(lat<0.35?0.3:-0.25),0,1);const hi=clamp((v-0.57)*6,0,1);
  let land=mix3(HC('#3f8a3c'),HC('#cfa86a'),dry*0.85);land=mix3(land,HC('#7a6644'),hi*0.45);return mix3(ocean,land,sst(0.497,0.507,v))}
function iRockCol(n,flood){const r=fbm(n[0]*14+5,n[2]*14+n[1]*3,4);let c=mix3(HC('#4a3f38'),HC('#8a7a68'),r);c=mix3(c,HC('#2e2a2c'),clamp((fbm(n[0]*30,n[2]*30,2)-0.5)*3,0,1)*0.5);
  const b=iBasin(n);c=mix3(c,HC('#3a3440'),b*0.8);if(flood)c=mix3(c,HC('#123f86'),sst(0.25,0.4,b));return c}
function iIceCol(n){const r=fbm(n[0]*10+1,n[2]*10+7,4);const crev=1-clamp(Math.abs(fbm(n[0]*22+3,n[2]*22,3)-0.5)*14,0,1);let c=mix3(HC('#dfeefa'),HC('#ffffff'),r);return mix3(c,HC('#a9cde6'),crev*0.35)}
function iEarthCol(n,mode){// mode 0 = iced, 1 = no ice, 2 = no ice + flooded basins
  const base=iBaseCol(n);const ant=iIsAnt(n);const v=sLand(n);
  if(mode===0){let c=base;const mtn=sst(0.6,0.65,v)*sst(0.45,0.6,Math.abs(n[1]));c=mix3(c,iIceCol(n),mtn*0.9);c=mix3(c,mix3(HC('#e8f3fb'),HC('#c6deef'),fbm(n[0]*8,n[2]*8,3)),iNorthIce(n));return mix3(c,iIceCol(n),ant)}
  let c=base;const bare=sst(0.6,0.65,v)*sst(0.45,0.6,Math.abs(n[1]));c=mix3(c,HC('#6e6250'),bare*0.6);
  c=mix3(c,mix3(HC('#0b2a6a'),HC('#14468e'),fbm(n[0]*5,n[2]*5,3)),iNorthIce(n));return mix3(c,iRockCol(n,mode===2),ant)}
const I_EICE=um(m=>wsph(m,128,256,n=>iEarthCol(n,0),n=>1+0.006*iIsAnt(n)),0.3);
const I_EROCK=um(m=>wsph(m,128,256,n=>iEarthCol(n,1),n=>1-0.006*iIsAnt(n)*iBasin(n)),0.3);
const I_EFLOOD=um(m=>wsph(m,128,256,n=>iEarthCol(n,2),n=>1-0.006*iIsAnt(n)*iBasin(n)*0.3),0.3);
function wsph(m,NA,NO,colFn,rFn){const P=(i,j)=>{const th=i/NA*Math.PI,ph=j/NO*TAU2;return[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)]};
  for(let i=0;i<NA;i++)for(let j=0;j<NO;j++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);const S=p=>V.sc(p,rFn(p));const ca=colFn(a),cb=colFn(b),cc=colFn(c),cd=colFn(d);
    if(i===0)m.tri(S(a),S(c),S(b),[ca,cc,cb],0);else if(i===NA-1)m.tri(S(a),S(d),S(b),[ca,cd,cb],0);else m.quad(S(a),S(d),S(c),S(b),[ca,cd,cc,cb],0)}}
// ---------- frozen lake scene ----------
const LK_C=[0,0,-1],LK_R=7.5,SH_Y=0.12;
function lkD(x,z){return Math.hypot(x-LK_C[0],z-LK_C[2])+0.6*(fbm(x*0.3+2,z*0.3,2)-0.5)}
function shoreGrid(colFn){return um(m=>{const S=1.0;for(let x=-45;x<45;x+=S)for(let z=-60;z<16;z+=S){if(lkD(x+S/2,z+S/2)<LK_R+0.25)continue;const P=(a,b)=>[a,SH_Y+(lkD(a,b)>LK_R+3?0.25*fbm(a*0.08,b*0.08,3):0),b];
  m.quad(P(x,z),P(x,z+S),P(x+S,z+S),P(x+S,z),[colFn(x,z),colFn(x,z+S),colFn(x+S,z+S),colFn(x+S,z)],0)}},0.5)}
const I_SNOW=shoreGrid((x,z)=>mix3(HC('#dce6f1'),HC('#f7fafe'),fbm(x*0.2+3,z*0.2,3)));
const I_GRASS=shoreGrid((x,z)=>{const d=lkD(x,z);let c=mix3(HC('#557f36'),HC('#7c9a46'),fbm(x*0.2+3,z*0.2,3));return mix3(HC('#6a5338'),c,clamp((d-LK_R-0.3)/1.2,0,1))});
const I_LAKEICE=um(m=>{const N=96,R=LK_R+0.8;const col=(x,z)=>{const s=1-clamp(Math.abs(fbm(x*0.6+1,z*0.6+4,3)-0.5)*10,0,1);const r=fbm(x*0.25,z*0.25,3);return mix3(mix3(HC('#6fa9d0'),HC('#a8d4ec'),r),HC('#e6f6ff'),s*0.7)};
  for(let ri=0;ri<12;ri++){const r0=R*ri/12,r1=R*(ri+1)/12;for(let i=0;i<N;i++){const a0=i/N*TAU2,a1=(i+1)/N*TAU2;const p=(r,a)=>[LK_C[0]+Math.cos(a)*r,0.1,LK_C[2]+Math.sin(a)*r];
    const A=p(r0,a0),B=p(r1,a0),C2=p(r1,a1),D=p(r0,a1);m.quad(A,D,C2,B,[col(A[0],A[2]),col(D[0],D[2]),col(C2[0],C2[2]),col(B[0],B[2])],MAT.glass)}}},0.5);
const I_LAKEW=um(m=>{const N=64,R=LK_R+1.0;for(let i=0;i<N;i++){const a0=i/N*TAU2,a1=(i+1)/N*TAU2;m.tri([LK_C[0],0.02,LK_C[2]],[LK_C[0]+Math.cos(a1)*R,0.02,LK_C[2]+Math.sin(a1)*R],[LK_C[0]+Math.cos(a0)*R,0.02,LK_C[2]+Math.sin(a0)*R],HC('#1d4f74'),MAT.water)}});
function treesM(snow){return um(m=>{const r=rngG(31);let k=0;for(let i=0;i<400&&k<90;i++){const x=(r()-0.5)*70,z=-r()*55+12;const d=lkD(x,z);if(d<LK_R+2.2)continue;if(z>4&&x>-6&&x<7)continue;k++;const s=0.8+r()*0.9;
  m.prism([x,SH_Y,z],0.12*s,0.1*s,0.6*s,7,HC('#5a3e28'));for(let j=0;j<3;j++){const y=SH_Y+0.45*s+j*0.65*s,rr=(1.1-j*0.28)*s;const g=mix3(HC('#1f5a32'),HC('#2f7a42'),r());
    m.prism([x,y,z],rr,0,1.1*s,9,snow?mix3(g,HC('#eef4fa'),0.72):g);}}},0.6)}
const I_TREES_S=treesM(true),I_TREES_G=treesM(false);
// ---------- drink ----------
const I_GLASS=um(m=>{m.prism([0,0,0],0.42,0.5,1.45,40,HC('#d9eefa'),MAT.glass);m.prism([0,0.0,0],0.42,0.42,0.06,40,HC('#e8f6ff'),MAT.glass)},0.7);
const I_COLA=um(m=>m.prism([0,0.06,0],0.4,0.465,1.0,40,HC('#3a1408'),0),0.7);
const I_CUBE=um(m=>m.box([0,0,0],[0.27,0.27,0.27],HC('#bfe4f7'),MAT.glass),0.2);
const I_TABLE=um(m=>{m.box([0,-0.06,0],[9,0.12,5],HC('#3a2a22'),0,0,HC('#4a3428'));m.box([0,2.5,-2.6],[14,7,0.2],HC('#141a3c'))});
// ---------- snowman (from water) ----------
const SN_BODY=um(m=>{m.ico([0,0.55,0],0.62,HC('#f4f8ff'),0,1,[14,20]);m.ico([0,1.45,0],0.45,HC('#f4f8ff'),0,1,[12,18]);m.ico([0,2.12,0],0.33,HC('#f4f8ff'),0,1,[12,18]);
  for(const y of[1.3,1.5,1.7])m.ico([0,y,0.44-(y-1.5)*0.2],0.045,HC('#1a1a22'),0,1,[4,6])},0.5);
const SN_HAT=um(m=>{m.prism([0,0,0],0.34,0.34,0.05,16,HC('#15151c'));m.prism([0,0.05,0],0.22,0.22,0.36,16,HC('#15151c'));m.prism([0,0.08,0],0.226,0.226,0.07,16,HC('#c8302a'))},0.6);
const SN_NOSE=um(m=>{const s=12;for(let i=0;i<s;i++){const a=i/s*TAU2,b=(i+1)/s*TAU2;m.tri([Math.cos(a)*0.06,Math.sin(a)*0.06,0],[Math.cos(b)*0.06,Math.sin(b)*0.06,0],[0,0,0.32],HC('#ff7a1a'))}},0.6);
const SN_EYE=um(m=>m.ico([0,0,0],0.045,HC('#14141a'),0,1,[4,6]));
const SN_SCARF=um(m=>{const s=20,R=0.37;for(let i=0;i<s;i++){const a=i/s*TAU2,b=(i+1)/s*TAU2;m.quad([Math.cos(a)*R,-0.07,Math.sin(a)*R],[Math.cos(b)*R,-0.07,Math.sin(b)*R],[Math.cos(b)*R,0.07,Math.sin(b)*R],[Math.cos(a)*R,0.07,Math.sin(a)*R],HC('#e2483a'))}m.box([0.16,-0.26,0.31],[0.13,0.44,0.05],HC('#e2483a'))},0.5);
// ================= timeline =================
const EV={gone:1.25,idea:3.5,vanish:9.0,r1:9.6,r2:17.0,r3:24.0,r4:31.0,r5:37.4,back:41.0,never:43.6,day:51.6,endc:58.6,loop:66.0};
const T_LK=EV.r1+2.0,T_ANT=EV.r2+1.6,T_RING=EV.r4+2.2,T_CUBE=EV.r5+1.2;
function scn(t){if(t<EV.idea)return'hook';if(t<EV.r1)return'idea';if(t<EV.r2)return'r1';if(t<EV.r3)return'r2';if(t<EV.r4)return'r3';if(t<EV.r5)return'r4';if(t<EV.back)return'r5';if(t<EV.never)return'back';if(t<EV.day)return'never';if(t<EV.endc)return'day';return'end'}
function isEarth(S){return S==='hook'||S==='idea'||S==='r2'||S==='r3'||S==='back'||S==='never'||S==='end'}
function iceMode(t){const S=scn(t);if(S==='hook')return t<EV.gone?0:1;if(S==='idea')return t<EV.vanish?0:1;if(S==='r2')return t<T_ANT?0:1;if(S==='r3')return 1;if(S==='back')return t<EV.back+0.15?1:0;if(S==='never')return 2;return 0}
function envSpace(){return{sun:V.norm([0.55,0.45,0.75]),sunCol:V.sc(hx('#fff1e0'),1.3),sky:[0.02,0.025,0.05],gnd:[0.008,0.008,0.015],fog:[0,0,0.01],fogD:1e7,zen:hx('#02030c'),hor:hx('#060820'),stars:0.9,night:0,emis:1.0,ground:0,sunSize:0.02,fillD:[-0.6,0.3,0.7],fillC:[0.07,0.09,0.15]}}
function envAt(t){const S=scn(t);
  if(S==='r1')return envDay({sun:V.norm([-0.45,0.55,0.55]),fogD:t<T_LK?170:200,fog:hx(t<T_LK?'#e2eaf3':'#d6e4ee'),zen:hx(t<T_LK?'#4f84c8':'#3f7ed4'),hor:hx('#e4edf6'),sunCol:hx('#f8f4ec')});
  if(S==='r5')return envDay({sun:V.norm([-0.5,0.8,0.6]),fogD:60,fog:hx('#141a3c'),zen:hx('#0c1030'),hor:hx('#141a3c'),sunCol:V.sc(hx('#fff1e0'),1.15)});
  const e=envSpace();if(S==='r4'||S==='day'){e.sun=V.norm([0.9,0.35,0.45]);return e}
  if(isEarth(S)){const c=camAt(t);const f=V.norm(c.eye);e.sun=V.norm(V.add(f,[0.45,0.5,0.15]));e.sunCol=V.sc(hx('#fff1e0'),1.05)}return e}
function eCam(d,yaw,pit,ty){const dir=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)];return{eye:V.add(V.sc(dir,d),[0,ty||0,0]),at:[0,ty||0,0]}}
const SAT_TILT=0.42;
function camAt(t){const S=scn(t);let c={eye:[0,0.35,4.4],at:[0,0,0]},fov=0.9;
  if(S==='hook'){const k=ease(seg(t,0,EV.idea));c=eCam(lerp(3.0,3.3,k),lerp(0.35,0.25,k),-0.8,-0.25)}
  if(S==='idea'){const k=ease(seg(t,EV.idea,EV.r1));c=eCam(lerp(3.6,3.0,k),lerp(-0.1,0.15,k),lerp(-0.2,-0.55,k),-0.05)}
  if(S==='r1'){const k=ease(seg(t,EV.r1,EV.r2));const dip=t>T_LK?ease(seg(t,T_LK,T_LK+1.0))*0.35:0;c={eye:[lerp(0.9,0.2,k),lerp(1.9,1.6,k)-dip,lerp(10.8,9.8,k)],at:[lerp(0.6,0.9,k),0.75-dip*0.8,3.6]};fov=0.85}
  if(S==='r2'){const k=ease(seg(t,EV.r2,EV.r3));c=eCam(lerp(2.9,2.5,k),lerp(0.2,0.45,k),-1.15,-0.5)}
  if(S==='r3'){const k=ease(seg(t,EV.r3,EV.r4));c=eCam(lerp(2.4,2.0,k),lerp(0.45,0.7,k),lerp(-1.15,-1.05,k),-0.75)}
  if(S==='r4'){const k=ease(seg(t,EV.r4,EV.r5));c={eye:[lerp(-1.2,0.8,k),lerp(2.4,1.7,k),lerp(10.5,9.4,k)],at:[0,-0.1,0]};fov=0.8}
  if(S==='r5'){const k=ease(seg(t,EV.r5,EV.back));c={eye:[lerp(-0.5,0.3,k),lerp(1.75,1.6,k),lerp(3.4,3.0,k)],at:[0,0.72,0]};fov=0.8}
  if(S==='back'){const k=ease(seg(t,EV.back,EV.never));c=eCam(lerp(3.0,3.3,k),lerp(0.7,0.8,k),-0.8,-0.25)}
  if(S==='never'){const k=ease(seg(t,EV.never,EV.day));c=eCam(lerp(3.4,2.6,k),lerp(-0.3,0.2,k),lerp(-0.6,-1.0,k),lerp(0.15,-0.1,k))}
  if(S==='day'){const k=ease(seg(t,EV.day,EV.endc));c={eye:[lerp(1.6,0.6,k),lerp(1.2,1.6,k),lerp(11.5,10.5,k)],at:[0.9,-0.6,0]};fov=0.8}
  if(S==='end'){const k=ease(seg(t,EV.endc,EV.loop));c=eCam(lerp(3.7,3.0,k),lerp(0.6,0.35,k),lerp(-0.4,-0.8,k),lerp(0.0,-0.25,k))}
  return{eye:c.eye,at:c.at,fov}}
let EARTHS=[],RINGM=null;
function earthRot(t){return t*0.05}
function iEarth(items,t,o){o=o||{};const mode=o.mode==null?iceMode(t):o.mode;const p=o.p||[0,0,0];const s=o.s||1;const M=M4.trs(p,earthRot(t),0,0,s);
  items.push({mesh:mode===0?I_EICE:mode===1?I_EROCK:I_EFLOOD,M});if(o.cloud!==false)items.push({mesh:SPCLOUD,M:M4.trs(p,earthRot(t)*1.15,0,0,s),alpha:o.ca==null?0.45:o.ca});EARTHS.push({p,s,a:1})}
function snowmanItems(items,t,B,T0,ry){const gone=t>=T0;const y0=B[1];
  if(!gone){const wob=t>T0-0.6?Math.sin(t*60)*0.03:0;items.push({mesh:SN_BODY,M:M4.trs(B,ry+wob,0,0,1)})}
  const fall=(h,d)=>{if(!gone)return y0+h;const k=t-T0-(d||0);if(k<0)return y0+h;const tf=Math.sqrt(2*h/9.81);if(k<tf)return y0+h-0.5*9.81*k*k;const kb=k-tf;return y0+Math.abs(Math.sin(kb*9))*0.22*Math.exp(-kb*4)};
  const P=(dx,dz)=>[B[0]+Math.cos(ry)*dx+Math.sin(ry)*dz,0,B[2]-Math.sin(ry)*dx+Math.cos(ry)*dz];const gk=seg(t,T0,T0+0.6);
  const hp=P(gone?0.3*gk:0,0);items.push({mesh:SN_HAT,M:M4.trs([hp[0],fall(2.4,0),hp[2]],ry,0,gk*0.6,1)});
  const np=P(0,0.32*(1-gk)+0.1*gk);items.push({mesh:SN_NOSE,M:M4.trs([np[0],fall(2.12,0.05)+gk*0.06,np[2]],ry+gk*1.2,0,0,1)});
  for(const ex of[-0.11,0.11]){const ep=P(ex,0.29);items.push({mesh:SN_EYE,M:M4.trs([ep[0],fall(2.2,0.08)+gk*0.045,ep[2]],0,0,0,1)})}
  items.push({mesh:SN_SCARF,M:M4.trs([B[0],fall(1.86,0.1)+gk*0.07,B[2]],ry,0,0,[lerp(1,1.15,gk),lerp(1,0.5,gk),lerp(1,1.15,gk)])})}
const SK_P=[0,0.1,3.6],SNM_P=[2.6,SH_Y,-8.9];
function skaterY(t){if(t<T_LK)return 0.1;const k=t-T_LK;const tf=0.55;if(k<tf)return 0.1-1.45*(k/tf)*(k/tf);const kb=k-tf;return -1.35+Math.sin(kb*5)*0.12*Math.exp(-kb*1.2)}
function skaterX(t){return t<T_LK?Math.sin((t-EV.r1)*1.4)*0.9:Math.sin((T_LK-EV.r1)*1.4)*0.9}
function fgItems(t){const items=[];const S=scn(t);const cm=camAt(t);QR=null;EARTHS=[];RINGM=null;
  if(isEarth(S)){const noC=S!=='idea'&&S!=='back';iEarth(items,t,{cloud:!noC});if(S==='r3'){const fa=ease(seg(t,EV.r3+2.0,EV.r4-0.6));if(fa>0)items.push({mesh:I_EFLOOD,M:M4.trs([0,0,0],earthRot(t),0,0,1.002),alpha:fa})}}
  if(S==='r1'){const ice=t<T_LK;items.push({mesh:ice?I_SNOW:I_GRASS,M:ID4,noShadow:true});items.push({mesh:ice?I_TREES_S:I_TREES_G,M:ID4});items.push({mesh:I_LAKEW,M:ID4,noShadow:true});
    if(ice)items.push({mesh:I_LAKEICE,M:ID4,noShadow:true});
    const x=skaterX(t),y=skaterY(t);const yaw=t<T_LK?Math.cos((t-EV.r1)*1.4)*0.5+0.2:0.25;const lean=t<T_LK?Math.cos((t-EV.r1)*1.4)*0.12:0;
    for(const it of jumperItems([SK_P[0]+x,y,SK_P[2]],yaw,t<T_LK?0.12:0.05,t<T_LK?0.25:0.85,lean,1))items.push(it);
    snowmanItems(items,t,SNM_P,T_LK,-0.35);
    const q=seg(t,T_LK+2.4,T_LK+2.7);if(q>0&&t<EV.r2-0.3)qItems(items,t,cm,{x:-0.62,y:-0.66,s:0.07,d:1.5,pop:easeOut(q),expr:'wide'})}
  if(S==='r4'||S==='day'){const p=S==='day'?[0,-0.6,0]:[0,0,0];const ry=t*0.08;items.push({mesh:SSAT,M:M4.trs(p,ry,SAT_TILT,0,1)});
    RINGM=M4.trs(p,ry*0.3,SAT_TILT,0,1);const ra=S==='r4'?1-seg(t,T_RING,T_RING+0.12):1;if(ra>0)items.push({mesh:SSATRING,M:RINGM,noShadow:true,alpha:ra});
    if(S==='day'){const g=easeOut(seg(t,EV.day+3.4,EV.day+4.2));if(g>0)iEarth(items,t,{mode:0,p:[2.0,1.1,1.5],s:0.42*g,ca:0.3})}}
  if(S==='r5'){items.push({mesh:I_TABLE,M:ID4});const lv=lerp(1,0.86,ease(seg(t,T_CUBE,T_CUBE+0.5)));items.push({mesh:I_COLA,M:M4.trs([0,0,0],0,0,0,[1,lv,1])});
    if(t<T_CUBE){for(let i=0;i<4;i++){const a=i*1.7+0.4,r=i===3?0:0.2;items.push({mesh:I_CUBE,M:M4.trs([Math.cos(a)*r,1.05+(i===3?0.13:0)+Math.sin(t*2+i)*0.01,Math.sin(a)*r],a+0.3,0.2*Math.sin(i*3),0.15*i,1),alpha:0.8})}}
    items.push({mesh:I_GLASS,M:ID4,alpha:0.16,noShadow:true})}
  if(S==='r2'){const k=seg(t,T_ANT+2.6,T_ANT+2.9);if(k>0)qItems(items,t,cm,{x:0.6,y:-0.62,s:0.07,d:1.5,pop:easeOut(k),expr:'wide'})}
  if(S==='idea'){const k=seg(t,EV.idea+3.0,EV.idea+3.3);if(k>0&&t<EV.vanish)qItems(items,t,cm,{x:0.62,y:-0.52,s:0.07,d:1.5,pop:easeOut(k),expr:'wide'})}
  if(S==='never'){const k=seg(t,EV.never+1.8,EV.never+2.1);if(k>0)qItems(items,t,cm,{x:-0.62,y:-0.62,s:0.07,d:1.5,pop:easeOut(k),expr:'wide'})}
  return items}
function renderScene(t){const tt=t>=EV.loop?t-EV.loop:t;const S=scn(tt);const env=envAt(tt);const cm=camAt(tt);const items=fgItems(tt);
  const lake=S==='r1',drink=S==='r5';if(!lake&&!drink)items.unshift({mesh:STARFIELD,M:M4.trs(cm.eye,0,0,0,1),noShadow:true});
  const shc=lake?{center:[0.5,0,4],radius:14}:drink?{center:[0,0.5,0],radius:3}:{center:[0,-9999,0],radius:1};env.ground=0;
  LASTVP=renderGL(env,{eye:cm.eye,at:cm.at,fov:cm.fov,near:lake?0.05:drink?0.05:0.02,far:lake?400:3000},shc,items,tt)}
function shakeAmt(t){if(t>=EV.loop)t-=EV.loop;let a=0;const S=(t0,amp,d)=>{const k=t-t0;if(k>=0&&k<d)a+=amp*(1-k/d)};S(EV.gone,16,0.7);S(EV.vanish,12,0.6);S(T_LK,12,0.6);S(T_LK+0.55,8,0.4);S(T_ANT,10,0.6);S(EV.r3+0.4,5,0.4);S(T_RING,10,0.6);S(T_CUBE,5,0.4);S(EV.back+0.15,18,1.0);S(EV.never,8,0.6);
  if(t>EV.r3+1&&t<EV.r4-0.5)a+=2.5;return a}
