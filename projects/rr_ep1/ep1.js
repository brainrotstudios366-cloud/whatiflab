// ===== Rendered Reality · Episode 1 · "Into the Sun" (Parker Solar Probe) =====
for(const n of['SUN','SPACE','EARTH','NEB','LAUNCH'])PROG[n]=mkProg(eval('FS_'+n),n);
const VO=571.5,DUR=592;
// ---------- helpers ----------
const sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul3=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],norm3=a=>{const l=Math.hypot(...a);return[a[0]/l,a[1]/l,a[2]/l]};
function fromPos(x,y,z){const d=Math.hypot(x,y,z);return[d,Math.asin(y/d),Math.atan2(x,-z)]}
function camPos(d,p,y){return[d*Math.sin(y)*Math.cos(p),d*Math.sin(p),-d*Math.cos(y)*Math.cos(p)]}
const L3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
function sunCam(ro,tgt,fl){const[d,p,y]=fromPos(...ro);return[[d,p,y,fl],tgt]}
// SUN shot: ro, tgt, focal, probe pos, probe size, opts
function SUN(t,ro,tgt,fl,o={}){const[Q]=sunCam(ro,tgt,fl);const P=o.P||[0,0,0];
  shade('SUN',o.tt!=null?o.tt:t,[o.cor!=null?o.cor:1,o.prom!=null?o.prom:1,o.wind||0,o.shell||0],Q,[...tgt,o.det!=null?o.det:.6],[...P,o.ps||.03],[o.roll||.4,o.glow!=null?o.glow:.8,o.P?1:0,o.ex||1])}
const PERI=[0,0,-9.76];// perihelion position (6.1 million km above surface = 9.76 solar radii from centre)
// ---------- event times (from Puck word timings) ----------
const E={inside:3.7,nasa:9.6,today:17.8,everyKm:21.4,fromEarth:24.7,go:27.9,aug:29.0,delta:34.4,watch:40.3,surprise:49.0,nasaSays:55.2,why:61.5,v108:65.6,fall:71.2,shed:75.1,norocket:79.7,brakes:83.2,
 venus:86.5,each:94.1,along:98.1,ring:104.5,ghost:108.7,merc:111.5,k24:118.3,away:125.8,stream:129.3,flip:135.5,whip:140.3,snap:144.4,sb:147.1,every:149.7,hold:151.0,
 apr:156.7,m13:158.8,alf:165.2,outside:167.6,insideIt:171.8,atmo:176.4,first:177.4,touched:180.0,bound:181.6,wrinkled:185.2,dust:187.8,deeper:192.0,pseudo:198.6,calm:200.3,eye:205.8,
 xmas:210.2,m61:215.9,closer:219.7,picture:223.2,moving:230.7,london:239.6,sun475:243.1,nobody:248.0,radio:249.2,flies:253.9,sensors:255.7,shade:260.5,silence:265.3,beacon:273.5,alive:275.0,
 wait:277.2,readout:278.4,puddle:283.2,because:284.0,tempIs:287.3,heatIs:289.8,thin:293.0,blazing:295.4,oven:300.5,tray:303.8,channel:305.5,subscribe:310.8,shieldLook:313.1,
 heats:314.9,sandwich:319.9,built:326.9,thousand:333.1,thirty:335.2,room:337.4,mystery:340.7,surface:345.2,corona:349.8,campfire:355.1,nobodyK:358.7,suspects:364.1,waves:366.4,nano:375.7,both:385.7,person:387.1,
 remember:390.6,patches:393.4,funnels:398.0,supergr:402.3,w29:405.5,y2023:410.8,y2024:422.4,windEarth:431.3,aurora:433.5,puzzle:439.4,pictures:443.3,wispr:448.4,sheet:453.8,cme:458.1,
 parker:463.9,y1950:465.8,nonsense:476.5,editor:478.4,four:483.2,real:489.3,sixty:491.0,died:496.5,still:499.5,dec1:501.4,ext:510.0,found:517.3,n3:520.8,n2:528.1,n1:540.5,proof:554.6,next:558.8,moon:564.6,dis:565.6,spoiler:568.0,end:571.5};
// ---------- readout state ----------
const WP=[[148.9e6,1.0],[107.5e6,1.9],[57.2e6,6.7],[24.0e6,36],[13.0e6,119],[10.5e6,178],[6.1e6,475]];
function cnt(t,t0,t1,a,b){return lerp(a,b,ease(seg(t,t0,t1)))}
function RO(t){const T=COL;let dist,sun,temp=[],dc=null,a=1;
  const pl=(l,v,c,k)=>temp.push([l,v,c,k]);
  if(t<E.today){dist=6.1e6;sun=475;pl('OUTSIDE','≈1,000,000 °C',T.coral,seg(t,2.2,2.6));pl('INSIDE','≈30 °C',T.mint,seg(t,4.4,4.8));}
  else if(t<E.venus){dist=cnt(t,E.everyKm,E.fromEarth+1.5,6.1e6,148.9e6);sun=t<E.fromEarth+1.5?lerp(475,1,ease(seg(t,E.everyKm,E.fromEarth+1.5))):1.0;dc=t<E.fromEarth+1.6&&t>E.everyKm?T.amber:null}
  else if(t<E.merc){dist=cnt(t,E.venus+1,E.venus+6,148.9e6,107.5e6);sun=cnt(t,E.venus+1,E.venus+6,1,1.9)}
  else if(t<E.k24){dist=cnt(t,E.merc,E.merc+3,107.5e6,57.2e6);sun=cnt(t,E.merc,E.merc+3.5,1.9,6.7);dc=t<E.merc+3.5?T.amber:null}
  else if(t<E.apr){dist=cnt(t,E.k24,E.k24+1.8,57.2e6,24.0e6);sun=cnt(t,E.k24,E.k24+2,6.7,36)}
  else if(t<E.deeper){dist=cnt(t,E.m13,E.m13+2.2,24.0e6,13.0e6);sun=cnt(t,E.m13,E.m13+2.4,36,119);if(t>E.atmo)pl("SUN'S ATMOSPHERE",'>500,000 °C',T.coral,seg(t,E.atmo,E.atmo+.15))}
  else if(t<E.xmas){dist=cnt(t,E.deeper+1.4,E.deeper+3.6,13.0e6,10.5e6);sun=cnt(t,E.deeper+1.4,E.deeper+3.6,119,178);pl('PLASMA','>500,000 °C',T.coral)}
  else{dist=cnt(t,E.m61-.8,E.m61+1.6,10.5e6,6.1e6);sun=cnt(t,E.m61-.8,E.m61+1.8,178,475);dc=t>E.m61-.8&&t<E.m61+1.8?T.amber:null;
    pl('PLASMA',t<E.m61?'>500,000 °C':'≈1,000,000 °C',T.coral);
    if(t>E.thousand&&t<E.mystery){pl('SHIELD','≈1,000 °C',T.amber,seg(t,E.thousand,E.thousand+.3));pl('INSIDE','≈30 °C',T.mint,seg(t,E.thirty,E.thirty+.3))}
    if(t>E.n1){temp=[];pl('PLASMA','≈1,000,000 °C',T.coral);pl('SHIELD','≈1,000 °C',T.amber,seg(t,E.n1+4,E.n1+4.4));pl('INSIDE','≈30 °C',T.mint,seg(t,E.n1+6.9,E.n1+7.3))}}
  return{dist,sun,temp,distCol:dc,a};}
// which scenes show the readout
const RO_ON=[[0,28.6],[86.5,118.3+3],[118.3+3,223],[230.7,265],[277.2,284],[305.5,364],[540.5,558]];
function roA(t){let a=0;for(const[x,y]of RO_ON)a=Math.max(a,fa(t,x,y,.4,.4));return a}
// ---------- 2D drawing helpers for diagrams ----------
function dot(x,y,r,col,a=1){ctx.save();ctx.globalAlpha=a;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore()}
function ring(x,y,rx,ry,col,a,lw=2,dash){ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.lineWidth=lw;if(dash)ctx.setLineDash(dash);ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.stroke();ctx.restore()}
function arrow(x0,y0,x1,y1,col,a,lw=5){const an=Math.atan2(y1-y0,x1-x0);ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=lw;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1-Math.cos(an)*lw*2,y1-Math.sin(an)*lw*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-Math.cos(an-.45)*lw*4,y1-Math.sin(an-.45)*lw*4);ctx.lineTo(x1-Math.cos(an+.45)*lw*4,y1-Math.sin(an+.45)*lw*4);ctx.fill();ctx.restore()}
function sunDot(x,y,r,a=1){glowAt(x,y,r*6,'255,170,80',.35*a);glowAt(x,y,r*2.2,'255,200,120',.8*a);dot(x,y,r,'#fff3d6',a)}
function planet(x,y,r,c1,c2,a=1,lx=-1){ctx.save();ctx.globalAlpha=a;const g=ctx.createRadialGradient(x+lx*r*.35,y-r*.2,r*.1,x,y,r);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore()}
function label(s,x,y,col,a,align='center'){txt(s,x,y,22,700,col||'rgba(238,246,255,0.8)',a,align,5)}
// Parker orbit sequence: perihelion (solar radii from centre) -> semi-major approx in AU (aphelion ~ Venus orbit 0.72 AU)
const ORB=[35.7,35.7,35.7,27.8,27.8,20.3,20.3,15.9,15.9,13.3,13.3,9.86];
// top-down solar-system map; sc = px per AU
function orbitMap(t,cx,cy,sc,opt={}){const a=opt.a!=null?opt.a:1;
  const OR=[[.387,'MERCURY','#a9a39b'],[.723,'VENUS','#e8cf92'],[1,'EARTH','#5aa0ff'],[1.524,'MARS','#d9694a']];
  for(const[r,n,c]of OR){if(opt.only&&!opt.only.includes(n))continue;ring(cx,cy,r*sc,r*sc,'rgba(160,200,255,0.35)',a,1.5);const an=(opt.ang&&opt.ang[n])!=null?opt.ang[n]:({MERCURY:2.3,VENUS:-.6,EARTH:.9,MARS:3.6})[n];const px=cx+Math.cos(an)*r*sc,py=cy+Math.sin(an)*r*sc;
    planet(px,py,n==='EARTH'?14:n==='VENUS'?13:n==='MARS'?10:8,'#fff',c,a);if(!opt.nolabels)label(n,px,py+26,null,a*.8)}
  sunDot(cx,cy,opt.sunR||10,a)}
// ellipse of Parker orbit i (perihelion rp in solar radii, aphelion ~0.73 AU), focus at sun; angle rot
function parkerOrbit(cx,cy,sc,rp,col,a,lw=2,frac=1){const rpA=rp*0.00465,ra=0.73;const A=(rpA+ra)/2,c=A-rpA,B=Math.sqrt(A*A-c*c);ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();
  for(let i=0;i<=120*frac;i++){const th=i/120*Math.PI*2;const x=-c+A*Math.cos(th),y=B*Math.sin(th);const X=cx-x*sc*Math.cos(.5)-y*sc*Math.sin(.5),Y=cy-x*sc*Math.sin(.5)*(-1)*0-(-x*sc*Math.sin(.5)+y*sc*Math.cos(.5));if(i)ctx.lineTo(X,Y);else ctx.moveTo(X,Y)}ctx.stroke();ctx.restore()}
// particles (deterministic)
function stream(t,n,seed,f){for(let i=0;i<n;i++)f(hsh(i,seed),hsh(i,seed+1),hsh(i,seed+2),i)}
// ---------- scenes ----------
function drawScene(t){
  // ===== COLD OPEN =====
  if(t<E.nasa){const k=ease(seg(t,0,E.nasa));const ro=[PERI[0]+lerp(.16,.12,k),lerp(.0,.03,k),PERI[2]-lerp(.62,.56,k)];
    SUN(t,ro,[lerp(-.6,-.3,k),lerp(.75,.6,k),0],4.0,{P:PERI,ps:.028,wind:.7,glow:.9,roll:.3});return}
  if(t<E.today){const k=ease(seg(t,E.nasa,E.today));const ro=[PERI[0]+lerp(.34,.26,k),lerp(.06,.02,k),PERI[2]-lerp(.62,.5,k)];const dp=norm3(sub3(PERI,ro)),ds=norm3(sub3([0,0,0],ro));const T=add3(ro,mul3(norm3(add3(mul3(dp,.58),mul3(ds,.42))),5));
    SUN(t,ro,T,3.0,{P:PERI,ps:.045,wind:.6,glow:.8,roll:.25+k*.15});return}
  if(t<E.fromEarth){const k=ease(seg(t,E.today,E.fromEarth));const d=lerp(10.2,120,k);SUN(t,[0,d*.12,-d],[0,0,0],lerp(2.6,1.8,k),{P:k<.05?PERI:null,ps:.045,wind:.3*(1-k)});return}
  if(t<E.aug){const k=seg(t,E.fromEarth,E.aug);shade('EARTH',t,[.0,0,t*.05,0],[lerp(3.6,3.0,ease(k)),.25,-.6,.0],[-.6,.3,-.75,0]);return}
  // ===== CH1 launch =====
  if(t<E.surprise){const k=seg(t,E.aug,E.surprise);const alt=ease(seg(t,E.delta-.5,E.surprise+1));const B=t<E.delta?.05:Math.min(1,seg(t,E.delta-.2,E.delta+.6));
    if(t<E.watch)shade('LAUNCH',t,[alt*.35,B,lerp(.05,.32,alt),.5],[1.4,-4,0,0]);else shade('LAUNCH',t,[.25+alt*.5,B,.38,.55],[2.5,8,0,0]);return}
  // ===== 55x Mars: top-down map =====
  if(t<E.why){shade('NEB',t,[.45,.2,0,0]);const a=fa(t,E.surprise,E.why+.2,.5,.01);orbitMap(t,W/2-300,H/2+30,270,{a,sunR:14});
    const k=seg(t,E.nasaSays,E.nasaSays+2.5);if(k>0){const bx=W/2+260,by=H/2+200;txt('ENERGY NEEDED TO REACH',bx,by-300,22,700,COL.cyan,k,'left',5);
      ctx.save();ctx.globalAlpha=k;ctx.fillStyle=COL.cyan;ctx.fillRect(bx,by-220,14,60);ctx.restore();txt('MARS  ×1',bx+30,by-190,30,700,COL.ice,k);
      const bl=Math.min(1,easeOut(seg(t,E.nasaSays+.6,E.nasaSays+3)))*55*14;ctx.save();ctx.globalAlpha=k;const g=ctx.createLinearGradient(bx,0,bx+bl,0);g.addColorStop(0,COL.amber);g.addColorStop(1,'#ff9a3c');ctx.fillStyle=g;ctx.fillRect(bx,by-110,Math.min(bl,W-bx-40),60);ctx.restore();
      txt('SUN  ×55',bx,by-10,44,800,COL.amber,k)}
    return}
  // ===== sideways speed =====
  if(t<E.norocket+2.4){shade('NEB',t,[.45,.2,0,0]);const cx=W/2-420,cy=H/2+160,sc=520;sunDot(cx,cy,12);ring(cx,cy,sc,sc,'rgba(160,200,255,0.35)',1,1.5);
    const ang=-.55+.05*(t-E.why);const ex=cx+Math.cos(ang)*sc,ey=cy+Math.sin(ang)*sc;planet(ex,ey,14,'#fff','#4a8cff');label('EARTH',ex+40,ey+34,null,1,'left');
    const tx=-Math.sin(ang),ty=Math.cos(ang);const k1=fa(t,E.v108-.5,E.norocket+2.4);arrow(ex,ey,ex-tx*300,ey-ty*300,COL.cyan,k1,6);if(k1>0)txt('≈108,000 km/h',ex-tx*300+20,ey-ty*300-34,30,700,COL.cyan,k1,'left');
    const kf=seg(t,E.fall,E.fall+6);if(kf>0){const sh=1-.79*ease(kf);// probe keeps 21% of sideways speed
      // ghost path without braking
      ctx.save();ctx.globalAlpha=.35*kf;ctx.strokeStyle='#fff';ctx.setLineDash([8,10]);ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,sc-6,ang,ang-1.2,true);ctx.stroke();ctx.restore();
      ctx.save();ctx.globalAlpha=kf;ctx.strokeStyle=COL.amber;ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=60;i++){const u=i/60*ease(kf);const a2=ang-u*1.9;const r=sc*(1-.8*u*u*(1.2-sh*.2));const X=cx+Math.cos(a2)*r,Y=cy+Math.sin(a2)*r;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}ctx.stroke();ctx.restore();
      arrow(ex+20,ey+20,ex+20-tx*300*sh,ey+20-ty*300*sh,COL.amber,kf,6)}
    card(t,E.v108,E.shed-.1,"EARTH'S SPEED AROUND THE SUN",'≈108,000 km/h','NASA');card(t,E.shed,E.norocket+2.4,'SIDEWAYS SPEED TO LOSE','_≈85,000 km/h_','NASA');
    hero(t,E.brakes-.2,E.norocket+6.8,'Borrow the brakes from a *planet*.');return}
  if(t<E.venus){const k=ease(seg(t,E.norocket+2.4,E.venus+.2));shade('SPACE',t,[-.55,.35,-.75,.004],[0,0,-lerp(40,9,k),1.6],[0,0,0,1],[0,0,0,1.5],[0,0,0,1]);return}
  // ===== CH2 Venus =====
  if(t<E.along){const k=seg(t,E.venus,E.along);const pz=lerp(-3.2,-2.4,k);shade('SPACE',t,[-.6,.35,-.7,.004],[-.6+k*.5,.25,pz-1.1,1.7],[.2,0,pz,1],[.9,-.2,2.2,1.6],[0,.03,.0,1]);
    // flyby counter inset: shrinking ellipses
    const a=fa(t,E.venus+2.8,E.along,.4,.4);if(a>0){const cx=W-330,cy=H/2+40;glass(cx-230,cy-230,460,470,a*.9);const n=Math.min(7,1+Math.floor((t-E.venus-3)/1.2));sunDot(cx,cy,5,a);ring(cx,cy,.723*260,.723*260,'rgba(232,207,146,0.5)',a,1.5);
      for(let i=0;i<n;i++){const rp=[35.7,35.7,27.8,20.3,15.9,13.3,9.86][i];parkerOrbit(cx,cy,260,rp,i===n-1?COL.amber:'rgba(127,227,255,0.5)',a,i===n-1?3:1.5)}
      txt('FLYBY '+n+' / 7',cx,cy+200,26,800,COL.amber,a,'center',4)}
    return}
  if(t<E.merc){// dust ring around the Sun along Venus's orbit (3/4 view), grayscale WISPR-like
    shade('SPACE',t,[0,0,1,.0015],[0,0,-5,1.6],[0,0,0,0],[0,0,0,1],[0,0,0,.6]);const a=fa(t,E.along,E.merc+.3,.5,.3);const cx=W/2,cy=H/2+30;const k=ease(seg(t,E.along,E.merc));const rx=lerp(900,620,k),ry=lerp(120,230,k);
    stream(t,1400,11,(u,v,w,i)=>{const an=u*6.283+t*.01;const rr=1+(v-.5)*.09+(w-.5)*.05;const x=cx+Math.cos(an)*rx*rr,y=cy+Math.sin(an)*ry*rr;const s=.6+w*1.6;dot(x,y,s,'rgba(235,225,205,1)',a*(.25+.5*v)*fa(t,E.ring-.8,E.merc+.3,1.2,.3))});
    glowAt(cx,cy,60,'255,220,170',a);dot(cx,cy,9,'#fff8e8',a);planet(cx+Math.cos(1.1+t*.01)*rx,cy+Math.sin(1.1+t*.01)*ry,9,'#fff','#d9c28a',a);
    card(t,E.ring+.5,E.merc,'DISCOVERED',"Venus's dust ring",'NASA',{sub:'first complete view of the ring'});return}
  if(t<E.k24){const k=ease(seg(t,E.merc,E.k24));shade('SPACE',t,[0,.05,1,lerp(.012,.02,k)],[0,0,0,1.6],[0,.05,1,0],[lerp(1.6,1.3,k),-.35,lerp(1.5,1.7,k),.3],[0,0,0,1]);return}
  // ===== CH3 solar wind + switchbacks =====
  if(t<E.hold+3){const k=seg(t,E.k24,E.hold+3);SUN(t,[0,2.5,-lerp(36,30,k)],[lerp(1.2,1.6,k),0,0],7.0,{wind:.9,prom:.8});
    if(t>E.flip){// switchback field line overlay
      const a=fa(t,E.flip,E.hold+3,.6,.4);const sx=W/2+60,sy=H/2;ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=COL.cyan;ctx.lineWidth=3.5;ctx.shadowColor=COL.cyan;ctx.shadowBlur=14;ctx.beginPath();
      const frz=t>E.hold;const tt=frz?E.hold:t;for(let i=0;i<=300;i++){const x=sx+i*4.3;let y=sy-i*.35;let dx=0;for(let j=0;j<3;j++){const c=((tt-E.flip)*260+j*430)%1400;const d=x-sx-c;const w=Math.exp(-d*d/2200);dx+=-Math.sin(d/28)*w*60;y+=-Math.cos(d/28)*w*55*0;y+=Math.sin(d/18)*w*48}
        i?ctx.lineTo(x+dx,y):ctx.moveTo(x+dx,y)}ctx.stroke();ctx.restore()}
    card(t,E.stream+.2,E.flip,'SOLAR WIND','>1 million km/h','NASA');hero(t,E.sb,E.hold+.2,'*Switchbacks.*');card(t,E.whip,E.sb,'FIELD FLIPS LAST','seconds to minutes','NASA');
    return}
  // ===== CH4 Alfvén surface =====
  if(t<E.first){const k=seg(t,E.apr,E.first);const d=lerp(34,17.5,ease(seg(t,E.apr+3,E.atmo+.6)));const P=[0,.5,-(d-1.2)];
    SUN(t,[.9,1.2,-d],[0,0,0],1.7,{shell:1,wind:.5,ps:.05});
    const m=seg(t,E.atmo-4,E.atmo);if(m>0&&t<E.atmo+.2){ctx.save();ctx.globalCompositeOperation='lighter';for(let j=0;j<18;j++){const ph=j/18;ctx.globalAlpha=Math.min(1,m*.9)*(1-Math.abs(ph-.5));const hue=190+ph*120;ctx.strokeStyle=`hsl(${hue},90%,70%)`;ctx.lineWidth=2;ctx.beginPath();
      for(let i=0;i<=96;i++){const x=i*20;const y=H*ph+Math.sin(i*.18+t*1.5+j)*40*m+Math.sin(i*.05-t+j*2)*80;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}ctx.restore();glowAt(W/2,H/2,W*.6*m,'127,227,255',.18*m*m)}
    return}
  if(t<E.deeper){const k=ease(seg(t,E.first,E.deeper));SUN(t,camPos(lerp(22,70,k),lerp(.1,.45,k),lerp(.2,.9,k)),[0,0,0],1.7,{shell:1,wind:.2});
    // probe path threading through a spike
    const a=fa(t,E.bound,E.deeper,.6,.4);if(a>0){ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=COL.amber;ctx.lineWidth=3;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(W*.1,H*.2);ctx.quadraticCurveTo(W*.42,H*.4,W/2+20,H/2+60);ctx.stroke();ctx.restore();label('PARKER · 28 APR 2021',W*.34,H*.27,COL.amber,a,'left')}
    hero(t,E.touched-.3,E.bound,'It *touched* the Sun.');card(t,E.bound,E.deeper,'FIRST ENTRY INTO THE CORONA','28 Apr 2021','NASA / APL');return}
  if(t<E.xmas){const k=seg(t,E.deeper,E.xmas);const calm=ease(seg(t,E.calm-1,E.calm+1.5));const tt=E.deeper+(t-E.deeper)*(1-.75*calm);
    SUN(tt,[lerp(9,7.5,k),2.2,-lerp(8.5,7.5,k)],[lerp(-3,-2,k),3.2,-2],1.6,{wind:.9*(1-.7*calm),cor:1.3,tt:tt});lower(t,E.pseudo,E.xmas-.3,'STRUCTURE','Pseudostreamer');
    hero(t,E.eye,E.xmas,'Like the *eye of a storm*.');return}
  // ===== CH5 closest pass =====
  if(t<E.picture){const k=seg(t,E.xmas,E.picture);const P=[lerp(-.35,0,ease(k)),lerp(.2,0,ease(k)),PERI[2]];const ro=[P[0]+.35,P[1]+.12,P[2]-.5];const dp=norm3(sub3(P,ro)),ds=norm3(sub3([-.5,.3,0],ro));const T=add3(ro,mul3(norm3(add3(mul3(dp,.6),mul3(ds,.4))),5));SUN(t,ro,T,3.0,{P,ps:.045,wind:.8,glow:1});return}
  if(t<E.moving){shade('NEB',t,[.45,.2,0,0]);const a=fa(t,E.picture,E.moving+.2,.4,.01);const x0=260,x1=W-260,y=H/2+40;
    glass(x0-60,y-120,x1-x0+120,240,a*.8);ctx.save();ctx.globalAlpha=a;for(let i=0;i<=10;i++){const x=lerp(x0,x1,i/10);ctx.fillStyle='rgba(127,227,255,0.35)';ctx.fillRect(x-1,y-30,2,60)}ctx.fillStyle='rgba(127,227,255,0.6)';ctx.fillRect(x0,y-2,x1-x0,4);ctx.restore();
    planet(x0,y,16,'#fff','#4a8cff',a);sunDot(x1,y,20,a);label('EARTH',x0,y+62,null,a);label('SUN',x1,y+62,null,a);label('0 m',x0,y-60,null,a*.7);label('100 m',x1,y-60,null,a*.7);
    const m=ease(seg(t,E.picture+2,E.picture+5.5))*96;const px=lerp(x0,x1,m/100);dot(px,y,8,COL.amber,a);glowAt(px,y,40,'255,216,74',.6*a);
    if(m>95.5){txt('4 m from the finish',px-30,y-84,36,800,COL.amber,a,'right');ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=COL.amber;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px,y+34);ctx.lineTo(x1,y+34);ctx.stroke();ctx.restore()}
    caps(t,E.picture+.3,E.moving,'IF EARTH → SUN WERE A 100 m TRACK',W/2,y-190,COL.cyan);sub(t,E.picture+5.5,E.moving,'our calc: 6.1 / 148.9 million km ≈ 4 %',y+190,26);return}
  if(t<E.sun475){const k=seg(t,E.moving,E.sun475);const P=[lerp(1.2,-1.4,k)*.35,0.02,PERI[2]+lerp(-.05,.05,k)];SUN(t,[0,.0,PERI[2]-.5],[0,-.08,PERI[2]+.6],3.0,{P,ps:.04,wind:1,glow:1,roll:t*.1});
    card(t,E.moving+.3,E.london-.1,'TOP SPEED','_692,000 km/h_','NASA / APL',{sub:'≈192 km every second'});card(t,E.london,E.sun475,'LONDON → NEW YORK','≈29 seconds','our calc');return}
  if(t<E.silence){// POV at the shield rim
    const k=seg(t,E.sun475,E.silence);const roll=.3+(t>E.shade?ease(seg(t,E.shade,E.shade+1.5))*.12:0)-(t>E.sensors&&t<E.shade?ease(seg(t,E.sensors,E.shade))*.06:0);
    if(t<E.shade+2.2){const ro=[.06,.04,PERI[2]-.03+.0*k];SUN(t,ro,[-.2,-.05,PERI[2]+1],2.2,{P:PERI,ps:.045,wind:.6,glow:1,roll});
      if(t>E.sensors&&t<E.shade+.8){const f=.5+.5*Math.sin((t-E.sensors)*9);glowAt(W*.47,H*.36,60,'127,227,255',.5*f);dot(W*.47,H*.36,5,COL.cyan,f)}}
    else{const w=ease(seg(t,E.shade+2.2,E.silence));SUN(t,[0,.6,PERI[2]-lerp(1.5,4,w)],[0,-.2,0],2.0,{P:PERI,ps:.045,wind:.5,glow:1})}
    card(t,E.radio,E.flies,'SIGNAL DELAY TO EARTH','≈8 min','NASA');hero(t,E.flies,E.sensors+.2,'So Parker *flies itself*.');return}
  if(t<E.wait){shade('NEB',t,[.25,.2,0,0]);const a=fa(t,E.silence,E.wait+.2,.5,.01);const cx=W/2,cy=H/2;glass(cx-520,cy-160,1040,320,a*.9);
    ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=COL.cyan;ctx.lineWidth=3;ctx.shadowColor=COL.cyan;ctx.shadowBlur=10;ctx.beginPath();for(let i=0;i<=900;i++){const x=cx-450+i;const tt=(t-E.beacon)*600-i+450;const sp=t>E.beacon?Math.exp(-Math.pow((x-(cx-450+Math.min(900,(t-E.beacon)*500)))/8,2))*-110:0;const y=cy+sp+Math.sin(i*.9+t*20)*1.2;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();ctx.restore();
    caps(t,E.silence+.3,E.beacon,'NO SIGNAL',cx,cy-110,'rgba(238,246,255,0.6)');caps(t,E.beacon+.2,E.wait,'26 DEC 2024 · BEACON RECEIVED',cx,cy-110,COL.mint);hero(t,E.alive,E.wait+.1,'Parker is *alive*.',cy+240);return}
  // ===== CH6 paradox =====
  if(t<E.because){SUN(t,[.3,.25,PERI[2]-1.2],[0,-.2,0],2.0,{P:PERI,ps:.045,wind:.5,glow:1,tt:E.wait+(t-E.wait)*.15});hero(t,E.puddle-.6,E.because,'So why isn\'t Parker a ~puddle~?');return}
  if(t<E.channel){shade('NEB',t,[.35,.2,0,0]);const a=fa(t,E.because,E.channel+.2,.4,.01);
    // left: thin fast particles barely touching a plate ; right: oven analogy
    const px=W/2-40;ctx.save();ctx.globalAlpha=a;const g=ctx.createLinearGradient(px-20,0,px+20,0);g.addColorStop(0,'#fff6e8');g.addColorStop(1,'#8a8f98');ctx.fillStyle=g;ctx.fillRect(px-14,H/2-260,28,520);ctx.restore();label('SHIELD',px,H/2+300,null,a);
    const dens=t<E.thin?1:lerp(1,.12,ease(seg(t,E.thin,E.thin+2)));stream(t,160,21,(u,v,w,i)=>{if(u>dens*1.0)return;const sp=900+v*900;const x=-100+((t*sp*.4+w*4000)%(px-14+100));const y=H/2-300+v*600+Math.sin(i+t)*8;const hot=t>E.tempIs?1:.5;
      ctx.save();ctx.globalAlpha=a*.9;const gg=ctx.createLinearGradient(x-60,0,x,0);gg.addColorStop(0,'rgba(255,111,143,0)');gg.addColorStop(1,'rgba(255,170,120,'+hot+')');ctx.strokeStyle=gg;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x-60,y);ctx.lineTo(x,y);ctx.stroke();ctx.restore()});
    card(t,E.tempIs,E.oven,'TEMPERATURE','how fast particles move',null,{x:W/2+80,y:H/2-300,size:38});card(t,E.heatIs,E.oven,'HEAT','how much energy they hand over',null,{x:W/2+80,y:H/2-110,size:38});
    card(t,E.thin,E.oven,'THE CORONA IS','*incredibly thin*',null,{x:W/2+80,y:H/2+80,size:38});
    card(t,E.oven,E.channel+.2,'HOT OVEN · AIR','thin → won\'t burn you instantly',null,{x:W/2+80,y:H/2-200,size:36});card(t,E.tray,E.channel+.2,'HOT OVEN · METAL TRAY','~dense → burns~',null,{x:W/2+80,y:H/2+10,size:36});
    return}
  if(t<E.heats){const k=seg(t,E.channel,E.heats);SUN(t,camPos(lerp(14,11,k),.18,.5+k*.15),[0,0,0],1.9,{wind:.3,cor:1.2});
    const a=fa(t,E.subscribe,E.heats+.3);if(a>0){const x=W-360,y=H-170;ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(127,227,255,0.18)';ctx.strokeStyle=COL.cyan;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x,y,260,70,35);ctx.fill();ctx.stroke();ctx.restore();txt('SUBSCRIBE',x+130,y+36,26,800,COL.ice,a,'center',5)}
    caps(t,E.channel+.3,E.subscribe,'REAL PLACES · REAL NUMBERS · RENDERED',W/2,H-140,COL.cyan);return}
  if(t<E.mystery){// shield cutaway
    shade('NEB',t,[.35,.2,0,0]);const a=fa(t,E.heats,E.mystery+.2,.4,.01);const cx=W/2+200,cy=H/2+40;const ex=ease(seg(t,E.sandwich,E.sandwich+2))*70;
    const Ls=[['WHITE CERAMIC COAT','#f4f1ea',14],['CARBON PLATE','#3a3d44',22],['CARBON FOAM','#22252b',190],['CARBON PLATE','#3a3d44',22]];let x=cx-180;
    const heat=seg(t,E.built,E.thousand+1);for(let i=0;i<4;i++){const[l,c,w]=Ls[i];const xx=x+i*ex;ctx.save();ctx.globalAlpha=a;ctx.fillStyle=c;ctx.fillRect(xx,cy-280,w,560);
      if(heat>0){const g=ctx.createLinearGradient(cx-150,0,cx+60+3*ex,0);g.addColorStop(0,'rgba(255,240,220,'+.9*heat+')');g.addColorStop(.35,'rgba(255,120,40,'+.6*heat+')');g.addColorStop(1,'rgba(90,160,255,'+.5*heat+')');ctx.fillStyle=g;ctx.fillRect(xx,cy-280,w,560)}
      ctx.restore();if(ex>20){const ly=cy-310-(i%2)*44;txt(l,xx+w/2,ly,20,700,'rgba(238,246,255,0.9)',a*seg(ex,20,60),'center',3);ctx.save();ctx.globalAlpha=a*.5*seg(ex,20,60);ctx.fillStyle='#fff';ctx.fillRect(xx+w/2-1,ly+14,2,cy-280-ly-14);ctx.restore()}x+=w}
    if(ex>40){caps(t,E.sandwich+1.5,E.mystery,'WHOLE SANDWICH ≈ 11.5 cm THICK',cx+20,cy+330,COL.cyan,'center',22)}
    // sunlight arrows from left
    for(let i=0;i<6;i++){const yy=cy-230+i*92;arrow(cx-520,yy,cx-175,yy,'#ffcf7a',a*.8*fa(t,E.heats,E.mystery,.6,.4),4)}label('SUNLIGHT',cx-520,cy-300,'#ffcf7a',a,'left');
    // spacecraft body behind
    ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(125,255,154,'+(.25+.3*heat)+')';ctx.fillRect(x+3*ex+80,cy-120,220,240);ctx.restore();label('SPACECRAFT',x+3*ex+190,cy+160,COL.mint,a);
    card(t,E.built,E.mystery,'SHIELD','11.5 cm','NASA / APL',{sub:'built for ≈1,400 °C',x:96,y:H-300});return}
  if(t<E.suspects){const k=seg(t,E.mystery,E.suspects);const up=ease(seg(t,E.surface-1,E.corona+1.2));const d=lerp(1.25,4.5,up);
    SUN(t,camPos(d,lerp(-.05,.1,up),.0),[lerp(.9,0,up),lerp(.15,.3,up),0],lerp(2.4,1.6,up),{det:.9,ex:t<E.corona?.85:1});
    card(t,E.surface,E.campfire,'SURFACE','≈5,500 °C','NASA',{x:96,y:H-300});card(t,E.corona,E.campfire,'CORONA','~>1,000,000 °C~','NASA',{x:W-600,y:160});
    if(t>E.campfire){const a=fa(t,E.campfire,E.suspects+.2,.4,.01);ctx.save();ctx.globalAlpha=a*.6;ctx.fillStyle='#02060f';ctx.fillRect(0,0,W,H);ctx.restore();
      const fx=W/2-420,fy=H/2+140;glowAt(fx,fy,140,'255,140,60',a*.8);dot(fx,fy,18,'#ffb45a',a);label('CAMPFIRE',fx,fy+70,null,a);const wk=ease(seg(t,E.campfire,E.campfire+2.5));const mx=fx+120+wk*600;arrow(fx+80,fy,mx,fy,'rgba(238,246,255,0.6)',a,3);
      // thermometer going up
      const thx=W/2+420,thy=H/2+180;glass(thx-50,thy-380,100,430,a*.9,50);const lvl=wk;ctx.save();ctx.globalAlpha=a;ctx.fillStyle=COL.coral;ctx.fillRect(thx-14,thy-lvl*320,28,lvl*320+20);ctx.restore();dot(thx,thy+20,30,COL.coral,a);
      hero(t,E.campfire+.6,E.suspects,'Further away… *hotter?*',H-150);caps(t,E.nobodyK,E.suspects,'UNSOLVED',W/2,140,COL.coral,'center',30)}
    return}
  if(t<E.remember){// two suspects
    SUN(t,camPos(2.0,.0,.0),[1,0,0],2.0,{prom:1.2,ex:.9});ctx.save();ctx.globalAlpha=.35;ctx.fillStyle='#02060f';ctx.fillRect(0,0,W,H);ctx.restore();
    const a1=fa(t,E.waves,E.remember,.5,.4),a2=fa(t,E.nano,E.remember,.5,.4);const bw=700,bh=430,y=H/2-200;
    if(a1>0){const x=W/2-bw-40;glass(x,y,bw,bh,a1);txt('SUSPECT 1',x+40,y+50,22,700,COL.cyan,a1,'left',6);txt('WAVES',x+40,y+110,60,800,COL.ice,a1);ctx.save();ctx.globalAlpha=a1;ctx.strokeStyle=COL.cyan;ctx.lineWidth=3;for(let j=0;j<3;j++){ctx.beginPath();for(let i=0;i<=600;i++){const xx=x+50+i,yy=y+250+j*50+Math.sin(i*.03-t*5+j)*18*(i/600);i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.stroke()}ctx.restore()}
    if(a2>0){const x=W/2+40;glass(x,y,bw,bh,a2,22,COL.amber);txt('SUSPECT 2',x+40,y+50,22,700,COL.amber,a2,'left',6);txt('NANOFLARES',x+40,y+110,60,800,COL.ice,a2);stream(t,60,31,(u,v,w,i)=>{const ph=(t*1.7+w*5)%1;const f=Math.max(0,1-ph*4);glowAt(x+60+u*580,y+200+v*200,20+f*30,'255,216,74',a2*f);})}
    hero(t,E.both,E.remember,'Maybe *both*.',H-150);caps(t,E.person,E.remember,'THAT\'S WHY PARKER WENT IN PERSON',W/2,H-80,COL.cyan);return}
  // ===== CH7 funnels =====
  if(t<E.y2023){const k=ease(seg(t,E.remember,E.y2023));SUN(t,camPos(lerp(1.9,1.08,k),lerp(-.1,-.45,k),0),[0,0,0],1.7,{det:1,ex:lerp(1,1.35,k)});
    const a=fa(t,E.funnels,E.y2023+.2,.6,.3);if(a>0){ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=COL.cyan;ctx.lineWidth=2;ctx.shadowColor=COL.cyan;ctx.shadowBlur=8;for(let f=0;f<4;f++){const fx=W*(.2+.2*f),fy=H*.78;for(let j=-4;j<=4;j++){ctx.beginPath();ctx.moveTo(fx+j*10,fy);ctx.bezierCurveTo(fx+j*12,fy-120,fx+j*40,fy-260,fx+j*90,fy-520);ctx.stroke()}}ctx.restore()}
    const ae=fa(t,E.w29,E.y2023+.2);if(ae>0){const fx=W*.6,fy=H*.78;planet(fx+110,fy-20,14,'#fff','#4a8cff',ae);label('EARTH (to scale)',fx+110,fy+22,null,ae);ctx.save();ctx.globalAlpha=ae;ctx.strokeStyle=COL.amber;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(fx-40,fy+40);ctx.lineTo(fx+40,fy+40);ctx.stroke();ctx.restore()}
    card(t,E.w29,E.y2023,'FUNNEL WIDTH','up to ≈29,000 km','Nature 2023',{sub:'more than 2× Earth',x:96,y:H-320});
    lower(t,E.supergr,E.w29,'PLASMA CELLS','Supergranules');return}
  if(t<E.windEarth){SUN(t,camPos(3.2,.55,.3),[0,.8,0],1.8,{cor:1.1,wind:.5});
    // coronal hole darkening + jets
    const a=fa(t,E.y2023,E.windEarth+.2,.5,.3);const hx=W*.5,hy=H*.42;ctx.save();ctx.globalAlpha=a*.45;const g=ctx.createRadialGradient(hx,hy,0,hx,hy,260);g.addColorStop(0,'rgba(0,0,0,0.9)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(hx-300,hy-300,600,600);ctx.restore();
    stream(t,40,41,(u,v,w,i)=>{const ph=(t*.6+w)%1;const x=hx+(u-.5)*300,y=hy-ph*500;ctx.save();ctx.globalAlpha=a*(1-ph);ctx.strokeStyle='#ffd9a8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(u-.5)*40,y-60);ctx.stroke();ctx.restore()});
    label('CORONAL HOLE',hx,hy+200,null,a);card(t,E.y2023+.6,E.y2024,'FAST WIND SOURCE','funnels in coronal holes','Bale et al., Nature 2023',{size:44});card(t,E.y2024+.3,E.windEarth,'SWITCHBACKS','enough energy to power fast wind','Rivera et al., Science 2024',{size:40});return}
  if(t<E.pictures){const k=seg(t,E.windEarth,E.pictures);shade('EARTH',t,[0,0,t*.03,0],[lerp(2.6,2.3,k),.9,-2.6,.2],[.6,.2,.8,1]);hero(t,E.aurora+.3,E.pictures,'From a funnel on the Sun… to the *northern lights*.');return}
  if(t<E.parker){// WISPR-style grayscale recreation
    ctx.filter='grayscale(1) contrast(1.35) brightness(1.05)';{const ro=camPos(12,.02,1.45);const sd=norm3(mul3(ro,-1));const c=Math.cos(1.18),s=Math.sin(1.18);const dv=[sd[0]*c-sd[2]*s,0,sd[0]*s+sd[2]*c];SUN(t,ro,add3(ro,mul3(dv,10)),1.3,{cor:3.5,wind:.4,ex:1.4})}ctx.filter='none';
    const a=fa(t,E.sheet,E.parker+.2,.5,.3);if(a>0){ctx.save();ctx.globalAlpha=a*.55;ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.shadowColor='#fff';ctx.shadowBlur=20;ctx.beginPath();ctx.moveTo(0,H*.55);ctx.bezierCurveTo(W*.3,H*.5,W*.6,H*.62,W,H*.48);ctx.stroke();ctx.restore();label('CURRENT SHEET',W*.7,H*.6,null,a)}
    const ac=fa(t,E.cme,E.parker+.2,.5,.3);if(ac>0){const k=seg(t,E.cme,E.parker);for(let j=0;j<2;j++){const cx=W*(.35+.18*j)+k*80*(j?-1:1),cy=H*.35;ring(cx,cy,140+k*60,110+k*50,'#fff',ac*.5,5)}label('COLLIDING CMEs',W*.44,H*.15,null,ac)}
    caps(t,E.pictures+.3,E.parker,'SIMULATED WISPR VIEW · NOT REAL IMAGERY',W/2,H-60,'rgba(238,246,255,0.6)','center',18);card(t,E.wispr,E.sheet,'CLOSEST IMAGES EVER','of the Sun\'s atmosphere','NASA · 2025',{size:44});return}
  // ===== CH8 Eugene Parker =====
  if(t<E.four){shade('NEB',t,[.35,.15,.25,0]);const a=fa(t,E.parker,E.four+.2,.5,.01);const x=W/2-330,y=H/2-300;ctx.save();ctx.globalAlpha=a;ctx.translate(W/2,H/2);ctx.rotate(-.03);ctx.translate(-W/2,-H/2);ctx.fillStyle='#e9e4d8';ctx.fillRect(x,y,660,620);
    ctx.strokeStyle='rgba(30,40,60,0.75)';ctx.lineWidth=2;for(let i=0;i<14;i++){ctx.beginPath();const yy=y+70+i*36;let xx=x+50;ctx.moveTo(xx,yy);while(xx<x+560-hsh(i,3)*140){xx+=8;ctx.lineTo(xx,yy+Math.sin(xx*.35+i)*5*hsh(Math.floor(xx/40),i))}ctx.stroke()}
    txt('1958',x+580,y+40,22,700,'rgba(30,40,60,0.8)',1,'center');ctx.restore();
    const an=fa(t,E.nonsense,E.four+.2,.15,.01);if(an>0){const s=1+.4*(1-easeOut(seg(t,E.nonsense,E.nonsense+.3)));ctx.save();ctx.globalAlpha=an;ctx.translate(W/2,H/2);ctx.rotate(-.18);ctx.scale(s,s);ctx.strokeStyle='#c8344f';ctx.lineWidth=6;ctx.strokeRect(-260,-60,520,120);ctx.font='800 76px Montserrat';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#c8344f';ctx.fillText('NONSENSE',0,4);ctx.restore()}
    const ac=seg(t,E.editor+1.5,E.editor+2.4);if(ac>0){ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=COL.cyan;ctx.lineWidth=8;ctx.lineCap='round';ctx.shadowColor=COL.cyan;ctx.shadowBlur=14;ctx.beginPath();ctx.moveTo(W/2-280,H/2+70);ctx.lineTo(W/2-280+560*ac,H/2+70-100*ac);ctx.stroke();ctx.restore();caps(t,E.editor+2,E.four+.2,'PUBLISHED ANYWAY',W/2,H/2+360,COL.cyan)}
    card(t,E.y1950,E.nonsense-.2,'SOLAR WIND PREDICTED','1958','NASA',{x:96,y:H-300});return}
  if(t<E.dec1){const k=seg(t,E.four,E.dec1);shade('SPACE',t,[0,.02,1,.02],[lerp(-.3,.3,k),-.05,-3,2.2],[0,0,1,0],[0,0,0,1],[1,.18,.6,1]);
    card(t,E.four+.3,E.real+1.4,'MARINER 2 · 1962','solar wind confirmed','NASA',{size:44});caps(t,E.died,E.dec1+.2,'EUGENE N. PARKER · 1927 – 2022',W/2,H-130,'rgba(238,246,255,0.9)','center',30);hero(t,E.still,E.dec1+.2,'His probe is still out there.',H-200,54);return}
  // ===== CH9 still flying =====
  if(t<E.found){shade('NEB',t,[.4,.2,0,0]);const a=fa(t,E.dec1,E.found+.2,.5,.01);const cx=W/2-250,cy=H/2+40;sunDot(cx,cy,8,a);ring(cx,cy,.723*430,.723*430,'rgba(232,207,146,0.45)',a,1.5);label('VENUS ORBIT',cx,cy-.723*430-24,null,a*.7);
    const n=Math.min(30,Math.floor(lerp(1,30,ease(seg(t,E.dec1+1,E.dec1+6)))));parkerOrbit(cx,cy,430,9.86,COL.amber,a,3);const an=((t-E.dec1)*.9)%(Math.PI*2);
    txt('CLOSE APPROACH',W/2+260,H/2-140,22,700,COL.cyan,a,'left',5);txt('#'+n,W/2+260,H/2-60,110,800,COL.amber,a);caps(t,E.dec1+6.5,E.found+.2,'1 DEC 2026 · 9th AT RECORD DISTANCE',W/2+260,H/2+40,COL.ice,'left',22);
    card(t,E.ext,E.found,'MISSION EXTENDED','through 2029','NASA');return}
  // ===== WHAT WE FOUND =====
  if(t<E.n3){shade('NEB',t,[.8,.35,.3,0]);caps(t,E.found,E.n3+.2,'RENDERED REALITY · REAL PLACES',W/2,H/2-80,COL.cyan);rich('WHAT WE FOUND',W/2,H/2+10,110,800,fa(t,E.found+.4,E.n3+.2));return}
  if(t<E.n2){shade('SPACE',t,[-.6,.35,-.7,.004],[-.3,.25,-3.6,1.7],[.2,0,-2.6,1],[.9,-.2,2.2,1.6],[0,.05,0,1]);hero(t,E.n3+.2,E.n2,'*#3* · Lose your sideways speed to fall in',H-150,56);return}
  if(t<E.n1){const k=seg(t,E.n2,E.n1);SUN(t,camPos(lerp(60,45,k),.35,.7+k*.2),[0,0,0],1.7,{shell:1,wind:.2});hero(t,E.n2+.2,E.n1,'*#2* · The Sun\'s atmosphere reaches ≈13 million km',H-150,52);return}
  if(t<E.next){const k=ease(seg(t,E.n1,E.next));const yaw=.05;const ro=[PERI[0]+Math.sin(yaw)*lerp(.42,2.4,k),.16+k*.5,PERI[2]-Math.cos(yaw)*lerp(.42,2.4,k)];SUN(t,ro,[0,-.55*(1-k),PERI[2]+1.1],lerp(4.2,2.4,k),{P:PERI,ps:.045,wind:.7,glow:.9,roll:.3});
    hero(t,E.n1+.2,E.proof,'*#1* · About a million degrees, room temperature inside',H-150,50);hero(t,E.proof,E.next,'Parker is the proof.',H-150,60);return}
  // ===== teaser + end screen =====
  if(t<E.end){const poof=t>E.dis;shade('SPACE',t,[.75,.25,-.6,.004],[0,0,-6,1.8],[0,0,0,poof?0:3],[0,0,0,1],[0,0,0,1]);
    if(poof){const k=seg(t,E.dis,E.dis+2.5);stream(t,160,51,(u,v,w,i)=>{const an=u*6.283,sp=200+v*600;const x=W/2+Math.cos(an)*sp*k,y=H/2+Math.sin(an)*sp*k;dot(x,y,1.5+w*3,'#c9c6c0',1-k)})}
    if(poof)flash(1-seg(t,E.dis,E.dis+.35));caps(t,E.next+.5,E.end+.3,'NEXT · WHAT IF',W/2,150,COL.cyan);hero(t,E.moon,E.end+.3,'What if the *Moon* disappeared for 5 seconds?',H-150,56);return}
  {shade('NEB',t,[.6,.3,.2,0]);const a=fa(t,E.end,DUR+1,.6,.01);glass(140,260,980,551,a*.9,26);txt('NEXT EPISODE',630,535,34,800,COL.ice,a*.35,'center',8);
    ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=COL.cyan;ctx.lineWidth=3;ctx.beginPath();ctx.arc(1520,535,170,0,7);ctx.stroke();ctx.restore();txt('SUBSCRIBE',1520,535,30,800,COL.ice,a*.35,'center',6);
    caps(t,E.end+.3,DUR+1,'RENDERED REALITY · THE REAL UNIVERSE, SIMULATED',W/2,150,COL.cyan);caps(t,E.end+.6,DUR+1,'NEXT: EARTH · 384,400 km TO THE MOON',W/2,H-130,'rgba(238,246,255,0.75)','center',22)}
}
// ---------- overlays on top (readout, chapters, lower thirds, series sting) ----------
function overlays(t){
  // cold-open text
  if(t<E.nasa){hero(t,2.0,E.inside,'Outside: about a *million degrees*.',H-110,62);hero(t,E.inside,E.nasa-.2,'Inside: about *30*.',H-110,62)}
  lower(t,E.nasa+.4,E.today,'SPACECRAFT','Parker Solar Probe · NASA / JHU APL');
  hero(t,E.today+1.6,E.fromEarth,'Every number is *real*.',H-170,60);
  // series sting
  {const a=fa(t,E.go-1.6,E.aug+.4,.5,.4);if(a>0){ctx.save();ctx.globalAlpha=a*.5;ctx.fillStyle='#02060f';ctx.fillRect(0,0,W,H);ctx.restore();rich('RENDERED REALITY',W/2,H/2-10,104,800,a);caps(t,E.go-1.3,E.aug+.4,'REAL PLACES · EPISODE 1',W/2,H/2+70,COL.cyan)}}
  chapter(t,E.aug+.5,1,'The *hardest* trip',2.8);lower(t,E.aug+3.4,E.watch,'LAUNCH','Cape Canaveral · 12 Aug 2018 · 3:31 a.m.');lower(t,E.watch+.3,E.surprise,'NAMESAKE','Eugene N. Parker · age 91');
  card(t,E.nasaSays+3.2,E.why,'ENERGY TO REACH','55× Mars','NASA');
  chapter(t,E.venus,2,'Venus, the *brake pedal*',2.6);chapter(t,E.k24-.1,3,'The wind that *flips*',2.6);chapter(t,E.apr,4,'Crossing the *line*',2.6);chapter(t,E.xmas,5,'The *closest* pass',2.6);
  chapter(t,E.wait,6,'The *paradox*',2.2);chapter(t,E.remember,7,'Where the wind is *born*',2.6);chapter(t,E.parker,8,'Told he was *wrong*',2.6);chapter(t,E.dec1,9,'Still *flying*',2.4);
  // clue icon
  {const a=Math.max(fa(t,E.hold+.5,E.apr,.5,.4),fa(t,E.remember+2.6,E.funnels,.5,.4));if(a>0){const x=W-170,y=150;glass(x-70,y-60,140,130,a,20);ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=COL.cyan;ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=40;i++){const xx=x-45+i*2.25,yy=y-10+Math.sin(i*.5)*12*Math.exp(-Math.pow((i-20)/9,2));i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.stroke();ctx.restore();txt('CLUE #1',x,y+40,18,800,COL.amber,a,'center',4)}}
  hero(t,E.hold,E.apr-.2,'Hold that thought.',H-170,56);
  // readout
  const R=RO(t);R.a=roA(t);if(t>E.wait&&t<E.because){const z=ease(seg(t,E.readout-.6,E.readout+.4))*(1-seg(t,E.because-.5,E.because));ctx.save();ctx.translate(lerp(0,W/2-380,z),lerp(0,H/2-260,z));ctx.scale(1+z*.55,1+z*.55);readout(t,R);ctx.restore()}else readout(t,R);
  // atmosphere crossing flash
  flash(.9*(1-seg(t,E.atmo,E.atmo+.5))*(t>E.atmo?1:0));flash(.6*(1-seg(t,E.venus-.1,E.venus+.3))*(t>E.venus-.1&&t<E.venus+.3?1:0));
  // cuts to black between big chapters
  fadeBlack(Math.max(1-seg(t,0,.5),seg(t,DUR-1,DUR)));
}
function frame(fi){const t=fi/FPS;ctx.setTransform(1,0,0,1,0,0);ctx.filter='none';ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  // shader scenes draw via shade(); blit happens inside blit()
  drawSceneWrap(t);overlays(t);finish(fi)}
// wrap: shade() renders to GL canvas; we blit it before the scene's 2D drawing by intercepting shade
const _shade=shade;let _blitted=false;shade=function(...a){_shade(...a);ctx.drawImage(glc,0,0,W,H)};
function drawSceneWrap(t){drawScene(t)}
