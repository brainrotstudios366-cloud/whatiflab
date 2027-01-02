// ===================== HOLZ ENGINE (portrait 1080x1920, SPEC.mode='holz') =====================
// Karoheft + handwriting (brand look) with photoreal pre-rendered wooden cubes and a pencil that writes.
// Loaded after vo.js, spec.js, h1.js. Sprites: engine/holz/*.webp (rendered once in Blender -> no 3D work per video).
// SPEC.scene = list of items, each with `at` (see README):
//  {t:'write', at, text, x, y, size, color, align, out, hold}     handwriting, the pencil follows
//  {t:'cubes', id, cols, rows, x, y, s, wave}                     grid; x = centre, y = top edge, s = cube width in px
//  {t:'wave', id, at} · {t:'flip', id, cells:[c0,r0,c1,r1], at, step, color} · {t:'move', id, cells, dx, dy, at, d, hit}
//      intro:'drop' (cubes rain onto the paper from frame 0) | 'rows' (rows shoot in from the sides) | 'wave' (already there)
//  {t:'sweep', id, at, dir:1|-1}   cubes are swept off the page (use with intro drop/rows -> seamless loop)
//  {t:'home', id, at}   everything rolls back (seamless loop)
//  {t:'mark'|'box'|'line'|'strike'|'brace', at, r:[x,y,w,h], color, out}
const ACC=SPEC.accent||'#D63A3A',SND=[];
const COLS={ink:C.ink,red:C.red,green:C.green,blue:C.blue,accent:ACC,orange:'#E8650A',gray:'#6B7A90'};const col=c=>COLS[c]||c||C.ink;
const BRAND=SPEC.brand||(SPEC.channel==='kanal2'?'√ RootWork Math':'√ Wurzelwerk.Mathe');
function T(at){if(at==='start'||at==null)return -9;if(typeof at==='number')return E(at,0);if(at[0]==='t')return at[1];const[l,x,d]=at;if(x==='end')return LE(l)+(d||0);if(typeof x==='string')return Wd(l,x)+(d||0);return E(l,x||0)}
const snd=(k,t,o)=>SND.push(Object.assign({k,t},o||{}));
const io=x=>{x=clamp(x,0,1);return x*x*x*(x*(6*x-15)+10)};
// ---------- sprites
const IM={};const LOADS=[];function img(n){if(!IM[n]){const i=new Image();LOADS.push(new Promise(r=>{i.onload=r;i.onerror=()=>{console.log('SPRITE?',n);r()}}));i.src='holz/'+n+'.webp';IM[n]=i}return IM[n]}
const NF=14,NV=6,UC=150,SQ=Math.sin(62*Math.PI/180),CQ=Math.cos(62*Math.PI/180),P=1.045;
// sprite cell sizes: cubes 240x360, shadows 450x450 (strip of 14), pencil 1100x1100 with 110 px per unit
['wood','shadow','pen','pen_sh'].forEach(img);
// ---------- cubes
const G={};const SC=(SPEC.scene||[]).map(o=>({...o,T:T(o.at)+(o.dt||0)})).sort((a,b)=>a.T-b.T);
for(const o of SC.filter(o=>o.t==='cubes')){if(o.intro==='wave')o.wave=true;const g=G[o.id||'a']={...o,ops:[],w:[]};g.t0=o.T<0?-.12:o.T;if(o.wave)g.w.push([-.35,.34])}
const inC=(c,i,j)=>i>=c[0]&&j>=c[1]&&i<=c[2]&&j<=c[3];     // j counts from the FRONT row (0 = nearest)
let kNote=0;const LAST=['t',DUR-.5];for(const o of SC){if(o.t==='write'&&o.mark!=null&&o.markOut==null)o.markOut=LAST;if(['write','mark','box','line','strike','brace'].includes(o.t)&&o.T>=0&&o.out==null)o.out=LAST}   // everything written during the video fades before the loop point
const SCALE=[57,60,62,64,67,69,72,74,76,79,81,84];
for(const o of SC){const g=G[o.id||'a'];if(!g)continue;const wav=(t0,am)=>{for(let j=0;j<g.rows;j+=2)for(let i=1;i<g.cols;i+=3)snd('tick',t0+rd(g,i,j,t0<0)*.085+.5,{p:pan(g,i)})};
 if(o.t==='cubes'&&o.wave)wav(-.35);
 if(o.t==='cubes'&&o.intro==='drop'){const N=g.cols*g.rows,st=Math.max(1,Math.round(N/26));let q=0;for(let j=0;j<g.rows;j++)for(let i=0;i<g.cols;i++)if((q++)%st===0)snd('wood',g.t0+dropD(g,i,j)+.26,{p:pan(g,i),soft:3})}
 if(o.t==='cubes'&&o.intro==='rows')for(let j=0;j<g.rows;j++){snd('clack',g.t0+rowD(g,j)+.34,{p:j%2?.4:-.4,soft:1})}
 if(o.t==='sweep'){g.sweep=o.T;g.sdir=o.dir||1;snd('slide',o.T,{d:.55});snd('slide',o.T+.08,{d:.5})}
 if(o.t==='wave'){g.w.push([o.T,.24]);wav(o.T)}
 if(o.t==='flip'){const c=o.cells,st=o.step||.07;img(o.color||'red');let n=0;for(let j=c[1];j<=c[3];j++)for(let i=c[0];i<=c[2];i++){const t=o.T+n*st;g.ops.push({k:'flip',i,j,t,color:o.color||'red',n});snd('wood',t+.34,{p:pan(g,i),m:SCALE[(kNote++)%12]});n++}}
 if(o.t==='move'){g.ops.push({k:'move',c:o.cells,t:o.T,d:o.d||.5,dx:o.dx||0,dy:o.dy||0,hit:o.hit});snd('slide',o.T,{d:o.d||.5});if(o.hit)snd('clack',o.T+(o.d||.5)*.97,{p:-.2})}
 if(o.t==='home'){g.home=o.T;snd('slide',o.T,{d:.34})}}
function dropD(g,i,j){return hsh(i*1.7+3,j*2.3+1)*.42+(g.rows-1-j)*.03}
function rowD(g,j){return j*.07}
function rd(g,i,j,first){return first?j*.55+Math.abs(i-(g.cols-1)/2)*.25:Math.hypot(i-(g.cols-1)/2,j-(g.rows-1)/2)}
function pan(g,i){return((g.x-540)/540)*.5+(i-(g.cols-1)/2)/g.cols*.9}
for(const g of Object.values(G))if(g.home!=null){const fl=g.ops.filter(o=>o.k==='flip');fl.forEach((o,q)=>{o.b=g.home+.28+(fl.length-1-q)*Math.min(.03,.5/fl.length);snd('wood',o.b+.3,{p:pan(g,o.i),soft:fl.length>20?2:1})})}
function cube(g,i,j,t){let x=i-(g.cols-1)/2,y=j,z=0,f=0,c=null;
 const back=g.home!=null?io((t-g.home)/.34):0;
 for(const[t0,a]of g.w.concat(g.loop?[]:[])){const u=t-t0-rd(g,i,j,t0<0)*.085;if(u>0&&u<.5)z+=a*Math.sin(Math.PI*u/.5)**2}
 if(g.home!=null&&t>DUR-.35&&g.wave){const u=t-DUR+.35-rd(g,i,j,true)*.085;if(u>0&&u<.5)z+=.34*Math.sin(Math.PI*u/.5)**2}
 let mx=0,my=0;for(const o of g.ops){if(t<o.t)continue;if(o.k==='flip'&&o.i===i&&o.j===j){let q=clamp((t-o.t)/.34,0,1);q=q<1?.25*q+.75*q*q:1;if(o.b!=null)q*=1-io((t-o.b)/.42);f=q;c=o.color}
  if(o.k==='move'&&inC(o.c,i,j)){let q=clamp((t-o.t)/o.d,0,1);q=o.hit?q*q*(1.6-.6*q):io(q);mx+=o.dx*q*(1-back);my+=o.dy*q*(1-back)}}
 let hid=false,d=0;if(g.intro==='drop'){const u=(t-g.t0-dropD(g,i,j))/.26;if(u<0)z=99;else if(u<1)d+=7*(1-u*u);else if(u<1.5)z+=.16*Math.sin(Math.PI*(u-1)/.5)}
 if(g.intro==='rows'){const u=clamp((t-g.t0-rowD(g,j))/.36,0,1);mx+=(j%2?1:-1)*(1-eo(u))*18;if(t<g.t0)hid=true}
 if(g.sweep!=null&&t>g.sweep){const u=clamp((t-g.sweep-(g.sdir>0?g.cols-1-i:i)*.018)/.5,0,1);mx+=g.sdir*u*u*24;if(u>=1)hid=true}
 if(z>20)hid=true;return{d,hid,x:x+mx,y:y-f-my,z,f,c,v:Math.floor(hsh(i+3.7,j*5.3+1.1)*NV)}}
function drawCubes(t){for(const g of Object.values(G)){if(t<g.T)continue;const s=g.s||66,k=s/UC;const Y0=g.y+(g.rows-.5)*P*s*SQ+s*CQ;const L=[];
  for(let j=0;j<g.rows;j++)for(let i=0;i<g.cols;i++){const q=cube(g,i,j,t);if(!q.hid)L.push(q)}
  L.sort((a,b)=>(a.d-b.d)||b.y-a.y||a.x-b.x);const A=g.T<0?1:io((t-g.T)/.4);
  ctx.save();ctx.globalAlpha*=A*.62;ctx.globalCompositeOperation='multiply';
  // shadows are merged on a layer so neighbours don't add up
  sx.setTransform(1,0,0,1,0,0);sx.clearRect(0,0,W,H);sx.globalCompositeOperation='lighten';
  for(const q of L){const fr=Math.round(q.f*(NF-1)),h=q.z+q.d*.6;const X=g.x+q.x*P*s+h*s*.45,Y=Y0-q.y*P*s*SQ+h*s*.42;const S=450*k*(1+h*.25);sx.globalAlpha=clamp(1-h*.35,0,1);sx.globalCompositeOperation='source-over';if(q.solo||true)sx.drawImage(IM.shadow,fr*450,0,450,450,X-S/2,Y-S/2,S,S)}
  ctx.drawImage(sc,0,0);ctx.restore();
  ctx.save();ctx.globalAlpha*=A*.6;ctx.fillStyle='#4a3424';for(const q of L){if(q.z>.02||q.d>.02||(q.f>0&&q.f<1))continue;const X=g.x+q.x*P*s,Y=Y0-q.y*P*s*SQ,w=P*s/2+.5;ctx.beginPath();ctx.roundRect(X-w,Y-s*(CQ+SQ/2)-1.5,w*2,s*(CQ+SQ)+2.5,5);ctx.fill()}ctx.restore();
  ctx.save();ctx.globalAlpha*=A;for(const q of L){const fr=Math.round(q.f*(NF-1));const X=g.x+q.x*P*s,Y=Y0-q.y*P*s*SQ-q.z*s*CQ*2.0-q.d*s*.12;const zz=1+q.d*.15,w=240*k*zz,h=360*k*zz;
   if(fr===0)ctx.drawImage(IM.wood,q.v*240,0,240,360,X-w/2,Y-h/2,w,h);else ctx.drawImage(IM[q.c],(fr-1)*240,(fr<NF-1?q.v%3:q.v)*360,240,360,X-w/2,Y-h/2,w,h)}ctx.restore()}}
const sc=document.createElement('canvas');sc.width=W;sc.height=H;const sx=sc.getContext('2d');
// ---------- handwriting with pencil
const PEN=[];const WR=[];
function toks(s){const out=[];const re=/\[([^\]\/]+)\/([^\]]+)\]/g;let i=0,m;while((m=re.exec(s))){const p=s.slice(i,m.index).trim();if(p)out.push(S(p));out.push(F(m[1].trim(),m[2].trim()));i=re.lastIndex}const r=s.slice(i).trim();if(r)out.push(S(r));return out}
for(const o of SC.filter(o=>o.t==='write')){const size=o.size||90;const k=Array.isArray(o.text)?o.text.map(q=>typeof q==='string'?S(q):S(q[0],col(q[1]))):toks(o.text);const L=layoutT(k,size),w=L[L.length-1].x+L[L.length-1].w;const ax=o.align==='l'?o.x:o.align==='r'?o.x-w:o.x-w/2;const d=o.d||clamp(w/(size*4.2),.28,1.1);
 const ts=o.times?o.times.map(T):null;                       // optional: own start per token
  for(const[key,tt]of[['box','boxAt'],['mark','markAt']])if(o[key]!=null){const l=L[o[key]],p=size*.16;SC.push({t:key,r:key==='box'?[ax+l.x-p,o.y-size*.5,l.w+p*2,size*1.02]:[ax+l.x-p*.3,o.y+size*.2,l.w+p*.6,size*.27],color:o[key+'Color'],at:o[tt],T:T(o[tt]),d:.45,out:key==='box'?o.out:o.markOut})}
 const q={L,ax,y:o.y,size,c:col(o.color),t:o.T,d,w,out:o.out!=null?T(o.out):null,ts};WR.push(q);
 const ps=ts?L.map((l,i)=>[ts[i],clamp(l.w/(size*3.6),.16,.7),ax+l.x,l.w]):[[o.T,d,ax,w]];
 for(const[a,b,x,ww]of ps)if(a>=0){PEN.push({a,b:a+b,x0:x,x1:x+ww,y:o.y,size});snd('pen',a,{d:b,p:(x+ww/2-540)/900})}
 q.ps=ps}
for(const o of SC)if(['mark','box','line','strike','brace'].includes(o.t)){const d=o.d||.45;if(o.T>=0&&o.t!=='mark'||o.T>=0){PEN.push({a:o.T,b:o.T+d,path:k=>pathPt(o,k),y:0,size:0});snd('pen',o.T,{d,p:0})}}
function pathPt(o,k){const[x,y,w,h]=o.r;if(o.t==='box'){let r=k*2*(w+h);if(r<w)return[x+r,y];r-=w;if(r<h)return[x+w,y+r];r-=h;if(r<w)return[x+w-r,y+h];return[x,y+h-(r-w)]}if(o.t==='strike')return[x+w*k,y+h*(.75-.5*k)];if(o.t==='brace')return[x+w*.5,y+h*k];return[x+w*k,y+h*(o.t==='mark'?.6:.5)]}
function ink(o,t){const a=o.out!=null?1-prog(t,T(o.out),.35):1;if(t<o.T||a<=0)return;const k=o.T<0?1:eo((t-o.T)/(o.d||.45)),[x,y,w,h]=o.r,c=col(o.color||'accent');ctx.save();ctx.globalAlpha*=a;
 if(o.t==='mark'){ctx.globalCompositeOperation='multiply';ctx.fillStyle=o.color?c:'rgba(255,224,70,.62)';ctx.beginPath();const e=7;ctx.moveTo(x,y+e*.4);for(let i=0;i<=12;i++)ctx.lineTo(x+w*k*i/12,y+(hsh(i,x)-.5)*e);for(let i=12;i>=0;i--)ctx.lineTo(x+w*k*i/12,y+h+(hsh(i,y)-.5)*e);ctx.fill()}
 if(o.t==='box')hrect(x,y,w,h,c,o.lw||6,k);if(o.t==='line')hline(x,y+h/2,x+w,y+h/2,c,o.lw||6,k);if(o.t==='strike')hline(x,y+h*.75,x+w,y+h*.25,c,o.lw||7,k);
 if(o.t==='brace'){ctx.strokeStyle=c;ctx.lineWidth=o.lw||5;ctx.lineCap='round';ctx.beginPath();const n=40;for(let i=0;i<=n*k;i++){const f=i/n,b=f<.5?f*2:2-f*2;const px=x+w*(.55*(1-Math.exp(-Math.min(f,1-f)*26))+.45*Math.exp(-Math.abs(f-.5)*26));i?ctx.lineTo(px,y+h*f):ctx.moveTo(px,y)}ctx.stroke()}ctx.restore()}
function drawWrite(q,t){const a=q.out!=null?1-prog(t,q.out,.35):1;if(t<q.t||a<=0)return;ctx.save();ctx.globalAlpha*=a;
 for(const[i,[p,d,x,w]]of q.ps.entries()){const k=p<0?1:clamp((t-p)/d,0,1);if(k<=0)continue;ctx.save();if(k<1){ctx.beginPath();ctx.rect(x-10,q.y-q.size*1.3,(w+20)*k,q.size*2.6);ctx.clip()}(q.ts?[q.L[i]]:q.L).forEach(l=>drawTok(l.tk,q.ax+l.x,q.y,q.size,q.c));ctx.restore()}ctx.restore()}
PEN.sort((a,b)=>a.a-b.a);const REST=[1230,1500];
function penAt(p,t){const k=clamp((t-p.a)/(p.b-p.a),0,1);if(p.path)return p.path(eo(k));const n=Math.max(1,(p.x1-p.x0)/(p.size*.42));return[lerp(p.x0,p.x1,k),p.y+Math.sin(k*n*Math.PI*2)*p.size*.2+p.size*.06]}
function pencil(t){let x,y,up=0,cur=null,prev=null,next=null;for(const p of PEN){if(t>=p.a&&t<=p.b)cur=p;else if(p.b<t)prev=p;else if(p.a>t&&!next)next=p}
 if(cur)[x,y]=penAt(cur,t);else{const A=prev?penAt(prev,prev.b):REST,B=next?penAt(next,next.a):REST,ta=prev?prev.b:-9,tb=next?next.a:1e9;
  if(tb-ta<.75){const k=io((t-ta)/(tb-ta));x=lerp(A[0],B[0],k);y=lerp(A[1],B[1],k);up=Math.sin(Math.PI*k)}
  else if(t-ta<.5){const k=io((t-ta)/.5);x=lerp(A[0],REST[0],k);y=lerp(A[1],REST[1],k);up=k}else if(tb-t<.5){const k=io((t-tb+.5)/.5);x=lerp(REST[0],B[0],k);y=lerp(REST[1],B[1],k);up=1-k}else return}
 const s=SPEC.penSize||1.0,z=1100*s*.62;ctx.save();ctx.globalAlpha*=.6*(1-.45*up);ctx.globalCompositeOperation='multiply';ctx.drawImage(IM.pen_sh,x-z/2+up*34,y-z/2+up*40,z,z);ctx.restore();ctx.drawImage(IM.pen,x-z/2,y-z/2-up*26,z,z)}
// ---------- header (brand) + captions (calm)
function header(t){ctx.save();ctx.font='800 34px Inter';ctx.fillStyle='rgba(29,59,110,.72)';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText(BRAND,540,142);
 if(SPEC.pill){ctx.font='800 30px Inter';const w=ctx.measureText(SPEC.pill).width+52;ctx.fillStyle=ACC;ctx.beginPath();ctx.roundRect(540-w/2,172,w,56,28);ctx.fill();ctx.fillStyle='#fff';ctx.textBaseline='middle';ctx.fillText(SPEC.pill,540,202)}ctx.restore()}
const CAPS=[];CAPTXT.forEach((s,l)=>{if(!s)return;const ps=s.split(/(?<=[.!?])\s+|\|/).map(p=>p.trim()).filter(Boolean);let c=0;const n=s.length;for(const p of ps){const i=s.indexOf(p,c),d=VO[l][1]-VO[l][0];CAPS.push([VO[l][0]+i/n*d,VO[l][0]+(i+p.length)/n*d+.3,p]);c=i+p.length}});for(let i=0;i+1<CAPS.length;i++)CAPS[i][1]=Math.min(CAPS[i][1],CAPS[i+1][0]-.02);
function caps(t){for(const[a,b,s]of CAPS){if(t<a-.05||t>b)continue;const k=Math.min(prog(t,a-.05,.14),1-prog(t,b-.12,.12));ctx.save();ctx.globalAlpha=k;ctx.font='700 50px Inter';const y=SPEC.capY||1490,L=[''];for(const x of s.split(' ')){const q=(L[L.length-1]+' '+x).trim();if(ctx.measureText(q).width>840&&L[L.length-1])L.push(x);else L[L.length-1]=q}const w=Math.max(...L.map(x=>ctx.measureText(x).width))+60,h=L.length*62+28;
  ctx.fillStyle='rgba(255,255,255,.95)';ctx.shadowColor='rgba(60,50,30,.22)';ctx.shadowBlur=20;ctx.shadowOffsetY=6;ctx.beginPath();ctx.roundRect(540-w/2,y-h/2,w,h,20);ctx.fill();ctx.shadowColor='transparent';ctx.fillStyle=C.ink;ctx.textAlign='center';ctx.textBaseline='middle';L.forEach((x,i)=>ctx.fillText(x,540,y+2+(i-(L.length-1)/2)*62));ctx.restore()}}
// ---------- paper with fibre + real light falloff
const pg=document.createElement('canvas');pg.width=W+240;pg.height=H+240;{const b=pg.getContext('2d'),w=pg.width,h=pg.height;b.fillStyle='#FAF8F1';b.fillRect(0,0,w,h);b.strokeStyle='#C9DBEA';b.lineWidth=1.6;for(let x=0;x<w;x+=40){b.beginPath();b.moveTo(x+.5,0);b.lineTo(x+.5,h);b.stroke()}for(let y=0;y<h;y+=40){b.beginPath();b.moveTo(0,y+.5);b.lineTo(w,y+.5);b.stroke()}
 b.strokeStyle='rgba(214,58,58,.5)';b.lineWidth=3;b.beginPath();b.moveTo(200,0);b.lineTo(200,h);b.stroke();
 const d=b.getImageData(0,0,w,h),a=d.data;let r=12345;const n=w*h;const lo=new Float32Array((w>>2)*(h>>2)+w);for(let i=0;i<lo.length;i++){r=(r*1103515245+12345)&0x7fffffff;lo[i]=(r/0x7fffffff-.5)}for(let i=0;i<n;i++){r=(r*1103515245+12345)&0x7fffffff;const x=i%w,y=(i/w)|0;const v=(r/0x7fffffff-.5)*5+lo[(y>>2)*(w>>2)+(x>>2)]*3.5;a[i*4]+=v;a[i*4+1]+=v;a[i*4+2]+=v}b.putImageData(d,0,0)}
const li=document.createElement('canvas');li.width=W;li.height=H;{const b=li.getContext('2d');let g=b.createRadialGradient(260,420,200,420,760,1500);g.addColorStop(0,'rgb(255,253,248)');g.addColorStop(.45,'rgb(244,239,229)');g.addColorStop(1,'rgb(206,199,190)');b.fillStyle=g;b.fillRect(0,0,W,H)}
const CAMK=(SPEC.cam||[]).map(k=>({...k,t:T(k.at)})).sort((a,b)=>a.t-b.t);
function cam(t){const c={z:1,x:540,y:960,r:0};CAMK.forEach((k,i)=>{if(t<k.t)return;const e=k.t<0?1:io((t-k.t)/(k.d||1.5));for(const n of['z','x','y','r'])if(k[n]!=null)c[n]=lerp(c[n],k[n],e)});return c}
function frame(fi){const t=fi/FPS,c=cam(t);ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.save();ctx.translate(540,960);ctx.rotate(c.r*Math.PI/180);ctx.scale(c.z,c.z);ctx.translate(-c.x,-c.y);
 ctx.drawImage(pg,-120,-120);for(const o of SC)if(o.t==='mark')ink(o,t);for(const q of WR)drawWrite(q,t);for(const o of SC)if(['box','line','strike','brace'].includes(o.t))ink(o,t);header(t);drawCubes(t);pencil(t);ctx.restore();
 ctx.save();ctx.globalCompositeOperation='multiply';ctx.drawImage(li,0,0);ctx.restore();caps(t)}
Promise.all(LOADS).then(()=>{window.frame=frame});window.NFR=Math.round(DUR*FPS);window.WRITES=[];window.SFXDATA={SND,DUR,W:[],X:[],K:[]};

// ---------- layout check (printed by make.sh preview)
{const bx=WR.map(q=>({x0:q.ax,x1:q.ax+q.w,y0:q.y-q.size*.42,y1:q.y+q.size*.42,a:q.t,b:q.out!=null?q.out:1e9,n:q.L.map(l=>l.tk.s||l.tk.n+'/'+l.tk.d).join(' '),e:Math.max(...q.ps.map(p=>p[0]+p[1]))}));
 for(const b of bx){if(b.x0<34||b.x1>1046||b.y1>1560)console.log('OFFPAGE',b.n,Math.round(b.x0),Math.round(b.x1),Math.round(b.y1))}
 for(let i=0;i<bx.length;i++)for(let j=i+1;j<bx.length;j++){const a=bx[i],b=bx[j];if(a.a<b.b&&b.a<a.b&&a.x0<b.x1&&b.x0<a.x1&&a.y0<b.y1&&b.y0<a.y1)console.log('OVERLAP',a.n,'<>',b.n)}
 const cy=SPEC.capY||1490;for(const b of bx)if(b.y1>cy-44&&b.y0<cy+44)console.log('OVERLAP caption <>',b.n);
 for(const g of Object.values(G)){const s=g.s||66,Y0=g.y+(g.rows-.5)*P*s*SQ+s*CQ;if((g.cols*P*s)/2+Math.abs(g.x-540)>510)console.log('OFFPAGE cubes',g.id||'a');
  for(const b of bx){const t=Math.max(b.e,0)+.05;if(t<g.T||(g.sweep!=null&&t>g.sweep))continue;let hit=false;for(const tt of[t,Math.min(b.b,DUR-1.2)-.02]){if(tt<t)continue;for(let j=0;j<g.rows&&!hit;j++)for(let i=0;i<g.cols;i++){const q=cube(g,i,j,tt);if(q.hid)continue;const X=g.x+q.x*P*s,Y=Y0-q.y*P*s*SQ;if(X+s/2>b.x0&&X-s/2<b.x1&&Y+s*(CQ+SQ)/2>b.y0&&Y-s*(CQ+SQ)/2<b.y1){hit=true;break}}}if(hit)console.log('OVERLAP cubes <>',b.n)}}}
