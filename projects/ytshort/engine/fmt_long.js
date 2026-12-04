// ===================== LESSON ENGINE (landscape 1920x1080 long video from SPEC.sections) =====================
// SPEC.mode='long'. Each section = one notebook page (1080 px); camera scrolls page to page. Steps flow top->bottom in columns C / L / R.
const SECH=[],SECY=[],CAM=[[0,0]],CHAPS=[];
const backK=k=>{const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const LANG=SPEC.lang==='en'?'en':'de';
const TXT={
 de:{T:'WAHR',F:'FALSCH',wrong:'FALSCH!',right:'RICHTIG!',guess:'Pause drücken & mitrechnen!',tip:'💡 PROFI-TIPP',like:'👍 Like',sub:'🔔 Abonnieren',ctaTitle:'Kurze Pause! 🙌',ctaSub:'Wenn dir das hilft:',recap:'Kurz zusammengefasst',next:'Nächstes Video:',ex:'✏️ JETZT DU'},
 en:{T:'TRUE',F:'FALSE',wrong:'WRONG!',right:'CORRECT!',guess:'Pause & solve it yourself!',tip:'💡 PRO TIP',like:'👍 Like',sub:'🔔 Subscribe',ctaTitle:'Quick break! 🙌',ctaSub:'If this helps you:',recap:'Quick recap',next:'Next video:',ex:'✏️ YOUR TURN'}}[LANG];
const ACC=SPEC.accent||'#7B2FF7';
const COLS={ink:C.ink,red:C.red,green:C.green,blue:C.blue,accent:ACC,orange:C.org,purple:C.pur,gray:'#6B7A90',teal:'#0CA678',pink:'#D6336C'};
const col=c=>COLS[c]||c||C.ink;
const BRAND=SPEC.brand||(SPEC.channel==='kanal2'?'√ RootWork Math':'√ Wurzelwerk.Mathe');
const CDS=[],POPS=[],PGS=[];
function T(at,def){if(at==null||at===true)return def!=null?def:-1;if(at==='start')return -1;if(typeof at==='number')return E(at,0);
 const[l,x,d]=at;if(x==='end')return LE(l)+(d||0);if(typeof x==='string')return Wd(l,x)+(d||0);return E(l,x||0)+(d||0)}
const IF=(w,s)=>`${w} ${s}px Inter, "Noto Color Emoji"`;
function wrapW(text,size,maxW,meas){const words=String(text).split(' ');const L=[''];for(const w of words){const tt=(L[L.length-1]+' '+w).trim();if(meas(tt,size)>maxW&&L[L.length-1])L.push(w);else L[L.length-1]=tt}return L}
const twH=(s,size)=>tw(s,size),twI=(w)=>(s,size)=>{ctx.font=IF(w,size);return ctx.measureText(s).width};
function parseToks(text){const out=[];const re=/\[([^\]\/]+)\/([^\]]+)\]/g;let i=0,m;while((m=re.exec(text))){const pre=text.slice(i,m.index).trim();if(pre)out.push(S(pre));out.push(F(m[1].trim(),m[2].trim()));i=re.lastIndex}const rest=text.slice(i).trim();if(rest)out.push(S(rest));return out}
function fitSize(toks,size,maxW,min){while(size>(min||36)&&totalW(toks,size)>maxW)size-=3;return size}
const HASFR=L=>/\[[^\]\/]+\/[^\]]+\]/.test(L);
function drawLineC(L,x,y,size,c){const toks=parseToks(L);if(toks.some(k=>k.n!=null)){const Ly=layoutT(toks,size);const w=Ly[Ly.length-1].x+Ly[Ly.length-1].w;ctx.save();Ly.forEach(l=>drawTok(l.tk,x-w/2+l.x,y,size,c));ctx.restore()}else{ctx.font=HF(size);ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle';ftm(L,x,y)}}
const popScale=(t,t0,d)=>{const k=prog(t,t0,d||0.4);return[k,lerp(0.35,1,backK(eo(k)))]};
// ---------- pages / columns
const TOP=300,BOT=890,GAP=SPEC.gap||24;const COLX={C:[960,1500],L:[570,780],R:[1390,760]};
let CS=-1,FY={L:TOP,R:TOP},CUR=null;
function newSec(t){SECY.push(SECH.reduce((a,b)=>a+b,0));SECH.push(1080);CS=SECH.length-1;if(CS>0)CAM.push([t,SECY[CS]]);FY={L:TOP,R:TOP};return CS}
function reserve(h,t,c){c=c||'C';let y=c==='C'?Math.max(FY.L,FY.R):FY[c];if(y+h>BOT&&y>TOP+1){newSec(t-0.6);if(CUR)heading(CS,t-0.3,CUR.badge?CUR.badge+' ·':'',CUR.title,true);y=TOP}
 if(c==='C'){FY.L=FY.R=y+h+GAP}else FY[c]=y+h+GAP;if(y+h>BOT+4)console.log('OVERFLOW',Math.round(y+h-BOT));return y}
function heading(s,t0,badge,title,cont){ctx.font=IF(800,34);const bw=badge?ctx.measureText(badge).width+44:0;const ts=cont?60:80;
 custom(s,t0,t=>{const k=prog(t,t0,0.45);if(k<=0)return;ctx.save();ctx.globalAlpha*=Math.min(1,k*2);const sc=lerp(0.6,1,backK(eo(k)));
  if(badge){ctx.save();ctx.translate(170+bw/2,150);ctx.scale(sc,sc);ctx.fillStyle=ACC;ctx.beginPath();ctx.roundRect(-bw/2,-28,bw,56,28);ctx.fill();ctx.fillStyle='#fff';ctx.font=IF(800,34);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(badge,0,2);ctx.restore()}
  ctx.font=HF(ts);ctx.fillStyle=C.ink;ctx.textAlign='left';ctx.textBaseline='middle';const x0=badge?170+bw+24:170;reveal(x0,150,tw(title,ts),ts,clamp(k*1.3,0,1),C.ink,()=>ftm(title,x0,154));
  const w=tw(title,ts);const ku=eo(prog(t,t0+0.4,0.5));if(ku>0)hline(x0,150+ts*0.55,x0+w*ku,150+ts*0.55,ACC,5,1,x0);ctx.restore()});WRITES.push([t0,0.6])}
// ---------- primitives (sec = CS)
function stamp2(s,t0,x,y,txt,size,c,rot,snd){(snd==='chime'?CK:XS).push(t0);custom(s,t0,t=>{const k=prog(t,t0,0.35);if(k<=0)return;const sc=lerp(2.2,1,eo(k));ctx.save();ctx.globalAlpha*=Math.min(1,k*2);ctx.translate(x,y);ctx.rotate(rot==null?-0.1:rot);ctx.scale(sc,sc);ctx.font=HF(size);const w=ctx.measureText(txt).width;
  ctx.fillStyle='rgba(251,250,244,0.88)';ctx.fillRect(-w/2-24,-size*0.62,w+48,size*1.2);ctx.strokeStyle=c;ctx.lineWidth=7;ctx.strokeRect(-w/2-24,-size*0.62,w+48,size*1.2);ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,0,4);ctx.restore()})}
function ringR(s,t0,r,c){WRITES.push([t0,0.4]);custom(s,t0,t=>{const k=eo(prog(t,t0,0.5));if(k<=0)return;const cx=r[0]+r[2]/2,cy=r[1]+r[3]/2,rx=r[2]/2+14,ry=r[3]/2+10;ctx.save();ctx.strokeStyle=c;ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<=60*k;i++){const a=-Math.PI*0.6+i/60*Math.PI*2.15,wob=1+0.03*Math.sin(i*1.7);const px=cx+Math.cos(a)*rx*wob,py=cy+Math.sin(a)*ry*wob;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.stroke();ctx.restore()})}
function deco(s,t,w){const rr=tokRect(w,0,w.L.length-1,s.type==='big'?24:16);const bc=typeof s.box==='string'?col(s.box):(s.type==='big'?ACC:C.green);
 if(s.mark)marker(CS,T(s.mark,t+0.5),rr);if(s.box||(s.type==='big'&&s.box!==false))boxE(CS,T(s.boxAt,t+0.55),rr,bc,6);
 if(s.ring)ringR(CS,T(s.ring,t+0.6),rr,typeof s.ringColor==='string'?col(s.ringColor):ACC);if(s.strike)strike(CS,T(s.strike,t+0.7),rr,C.red);
 if(s.check)check(CS,T(s.check,t+0.6),Math.min(1840,rr[0]+rr[2]+46),rr[1]+rr[3]/2,24);if(s.cross)cross(CS,T(s.cross,t+0.6),Math.min(1840,rr[0]+rr[2]+46),rr[1]+rr[3]/2,22)}
const ST={
 eq(s,t){const c=s.col||'C',[cx,mw]=COLX[c];const big=s.type==='big';const toks=parseToks(s.text);const fr=toks.some(k=>k.n!=null);const size=fitSize(toks,s.size||(big?130:96),s.maxW||mw);const h=size*(fr?2.0:1.3);const y=reserve(h,t,c)+h/2;
  const al=s.align||'c';const x=al==='l'?cx-mw/2:cx;const w=write(CS,t,x,y,toks,size,col(s.color||(big?'accent':'ink')),{align:al,per:fr?0.22:(s.per||0)});deco(s,t,w)},
 big(s,t){ST.eq(s,t)},
 text(s,t){const c=s.col||'C',[cx,mw]=COLX[c];const size=s.size||62;const lines=wrapW(s.text,size,s.maxW||mw,twH);const lh=size*1.2;const y0=reserve(lines.length*lh,t,c);const al=s.align||'c';
  lines.forEach((L,i)=>note(CS,t+i*0.3,al==='l'?cx-mw/2:cx,y0+lh*(i+0.5),L,size,col(s.color||'ink'),{align:al}))},
 list(s,t){const c=s.col||'C',[cx,mw]=COLX[c];const size=s.size||58;const lh=size*1.3;const x0=cx-mw/2+(c==='C'?160:10);const items=s.items.map(it=>wrapW(it,size,mw-(c==='C'?320:60),twH));const h=items.reduce((a,L)=>a+L.length*lh,0)+(items.length-1)*10;let y=reserve(h,t,c);
  items.forEach((L,i)=>{const ti=s.times?T(s.times[i]):t+i*0.8;const yy=y+lh/2;CK.push(ti);custom(CS,ti,tt=>{const[k,sc]=popScale(tt,ti,0.35);if(k<=0)return;ctx.save();ctx.translate(x0+12,yy);ctx.scale(sc,sc);ctx.fillStyle=ACC;ctx.beginPath();ctx.arc(0,0,11,0,7);ctx.fill();ctx.restore()});
   L.forEach((ln,j)=>note(CS,ti+0.1+j*0.25,x0+44,y+lh*(j+0.5),ln,size,col(s.color||'ink'),{}));y+=L.length*lh+10})},
 tip(s,t){const c=s.col||'C',[cx,mw]=COLX[c];const w=Math.min(mw,s.w||1300),size=s.size||56;const lines=wrapW(s.text,size,w-80,twH);const h=78+lines.length*size*1.2+24;const y0=reserve(h,t,c);const x0=cx-w/2;POPS.push(t);
  custom(CS,t,tt=>{const k=eo(prog(tt,t,0.5));if(k<=0)return;ctx.save();ctx.globalAlpha*=k;ctx.fillStyle='rgba(255,224,70,0.28)';ctx.beginPath();ctx.roundRect(x0,y0,w,h,18);ctx.fill();ctx.strokeStyle='rgba(232,161,0,0.8)';ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.stroke();ctx.setLineDash([]);
   ctx.font=IF(900,30);ctx.fillStyle='#B07800';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(s.title||TXT.tip,x0+30,y0+40);ctx.restore()});
  lines.forEach((L,i)=>note(CS,t+0.35+i*0.3,x0+36,y0+78+size*1.2*(i+0.5),L,size,col(s.color||'ink'),{}))},
 emoji(s,t){const c=s.col||'C',[cx]=COLX[c];const size=s.size||110;const h=size*1.3;const y=reserve(h,t,c)+h/2;POPS.push(t);
  custom(CS,t,tt=>{const[k,sc]=popScale(tt,t);if(k<=0)return;ctx.save();ctx.globalAlpha*=Math.min(1,k*3);ctx.translate(cx,y);ctx.scale(sc,sc);ctx.font=HF(size);ctx.fillStyle=col(s.color||'ink');ctx.textAlign='center';ctx.textBaseline='middle';ftm(s.text,0,0);ctx.restore()})},
 arrow(s,t){const c=s.col||'C',[cx]=COLX[c];const h=s.h||90;const y0=reserve(h,t,c);const cc=col(s.color||'accent');WRITES.push([t,0.4]);
  custom(CS,t,tt=>{const k=eo(prog(tt,t,0.45));if(k<=0)return;hline(cx,y0+6,cx,y0+6+(h-12)*k,cc,5,1,cx);if(k>0.95){hline(cx,y0+h-6,cx-16,y0+h-26,cc,5);hline(cx,y0+h-6,cx+16,y0+h-26,cc,5)}
   if(s.label){ctx.save();ctx.globalAlpha*=prog(tt,t+0.2,0.3);ctx.font=HF(s.size||56);ctx.fillStyle=cc;ctx.textAlign='left';ctx.textBaseline='middle';ftm(s.label,cx+36,y0+h/2);ctx.restore()}})},
 sticky(s,t){const c=s.col||'C',[cx,mw]=COLX[c];const w=Math.min(mw,s.w||900),size=s.size||72,ss=s.subSize||40;const lab=s.label;const lines=wrapW(s.text,size,w-80,twH);const sub=s.sub?wrapW(s.sub,ss,w-60,twI(800)):[];
  const lhs=lines.map(L=>HASFR(L)?size*1.9:size*1.15);const h=(lab?52:30)+lhs.reduce((a,b)=>a+b,0)+(sub.length?14+sub.length*ss*1.25:0)+28;const y0=reserve(h,t,c);const rot=s.rot==null?-0.018:s.rot;const bg=s.color||'#FFE97A';WRITES.push([t,0.3]);POPS.push(t);
  custom(CS,t,tt=>{const[k,sc]=popScale(tt,t);if(k<=0)return;ctx.save();ctx.globalAlpha*=Math.min(1,k*2);ctx.translate(cx,y0+h/2);ctx.rotate(rot);ctx.scale(sc,sc);ctx.shadowColor='rgba(0,0,0,0.18)';ctx.shadowBlur=18;ctx.shadowOffsetY=8;ctx.fillStyle=bg;ctx.fillRect(-w/2,-h/2,w,h);ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle='rgba(255,255,255,0.35)';ctx.fillRect(-w/2,-h/2,w,18);
   ctx.textAlign='center';ctx.textBaseline='middle';if(lab){ctx.font=IF(900,28);ctx.fillStyle=ACC;ctx.fillText(lab,0,-h/2+34)}let yy=-h/2+(lab?52:30);lines.forEach((L,i)=>{drawLineC(L,0,yy+lhs[i]/2,size,col(s.textColor||'ink'));yy+=lhs[i]});yy+=size*0.55;ctx.textAlign='center';ctx.textBaseline='middle';
   if(sub.length){yy+=14-size*0.7+ss*0.5;ctx.font=IF(800,ss);ctx.fillStyle=col(s.subColor||'accent');for(const L of sub){ctx.fillText(L,0,yy);yy+=ss*1.25}}ctx.restore()})},
 options(s,t){const c=s.col||'C',[cx,mw]=COLX[c];const n=s.items.length,ch=s.cardH||96,gap=18,h=n*ch+(n-1)*gap;const cw=Math.min(mw,s.w||900);const y0=reserve(h,t,c);const tr=s.reveal!=null?T(s.reveal):1e9;const labs=['A','B','C','D'];if(tr<1e8)CK.push(tr);
  s.items.forEach((it,i)=>{const ti=s.times?T(s.times[i]):t+i*0.32;POPS.push(ti);const yc=y0+i*(ch+gap)+ch/2,ok=i===s.correct;const toks=parseToks(String(it));const size=fitSize(toks,s.size||60,cw-220,36);
   custom(CS,ti,tt=>{const[k,sc]=popScale(tt,ti,0.35);if(k<=0)return;const r=prog(tt,tr,0.35);ctx.save();ctx.globalAlpha*=Math.min(1,k*2)*(ok?1:1-0.55*r);ctx.translate(cx,yc);ctx.scale(sc,sc);
    ctx.shadowColor='rgba(29,59,110,0.16)';ctx.shadowBlur=14;ctx.shadowOffsetY=5;ctx.fillStyle=ok&&r>0?`rgba(${Math.round(255-217*r)},${Math.round(255-61*r)},${Math.round(255-126*r)},1)`:'#fff';ctx.beginPath();ctx.roundRect(-cw/2,-ch/2,cw,ch,24);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    ctx.lineWidth=ok&&r>0?6:3;ctx.strokeStyle=ok&&r>0?C.green:'rgba(29,59,110,0.35)';ctx.stroke();ctx.fillStyle=ok&&r>0?C.green:ACC;ctx.beginPath();ctx.arc(-cw/2+60,0,32,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font=IF(900,34);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(labs[i],-cw/2+60,2);
    const L=layoutT(toks,size);const tw_=L[L.length-1].x+L[L.length-1].w;L.forEach(l=>drawTok(l.tk,-tw_/2+20+l.x,0,size,ok&&r>0?'#fff':C.ink));
    if(!ok&&r>0){hline(-cw/2+30,-28,-cw/2+90,28,C.red,6,clamp(r*2,0,1));hline(-cw/2+90,-28,-cw/2+30,28,C.red,6,clamp(r*2-1,0,1))}ctx.restore()})})},
 countdown(s,t){const c=s.col||'C',[cx]=COLX[c];const secs=s.secs||10;const t0=s.start!=null?T(s.start):LE(s.at)+0.12;const h=230;const y0=reserve(h,t0-0.3,c);const cy=y0+95,R=80;CDS.push([t0,secs]);const label=s.label||TXT.guess;
  custom(CS,t0-0.25,tt=>{const k=prog(tt,t0-0.25,0.3);if(k<=0)return;const out=s.hideAfter===false?0:prog(tt,t0+secs+0.25,0.4);if(out>=1)return;const e=clamp(tt-t0,0,secs);const left=Math.ceil(secs-e-1e-6);
   ctx.save();ctx.globalAlpha*=Math.min(1,k*2)*(1-out);ctx.fillStyle='rgba(255,255,255,0.95)';ctx.shadowColor='rgba(29,59,110,0.18)';ctx.shadowBlur=18;ctx.beginPath();ctx.arc(cx,cy,R+16,0,7);ctx.fill();ctx.shadowBlur=0;
   ctx.lineWidth=14;ctx.strokeStyle='rgba(29,59,110,0.12)';ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();ctx.strokeStyle=left<=2?C.red:ACC;ctx.lineCap='round';ctx.beginPath();ctx.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-e/secs));ctx.stroke();
   const fr=e%1;const ps=left>0?1+0.15*Math.max(0,1-fr*4):1;ctx.translate(cx,cy);ctx.scale(ps,ps);ctx.fillStyle=left<=2?C.red:C.ink;ctx.font=IF(900,82);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(left>0?String(left):'⏰',0,5);ctx.restore();
   ctx.save();ctx.globalAlpha*=Math.min(1,k*2)*(1-out);ctx.font=HF(54);ctx.fillStyle=ACC;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,cx,y0+212);ctx.restore()})},
 stamp(s,t){const c=s.col||'C',[cx]=COLX[c];const size=s.size||110,cc=col(s.color||'red');let y,x=s.x||cx;if(s.y){y=s.y}else{const h=size*1.45;y=reserve(h,t,c)+h/2}stamp2(CS,t,x,y,s.text||TXT.wrong,size,cc,s.rot,s.sound||(cc===C.green?'chime':'buzz'))},
 verdict(s,t){ST.stamp(Object.assign({},s,{text:s.value?TXT.T:TXT.F,color:s.value?'green':'red',sound:s.value?'chime':'buzz'}),t)},
 space(s,t){reserve(s.h||40,t,s.col||'C')},
 clear(s,t){newSec(t-0.6);if(CUR)heading(CS,t-0.3,CUR.badge?CUR.badge+' ·':'',CUR.title,true)}};
function btn(s,t0,x,y,w,h,bg,txt,fs){POPS.push(t0);CK.push(t0+0.15);custom(s,t0,t=>{const k=prog(t,t0,0.45);if(k<=0)return;const pu=1+0.035*Math.sin((t-t0)*6);const sc=lerp(0.4,1,backK(eo(k)))*pu;ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.fillStyle=bg;ctx.shadowColor='rgba(0,0,0,0.18)';ctx.shadowBlur=18;ctx.shadowOffsetY=6;ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,28);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle='#fff';ctx.font=IF(900,fs||64);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,0,4);ctx.restore()})}
function findW(l,words){const s=VOTXT[l].toLowerCase();for(const w of words){const i=s.indexOf(w);if(i>=0)return VO[l][0]+(i/s.length)*(VO[l][1]-VO[l][0])-0.05}return null}
// ---------- build sections
let CHAP_END_T=1e9,CTA_T=null;
(SPEC.sections||[]).forEach((sec,si)=>{const t=T(sec.at,0);newSec(si?t-0.7:0);CUR=sec;const ty=sec.type||'page';
 if(sec.chapter)CHAPS.push([si?t-0.7:0,'',sec.chapter]);
 if(ty==='cta'){CTA_T=t;const s=CS;custom(s,t-0.25,tt=>{const k=prog(tt,t-0.25,0.5);if(k<=0)return;ctx.save();ctx.globalAlpha*=Math.min(1,k*2);ctx.font=IF(900,96);ctx.fillStyle=C.ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(sec.title||TXT.ctaTitle,960,300);ctx.font=HF(64);ctx.fillStyle=ACC;ctx.fillText(sec.sub||TXT.ctaSub,960,420);ctx.restore()});
  const l=sec.at;const tl=findW(l,['like'])??t+0.8,tsb=findW(l,['abonn','subscri','abo'])??t+1.6;btn(s,tl,640,620,520,140,'#1D6FE0',TXT.like,70);btn(s,tsb,1280,620,600,140,'#E8344E',TXT.sub,70);
  (sec.steps||[]).forEach(st=>{FY={L:760,R:760};ST[st.type||'eq'](st,T(st.at,t)+(st.dt||0))});return}
 if(ty==='end'){CHAP_END_T=t-0.7;heading(CS,t-0.25,'',sec.title||TXT.recap);if(sec.summary)ST.list({items:sec.summary,times:sec.times,col:'L',size:50},t+0.6);
  const l=sec.at;const tsb=findW(l,['abonn','subscri'])??t+2;btn(CS,tsb,1390,370,620,130,'#E8344E',TXT.sub,64);FY.R=480;
  if(sec.teaser){const tt0=sec.teaserAt!=null?T(sec.teaserAt):LE(l)-2;ST.sticky({text:sec.teaser,label:TXT.next,col:'R',size:52,rot:0.02,w:700},tt0)}
  (sec.steps||[]).forEach(st=>ST[st.type||'eq'](st,T(st.at,t)+(st.dt||0)));return}
 if(sec.title)heading(CS,t-0.25,sec.badge||'',sec.title);
 (sec.steps||[]).forEach(st=>{const f=ST[st.type||'eq'];if(!f){console.log('STEP?',st.type);return}f(st,T(st.at,t)+(st.dt||0))})});
window.CTA_T=CTA_T;window.CHAPS_T=CHAPS.map(c=>[c[0],c[2]]);
// brand watermark
function overlayTop(t){ctx.save();ctx.font='800 26px Inter';ctx.fillStyle='rgba(29,59,110,0.45)';ctx.textAlign='right';ctx.textBaseline='middle';ctx.fillText(BRAND,1880,52);ctx.restore()}
// ---------- thumbnail (window.thumb() draws it; thumb.js screenshots it)
window.thumb=function(){const th=SPEC.thumb||{};ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(pg,0,0);
 const lines=th.lines||[SPEC.title];let y=270;const fs=th.size||150;
 lines.forEach((L,i)=>{ctx.font=IF(900,fs);const w=ctx.measureText(L).width;if(i===(th.markLine||0)){ctx.fillStyle='rgba(255,224,70,0.75)';ctx.beginPath();ctx.roundRect(110,y-fs*0.55,w+60,fs*1.05,14);ctx.fill()}ctx.fillStyle=i===(th.accentLine??-1)?ACC:C.ink;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(L,140,y);y+=fs*1.12});
 if(th.formula){ctx.save();ctx.translate(1450,th.formulaY||330);ctx.rotate(0.04);ctx.font=HF(th.formulaSize||110);const w=Math.max(520,tw(th.formula,th.formulaSize||110)+90);ctx.shadowColor='rgba(0,0,0,0.25)';ctx.shadowBlur=26;ctx.shadowOffsetY=10;ctx.fillStyle='#FFE97A';ctx.fillRect(-w/2,-120,w,240);ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle=C.ink;ctx.textAlign='center';ctx.textBaseline='middle';ftm(th.formula,0,6);ctx.restore()}
 if(th.stamp){ctx.save();ctx.translate(th.stampX||1450,th.stampY||690);ctx.rotate(-0.12);ctx.font=HF(150);const w=ctx.measureText(th.stamp).width;ctx.fillStyle='rgba(251,250,244,0.9)';ctx.fillRect(-w/2-30,-95,w+60,185);ctx.strokeStyle=col(th.stampColor||'red');ctx.lineWidth=10;ctx.strokeRect(-w/2-30,-95,w+60,185);ctx.fillStyle=col(th.stampColor||'red');ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(th.stamp,0,6);ctx.restore()}
 if(th.sub){ctx.font=HF(80);ctx.fillStyle=ACC;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(th.sub,150,y+20)}
 ctx.font=IF(800,40);const bw=ctx.measureText(BRAND).width+60;ctx.fillStyle=C.ink;ctx.beginPath();ctx.roundRect(110,960,bw,72,36);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(BRAND,140,998);
 ctx.drawImage(vg,0,0)};
