function basisM(p,X,Y,Z,s){return new Float32Array([X[0]*s,X[1]*s,X[2]*s,0,Y[0]*s,Y[1]*s,Y[2]*s,0,Z[0]*s,Z[1]*s,Z[2]*s,0,p[0],p[1],p[2],1])}
// ---------- background: the Sun (below), corona, flare loops, Venus, CME ----------
function sunR(t){const rn=roundAt(t);if(rn<=0)return 12000+1500*ease(clamp((t-EV.hit1)/3,0,1));if(rn===1)return 13500;if(rn===2)return lerp(13500,17500,ease((t-EV.b3)/(EV.hit3-EV.b3)));if(rn===3)return 17500;return lerp(17500,16000,ease((t-R[4])/1.5))}
let BGPTS=[];
function bgItems(t){BGPTS=[];const items=[];const rn=roundAt(t);
  const cam=camAt(t);const vd=V.norm(V.sub(cam.at,cam.eye));const side=V.norm(V.cross(vd,[0,1,0])),up=V.norm(V.cross(side,vd));
  const sp=V.sc(SUNDIR,30000);const RS=sunR(t);const pul=1+0.012*Math.sin(t*2.3);
  let fk=0;for(const h of[EV.h0,EV.h1]){const k=t-h;if(k>0&&k<0.5)fk=Math.max(fk,1-k/0.5)}
  items.push({mesh:SUNG,M:M4.trs(sp,t*0.03,t*0.02,0,RS*pul),tint:[1,0.9+0.1*fk,0.7+0.3*fk],tintAmt:0.15+0.3*fk});
  // corona halos
  const hot=rn===2&&t>=EV.hit3?1:0;
  for(const [s,a,c] of[[1.06,0.55,[1,0.75,0.35]],[1.25,0.28,[1,0.6,0.25]],[1.7,0.14,[1,0.5,0.2]],[2.6,0.07,[1,0.45,0.25]]])items.push({mesh:GSPH,M:M4.trs(sp,0,0,0,Math.min(RS*s,25500)),tint:c,tintAmt:1,add:1,alpha:a*(1+0.6*fk+0.4*hot),noShadow:true});
  BGPTS.push({p:sp,c:'255,190,110',r:RS*4.2,a:0.75+0.25*fk,cap:1500});
  // coronal streamers: long soft rays in the view plane, slowly rotating
  const nr=14;for(let i=0;i<nr;i++){const an=i/nr*TAU2+t*0.03+hsh(i,3)*0.3;const rad=V.add(V.sc(side,Math.cos(an)),V.sc(up,Math.sin(an)));const L=RS*(1.2+1.6*hsh(i,5))*(1+0.5*hot);
    const head=V.add(sp,V.sc(rad,RS*0.95+L));streak(items,head,rad,L,RS*(0.05+0.05*hsh(i,7)),[1,0.62+0.2*hsh(i,8),0.3],0.07+0.04*Math.sin(t*0.8+i)+0.06*hot)}
  // flare loops on the limb
  const fkl=rn===3&&t>=EV.k4?ease((t-EV.k4)/(EV.c4-EV.k4)):0;
  for(let i=0;i<6;i++){const an=0.3+i*0.95+Math.sin(t*0.25+i)*0.05;const rad=V.add(V.sc(side,Math.cos(an)),V.sc(up,Math.sin(an)));const base=V.add(sp,V.sc(rad,RS*0.97));
    const s=RS*(0.14+0.07*hsh(i,4))*(1+0.25*Math.sin(t*0.6+i*2))*(1+fkl*(i===1?2.2:0.5));const tg=V.norm(V.cross(vd,rad));
    items.push({mesh:FLOOP,M:basisM(base,tg,rad,vd,s),tint:mix3([1,0.5,0.15],[1,0.95,0.8],fk+fkl*0.5),tintAmt:0.55,add:1,alpha:0.75,noShadow:true})}
  // hook pulses: flare flashes
  if(fk>0)BGPTS.push({p:sp,c:'255,240,200',r:RS*8*fk,a:0.6*fk,cap:1800});
  // R2: VENUS slingshot (sweeps across the upper sky, closest at hit2)
  if(t>=EV.s2-1.2&&t<R[2]+0.5){const u=(t-EV.hit2)/1.1;const az=22-34*Math.tanh(u);const el=2+4*Math.exp(-u*u);const vp=V.sc(V.norm(D(az,el)),30000);
    const a=ease((t-EV.s2+1.2)/1)*(1-ease((t-R[2]+0.3)/0.6));const vr=3600*(1+0.9*Math.exp(-u*u));
    items.push({mesh:VENUS,M:M4.trs(vp,0.2,t*0.05,0.1,vr),alpha:a});items.push({mesh:GSPH,M:M4.trs(vp,0,0,0,vr*1.04),tint:[1,0.85,0.5],tintAmt:1,add:1,alpha:0.18*a,noShadow:true});
    BGPTS.push({p:vp,c:'255,220,150',r:vr*2.2,a:0.25*a,cap:600})}
  // R4: CME – plasma shell grows from the Sun and sweeps over us at c4
  if(rn===3&&t>=EV.c4-1.6&&t<EV.c4+0.3){const f=ease(clamp((t-EV.c4+1.6)/1.6,0,1));const cp=V.sc(SUNDIR,30000*(1-0.92*f));const cr=RS*(1.1+2.6*f);
    for(const [s,a,c] of[[1,0.35,[1,0.45,0.6]],[0.82,0.3,[1,0.7,0.45]],[1.15,0.15,[0.9,0.4,1]]])items.push({mesh:GSPH,M:M4.trs(cp,t*0.5,0,0,cr*s),tint:c,tintAmt:1,add:1,alpha:a,noShadow:true});
    BGPTS.push({p:cp,c:'255,150,180',r:cr*3,a:0.6,cap:1800})}
  return{items}}
