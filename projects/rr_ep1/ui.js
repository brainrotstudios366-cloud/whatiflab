// ===== Rendered Reality UI layer (16:9) =====
const COL={cyan:'#7FE3FF',amber:'#FFD84A',coral:'#FF6F8F',mint:'#7DFF9A',ice:'#EEF6FF',navy:'rgba(4,10,24,0.62)'};
ACC['*']=COL.cyan;ACC['_']=COL.amber;ACC['~']=COL.coral;ACC['^']=COL.mint;
function fmt(n){return Math.round(n).toLocaleString('en-US')}
function fa(t,t0,t1,fi=.35,fo=.3){if(t<t0||t>t1)return 0;return Math.min(seg(t,t0,t0+fi),1-seg(t,t1-fo,t1))}
function txt(s,x,y,size,wt,col,a,align='left',ls=0){ctx.save();ctx.globalAlpha=a;ctx.font=`${wt} ${size}px Montserrat`;ctx.letterSpacing=ls+'px';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.shadowColor='rgba(0,0,0,0.6)';ctx.shadowBlur=size*.3;ctx.fillText(s,x,y);ctx.restore()}
function tw(s,size,wt,ls=0){ctx.save();ctx.font=`${wt} ${size}px Montserrat`;ctx.letterSpacing=ls+'px';const w=ctx.measureText(s).width;ctx.restore();return w}
function glass(x,y,w,h,a,r=22,edge=COL.cyan){ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(6,14,32,0.58)';ctx.strokeStyle=edge;ctx.globalAlpha=a;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.globalAlpha=a*.35;ctx.lineWidth=2;ctx.stroke();
  ctx.globalAlpha=a*.08;const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#fff');g.addColorStop(.5,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fill();ctx.restore()}
// rich line left/center aligned at x
function rich(s,x,y,size,wt,a,align='center',maxW=1700){ctx.save();ctx.font=`${wt} ${size}px Montserrat`;const parts=[];const re=/([*_~^])([^*_~^]+)\1|([^*_~^]+)/g;let m;while((m=re.exec(s)))parts.push(m[3]!=null?[m[3],null]:[m[2],m[1]]);
  const tot=parts.reduce((w,p)=>w+ctx.measureText(p[0]).width,0);const sc=tot>maxW?maxW/tot:1;ctx.translate(x,y);ctx.scale(sc,sc);let cx=align==='center'?-tot/2:0;ctx.textBaseline='middle';ctx.globalAlpha=a;
  ctx.shadowColor='rgba(0,0,0,0.6)';ctx.shadowBlur=size*.35;ctx.shadowOffsetY=size*.05;for(const[t,k]of parts){ctx.fillStyle=k?ACC[k]:COL.ice;ctx.fillText(t,cx,0);cx+=ctx.measureText(t).width}ctx.restore();return tot*sc}
// ---------- readout (series signature) ----------
// R = {dist, sun, temp:[[label,val,col],...], a}
function readout(t,R){if(!R||R.a<=0)return;const a=R.a;const x=96,y=74;const rows=[['DISTANCE TO SUN',R.dist==null?'—':fmt(R.dist)+' km',R.distCol||COL.ice],['SUNLIGHT × EARTH',R.sun==null?'—':'×'+(R.sun<10?R.sun.toFixed(1):fmt(R.sun)),R.sunCol||COL.ice]];
  const tl=R.temp||[];let h=2*86+(tl.length?tl.length*64+30:60);let w=520;for(const r of tl)w=Math.max(w,tw(r[1],40,800)+tw(r[0],22,700,5)+80);
  glass(x-30,y-34,w,h,a*.85,20);
  let yy=y;for(const[l,v,c]of rows){txt(l,x,yy,22,700,COL.cyan,a*.9,'left',5);txt(v,x,yy+38,42,800,c,a);yy+=86}
  txt('TEMPERATURE',x,yy,22,700,COL.cyan,a*.9,'left',5);yy+=38;
  if(!tl.length){txt('—',x,yy,42,800,'rgba(238,246,255,'+(0.35+0.35*Math.sin(t*4))+')',a)}
  else for(const[l,v,c,k]of tl){const s=k==null?1:k;txt(l,x,yy,20,700,'rgba(238,246,255,0.7)',a*s,'left',4);txt(v,x+tw(l,20,700,4)+18,yy,40,800,c,a*s);if(c===COL.coral)glowAt(x+tw(l,20,700,4)+18+tw(v,40,800)/2,yy,120,'255,111,143',.12*a*s);yy+=64}}
// ---------- glass fact card (bottom right) ----------
function card(t,t0,t1,label,val,src,opt={}){const a=fa(t,t0,t1);if(a<=0)return;const r=easeOut(seg(t,t0,t0+.5));const sz=opt.size||56;
  const cwid=src?tw(src,18,700,3)+60:0;const lw=tw(label,22,700,5)+cwid,vw=tw(val.replace(/[*_~^]/g,''),sz,800),sw=opt.sub?tw(opt.sub,28,400):0;const w=Math.max(lw,vw,sw)+80;const h=opt.sub?190:150;
  const x=(opt.x!=null?opt.x:W-96-w)+(1-r)*40,y=opt.y!=null?opt.y:H-96-h-(src?0:0);glass(x,y,w,h,a);
  txt(label,x+40,y+38,22,700,COL.cyan,a,'left',5);rich(val,x+40,y+92,sz,800,a,'left',1400);if(opt.sub)txt(opt.sub,x+40,y+146,28,400,'rgba(238,246,255,0.8)',a);
  if(src){const cw=tw(src,18,700,3)+28;ctx.save();ctx.globalAlpha=a*.9;ctx.fillStyle='rgba(127,227,255,0.14)';ctx.beginPath();ctx.roundRect(x+w-cw-18,y+16,cw,32,16);ctx.fill();ctx.restore();txt(src,x+w-cw-4,y+32,18,700,COL.cyan,a*.9,'left',3)}}
// ---------- hero line (lower centre) ----------
function hero(t,t0,t1,s,y=H-170,size=64){const a=fa(t,t0,t1);if(a<=0)return;const r=easeOut(seg(t,t0,t0+.5));
  ctx.save();ctx.globalAlpha=a*.55;ctx.translate(W/2,y);ctx.scale((tw(s.replace(/[*_~^]/g,''),size,800)/2+160)/100,size*1.1/100);const g=ctx.createRadialGradient(0,0,0,0,0,100);g.addColorStop(0,'rgba(0,4,14,0.9)');g.addColorStop(1,'rgba(0,4,14,0)');ctx.fillStyle=g;ctx.fillRect(-100,-100,200,200);ctx.restore();
  rich(s,W/2,y+(1-r)*22,size,800,a)}
function sub(t,t0,t1,s,y=H-100,size=34){const a=fa(t,t0,t1);if(a>0)rich(s,W/2,y,size,300,a)}
// ---------- small caps ----------
function caps(t,t0,t1,s,x,y,col,align='center',size=26){const a=fa(t,t0,t1);if(a>0)txt(s,x,y,size,700,col||'rgba(238,246,255,0.85)',a,align,9)}
// ---------- lower third ----------
function lower(t,t0,t1,label,val){const a=fa(t,t0,t1);if(a<=0)return;const r=easeOut(seg(t,t0,t0+.6));const x=96,y=H-150;ctx.save();ctx.globalAlpha=a;ctx.fillStyle=COL.cyan;ctx.fillRect(x,y-40,4,92*r);ctx.restore();
  txt(label,x+24,y-18,22,700,COL.cyan,a,'left',6);txt(val,x+24,y+22,40,700,COL.ice,a*r)}
// ---------- chapter card ----------
function chapter(t,t0,n,title,dur=2.6){const t1=t0+dur;const a=fa(t,t0,t1,.4,.5);if(a<=0)return;ctx.save();ctx.globalAlpha=a*.55;ctx.fillStyle='#02060f';ctx.fillRect(0,0,W,H);ctx.restore();
  const r=easeOut(seg(t,t0,t0+.8));caps(t,t0,t1,'CHAPTER '+n,W/2,H/2-70,COL.cyan);rich(title,W/2,H/2+10+(1-r)*20,86,800,a);ctx.save();ctx.globalAlpha=a;ctx.fillStyle=COL.cyan;const lw=260*r;ctx.fillRect(W/2-lw/2,H/2+84,lw,3);ctx.restore()}
// ---------- letterbox ----------
function letterbox(k){if(k<=0)return;const h=k*(H-W/2.39)/2;ctx.fillStyle='#000';ctx.fillRect(0,0,W,h);ctx.fillRect(0,H-h,W,h)}
function flash(k,col='255,255,255'){if(k<=0)return;ctx.save();ctx.globalAlpha=Math.min(k,1);ctx.fillStyle=`rgb(${col})`;ctx.fillRect(0,0,W,H);ctx.restore()}
function fadeBlack(k){if(k<=0)return;ctx.save();ctx.globalAlpha=Math.min(k,1);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.restore()}
