// ---------- foreground: Parker Solar Probe + ant ----------
let LASTVP=null,QPTS=[];
const UPD=V.sc(SUNDIR,-1);
function fgItems(t){QPTS=[];const rn=roundAt(t);const items=[];
  let o={t};let Rm=M4.id();let Sm=M4.id();
  // probe jitter on big hits
  const jit=(t0,d,a)=>{const k=t-t0;if(k>0&&k<d){const j=a*(1-k/d);Sm=M4.trs([0,0,0],Math.sin(t*37)*0.01*j,0,Math.sin(t*29)*0.012*j,1)}};
  jit(EV.hit1,2.5,1);jit(EV.hit2,0.8,0.8);jit(EV.boom2,0.8,0.8);jit(EV.c4,2.2,1.4);jit(EV.hit3,1.0,0.5);
  items.push({mesh:MPROBE,M:M4.mul(Sm,M4.trs([0,0,0],0,0,0,PS))});
  // shield rim glow (sunlight wrapping around the edge below) + glowing sun-side
  const heat=rn<=1?0.6:rn===2?0.6+0.4*ease((t-EV.b3)/3):rn===3?0.9:0.8;
  for(let i=0;i<18;i++){const a=i/18*TAU2;QPTS.push({p:[Math.cos(a)*PK_SHR*1.01*PS,PK_SHY*PS+0.02,Math.sin(a)*PK_SHR*1.01*PS],c:'255,170,80',r:0.45*heat,a:0.3*heat,cap:200})}
  QPTS.push({p:[0,PK_SHY*PS-0.6,0],c:'255,190,110',r:2.5*heat,a:0.22*heat,cap:700});
  // the hot panel tip glows
  QPTS.push({p:[((PK_SHR+PK_PX1)/2+0.05)*PS,0.02,0],c:'255,150,60',r:0.5,a:0.55+0.15*Math.sin(t*7),cap:260});
  // speed streaks: we fall toward the Sun, so space-dust/plasma streams up past us
  const spd=rn===0&&t>=EV.hit1?Math.min(1,(t-EV.hit1)/0.4):(rn>=1?0.35:0.15);
  {const vel=10+30*spd;for(let i=0;i<40;i++){const b=[(hsh(i,1)-0.5)*9,(hsh(i,2)-0.6)*6,(hsh(i,3)-0.3)*9];if(Math.hypot(b[0],b[2])<3.4)continue;
    const L=30,ph=((t*vel+hsh(i,4)*L)%L)-L*0.5;const q=V.add(b,V.sc(UPD,ph));streak(items,q,UPD,0.8+1.6*spd+hsh(i,5),0.012,mix3([1,0.8,0.55],[1,0.95,0.85],hsh(i,6)),0.25+0.4*spd)}}
  // HOOK: solar flare pulses jolt the ant
  for(const h of[EV.h0,EV.h1]){const k=t-h;if(k>0&&k<0.45){const j=Math.sin(k/0.45*Math.PI);Rm=M4.trs([0,0.12*j,0],0,0,(h===EV.h0?0.1:-0.1)*j,1);o.lid=0;o.flail=1}}
  if(t>=2.0&&t<R[0])o.lid=0.3;
  // R1: dive -> 690,000 km/h -> sunglasses
  if(rn===0){if(t>=EV.e1+0.8&&t<EV.hit1){o.lid=0;o.headDown=0.25;Rm=M4.trs([Math.sin(t*45)*0.006*(t-EV.e1),0,0],0,0,0,1)}
    if(t>=EV.hit1&&t<EV.res1){const k=t-EV.hit1;const sq=k<0.25?easeOut(k/0.25):1-0.25*ease((k-1.6)/0.8);o.pose='squash';o.lid=0;o.flail=0.4;
      Rm=M4.trs([Math.sin(t*50)*0.01,0,0],0,0,0,[1+0.25*sq,1-0.42*sq,1+0.2*sq]);if(k<0.6)burst(items,[0,0.05,0],k,30,61,1.4,[1,0.8,0.5],0)}
    if(t>=EV.res1){o.glasses=easeOut((t-EV.res1)/0.5)*(1-ease((t-R[1]+0.6)/0.4));o.lid=0.4}}
  // R2: Venus slingshot -> spin
  if(rn===1){if(t>=EV.s2+0.6&&t<EV.hit2-0.2){o.lid=0;o.headDown=-0.35}
    for(const h of[EV.hit2,EV.boom2]){const k=t-h;if(k>0&&k<0.8){const j=easeOut(k/0.8);Rm=M4.trs([0,0.25*Math.sin(j*Math.PI),0],j*TAU2*(h===EV.hit2?1:-1),0,0,1);o.lid=0;o.flail=1}}
    if(t>=EV.boom2+0.8&&t<EV.res2+0.6)o.dizzy=1;
    if(t>=EV.res2){o.glasses=easeOut((t-EV.res2)/0.5)*(1-ease((t-R[2]+0.6)/0.4));o.lid=0.35}}
  // R3: corona -> sweat -> shade
  if(rn===2){if(t>=EV.b3+0.6&&t<EV.res3){o.lid=0;o.headDown=0.2;const sw=t>=EV.hit3?1:0.4;Rm=M4.trs([Math.sin(t*30)*0.006*sw,0,0],0,0,0,1);
      for(let i=0;i<5;i++){const k=((t*1.3+hsh(i,2))%1);const p=[(hsh(i,3)-0.5)*0.5,0.75-k*0.6,-0.35+(hsh(i,4)-0.5)*0.3];items.push({mesh:USPH,M:M4.trs(p,0,0,0,[0.025,0.04,0.025]),tint:[0.55,0.85,1],tintAmt:1,alpha:sw*(1-k),noShadow:true})}}
    if(t>=EV.hit3){const k=t-EV.hit3;for(let i=0;i<30;i++){const a=hsh(i,11)*TAU2;const r=PK_SHR*PS*(1.02+0.5*hsh(i,12));const ph=((k*0.7+hsh(i,13))%1);const q=[Math.cos(a)*r,PK_SHY*PS-0.3+ph*3.5,Math.sin(a)*r];
        streak(items,q,[0,1,0],0.25,0.025,[1,0.6+0.3*hsh(i,14),0.2],0.8*(1-ph)*(t<EV.res3+2?1:0.5))}}
    if(t>=EV.res3){o.glasses=easeOut((t-EV.res3)/0.5)*(1-ease((t-R[3]+0.6)/0.4));o.lid=0.4;o.pose='sit'}}
  // R4: CME wind
  if(rn===3){if(t>=EV.k4+0.4&&t<EV.c4){o.lid=0;o.headDown=-0.3;if(t>=EV.c4-1.2)Rm=M4.trs([Math.sin(t*40)*0.012,0,0],0,0,0,1)}
    if(t>=EV.c4&&t<EV.res4+0.3){const k=t-EV.c4;const j=k<0.6?Math.sin(k/0.6*Math.PI):0;Rm=M4.trs([0,0.1*j+0.04*Math.sin(t*20),-0.12*j],0,0,-0.12*j+0.06*Math.sin(t*13),1);o.flail=1;o.lid=0;
      const wa=Math.max(0,1-k/3);for(let i=0;i<60;i++){const b=[(hsh(i,21)-0.5)*7,(hsh(i,22)-0.5)*5,(hsh(i,23)-0.5)*7];const L=24,ph=((k*45+hsh(i,24)*L)%L)-L*0.5;const q=V.add(b,V.sc(UPD,ph));
        streak(items,q,UPD,1.5+hsh(i,25),0.02+0.02*hsh(i,26),mix3([1,0.45,0.65],[1,0.8,0.5],hsh(i,27)),0.7*wa)}}
    if(t>=EV.c4&&t<EV.res4)o.white=Math.max(0,1-(t-EV.c4)/1.6)*0.8;
    if(t>=EV.res4){o.glasses=easeOut((t-EV.res4)/0.5)*(1-ease((t-R[4]+0.6)/0.4));o.lid=0.35}}
  // FINAL: walks out on the solar panel -> ONE step out of the shadow -> toast
  let ax=0,yaw=0;
  if(rn===4){ax=antX(t);
    if(t>=EV.dot5-0.6&&t<EV.dot5){yaw=-Math.PI/2*ease((t-EV.dot5+0.6)/0.6)}else if(t>=EV.dot5)yaw=-Math.PI/2;
    if(t>=EV.dot5&&t<EV.hit5){o.walk=1;o.ph=(t-EV.dot5)*9;o.lid=0.15}
    if(t<EV.dot5-0.6){o.lid=0.3}
    if(t>=EV.hit5){const k=t-EV.hit5;o.soot=Math.min(1,k/0.35);o.lid=0;o.flail=k<0.7?1:0;
      // sunbeam from below through the gap
      const top=[ax,1.6,0],bot=V.add([ax,0,0],V.sc(SUNDIR,30));const ba=k<0.15?k/0.15:Math.max(0,1-(k-0.6)/1.2)*0.7+0.3*Math.max(0,1-k/2.5);
      items.push({mesh:BEAMC,M:segM(bot,top,0.75),tint:[1,0.7,0.3],tintAmt:1,add:1,alpha:0.2*ba,noShadow:true});
      items.push({mesh:BEAMC,M:segM(bot,top,0.4),tint:[1,0.95,0.75],tintAmt:1,add:1,alpha:0.28*ba,noShadow:true});
      QPTS.push({p:[ax,0.3,0],c:'255,200,120',r:1.6*ba,a:0.6*ba,cap:900});
      if(k<0.8)burst(items,[ax,0.35,0],k,26,91,1.0,[1,0.7,0.3],1.0);
      for(let i=0;i<16;i++){const ph=((k*0.8+hsh(i,31))%1);const q=[ax+(hsh(i,32)-0.5)*0.6,0.2+ph*1.6,(hsh(i,33)-0.5)*0.5];streak(items,q,[0,1,0],0.12,0.02,[1,0.55+0.3*hsh(i,34),0.2],0.9*(1-ph)*Math.max(0.3,1-k/3))}
      if(t>=EV.fall5){const fk=easeIn(clamp((t-EV.fall5)/0.35,0,1));const bb=t>=EV.fall5+0.35&&t<EV.fall5+0.6?Math.sin((t-EV.fall5-0.35)/0.25*Math.PI)*0.05:0;Rm=M4.trs([0,bb,0],0,0,1.45*fk,1);o.xeyes=t>=EV.fall5+0.3}
      else Rm=M4.trs([Math.sin(k*60)*0.02,0.05*Math.sin(k/0.7*Math.PI),0],0,0,0,1)}}
  o.ph=o.ph||0;o.walk=o.walk||0;o.pose=o.pose||'walk';
  const coughs=[2.2,EV.res1+1.8,EV.res2+2.4,EV.res3+1.6];for(const c of coughs)if(t>=c&&t<c+1.4)o.cough=t-c;
  const Pm=M4.trs([ax,0,0],yaw,0,0,1);
  const ai=antItems(M4.mul(Sm,M4.mul(Pm,Rm)),o);
  if(o.white)for(const q of ai)if(q.tint)q.tint=mix3(q.tint,[1,0.9,0.95],o.white);
  items.push(...ai);
  return items}
// ---------- render ----------
let LASTBGVP=null;
function renderScene(t){const tt=sceneT(t);const env=envAt(tt);const c=camAt(tt);
  const {items}=bgItems(tt);const fd=V.norm(V.sub(c.at,c.eye));const be=V.sc(c.eye,0.01);
  LASTBGVP=renderGL(Object.assign({},env,{fogD:env.fogD*2.4}),{eye:be,at:V.add(be,fd),fov:0.95,near:2,far:4e5},null,items,tt);
  const fitems=fgItems(tt);const fenv=Object.assign({},env,{fogD:900,sky:mix3(env.sky,[0.55,0.6,0.8],0.3)});
  const sd={center:[0,0,-0.2],radius:3.2};
  LASTVP=renderGL(fenv,{eye:c.eye,at:c.at,fov:0.95,near:0.05,far:4000},sd,fitems,tt,{noClear:true,noSky:true})}
