// 2D marine snow (slowly sinking specks) + rising bubbles + light rays
function snow2D(tt){const r=snowAt(tt);const n=Math.round(260*r);ctx.save();
  for(let i=0;i<n;i++){const z=hsh(i,9);const sp=(14+z*50);const sz=1+z*z*4.5;const y=((hsh(i,4)*(H+200)+tt*sp)%(H+200))-100;const x0=hsh(i,5)*(W+200)-100;const sway=Math.sin(tt*(0.5+z)+i)*25;
    const a=(0.18+0.4*z);ctx.fillStyle=i%7===0?`rgba(140,255,230,${a})`:`rgba(220,240,255,${a*0.8})`;ctx.beginPath();ctx.arc(x0+sway,y,sz,0,TAU2);ctx.fill()}
  // bubbles
  for(let i=0;i<26;i++){const z=hsh(i,19);const sp=120+z*220;const y=H+60-((hsh(i,14)*(H+200)+tt*sp)%(H+200));const x=hsh(i,15)*W+Math.sin(tt*2+i)*14;const rr=4+z*12;
    ctx.strokeStyle=`rgba(200,240,255,${0.35+0.3*z})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,rr,0,TAU2);ctx.stroke();ctx.fillStyle=`rgba(255,255,255,${0.4*z})`;ctx.beginPath();ctx.arc(x-rr*0.35,y-rr*0.35,rr*0.25,0,TAU2);ctx.fill()}
  ctx.restore()}
function godRays(tt,a){if(a<=0.01)return;ctx.save();ctx.globalCompositeOperation='screen';
  for(let i=0;i<7;i++){const x=W*(0.1+i*0.14)+Math.sin(tt*0.3+i*1.7)*60;const w=60+hsh(i,3)*120;const al=a*(0.07+0.06*Math.sin(tt*0.8+i*2.3));
    const g=ctx.createLinearGradient(0,0,0,H*0.9);g.addColorStop(0,`rgba(170,235,255,${al})`);g.addColorStop(1,'rgba(170,235,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-w*0.3,0);ctx.lineTo(x+w*0.3,0);ctx.lineTo(x+w*1.6+200,H*0.9);ctx.lineTo(x-w*0.4+200,H*0.9);ctx.closePath();ctx.fill()}
  ctx.restore()}
function overlays(t){ctx.setTransform(1,0,0,1,0,0);const tt=sceneT(t);const rn=roundAt(tt);
  ctx.save();ctx.globalCompositeOperation='screen';
  for(const q of BGPTS){const s=project(LASTBGVP,q.p);if(s&&s[2]>0.1)glowAt(s,Math.min(q.cap||700,q.r*1900/s[2]),q.c,q.a)}
  for(const q of QPTS){const s=project(LASTVP,q.p);if(s&&s[2]>0.05)glowAt(s,Math.min(q.cap||600,q.r*1900/s[2]),q.c,q.a)}
  ctx.restore();
  // light rays from the surface (stronger when the whale comes, and in the hook/final)
  const ray=rn<0?0.8:rn===0?0.8*(1-ease((tt-R[0])/2.5)):rn===3?ease((tt-R[3])/1.2):rn===4?1:0.15;godRays(tt,ray);
  snow2D(tt);
  // pressure vignette while being squeezed
  if(rn===0){const fk=ease((tt-EV.e1-0.3)/2.8)*(1-ease((tt-EV.crk1)/0.6));if(fk>0){const g=ctx.createRadialGradient(W/2,H*0.55,H*(0.42-0.2*fk),W/2,H*0.55,H*0.78);g.addColorStop(0,'rgba(0,5,20,0)');g.addColorStop(1,`rgba(0,5,20,${0.85*fk})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}
  // heat haze glow during the vent blast
  if(rn===1){const hk=ease((tt-EV.hit2+0.3)/0.3)*(1-ease((tt-EV.boom2)/0.8));if(hk>0){const g=ctx.createRadialGradient(W/2,H*0.55,50,W/2,H*0.55,H*0.6);g.addColorStop(0,`rgba(255,120,40,${0.35*hk})`);g.addColorStop(1,'rgba(255,60,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}
  if(rn===4&&tt>=EV.look5&&tt<EV.res5+0.8){const k=ease((tt-EV.look5)/0.4)*(1-ease((tt-EV.res5-0.4)/0.4));ctx.fillStyle=`rgba(0,0,0,${0.9*k})`;ctx.fillRect(0,0,W,110*k);ctx.fillRect(0,H-110*k,W,110*k)}
  const vg=ctx.createRadialGradient(W/2,H*0.45,H*0.3,W/2,H*0.5,H*0.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,4,16,0.45)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  const flash=(t0,a,d,col)=>{const k=tt-t0;if(k>=0&&k<d){ctx.fillStyle=`rgba(${col||'255,255,255'},${a*(1-k/d)})`;ctx.fillRect(0,0,W,H)}};
  for(let i=0;i<5;i++)flash(R[i],0.3,0.15,'200,240,255');flash(EV.h0,0.3,0.3,'200,230,255');flash(EV.h1,0.25,0.3,'200,230,255');flash(EV.crk1,0.35,0.35,'200,240,255');flash(EV.hit2,0.5,0.5,'255,150,80');flash(EV.hit3,0.35,0.4,'255,200,190');flash(EV.hit5,0.3,0.3,'255,160,230');flash(EV.fall5+0.35,0.25,0.25);
  if(t<EV.loop){drawHUD(t);drawTitle(t);drawEnd(t)}else{drawTitle(tt)}
  {const k=EV.loop-t;if(k>0&&k<0.2){ctx.fillStyle=`rgba(200,240,255,${0.7*(1-k/0.2)})`;ctx.fillRect(0,0,W,H)}}}
