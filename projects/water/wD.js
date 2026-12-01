// ================= WATER DISAPPEARS: overlays =================
function atmoA(e,cm){const a=e.a==null?1:e.a;if(a<=0.01)return;const c=prj(e.p);if(!c)return;const b=camBasisB(cm);const q=prj(V.add(e.p,V.sc(b.r,e.s)));if(!q)return;const r=Math.hypot(q[0]-c[0],q[1]-c[1]);if(!(r>2))return;
  ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=a;const g=ctx.createRadialGradient(c[0],c[1],r*0.9,c[0],c[1],r*1.16);g.addColorStop(0,'rgba(90,170,255,0)');g.addColorStop(0.4,'rgba(110,190,255,0.55)');g.addColorStop(0.62,'rgba(80,150,255,0.25)');g.addColorStop(1,'rgba(60,120,255,0)');ctx.fillStyle=g;ctx.fillRect(c[0]-r*1.2,c[1]-r*1.2,r*2.4,r*2.4);ctx.restore();return r}
const CAPS=[[0.05,1.2,'every ^DROP of water 💧'],[1.3,2.4,'~GONE 💨'],[2.4,3.45,'for ^5 SECONDS ⏱️'],
 [3.6,5.0,'the ^OCEANS 🌊'],[5.0,6.4,'every ^CLOUD ☁️'],[6.4,7.9,'the water ^IN YOU 🫵'],[7.9,8.95,'and then… ~POOF 💨'],
 [9.8,11.2,'a ^CARGO SHIP 🚢'],[11.2,12.8,'the ocean: ~GONE'],[12.8,14.8,'it ~FALLS ⬇️'],[14.8,16.9,'with all the ^FISH 🐟'],
 [17.2,18.6,'and ^YOU? 🫵'],[18.6,20.4,'~60% of you = WATER'],[20.4,22.2,'instant ^RAISIN 🍇'],[22.2,23.9,'≈ 42 ~LITERS gone 💧'],
 [24.2,25.8,'the ^OCEAN FLOOR 🕳️'],[25.8,27.6,'deepest point: ^11 KM'],[27.6,29.3,'^EVEREST fits inside 🏔️'],[29.3,30.9,'and the ^SALT stays 🧂'],
 [31.2,32.6,'it\'s ^DECEMBER ❄️'],[32.6,33.9,'so every ^SNOWMAN ☃️'],[33.9,35.4,'~POOF 💨'],[35.4,37.3,'snow is ^WATER too 🧊'],
 [37.6,39.0,'the ^AIR rushes in 🌪️'],[39.0,40.9,'to fill the ~EMPTY oceans'],[41.05,42.3,'water ^BACK ✅'],[42.3,43.5,'but the ~SHIPS? 😳'],
 [45.2,46.6,'no ~RAIN 🌧️'],[46.6,47.8,'no ~RIVERS 🏞️'],[47.8,49.4,'no ~LIFE 🌱'],[49.4,51.5,'Earth = ^MARS 2.0 🔴'],
 [51.8,53.0,'Fun fact 🤓'],[53.0,54.8,'ALL of Earth\'s ^WATER'],[54.8,56.6,'= a ball ^1,385 KM wide'],[56.6,58.5,'smaller than the ^MOON 🌕']];
function capY(S){return S==='r3'?1250:1310}
function caption(t){for(const[a,b,s]of CAPS){if(t<a-0.03||t>=b)continue;const ws=s.split(' ');let size=112;ctx.save();ctx.font=`900 ${size}px Inter, "Noto Color Emoji"`;const sp=ctx.measureText(' ').width;const cl=ws.map(w=>w.replace(/^[\^~]/,'').toUpperCase());const wd=cl.map(w=>ctx.measureText(w).width);const tot=wd.reduce((x,y)=>x+y,0)+sp*(ws.length-1);
  const sc=Math.min(1,960/tot)*popS(t-a+0.03);ctx.translate(W/2,capY(scn(t)));ctx.scale(sc,sc);let x=-tot/2;ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round';
  let col='#ffffff';ws.forEach((w,j)=>{col=w[0]==='^'?'#ffd84a':w[0]==='~'?'#ff5a8a':'#ffffff';ctx.lineWidth=size*0.22;ctx.strokeStyle='#000';ctx.strokeText(cl[j],x,0);ctx.shadowColor='rgba(0,0,0,0.5)';ctx.shadowBlur=12;ctx.shadowOffsetY=5;ctx.fillStyle=col;ctx.fillText(cl[j],x,0);ctx.shadowColor='transparent';x+=wd[j]+sp});ctx.restore();return}}
function roundBar(t){if(t<EV.r1||t>=EV.never-0.3)return;const n=t<EV.r2?1:t<EV.r3?2:t<EV.r4?3:t<EV.r5?4:5;const a=clamp((EV.never-0.3-t)/0.3,0,1)*seg(t,EV.r1,EV.r1+0.3);
  ctx.save();ctx.globalAlpha=a;const w=880,x0=W/2-w/2,y=225;ctx.fillStyle='rgba(8,10,30,0.85)';rrect(x0,y-46,w,92,46);ctx.fill();ctx.strokeStyle='rgba(255,90,138,0.7)';ctx.lineWidth=3;rrect(x0,y-46,w,92,46);ctx.stroke();
  const lit=t>=EV.back;for(let i=0;i<5;i++){const on=i<n;ctx.fillStyle=lit?'#7dff9a':on?'#5af0ff':'rgba(255,255,255,0.15)';rrect(x0+460+i*80,y-16,60,32,16);ctx.fill()}
  ctx.font='900 38px Inter, "Noto Color Emoji"';ctx.fillStyle='#fff';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(lit?'💧 WATER: BACK ✅':`💧 WATER: GONE · ${n}/5`,x0+32,y+2);ctx.restore();
  for(const[i,t0]of[[1,EV.r1],[2,EV.r2],[3,EV.r3],[4,EV.r4],[5,EV.r5]]){const k=t-t0-0.05;if(k<0||k>1.0)continue;const p=popS(k);ctx.save();ctx.globalAlpha=clamp((1.0-k)/0.25,0,1);ctx.translate(W/2,430);ctx.scale(p,p);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 120px Inter';ctx.lineWidth=24;ctx.lineJoin='round';ctx.strokeStyle='#000';ctx.strokeText('SECOND '+i,0,0);ctx.fillStyle=i===5?'#ffd84a':'#5af0ff';ctx.fillText('SECOND '+i,0,0);ctx.restore()}}
// water droplets bursting off the globe (out) or flying back (in)
function wBurst(cm,t,t0,inward){const k=(t-t0)/0.9;if(k<0||k>1)return;const P=pRad([0,0,0],1,cm);if(!P)return;const[c,r]=P;ctx.save();ctx.globalCompositeOperation='screen';
  const e=inward?1-easeOut(k):easeOut(k);const al=inward?Math.sin(k*Math.PI):1-k;
  ctx.strokeStyle=`rgba(90,240,255,${0.8*al})`;ctx.lineWidth=10*(1-k)+2;ctx.beginPath();ctx.arc(c[0],c[1],r*(1+0.9*e),0,TAU2);ctx.stroke();
  for(let i=0;i<70;i++){const a=hsh(i,11)*TAU2,d=r*(0.95+(0.4+hsh(i,12)*1.1)*e);const x=c[0]+Math.cos(a)*d,y=c[1]+Math.sin(a)*d;glowAt([x,y],10+hsh(i,13)*16,'90,200,255',0.9*al);glowAt([x,y],4,'235,255,255',al)}ctx.restore()}
// fall meter (ship)
function fallMeter(t){if(t<EV.r1+0.8)return;const a=seg(t,EV.r1+0.8,EV.r1+1.1)*clamp((EV.r2-0.1-t)/0.2,0,1);const m=Math.round(shipFall(t));const y=1560;
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(8,10,30,0.85)';rrect(W/2-250,y-58,500,116,58);ctx.fill();ctx.strokeStyle='#ff5a8a';ctx.lineWidth=4;rrect(W/2-250,y-58,500,116,58);ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 70px Inter, "Noto Color Emoji"';ctx.fillStyle='#fff';ctx.fillText(`⬇️ ${m} m`,W/2,y+4);ctx.restore()}
// weight meter (you)
function weightMeter(t){if(t<EV.r2+1.4)return;const a=seg(t,EV.r2+1.4,EV.r2+1.7)*clamp((EV.r3-0.1-t)/0.2,0,1);const kg=Math.round(lerp(70,28,ease(seg(t,EV.r2+1.6,EV.r2+3.6))));const y=1560;
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(8,10,30,0.85)';rrect(W/2-260,y-58,520,116,58);ctx.fill();ctx.strokeStyle=kg<30?'#ff5a8a':'#ffd84a';ctx.lineWidth=4;rrect(W/2-260,y-58,520,116,58);ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 70px Inter, "Noto Color Emoji"';ctx.fillStyle=kg<30?'#ff5a8a':'#fff';ctx.fillText(`⚖️ ${kg} kg`,W/2,y+4);ctx.restore()}
// trench vs Everest profile panel
function trenchPanel(t){const a=seg(t,EV.r3+1.8,EV.r3+2.2)*clamp((EV.r3+5.3-t)/0.25,0,1);if(a<=0)return;const x0=110,y0=1420,w=860,h=380;
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(8,10,30,0.88)';rrect(x0,y0,w,h,30);ctx.fill();ctx.strokeStyle='rgba(90,240,255,0.6)';ctx.lineWidth=3;rrect(x0,y0,w,h,30);ctx.stroke();
  const sl=y0+70,sc=(h-110)/11000;const D=d=>sl+d*sc;ctx.setLineDash([12,10]);ctx.strokeStyle='rgba(90,240,255,0.8)';ctx.beginPath();ctx.moveTo(x0+30,sl);ctx.lineTo(x0+w-30,sl);ctx.stroke();ctx.setLineDash([]);
  ctx.font='800 26px Inter';ctx.fillStyle='#5af0ff';ctx.textAlign='left';ctx.textBaseline='bottom';ctx.fillText('old sea level',x0+34,sl-6);
  ctx.fillStyle='#6e5c4a';ctx.beginPath();ctx.moveTo(x0+30,sl);ctx.lineTo(x0+260,sl+30);ctx.lineTo(x0+390,D(10935));ctx.lineTo(x0+520,D(10935));ctx.lineTo(x0+640,sl+40);ctx.lineTo(x0+w-30,sl+20);ctx.lineTo(x0+w-30,y0+h-14);ctx.lineTo(x0+30,y0+h-14);ctx.closePath();ctx.fill();
  const ek=easeOut(seg(t,EV.r3+3.6,EV.r3+4.2));if(ek>0){const top=D(10935-8849*ek);ctx.fillStyle='#e8eef6';ctx.beginPath();ctx.moveTo(x0+395,D(10935));ctx.lineTo(x0+455,top);ctx.lineTo(x0+515,D(10935));ctx.closePath();ctx.fill();
    ctx.fillStyle='#8a7a6a';ctx.beginPath();ctx.moveTo(x0+410,D(10935));ctx.lineTo(x0+455,top+ (D(10935)-top)*0.35);ctx.lineTo(x0+500,D(10935));ctx.closePath();ctx.fill();
    ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='900 32px Inter, "Noto Color Emoji"';ctx.fillStyle='#ffd84a';ctx.fillText('🏔️ Everest 8.8 km',x0+560,top+10);
    ctx.font='800 26px Inter';ctx.fillStyle='#7dff9a';ctx.fillText('+ 2 km of space left',x0+560,top+52)}
  ctx.textAlign='right';ctx.textBaseline='middle';ctx.font='900 30px Inter';ctx.fillStyle='#ff5a8a';ctx.fillText('11 km ↓',x0+380,D(10935)-20);ctx.restore()}
// snowfall (stops when the snow vanishes)
function snowFX(t){const gone=t>=EV.r4+2.2;const a=gone?clamp(1-(t-EV.r4-2.2)/0.15,0,1):1;if(a<=0)return;ctx.save();for(let i=0;i<90;i++){const x=(hsh(i,1)*W+Math.sin(t*1.2+i)*30)%W;const y=(hsh(i,2)*H+t*(60+hsh(i,3)*90))%H;const r=2+hsh(i,4)*5;ctx.fillStyle=`rgba(255,255,255,${0.75*a})`;ctx.beginPath();ctx.arc(x,y,r,0,TAU2);ctx.fill()}ctx.restore()}
function poofFX(t,p){const k=(t-EV.r4-2.2)/0.7;if(k<0||k>1||!p)return;ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<40;i++){const a=hsh(i,21)*TAU2,d=40+easeOut(k)*(120+hsh(i,22)*220);glowAt([p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d*0.8],12+hsh(i,23)*18,'200,240,255',0.9*(1-k))}ctx.restore()}
function overlays(t){ctx.setTransform(1,0,0,1,0,0);const tt=t>=EV.loop?t-EV.loop:t;const S=scn(tt);const cm=camAt(tt);
  for(const e of EARTHS)atmoA(e,cm);
  if(S==='hook')wBurst(cm,tt,EV.gone,false);if(S==='idea')wBurst(cm,tt,EV.vanish,false);if(S==='back')wBurst(cm,tt,EV.back-0.3,true);
  if(S==='r5')windStreaks(cm,tt,seg(tt,EV.r5+0.3,EV.r5+0.8));
  if(S==='r3'){const r0=earthRot(tt);const tr=[Math.cos(r0)*W_TR[0]+Math.sin(r0)*W_TR[2],W_TR[1],-Math.sin(r0)*W_TR[0]+Math.cos(r0)*W_TR[2]];const p=prj(V.sc(tr,0.985));const a=seg(tt,EV.r3+0.6,EV.r3+1.0);if(p){pin(p,'255,90,138',a);tag('🕳️ deepest spot',[p[0],p[1]-70],'#ff5a8a',a*clamp((EV.r3+5.3-tt)/0.3,0,1))}}
  if(S==='day'){const bp=prj([1.4,0.15,0.3]);const a=seg(tt,EV.day+1.6,EV.day+2.0);if(bp){glowAt(bp,90,'90,200,255',0.5*a);tag('💧 ALL the water',[bp[0],bp[1]+95],'#5af0ff',a)}
    const mp=prj([2.1,0.15,0.1]);const b=seg(tt,EV.day+4.6,EV.day+5.0);if(mp)tag('🌕 Moon 3,474 km',[Math.min(mp[0],W-190),mp[1]-120],'#ffd84a',b)}
  if(S==='r4'){snowFX(tt);poofFX(tt,prj([0.9,1.4,5.0]))}
  {const vg=ctx.createRadialGradient(W/2,H*0.46,H*0.28,W/2,H*0.5,H*0.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.42)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H)}
  if(S==='hook'){const a=clamp((EV.idea-0.1-tt)/0.3,0,1);ctx.save();ctx.globalAlpha=a;const p=tt<0.3?0.7+0.3*easeOut(tt/0.3):1;ctx.translate(W/2,300);ctx.scale(p,p);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    const L=(s,y,sz,col)=>{ctx.font=`900 ${fitS(s,980,sz)}px Inter, "Noto Color Emoji"`;ctx.lineWidth=sz*0.2;ctx.strokeStyle='rgba(0,0,0,0.9)';ctx.strokeText(s,0,y);ctx.fillStyle=col;ctx.fillText(s,0,y)};L('What if WATER 💧',-90,96,'#ffffff');L('DISAPPEARED',22,130,'#5af0ff');L('for 5 seconds?',128,86,'#ffffff');ctx.restore()}
  bigTitle([['What if it',-90,100,'#ffffff'],['NEVER',25,150,'#ff5a8a'],['came back? 😳',150,96,'#ffffff']],EV.never,EV.never+1.6,tt,H*0.25);
  const card=(a,b,l,v,c)=>{if(tt>=a&&tt<b)statCard(l,v,c,Math.min(tt-a,(b-tt)*4),430)};
  card(3.6,5.0,'ALL THE WATER ON EARTH','≈ 1.39 BILLION KM³ 💧','#5af0ff');card(5.0,6.4,'OCEANS COVER','≈ 71% OF THE SURFACE 🌊','#5af0ff');card(6.4,EV.vanish,'YOUR BODY IS','UP TO ≈ 60% WATER 🫵','#ffd84a');
  card(11.2,13.95,'FREE FALL FOR 5 SECONDS','≈ 122 METERS ⬇️','#ff5a8a');card(14.0,16.9,'AVERAGE OCEAN DEPTH','≈ 3,700 M 😳','#ffd84a');
  card(18.6,20.35,'AN ADULT BODY IS','UP TO ≈ 60% WATER 💧','#5af0ff');card(20.4,EV.r3,'A 70 KG PERSON','→ ≈ 28 KG 😳','#ff5a8a');
  card(25.8,29.25,'CHALLENGER DEEP','≈ 10,935 M DEEP 🕳️','#ff5a8a');card(29.3,EV.r4,'SEA SALT LEFT BEHIND','A LAYER ≈ 60 M THICK 🧂','#ffd84a');
  card(35.4,EV.r5,'ICE + SNOW HOLD','≈ 69% OF ALL FRESH WATER 🧊','#5af0ff');
  card(38.5,EV.back,'AIR COULD RUSH INTO THE EMPTY','OCEANS AT ≈ SPEED OF SOUND 🌪️','#ffd84a');
  card(42.3,EV.never,'THE SHIPS FELL ≈ 122 M','NOW THEY\'RE UNDERWATER 💀','#ff5a8a');
  card(49.4,EV.day,'EVERY LIFE FORM WE KNOW','NEEDS LIQUID WATER 💧','#5af0ff');
  card(54.8,EV.endc,'ALL EARTH\'S WATER AS ONE BALL','≈ 1,385 KM WIDE 💧','#5af0ff');
  roundBar(tt);
  if(S==='r1')fallMeter(tt);if(S==='r2')weightMeter(tt);if(S==='r3')trenchPanel(tt);
  if(S==='r5'&&tt<EV.back){bigCount('3',EV.r5+1.5,tt,'#ffffff');bigCount('2',EV.r5+2.2,tt,'#ffffff');bigCount('1',EV.r5+2.9,tt,'#ff5a8a')}
  if(S==='never'&&tt>EV.never+1.6){const ic=[['🌧️',-300],['🌊',-100],['🌳',100],['🐟',300]];ic.forEach(([e,dx],i)=>{const k=tt-EV.never-1.8-i*0.25;if(k<0)return;const a=clamp((EV.never+5.6-tt)/0.2,0,1);if(a<=0)return;emojiAt(e,W/2+dx,560,110*popS(k),a);if(k>0.4)emojiAt('❌',W/2+dx+40,600,64*popS(k-0.4),a)})}
  if(tt<EV.endc)caption(tt);
  const flash=(t0,a,d,col)=>{const k=tt-t0;if(k>=0&&k<d){ctx.fillStyle=`rgba(${col||'255,255,255'},${a*(1-k/d)})`;ctx.fillRect(0,0,W,H)}};
  flash(EV.gone,0.55,0.35,'90,240,255');flash(EV.idea,0.4,0.3);flash(EV.vanish,0.5,0.3,'90,240,255');flash(EV.r1,0.5,0.3);flash(EV.r1+0.8,0.45,0.3,'90,240,255');flash(EV.r2,0.4,0.3);flash(EV.r3,0.4,0.3);
  flash(EV.r4,0.4,0.3);flash(EV.r4+2.2,0.45,0.3,'200,240,255');flash(EV.r5,0.4,0.3);flash(EV.back+0.15,0.75,0.5,'90,240,255');flash(EV.never,0.5,0.3,'0,0,0');flash(EV.day,0.5,0.3);flash(EV.endc,0.5,0.3);
  drawEnd(tt);
  {const k=EV.loop-t;if(k>0&&k<0.25){ctx.fillStyle=`rgba(255,255,255,${0.5*(1-k/0.25)})`;ctx.fillRect(0,0,W,H)}}}
function drawEnd(t){const k=ease((t-EV.endc)/0.5)*clamp((EV.loop-t)/0.25,0,1);if(k<=0)return;{const gg=ctx.createLinearGradient(0,0,0,H);gg.addColorStop(0,`rgba(4,4,20,${0.75*k})`);gg.addColorStop(0.4,`rgba(4,4,20,${0.45*k})`);gg.addColorStop(0.6,'rgba(4,4,20,0)');ctx.fillStyle=gg;ctx.fillRect(0,0,W,H)}
  const p=popS(t-EV.endc);ctx.save();ctx.globalAlpha=k;ctx.translate(W/2,330);ctx.scale(p,p);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';const L=(s,y,sz,col)=>{ctx.font=`900 ${fitS(s,980,sz)}px Inter, "Noto Color Emoji"`;ctx.lineWidth=sz*0.2;ctx.strokeStyle='rgba(0,0,0,0.9)';ctx.strokeText(s,0,y);ctx.fillStyle=col;ctx.fillText(s,0,y)};
  L('5 seconds without water…',-70,84,'#ffffff');L('what would YOU miss first? 💧',45,88,'#5af0ff');L('👇 comment',150,70,'#ffd84a');ctx.restore();
  ctx.save();ctx.globalAlpha=k*clamp((t-EV.endc-0.7)*3,0,1);ctx.textAlign='center';ctx.lineJoin='round';ctx.font='900 54px Inter, "Noto Color Emoji"';ctx.lineWidth=10;ctx.strokeStyle='#000';ctx.strokeText('Follow for more WHAT IFs 🔔',W/2,1560);ctx.fillStyle='#fff';ctx.fillText('Follow for more WHAT IFs 🔔',W/2,1560);ctx.restore()}
