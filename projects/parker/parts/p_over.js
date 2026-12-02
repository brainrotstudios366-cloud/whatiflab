// ---------- overlays ----------
function overlays(t){ctx.setTransform(1,0,0,1,0,0);const tt=sceneT(t);const rn=roundAt(tt);
  ctx.save();ctx.globalCompositeOperation='screen';
  for(const q of BGPTS){const s=project(LASTBGVP,q.p);if(s&&s[2]>0.1)glowAt(s,Math.min(q.cap||700,q.r*1900/s[2]),q.c,q.a)}
  for(const q of QPTS){const s=project(LASTVP,q.p);if(s&&s[2]>0.05)glowAt(s,Math.min(q.cap||600,q.r*1900/s[2]),q.c,q.a)}
  // warm heat from below (stronger in the corona)
  {const hk=rn===2?0.12+0.25*(tt>=EV.hit3?Math.max(0.4,1-(tt-EV.hit3)/3):ease((tt-EV.b3)/3)*0.3):rn===3?0.14:0.08;const g=ctx.createLinearGradient(0,H,0,H*0.45);g.addColorStop(0,`rgba(255,120,30,${hk})`);g.addColorStop(1,'rgba(255,120,30,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  ctx.restore();
  if(rn===4&&tt>=EV.look5&&tt<EV.res5+0.8){const k=ease((tt-EV.look5)/0.4)*(1-ease((tt-EV.res5-0.4)/0.4));ctx.fillStyle=`rgba(0,0,0,${0.9*k})`;ctx.fillRect(0,0,W,110*k);ctx.fillRect(0,H-110*k,W,110*k)}
  const vg=ctx.createRadialGradient(W/2,H*0.45,H*0.3,W/2,H*0.5,H*0.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.35)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  const flash=(t0,a,d,col)=>{const k=tt-t0;if(k>=0&&k<d){ctx.fillStyle=`rgba(${col||'255,255,255'},${a*(1-k/d)})`;ctx.fillRect(0,0,W,H)}};
  for(let i=0;i<5;i++)flash(R[i],0.35,0.15);flash(EV.h0,0.3,0.25,'255,220,160');flash(EV.h1,0.3,0.25,'255,220,160');flash(EV.hit1,0.5,0.5,'255,230,190');flash(EV.hit2,0.3,0.3,'255,230,170');flash(EV.boom2,0.25,0.3,'255,230,170');
  flash(EV.hit3,0.7,0.9,'255,170,80');flash(EV.c4,0.85,1.3,'255,170,200');flash(EV.hit5,0.3,0.4,'255,220,150');flash(EV.fall5+0.35,0.3,0.25);
  if(rn===3&&tt>=EV.c4&&tt<EV.c4+2.4)glitchFx(0.5*(1-(tt-EV.c4)/2.4));
  if(t<EV.loop){drawHUD(t);drawTitle(t);drawEnd(t)}else{drawTitle(tt)}
  {const k=EV.loop-t;if(k>0&&k<0.2){ctx.fillStyle=`rgba(255,255,255,${0.7*(1-k/0.2)})`;ctx.fillRect(0,0,W,H)}}}
