// ================= ICE DISAPPEARS: overlays =================
function atmoA(e,cm){const a=e.a==null?1:e.a;if(a<=0.01)return;const c=prj(e.p);if(!c)return;const b=camBasisB(cm);const q=prj(V.add(e.p,V.sc(b.r,e.s)));if(!q)return;const r=Math.hypot(q[0]-c[0],q[1]-c[1]);if(!(r>2))return;
  ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=a;const g=ctx.createRadialGradient(c[0],c[1],r*0.9,c[0],c[1],r*1.16);g.addColorStop(0,'rgba(90,170,255,0)');g.addColorStop(0.4,'rgba(110,190,255,0.55)');g.addColorStop(0.62,'rgba(80,150,255,0.25)');g.addColorStop(1,'rgba(60,120,255,0)');ctx.fillStyle=g;ctx.fillRect(c[0]-r*1.2,c[1]-r*1.2,r*2.4,r*2.4);ctx.restore();return r}
const CAPS=[[0.05,1.2,'ALL the ^ICE on Earth 🧊'],[1.3,2.4,'~GONE 💨'],[2.4,3.45,'for ^5 SECONDS ⏱️'],
 [3.6,5.0,'every ^GLACIER 🏔️'],[5.0,6.4,'every ^SNOWFLAKE ❄️'],[6.4,7.9,'the ice in your ^DRINK 🥤'],[7.9,8.95,'and then… ~POOF 💨'],
 [9.8,11.5,'a ^FROZEN LAKE ⛸️'],[11.6,12.8,'~POOF 💨'],[12.8,14.2,'~SPLASH 💦'],[14.2,15.6,'^SNOW is ice too ❄️'],[15.6,16.9,'winter: ~CANCELLED 🌱'],
 [17.2,18.5,'^ANTARCTICA 🐧'],[18.6,19.8,'~POOF 💨'],[19.8,21.4,'~2 KM of ice GONE'],[21.4,22.6,'under it: ^ROCK 🪨'],[22.6,23.9,'way BELOW ^SEA LEVEL'],
 [24.2,25.8,'so the ^OCEAN 🌊'],[25.8,27.4,'~POURS IN'],[27.4,29.2,'Earth\'s biggest ^WATERFALLS'],[29.2,30.9,'into ~2.5 KM deep holes 🕳️'],
 [31.2,32.2,'even in ^SPACE 🪐'],[32.2,33.2,'^SATURN\'S RINGS'],[33.2,34.6,'~POOF 💨'],[34.6,37.3,'they\'re ^99.9% ICE 🧊'],
 [37.6,38.6,'your ^DRINK 🥤'],[38.6,39.8,'ice cubes ~GONE'],[39.8,40.9,'the level ~DROPS ⬇️'],[41.05,42.3,'ice ^BACK ✅'],[42.3,43.5,'the skater? ~FROZEN IN 🥶'],
 [45.2,46.8,'seas ~DROP?! 🤯'],[46.8,48.2,'the ocean fills ^ANTARCTICA'],[48.2,49.8,'Earth gets ~DARKER + HOTTER 🔥'],[49.8,51.5,'no ~SNOW · no ~SKIING ⛷️'],
 [51.8,53.0,'Fun fact 🤓'],[53.0,54.8,'ALL of ^SATURN\'S RINGS'],[54.8,56.6,'weigh ~LESS than'],[56.6,58.5,'^ANTARCTICA\'S ice 🧊']];
function capY(S){return S==='r5'?1600:S==='r3'?1250:1310}
function caption(t){for(const[a,b,s]of CAPS){if(t<a-0.03||t>=b)continue;const ws=s.split(' ');let size=112;ctx.save();ctx.font=`900 ${size}px Inter, "Noto Color Emoji"`;const sp=ctx.measureText(' ').width;const cl=ws.map(w=>w.replace(/^[\^~]/,'').toUpperCase());const wd=cl.map(w=>ctx.measureText(w).width);const tot=wd.reduce((x,y)=>x+y,0)+sp*(ws.length-1);
  const sc=Math.min(1,960/tot)*popS(t-a+0.03);ctx.translate(W/2,capY(scn(t)));ctx.scale(sc,sc);let x=-tot/2;ctx.textBaseline='middle';ctx.textAlign='left';ctx.lineJoin='round';
  let col='#ffffff';ws.forEach((w,j)=>{col=w[0]==='^'?'#ffd84a':w[0]==='~'?'#ff5a8a':'#ffffff';ctx.lineWidth=size*0.22;ctx.strokeStyle='#000';ctx.strokeText(cl[j],x,0);ctx.shadowColor='rgba(0,0,0,0.5)';ctx.shadowBlur=12;ctx.shadowOffsetY=5;ctx.fillStyle=col;ctx.fillText(cl[j],x,0);ctx.shadowColor='transparent';x+=wd[j]+sp});ctx.restore();return}}
function roundBar(t){if(t<EV.r1||t>=EV.never-0.3)return;const n=t<EV.r2?1:t<EV.r3?2:t<EV.r4?3:t<EV.r5?4:5;const a=clamp((EV.never-0.3-t)/0.3,0,1)*seg(t,EV.r1,EV.r1+0.3);
  ctx.save();ctx.globalAlpha=a;const w=880,x0=W/2-w/2,y=225;ctx.fillStyle='rgba(8,10,30,0.85)';rrect(x0,y-46,w,92,46);ctx.fill();ctx.strokeStyle='rgba(90,240,255,0.7)';ctx.lineWidth=3;rrect(x0,y-46,w,92,46);ctx.stroke();
  const lit=t>=EV.back;for(let i=0;i<5;i++){const on=i<n;ctx.fillStyle=lit?'#7dff9a':on?'#5af0ff':'rgba(255,255,255,0.15)';rrect(x0+460+i*80,y-16,60,32,16);ctx.fill()}
  ctx.font='900 38px Inter, "Noto Color Emoji"';ctx.fillStyle='#fff';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(lit?'🧊 ICE: BACK ✅':`🧊 ICE: GONE · ${n}/5`,x0+32,y+2);ctx.restore();
  for(const[i,t0]of[[1,EV.r1],[2,EV.r2],[3,EV.r3],[4,EV.r4],[5,EV.r5]]){const k=t-t0-0.05;if(k<0||k>1.0)continue;const p=popS(k);ctx.save();ctx.globalAlpha=clamp((1.0-k)/0.25,0,1);ctx.translate(W/2,430);ctx.scale(p,p);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 120px Inter';ctx.lineWidth=24;ctx.lineJoin='round';ctx.strokeStyle='#000';ctx.strokeText('SECOND '+i,0,0);ctx.fillStyle=i===5?'#ffd84a':'#5af0ff';ctx.fillText('SECOND '+i,0,0);ctx.restore()}}
// ice shards bursting off the globe (out) or flying back (in)
function iBurst(cm,t,t0,inward){const k=(t-t0)/0.9;if(k<0||k>1)return;const P=pRad([0,0,0],1,cm);if(!P)return;const[c,r]=P;ctx.save();ctx.globalCompositeOperation='screen';
  const e=inward?1-easeOut(k):easeOut(k);const al=inward?Math.sin(k*Math.PI):1-k;
  ctx.strokeStyle=`rgba(220,245,255,${0.8*al})`;ctx.lineWidth=10*(1-k)+2;ctx.beginPath();ctx.arc(c[0],c[1],r*(1+0.9*e),0,TAU2);ctx.stroke();
  for(let i=0;i<80;i++){const a=hsh(i,11)*TAU2,d=r*(0.95+(0.4+hsh(i,12)*1.1)*e);const x=c[0]+Math.cos(a)*d,y=c[1]+Math.sin(a)*d;glowAt([x,y],10+hsh(i,13)*16,'170,225,255',0.9*al);
    ctx.save();ctx.translate(x,y);ctx.rotate(a+k*3);ctx.fillStyle=`rgba(240,250,255,${al})`;ctx.fillRect(-5,-2,10,4);ctx.restore()}ctx.restore()}
function splashFX(t,p){const k=(t-T_LK-0.5)/1.1;if(k<0||k>1||!p)return;ctx.save();ctx.globalCompositeOperation='screen';const e=easeOut(k);
  ctx.strokeStyle=`rgba(200,235,255,${0.8*(1-k)})`;ctx.lineWidth=8*(1-k)+2;ctx.beginPath();ctx.ellipse(p[0],p[1],60+260*e,18+70*e,0,0,TAU2);ctx.stroke();
  for(let i=0;i<46;i++){const a=-Math.PI*(0.1+0.8*hsh(i,31));const v=180+hsh(i,32)*360;const x=p[0]+Math.cos(a)*v*k*1.2,y=p[1]+Math.sin(a)*v*k*1.6+900*k*k;glowAt([x,y],8+hsh(i,33)*12,'170,220,255',0.9*(1-k));glowAt([x,y],3,'255,255,255',1-k)}ctx.restore()}
function snowFX(t){const gone=t>=T_LK;const a=gone?clamp(1-(t-T_LK)/0.15,0,1):1;if(a<=0)return;ctx.save();for(let i=0;i<90;i++){const x=(hsh(i,1)*W+Math.sin(t*1.2+i)*30)%W;const y=(hsh(i,2)*H+t*(60+hsh(i,3)*90))%H;const r=2+hsh(i,4)*5;ctx.fillStyle=`rgba(255,255,255,${0.75*a})`;ctx.beginPath();ctx.arc(x,y,r,0,TAU2);ctx.fill()}ctx.restore()}
function poofAt(t,t0,p,col,n,spread){const k=(t-t0)/0.7;if(k<0||k>1||!p)return;ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<(n||40);i++){const a=hsh(i,21)*TAU2,d=30+easeOut(k)*((spread||1)*(110+hsh(i,22)*220));glowAt([p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d*0.8],12+hsh(i,23)*18,col||'200,240,255',0.9*(1-k))}ctx.restore()}
function ringPoof(t){const k=(t-T_RING)/1.1;if(k<0||k>1||!RINGM)return;ctx.save();ctx.globalCompositeOperation='screen';const e=easeOut(k);
  for(let i=0;i<170;i++){const r=1.35+0.9*hsh(i,41),a=hsh(i,42)*TAU2;const w=mApply(RINGM,[Math.cos(a)*r*(1+e*0.7),(hsh(i,43)-0.5)*e*0.8,Math.sin(a)*r*(1+e*0.7)]);const p=prj(w);if(!p)continue;glowAt(p,10+hsh(i,44)*14,'210,235,255',0.85*(1-k));glowAt(p,3,'255,255,255',1-k)}ctx.restore()}
// cross-section of Antarctica: ice gone, ocean pours into the basins below sea level
function antPanel(t){const a=seg(t,EV.r3+0.5,EV.r3+0.9)*clamp((EV.r4-0.1-t)/0.25,0,1);if(a<=0)return;const x0=90,y0=1400,w=900,h=400;
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(8,10,30,0.9)';rrect(x0,y0,w,h,30);ctx.fill();ctx.strokeStyle='rgba(90,240,255,0.6)';ctx.lineWidth=3;rrect(x0,y0,w,h,30);ctx.stroke();
  ctx.save();rrect(x0,y0,w,h,30);ctx.clip();const sl=y0+150,bot=y0+h;const X=f=>x0+f*w;
  // ocean on the left
  ctx.fillStyle='#1f6fc0';ctx.fillRect(x0,sl,X(0.2)-x0,bot-sl);
  // flooding basin
  const fk=ease(seg(t,EV.r3+1.6,EV.r4-0.4));const fy=lerp(sl+215,sl+150,fk);if(fk>0){ctx.fillStyle='#1f6fc0';ctx.fillRect(X(0.26),fy,X(0.66)-X(0.26),bot-fy)}
  // waterfall over the lip
  const wk=seg(t,EV.r3+1.2,EV.r3+1.6);if(wk>0){ctx.save();ctx.strokeStyle='#4fb0ff';ctx.lineCap='round';ctx.lineWidth=26;ctx.beginPath();ctx.moveTo(X(0.19),sl+6);ctx.quadraticCurveTo(X(0.27),sl+12,X(0.29),lerp(sl+30,fy,wk));ctx.stroke();
    ctx.strokeStyle='rgba(230,248,255,0.85)';ctx.lineWidth=6;ctx.setLineDash([18,16]);ctx.lineDashOffset=-t*300;ctx.beginPath();ctx.moveTo(X(0.19),sl+6);ctx.quadraticCurveTo(X(0.27),sl+12,X(0.29),lerp(sl+30,fy,wk));ctx.stroke();ctx.restore();
    for(let i=0;i<10;i++){const px=X(0.29)+(hsh(i,5)-0.5)*60,py=fy-8-hsh(i,6)*20*Math.abs(Math.sin(t*6+i));glowAt([px,py],14,'200,240,255',0.6)}}
  // bedrock profile
  ctx.fillStyle='#6e5c4a';ctx.beginPath();ctx.moveTo(x0,bot);ctx.lineTo(x0,sl+120);ctx.lineTo(X(0.12),sl+90);ctx.lineTo(X(0.2),sl+40);ctx.lineTo(X(0.26),sl+70);ctx.lineTo(X(0.34),sl+215);ctx.lineTo(X(0.5),sl+200);ctx.lineTo(X(0.6),sl+150);ctx.lineTo(X(0.68),sl-10);ctx.lineTo(X(0.8),sl-45);ctx.lineTo(X(0.92),sl-30);ctx.lineTo(x0+w,sl-20);ctx.lineTo(x0+w,bot);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(0,0,0,0.18)';for(let i=0;i<30;i++)ctx.fillRect(x0+hsh(i,7)*w,sl+60+hsh(i,8)*(h-200),10+hsh(i,9)*20,4);
  // ghost of the ice sheet
  ctx.setLineDash([10,9]);ctx.strokeStyle='rgba(200,235,255,0.75)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(X(0.2),sl);ctx.quadraticCurveTo(X(0.45),sl-120,X(0.7),sl-112);ctx.lineTo(x0+w,sl-108);ctx.stroke();ctx.setLineDash([]);
  ctx.restore();
  ctx.setLineDash([12,10]);ctx.strokeStyle='rgba(90,240,255,0.85)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x0+20,sl);ctx.lineTo(x0+w-20,sl);ctx.stroke();ctx.setLineDash([]);
  ctx.textBaseline='middle';ctx.font='800 26px Inter, "Noto Color Emoji"';ctx.textAlign='right';ctx.fillStyle='#5af0ff';ctx.fillText('sea level',x0+w-30,sl+22);
  ctx.textAlign='left';ctx.fillStyle='#cfeaff';ctx.fillText('🧊 the ice was here',X(0.42),sl-140);ctx.fillStyle='#fff';ctx.fillText('🌊 ocean',x0+22,sl+40);
  ctx.font='900 30px Inter, "Noto Color Emoji"';ctx.fillStyle='#ffd84a';ctx.textAlign='center';ctx.fillText('🕳️ up to 2.5 km BELOW sea level',X(0.47),bot-32);ctx.restore()}
function overlays(t){ctx.setTransform(1,0,0,1,0,0);const tt=t>=EV.loop?t-EV.loop:t;const S=scn(tt);const cm=camAt(tt);
  for(const e of EARTHS)atmoA(e,cm);
  if(S==='hook')iBurst(cm,tt,EV.gone,false);if(S==='idea')iBurst(cm,tt,EV.vanish,false);if(S==='back')iBurst(cm,tt,EV.back-0.3,true);
  if(S==='r1'){snowFX(tt);splashFX(tt,prj([SK_P[0]+skaterX(tt),0.05,SK_P[2]]));poofAt(tt,T_LK,prj([SNM_P[0],1.3,SNM_P[2]]));poofAt(tt,T_LK,prj([0,0.1,1]),'220,245,255',60,2.2)}
  if(S==='r2'||S==='r3'){const p=prj([0,-1.0,0]);if(p){const a=S==='r2'?seg(tt,EV.r2+0.3,EV.r2+0.7):seg(tt,EV.r3+0.2,EV.r3+0.6)*clamp((EV.r3+3-tt)/0.3,0,1);pin(p,tt<T_ANT?'170,225,255':'255,90,138',a);
    if(S==='r2')tag(tt<T_ANT?'🧊 Antarctica':'🪨 bare rock',[p[0],p[1]-80],tt<T_ANT?'#cfeaff':'#ff5a8a',a)}
    if(S==='r2')poofAt(tt,T_ANT,p,'220,245,255',70,1.8)}
  if(S==='r4')ringPoof(tt);
  if(S==='r5')poofAt(tt,T_CUBE,prj([0,1.1,0]),'220,245,255',30,0.6);
  if(S==='day'){const rp=RINGM?prj(mApply(RINGM,[-2.1,0,0.6])):null;const a=seg(tt,EV.day+1.4,EV.day+1.8);if(rp)tag('🪐 rings ≈ 15 quadrillion t',[Math.max(rp[0],250),rp[1]+70],'#ffd84a',a);
    const ep=prj([2.0,1.1,1.5]);const b=seg(tt,EV.day+4.4,EV.day+4.8);if(ep)tag('🧊 Antarctica',[ep[0],ep[1]+105],'#5af0ff',b)}
  {const vg=ctx.createRadialGradient(W/2,H*0.46,H*0.28,W/2,H*0.5,H*0.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.42)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H)}
  if(S==='hook'){const a=clamp((EV.idea-0.1-tt)/0.3,0,1);ctx.save();ctx.globalAlpha=a;const p=tt<0.3?0.7+0.3*easeOut(tt/0.3):1;ctx.translate(W/2,300);ctx.scale(p,p);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    const L=(s,y,sz,col)=>{ctx.font=`900 ${fitS(s,980,sz)}px Inter, "Noto Color Emoji"`;ctx.lineWidth=sz*0.2;ctx.strokeStyle='rgba(0,0,0,0.9)';ctx.strokeText(s,0,y);ctx.fillStyle=col;ctx.fillText(s,0,y)};L('What if ICE 🧊',-90,100,'#ffffff');L('DISAPPEARED',22,130,'#5af0ff');L('for 5 seconds?',128,86,'#ffffff');ctx.restore()}
  bigTitle([['What if it',-90,100,'#ffffff'],['NEVER',25,150,'#ff5a8a'],['came back? 😳',150,96,'#ffffff']],EV.never,EV.never+1.6,tt,H*0.25);
  const card=(a,b,l,v,c)=>{if(tt>=a&&tt<b)statCard(l,v,c,Math.min(tt-a,(b-tt)*4),430)};
  card(3.6,5.0,'GLACIERS + ICE SHEETS COVER','≈ 10% OF ALL LAND 🏔️','#5af0ff');card(5.0,6.4,'THE ICE SHEETS HOLD','> 68% OF EARTH\'S FRESH WATER','#5af0ff');card(6.4,EV.vanish,'EVERY SNOWFLAKE IS','A TINY ICE CRYSTAL ❄️','#ffd84a');
  card(12.8,14.2,'WATER UNDER LAKE ICE','≈ 0–4 °C 🥶','#ff5a8a');card(14.2,EV.r2,'SNOW = ICE CRYSTALS','SO IT VANISHES TOO ❄️','#ffd84a');
  card(18.0,18.6,'ANTARCTIC ICE SHEET','≈ 26.6 MILLION KM³ 🧊','#5af0ff');card(19.8,21.4,'AVERAGE ≈ 2.2 KM THICK','THICKEST ≈ 4.8 KM 😳','#ffd84a');card(22.6,EV.r3,'BYRD SUBGLACIAL BASIN','2,538 M BELOW SEA LEVEL 🕳️','#ff5a8a');
  card(25.0,27.4,'MUCH OF WEST ANTARCTICA\'S ROCK','LIES BELOW SEA LEVEL 🌊','#5af0ff');card(27.4,EV.r4,'IN 5 SECONDS, FALLING WATER','DROPS ≈ 122 M ⬇️','#ffd84a');
  card(32.0,33.2,'SATURN\'S MAIN RINGS','≈ 280,000 KM ACROSS 🪐','#ffd84a');card(34.6,EV.r5,'RINGS = 99.9% PURE','WATER ICE 🧊','#5af0ff');
  card(39.0,EV.back,'FLOATING ICE SITS','≈ 90% BELOW THE SURFACE 🧊','#5af0ff');
  card(42.3,EV.never,'THE ICE REAPPEARS…','AROUND HIS LEGS 😳','#ff5a8a');
  card(45.2,48.2,'NO MELTING = NO +58 M SEAS','THE OCEAN FILLS THE HOLES 🌊','#5af0ff');card(48.2,49.8,'FRESH SNOW REFLECTS','UP TO ≈ 90% OF SUNLIGHT ☀️','#ffd84a');
  card(53.0,54.8,'SATURN\'S RINGS','≈ 15 QUADRILLION TONNES 🪐','#ffd84a');card(54.8,EV.endc,'ANTARCTICA\'S ICE','≈ 24 QUADRILLION TONNES 🧊','#5af0ff');
  roundBar(tt);
  if(S==='r3')antPanel(tt);
  if(S==='never'&&tt>EV.never+6.2){const ic=[['☃️',-300],['⛸️',-100],['🐧',100],['🏂',300]];ic.forEach(([e,dx],i)=>{const k=tt-EV.never-6.3-i*0.2;if(k<0)return;emojiAt(e,W/2+dx,560,110*popS(k),1);if(k>0.35)emojiAt('❌',W/2+dx+40,600,64*popS(k-0.35),1)})}
  if(tt<EV.endc)caption(tt);
  const flash=(t0,a,d,col)=>{const k=tt-t0;if(k>=0&&k<d){ctx.fillStyle=`rgba(${col||'255,255,255'},${a*(1-k/d)})`;ctx.fillRect(0,0,W,H)}};
  flash(EV.gone,0.55,0.35,'200,240,255');flash(EV.idea,0.4,0.3);flash(EV.vanish,0.5,0.3,'200,240,255');flash(EV.r1,0.5,0.3);flash(T_LK,0.5,0.3,'220,245,255');flash(EV.r2,0.4,0.3);flash(T_ANT,0.45,0.3,'220,245,255');flash(EV.r3,0.4,0.3);
  flash(EV.r4,0.4,0.3);flash(T_RING,0.45,0.3,'220,245,255');flash(EV.r5,0.4,0.3);flash(T_CUBE,0.3,0.25,'220,245,255');flash(EV.back+0.15,0.75,0.5,'200,240,255');flash(EV.never,0.5,0.3,'0,0,0');flash(EV.day,0.5,0.3);flash(EV.endc,0.5,0.3);
  drawEnd(tt);
  {const k=EV.loop-t;if(k>0&&k<0.25){ctx.fillStyle=`rgba(255,255,255,${0.5*(1-k/0.25)})`;ctx.fillRect(0,0,W,H)}}}
function drawEnd(t){const k=ease((t-EV.endc)/0.5)*clamp((EV.loop-t)/0.25,0,1);if(k<=0)return;{const gg=ctx.createLinearGradient(0,0,0,H);gg.addColorStop(0,`rgba(4,4,20,${0.75*k})`);gg.addColorStop(0.4,`rgba(4,4,20,${0.45*k})`);gg.addColorStop(0.6,'rgba(4,4,20,0)');ctx.fillStyle=gg;ctx.fillRect(0,0,W,H)}
  const p=popS(t-EV.endc);ctx.save();ctx.globalAlpha=k;ctx.translate(W/2,330);ctx.scale(p,p);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';const L=(s,y,sz,col)=>{ctx.font=`900 ${fitS(s,980,sz)}px Inter, "Noto Color Emoji"`;ctx.lineWidth=sz*0.2;ctx.strokeStyle='rgba(0,0,0,0.9)';ctx.strokeText(s,0,y);ctx.fillStyle=col;ctx.fillText(s,0,y)};
  L('5 seconds without ice…',-70,84,'#ffffff');L('what would YOU miss first? 🧊',45,88,'#5af0ff');L('👇 comment',150,70,'#ffd84a');ctx.restore();
  ctx.save();ctx.globalAlpha=k*clamp((t-EV.endc-0.7)*3,0,1);ctx.textAlign='center';ctx.lineJoin='round';ctx.font='900 54px Inter, "Noto Color Emoji"';ctx.lineWidth=10;ctx.strokeStyle='#000';ctx.strokeText('Follow for more WHAT IFs 🔔',W/2,1560);ctx.fillStyle='#fff';ctx.fillText('Follow for more WHAT IFs 🔔',W/2,1560);ctx.restore()}
