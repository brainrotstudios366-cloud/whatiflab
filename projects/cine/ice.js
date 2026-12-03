// ===== "What if ICE disappeared for 5 seconds?" – cinematic remake =====
for(const[k,v]of Object.entries({OCEAN:FS_OCEAN,TERR:FS_TERR,SAT:FS_SAT,EARTH:FS_EARTH,NEB:FS_NEB,ORB:FS_ORB}))PROG[k]=mkProg(v,k);
const DUR=66;
const EV={poof:1.45,idea:3.6,orb:6.6,r1:9.6,p1:11.5,r2:17.0,p2:18.7,r3:24.0,r4:31.0,p4:33.1,r5:37.4,p5:38.8,back:41.0,never:43.6,fact:51.6,end:58.6,loop:66.0};
const SCN=[['hook',0],['idea',EV.idea],['orb',EV.orb],['r1',EV.r1],['r2',EV.r2],['r3',EV.r3],['r4',EV.r4],['r5',EV.r5],['back',EV.back],['never',EV.never],['fact',EV.fact],['end',EV.end]];
function scn(t){let s=SCN[0];for(const x of SCN)if(t>=x[1])s=x;return s}
// ---------- 3D/shader layer ----------
function render(t){const[S,t0]=scn(t);const s=t-t0;
  if(S==='hook'){const ice=t<EV.poof?1:0;shade('OCEAN',t,[ice,0,1,0],[3.0,-0.2,0,0],[t*3.5,0,0,0])}
  else if(S==='idea')shade('NEB',t,[1.15,0.5,0.35,0]);
  else if(S==='orb'){const pop=easeOut(seg(s,0,0.6));const burst=seg(t,EV.r1-0.35,EV.r1-0.05);shade('ORB',t,[pop*(1+burst*0.4),burst,0.9,0])}
  else if(S==='r1'){const snow=t<EV.p1?1:0;shade('TERR',t,[snow,0,-40,0.55],[-8+s*1.6,3.3,0.6,0.25])}
  else if(S==='r2'){const sh=t<EV.p2?1:0;shade('TERR',t,[sh,sh,-6,0.45],[40+s*1.3,4.6,-2,0.1])}
  else if(S==='r3'){const wl=lerp(-5.5,-0.6,ease(seg(s,0.6,6.6)));shade('TERR',t,[0,0,wl,0.45],[40+(EV.r3-EV.r2)*1.3+s*1.0,4.4,-2,0.1])}
  else if(S==='r4'){const ring=1-seg(t,EV.p4,EV.p4+1.3);shade('SAT',t,[ring,0,0,0.7],[0.45+s*0.03,lerp(7.6,6.6,ease(seg(s,0,6.4))),1.25,-0.2])}
  else if(S==='r5'){const fl=t<EV.p5?0.62:0;shade('OCEAN',t,[0,fl,0.15,0],[6.5,-0.42,0,0],[s*2.5,0,0,0])}
  else if(S==='back'){const fr=seg(s,0.05,0.75);shade('OCEAN',t,[s>0.75?1:0,0,1,0],[3.0,-0.2,0.6*(1-seg(s,0.8,2.4)),fr],[t*3.5-130,0,0,0])}
  else if(S==='never'){const ice=1-seg(s,0.5,1.4);const warm=seg(s,4.6,6.5)*0.6;shade('EARTH',t,[ice,warm,0.6+s*0.06,0],[lerp(3.6,3.1,ease(seg(s,0,8))),-0.75,0.4,0.45],[0.5,-0.35,-0.8,0])}
  else if(S==='fact'){shade('SAT',t,[1,0,0,0.7],[0.75+s*0.02,8.2,1.0,0.6])}
  else if(S==='end'){shade('OCEAN',t,[1,0,1,0],[3.0,-0.2,0,0],[(t-EV.loop)*3.5,0,0,0])}}
// ---------- 2D layer ----------
const TX=[
 [0.05,EV.idea-0.05,560,86,800,'What if all the *ICE*'],[0.05,EV.idea-0.05,665,86,800,'on Earth *disappeared*?'],
 [EV.poof+0.25,EV.idea-0.05,1380,50,300,'… for just *5 seconds*.'],
 [3.75,5.15,820,48,300,'Ice covers about'],[3.85,5.15,920,92,800,'*10%* of all land'],
 [5.2,6.55,820,48,300,'The ice sheets hold'],[5.3,6.55,920,80,800,'*68%* of all fresh water'],
 [EV.orb+0.1,EV.r1-0.4,430,46,300,'All ice on Earth gone in …'],
 [EV.r1+0.35,EV.p1-0.05,620,84,800,'Every *glacier*.'],[EV.r1+0.9,EV.p1-0.05,720,84,800,'Every *snowflake*.'],
 [EV.p1+0.2,EV.r2-0.1,620,110,800,'~Gone.~'],[EV.p1+0.6,EV.r2-0.1,730,46,300,'The mountains turn to bare rock'],
 [EV.r2+0.3,EV.p2-0.05,600,96,800,'*Antarctica*'],[EV.r2+0.6,EV.p2-0.05,700,48,300,'up to 4.8 km of ice …'],
 [EV.p2+0.2,EV.r3-0.1,600,84,800,'Under it: bare *rock*'],[EV.p2+0.6,EV.r3-0.1,700,46,300,'far below sea level'],
 [EV.r3+0.3,EV.r3+3.6,600,84,800,'The *ocean* pours in'],[EV.r3+3.6,EV.r4-0.1,600,76,800,'Earth\'s biggest *waterfalls*'],
 [EV.r4+0.3,EV.p4-0.05,540,84,800,'Even in *space*.'],[EV.r4+0.8,EV.p4-0.05,640,48,300,'Saturn\'s rings are 99.9% ice'],
 [EV.p4+0.3,EV.r5-0.1,540,110,800,'~Gone.~'],
 [EV.r5+0.2,EV.p5-0.05,600,84,800,'*Arctic* sea ice'],[EV.r5+0.5,EV.p5-0.05,700,46,300,'≈ 90% of it hides under water'],
 [EV.p5+0.2,EV.back-0.1,600,110,800,'~Gone.~'],
 [EV.back+0.3,EV.never-0.1,600,100,800,'Ice is *back*.'],
 [EV.never+0.1,EV.never+2.6,420,80,800,'What if it *never*'],[EV.never+0.1,EV.never+2.6,515,80,800,'came back?'],
 [EV.never+2.7,EV.never+5.2,420,74,800,'Seas would actually ~drop~'],[EV.never+2.9,EV.never+5.2,510,44,300,'the ocean fills Antarctica\'s holes'],
 [EV.never+5.3,EV.fact-0.1,420,72,800,'Earth gets *darker* & ~hotter~'],[EV.never+5.5,EV.fact-0.1,510,44,300,'snow reflects up to 90% of sunlight'],
 [EV.fact+0.3,EV.fact+3.2,560,84,800,'All of Saturn\'s *rings*'],[EV.fact+3.3,EV.end-0.1,520,72,800,'weigh *less* than'],[EV.fact+3.3,EV.end-0.1,610,72,800,'Antarctica\'s *ice*'],
 [EV.end+0.2,EV.loop-0.3,560,52,300,'5 seconds without ice …'],[EV.end+0.5,EV.loop-0.3,660,80,800,'what would *you*'],[EV.end+0.5,EV.loop-0.3,750,80,800,'miss first? 🧊'],
];
const CARDS=[[EV.p1+1.2,EV.r2-0.1,'SNOW = ICE CRYSTALS','so it vanishes *too*'],[EV.r2+1.0,EV.p2-0.05,'ANTARCTIC ICE SHEET','≈ *26.6 million km³*'],[EV.p2+1.2,EV.r3-0.1,'BYRD SUBGLACIAL BASIN','*2,538 m* below sea level'],
 [EV.r3+1.2,EV.r4-0.1,'WEST ANTARCTICA','rock lies *below sea level*'],[EV.r4+1.4,EV.p4,'SATURN\'S MAIN RINGS','≈ *280,000 km* across'],[EV.p5+0.5,EV.back-0.1,'FLOATING ICE','≈ *90%* sits underwater'],
 [EV.never+3.0,EV.never+5.2,'NO MELTING = NO +58 M','the seas *drop* instead'],[EV.fact+0.9,EV.fact+3.2,'SATURN\'S RINGS','≈ *15 quadrillion t*'],[EV.fact+3.8,EV.end-0.1,'ANTARCTICA\'S ICE','≈ *24 quadrillion t*']];
const SECS=[[EV.r1,EV.r2,1],[EV.r2,EV.r3,2],[EV.r3,EV.r4,3],[EV.r4,EV.r5,4],[EV.r5,EV.back,5]];
function shards(t,t0,x,y,n,spread){const k=(t-t0)/1.1;if(k<0||k>1)return;ctx.save();ctx.globalCompositeOperation='screen';const e=easeOut(k);
  for(let i=0;i<n;i++){const a=hsh(i,7)*Math.PI*2,v=(0.3+hsh(i,8))*spread;const px=x+Math.cos(a)*v*e,py=y+Math.sin(a)*v*e*0.75+260*k*k;glowAt(px,py,14+hsh(i,9)*20,'190,235,255',0.8*(1-k));
    ctx.save();ctx.translate(px,py);ctx.rotate(a+k*5*hsh(i,3));ctx.fillStyle=`rgba(235,250,255,${0.9*(1-k)})`;const L=6+hsh(i,4)*16;ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(0,-L*0.35);ctx.lineTo(L,0);ctx.lineTo(0,L*0.35);ctx.fill();ctx.restore()}ctx.restore()}
function flash(t,t0,a,d,col){const k=t-t0;if(k>=0&&k<d){ctx.fillStyle=`rgba(${col||'220,245,255'},${a*(1-k/d)})`;ctx.fillRect(0,0,W,H)}}
function orbNum(t){if(scn(t)[0]!=='orb')return;const nums=[[EV.orb+0.4,'3'],[EV.orb+1.25,'2'],[EV.orb+2.1,'1']];for(const[t0,n]of nums){const k=t-t0;if(k<0||k>0.85)continue;const a=Math.min(seg(k,0,0.15),1-seg(k,0.65,0.85));
  ctx.save();ctx.globalAlpha=a;ctx.font='800 300px Montserrat';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(255,255,255,0.95)';ctx.shadowColor='rgba(0,60,90,0.5)';ctx.shadowBlur=30;const sc=1+0.08*(1-easeOut(seg(k,0,0.3)));ctx.translate(W/2,H/2-96);ctx.scale(sc,sc);ctx.fillText(n,0,0);ctx.restore()}}
function overlays(t,fi){const[S,t0]=scn(t);
  // scene fade-ins
  {const k=t-t0;if(t0>0&&k<0.3){ctx.fillStyle=`rgba(2,4,12,${1-k/0.3})`;ctx.fillRect(0,0,W,H)}}
  for(const[a,b,n]of SECS){if(t<a||t>=b)continue;const al=Math.min(seg(t,a,a+0.3),1-seg(t,b-0.25,b));smallCaps('SECOND '+n,W/2,1640,al);secDots(n,1690,al,false)}
  if(S==='back'){const al=1-seg(t,EV.never-0.25,EV.never);smallCaps('5 SECONDS LATER',W/2,1640,al*seg(t,EV.back,EV.back+0.3));secDots(5,1690,al,true)}
  if(S==='fact')smallCaps('FUN FACT',W/2,420,Math.min(seg(t,EV.fact+0.1,EV.fact+0.4),1-seg(t,EV.end-0.3,EV.end)),'#ffd84a');
  if(S==='end'){const a=seg(t,EV.end+1.2,EV.end+1.6)*(1-seg(t,EV.loop-0.3,EV.loop));smallCaps('FOLLOW FOR MORE WHAT IFS',W/2,1460,a,'#7fe3ff')}
  drawLines(t,TX);for(const c of CARDS)factCard(t,c[0],c[1],c[2],c[3],1270);orbNum(t);
  // poof effects
  shards(t,EV.poof,W/2,1250,90,700);shards(t,EV.p1,W/2,1100,80,650);shards(t,EV.p2,W/2,1150,90,700);shards(t,EV.p5,W/2,1200,80,650);shards(t,EV.r1-0.2,W/2,H/2-60,70,500);
  flash(t,EV.poof,0.7,0.45);flash(t,EV.p1,0.6,0.4);flash(t,EV.p2,0.6,0.4);flash(t,EV.p4,0.35,0.5);flash(t,EV.p5,0.55,0.4);flash(t,EV.r1-0.25,0.6,0.35);flash(t,EV.back+0.05,0.5,0.6,'200,240,255');flash(t,EV.never+0.5,0.3,0.4);
  {const k=EV.loop-t;if(k>0&&k<0.3){ctx.fillStyle=`rgba(255,255,255,${0.35*(1-k/0.3)})`;ctx.fillRect(0,0,W,H)}}}
function shakeAmt(t){let a=0;const S=(t0,amp,d)=>{const k=t-t0;if(k>=0&&k<d)a+=amp*(1-k/d)};S(EV.poof,14,0.6);S(EV.p1,10,0.5);S(EV.p2,12,0.6);S(EV.p4,6,0.5);S(EV.p5,8,0.5);S(EV.back+0.05,12,0.7);S(EV.r1-0.2,10,0.4);if(t>EV.r3+0.6&&t<EV.r4-0.3)a+=2;return a}
function frame(fi){const t=fi/FPS;render(t);gl.finish();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);const sa=shakeAmt(t);const sx=Math.sin(t*37)*sa,sy=Math.cos(t*29)*sa;
  ctx.filter='saturate(1.06) contrast(1.05)';ctx.drawImage(glc,sx-sa,sy-sa,W+2*sa,H+2*sa);ctx.filter='none';overlays(t,fi);finish(fi)}
window.frame=frame;window.NFR=DUR*FPS;
