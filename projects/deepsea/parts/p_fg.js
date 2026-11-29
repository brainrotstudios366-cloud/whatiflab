// ---------- foreground ----------
let LASTVP=null,QPTS=[];
const WDIR=V.norm([-1,0.05,0.18]);
const SANDC=[0.72,0.65,0.5];
// black smoker position / height (R2)
const SMP=[-1.5,0,2.3];
function smokerH(t){if(roundAt(t)!==1||t<EV.s2)return 0;return 1.9*easeOut(clamp((t-EV.s2)/1.1,0,1))}
// tentacle height (R3)
const TENTC=[-2.3,0,0.9];
function tentY(t){if(roundAt(t)!==2)return null;if(t<EV.hit3-1.5||t>EV.crk3+1.4)return null;if(t<EV.hit3)return lerp(7.5,0,easeIn(clamp((t-EV.hit3+1.5)/1.5,0,1)));if(t<EV.crk3)return 0;return lerp(0,22,easeIn(clamp((t-EV.crk3)/1.4,0,1)))}
function rocks(items,p,k,n,seed,sc,col){for(let i=0;i<n;i++){const d=V.norm([hsh(i,seed)-0.5,0.35+hsh(i,seed+1)*0.9,hsh(i,seed+2)-0.5]);const v=(0.7+hsh(i,seed+3))*sc;const q=[p[0]+d[0]*v*k,p[1]+d[1]*v*k-4.9*k*k*sc*0.25,p[2]+d[2]*v*k];if(q[1]<0.02)q[1]=0.02;
  items.push({mesh:SHARD,M:M4.trs(q,k*9+i,k*7+i*2,0,(0.025+0.035*hsh(i,seed+4))*sc),tint:col||SANDC,tintAmt:0.6,noShadow:true})}}
function smoke(items,p,k,n,sc,col,a0,seed){for(let j=0;j<n;j++){const ph=((k*0.35+hsh(j,seed||5))%1);const q=[p[0]+(hsh(j,6)-0.5)*0.5*ph*sc+Math.sin(k*1.3+j)*0.1*ph,p[1]+ph*3.2*sc,p[2]+(hsh(j,7)-0.5)*0.5*ph*sc];
  items.push({mesh:USPH,M:M4.trs(q,0,0,0,(0.12+ph*0.55)*sc),tint:col||[0.06,0.05,0.05],tintAmt:1,alpha:(a0||0.8)*Math.sin(Math.min(1,ph*3)*Math.PI*0.5)*(1-ph),noShadow:true})}}
function fgItems(t){QPTS=[];const rn=roundAt(t);const items=[];const L=MTILE;
  let pose='walk',walk=sjSpd(t)>0?1:0,o={t};
  const dist=sjD(t);const o_=((dist%L.T)+L.T)%L.T;
  for(let k=-1;k<=10;k++)items.push({mesh:L.mesh,M:M4.trs([0,0,-k*L.T+o_],0,0,0,1)});
  let Rm=M4.id();
  // ---- drifting current streaks ----
  const wd=windAt(t);
  {const n=Math.round(60*wd);for(let i=0;i<n;i++){const sp=3+hsh(i,3)*4;const ph=(t*sp/14+hsh(i,4))%1;const p=[lerp(5,-5,ph),0.05+hsh(i,5)*2.2,-1.6+hsh(i,6)*6];
      streak(items,p,WDIR,0.25+wd*0.8*hsh(i,7),0.01,[0.7,0.92,1],0.22*Math.min(1,wd*3)*Math.sin(ph*Math.PI))}}
  // ---- HOOK: two rocks sink and slam into the sand beside the ant ----
  if(t<R[0]+0.6){const LB=[[EV.h0,[-0.75,0,0.6],0.2],[EV.h1,[0.85,0,1.2],-0.25]];
    for(const [h,p,tl] of LB){const k=t-h;if(k<-0.45)continue;
      if(k<0){const f=(k+0.45)/0.45;const y=lerp(3.4,0.2,easeIn(f));items.push({mesh:SHARD,M:M4.trs([p[0],y,p[2]],t*3,t*2,tl,0.24)});
        for(let b=0;b<4;b++)items.push({mesh:USPH,M:M4.trs([p[0]+(hsh(b,h*7)-0.5)*0.3,y+0.35+b*0.25,p[2]],0,0,0,0.035+b*0.01),tint:[0.8,0.95,1],tintAmt:1,alpha:0.5,add:1,noShadow:true})}
      else{items.push({mesh:SHARD,M:M4.trs([p[0],0.12,p[2]],h*3,h*2,tl,0.24)});
        if(k<1.6){rocks(items,[p[0],0.05,p[2]],k,14,31+h*10,1.1);puff(items,p,k,9,0.8,[0.62,0.58,0.48],0.75);burst(items,[p[0],0.05,p[2]],k,14,41+h*10,1.0,[0.9,0.85,0.7],3.0)}}}
    for(const h of[EV.h0,EV.h1]){const k=t-h;if(k>0&&k<0.5){const j=Math.sin(k/0.5*Math.PI);Rm=M4.trs([0,0.15*j,0],0,0,(h===EV.h0?0.1:-0.1)*j,1);o.lid=0;o.flail=1}}if(t>=2.0&&t<R[0])o.lid=0.3}
  // ---- R1: the crushing pressure of the Challenger Deep ----
  if(rn===0){if(t>=EV.e1+0.6&&t<EV.crk1){walk=0;o.lid=t<EV.hit1-0.8?0.2:0;const sh=t<EV.hit1?1:0;Rm=M4.trs([Math.sin(t*41)*0.012*sh,0,0],0,0,Math.sin(t*33)*0.025*sh,1)}
    if(t>=EV.hit1-0.5&&t<EV.crk1){const sq=easeOut(clamp((t-EV.hit1+0.5)/0.5,0,1));pose='squash';o.lid=0;o.flail=0.4;Rm=M4.trs([Math.sin(t*50)*0.01*sq,0,0],0,0,0,[1+0.22*sq,1-0.38*sq,1+0.12*sq])}
    if(t>=EV.crk1){const k=t-EV.crk1;if(k<1.8){for(let i=0;i<22;i++){const ph=k*1.2+hsh(i,3)*0.2;const q=[(hsh(i,4)-0.5)*1.2,0.3+ph*(1.2+hsh(i,5)*1.5),(hsh(i,6)-0.5)*1.2];
        items.push({mesh:USPH,M:M4.trs(q,0,0,0,0.03+hsh(i,7)*0.05),tint:[0.8,0.95,1],tintAmt:1,alpha:0.55*(1-k/1.8),add:1,noShadow:true})}}
      if(k<0.5){const j=Math.sin(k/0.5*Math.PI);Rm=M4.trs([0,0.3*j,0],0,0,0,[1-0.1*j,1+0.2*j,1-0.1*j]);o.lid=0;o.flail=1}}
    if(t>=EV.res1){o.glasses=easeOut((t-EV.res1)/0.5)*(1-ease((t-R[1]+0.6)/0.4));o.lid=0.4}}
  // ---- R2: 400 °C BLACK SMOKER ----
  if(rn===1){const sh=smokerH(t);
    if(sh>0){items.push({mesh:SMOKER,M:M4.trs(SMP,0.3,0,0,[1.1,sh,1.1])});const top=[SMP[0],sh+0.02,SMP[2]];
      QPTS.push({p:top,c:'255,140,60',r:0.35,a:0.6});
      // rising black plume
      smoke(items,top,t,24,0.9,[0.05,0.045,0.045],0.85,5);
      if(t<EV.s2+1.4){const k=t-EV.s2;rocks(items,[SMP[0],0.05,SMP[2]],k,16,77,1.2);puff(items,SMP,k,10,1.0,[0.55,0.5,0.42],0.7)}}
    if(t>=EV.s2+1.0&&t<EV.hit2){walk=0;o.lid=0;o.headDown=-0.4;Rm=M4.trs([Math.sin(t*50)*0.006,0,0],0,0,0,1)}
    // the plume blasts sideways over the ant
    if(t>=EV.hit2-0.35&&t<EV.boom2+0.6){const top=[SMP[0],sh,SMP[2]];const ca=1-ease((t-EV.boom2)/0.6);
      for(let i=0;i<46;i++){const ph=((t-EV.hit2+0.35)*0.9+hsh(i,3))%1;const tgt=[(hsh(i,4)-0.5)*1.8,0.2+hsh(i,5)*1.3,(hsh(i,6)-0.5)*1.6];const q=[lerp(top[0],tgt[0],Math.min(1,ph*2.2)),lerp(top[1],tgt[1],Math.min(1,ph*2.2))+ph*0.4,lerp(top[2],tgt[2],Math.min(1,ph*2.2))];
        items.push({mesh:USPH,M:M4.trs(q,0,0,0,0.18+ph*0.45),tint:mix3([0.05,0.04,0.04],[0.35,0.12,0.05],hsh(i,8)*0.6),tintAmt:1,alpha:0.85*ca*Math.min(1,(t-EV.hit2+0.35)*4),noShadow:true})}
      QPTS.push({p:[0,0.6,0.1],c:'255,110,40',r:1.4,a:0.45*ca})}
    if(t>=EV.hit2&&t<EV.boom2){walk=0;o.lid=0;const k=t-EV.hit2;Rm=M4.trs([0,0,0],0,0,Math.sin(k*3)*0.05,1);o.flail=k>0.6?0.6:0}
    if(t>=EV.boom2){walk=0;const k=t-EV.boom2;const up=k<0.5?Math.sin(k/0.5*Math.PI)*0.45:0;Rm=M4.trs([0,up,0],Math.sin(t*0.8)*0.15,0,0,1);
      if(k<1.4){burst(items,[0,0.4,0.1],k,22,151,1.0,[1,0.7,0.4],3.0);for(let i=0;i<16;i++){const q=[(hsh(i,14)-0.5)*1.4,0.3+k*(1+hsh(i,15)*2),(hsh(i,16)-0.5)*1.2];items.push({mesh:USPH,M:M4.trs(q,0,0,0,0.04+hsh(i,17)*0.05),tint:[0.8,0.95,1],tintAmt:1,alpha:0.5*(1-k/1.4),add:1,noShadow:true})}}
      o.lid=k<1.0?0:0.4;if(t>=EV.res2){o.glasses=easeOut((t-EV.res2)/0.5)*(1-ease((t-R[2]+0.6)/0.4))}}}
  // ---- R3: COLOSSAL SQUID tentacle slaps down right next to him ----
  if(rn===2){if(t>=EV.b3+0.8&&t<EV.res3){walk=0;o.lid=0;o.headDown=-0.45}
    const fy=tentY(t);if(fy!=null){items.push({mesh:TENT,M:M4.trs([TENTC[0],fy,TENTC[2]],2.4,0,0.12,1.25)});
      const sh=clamp(1-fy/16,0,1);items.push({mesh:DISC2,M:M4.trs([TENTC[0]+0.3,0.012,TENTC[2]],0,0,0,2.2*(1.3-0.3*sh)),tint:[0.02,0.05,0.08],tintAmt:1,alpha:0.5*sh,noShadow:true})}
    if(t>=EV.hit3){const k=t-EV.hit3;if(k<2.2){const ep=[-1.7,0.05,0.7];puff(items,ep,k*0.8,10,1.5,[0.6,0.56,0.46],0.75);rocks(items,ep,k*0.9,24,171,1.5);burst(items,ep,k*0.9,30,181,1.5,[0.85,0.8,0.65],3.0)}
      if(k<0.6){const j=Math.sin(k/0.6*Math.PI);Rm=M4.trs([0.15*j,0.45*j,0],0,0,-0.2*j,1);o.flail=1;o.lid=0}
      if(t>=EV.crk3&&t<EV.res3){o.dizzy=1;const kk=t-EV.crk3;Rm=M4.mul(Rm,M4.trs([0,0,0],Math.sin(kk*5)*0.3,0,Math.sin(kk*7)*0.07,1))}}
    if(t>=EV.res3){o.glasses=easeOut((t-EV.res3)/0.5)*(1-ease((t-R[3]+0.6)/0.4));o.lid=0.4}}
  // ---- R4: BLUE WHALE passes overhead: he looks... and walks on ----
  if(rn===3){if(t>=EV.c4-0.4&&t<EV.res4-1.0){o.lid=0;o.headDown=-0.5}
    if(t>=EV.res4-1.0){o.lid=0.45;o.glasses=easeOut((t-EV.res4+0.6)/0.5)*(1-ease((t-R[4]+0.6)/0.4))}}
  // ---- FINAL: ONE tiny Irukandji jellyfish ----
  const FL=[0,0.98,-0.32];
  if(rn===4){const pul=1+0.12*Math.sin(t*5);
    if(t>=EV.dot5&&t<EV.hit5){const k=clamp((t-EV.dot5)/(EV.hit5-EV.dot5),0,1);const p=[lerp(1.2,0,k)+Math.sin(k*7)*0.25*(1-k),lerp(3.4,FL[1],easeOut(k)),FL[2]+Math.cos(k*5)*0.2*(1-k)];
      items.push({mesh:JELLY,M:M4.trs(p,t*0.4,0,Math.sin(t*1.5)*0.15,[0.17*pul,0.17/pul,0.17*pul]),alpha:clamp((t-EV.dot5)/0.4,0,1)*0.6,add:1,noShadow:true});QPTS.push({p,c:'255,140,220',r:0.35,a:0.6})}
    if(t>=EV.look5&&t<EV.hit5){walk=0;o.lid=0;o.headDown=-0.35;if(t>=EV.hit5-0.9){const j=Math.sin(t*40)*0.012;Rm=M4.trs([j,0,0],0,0,0,1)}}
    if(t>=EV.hit5){const k=t-EV.hit5;walk=0;o.lid=0;o.headDown=0.1;
      if(t<EV.fall5){const sq=easeOut(clamp(k/0.25,0,1));pose='squash';Rm=M4.trs([0,-0.06*sq,0],0,0,Math.sin(k*14)*0.03,[1,1-0.08*sq,1]);o.flail=1}
      else{const fk=easeIn(clamp((t-EV.fall5)/0.35,0,1));const bb=t>=EV.fall5+0.35&&t<EV.fall5+0.6?Math.sin((t-EV.fall5-0.35)/0.25*Math.PI)*0.05:0;Rm=M4.trs([-0.12*fk,bb,0],0,0,1.45*fk,1);o.xeyes=t>=EV.fall5+0.3}
      // the jelly drifts back up and away
      const up=Math.max(0,k-0.4);const jp=[FL[0]+up*0.5,FL[1]+0.05+up*0.9,FL[2]];items.push({mesh:JELLY,M:M4.trs(jp,t*0.4,0,0,[0.17*pul,0.17/pul,0.17*pul]),alpha:0.6,add:1,noShadow:true});QPTS.push({p:jp,c:'255,140,220',r:0.3,a:0.5});
      if(k<0.6)burst(items,FL,k,10,191,0.4,[1,0.6,0.9],2.0);
      if(t>=EV.fall5+0.35&&t<EV.fall5+1.4){const kk=t-EV.fall5-0.35;puff(items,[-0.4,0.02,0.2],kk,6,0.5,[0.62,0.58,0.48],0.5)}}}
  if(t>=R[5])walk=0;
  o.ph=walk?sjD(t)*4.7:0;o.walk=walk;o.pose=pose;
  const coughs=[2.2,EV.res1+1.8,EV.res2+1.6,EV.res3+1.6,R[4]+0.9];for(const c of coughs)if(t>=c&&t<c+1.4)o.cough=t-c;
  items.push(...antItems(Rm,o));
  return items}
