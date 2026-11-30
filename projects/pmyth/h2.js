// ===================== CONTENT: Prozent-Mythos-Check =====================
const SECH=[1080,1080,1080,1080,1080,1080,1080,1080,1080,1080,1300];
const SECY=[];{let y=0;for(const h of SECH){SECY.push(y);y+=h}}
const CAM=[[0,0]];const camTo=(t,sec,off)=>CAM.push([t,SECY[sec]+(off||0)]);
function seg(s,t0,p,q,col,lw,dur){WRITES.push([t0,dur||0.5]);custom(s,t0,t=>{const k=eo(prog(t,t0,dur||0.5));if(k>0)hline(p[0],p[1],q[0],q[1],col||C.ink,lw||4,k,p[0]*0.3+q[1])})}
const lab=(s,t0,x,y,str,size,col,o)=>note(s,t0,x,y,str,size||48,col||C.ink,Object.assign({align:'c'},o||{}));
function dseg(s,t0,p,q,col,lw,dur,o){o=o||{};WRITES.push([t0,dur||0.5]);custom(s,t0,t=>{let k=eo(prog(t,t0,dur||0.5));if(k<=0)return;let a=1;if(o.tOut!=null)a=1-prog(t,o.tOut,0.4);if(a<=0)return;ctx.save();ctx.globalAlpha*=a;ctx.setLineDash([14,12]);ctx.strokeStyle=col||C.ink;ctx.lineWidth=lw||3.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k);ctx.stroke();ctx.restore()})}
function hi(s,t0,p,q,col,o){o=o||{};custom(s,t0,t=>{let k=eo(prog(t,t0,0.45));if(o.tOut!=null)k*=1-prog(t,o.tOut,0.4);if(k<=0)return;ctx.save();ctx.globalAlpha=0.28;ctx.strokeStyle=col;ctx.lineWidth=o.w||22;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k);ctx.stroke();ctx.restore();if(k>0.99||o.line){ctx.save();ctx.globalAlpha=Math.min(1,k);hline(p[0],p[1],q[0],q[1],col,o.lw||5.5,1,p[0]+q[0]);ctx.restore()}})}
function arcA(s,t0,c,r,a0,a1,col,label,lr,ls,o){o=o||{};WRITES.push([t0,0.3]);custom(s,t0,t=>{let k=eo(prog(t,t0,0.5));if(k<=0)return;let al=1;if(o.tOut!=null)al=1-prog(t,o.tOut,0.4);if(al<=0)return;ctx.save();ctx.globalAlpha*=al;ctx.strokeStyle=col;ctx.lineWidth=4;ctx.lineCap='round';ctx.fillStyle=col.length===7?col+'33':col;ctx.beginPath();ctx.moveTo(c[0],c[1]);ctx.arc(c[0],c[1],r,-(a0+(a1-a0)*k)*D2R,-a0*D2R);ctx.closePath();ctx.globalAlpha*=0.5;ctx.fill();ctx.globalAlpha/=0.5;ctx.beginPath();ctx.arc(c[0],c[1],r,-(a0+(a1-a0)*k)*D2R,-a0*D2R);ctx.stroke();
  if(label&&k>0.6){const am=(a0+a1)/2*D2R,R=lr||r+34;ctx.globalAlpha*=prog(t,t0+0.3,0.3);ctx.font=HF(ls||44);ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,c[0]+Math.cos(am)*R,c[1]-Math.sin(am)*R)}ctx.restore()})}
function rsq(s,t0,c,u,v,sz){custom(s,t0,t=>{const k=eo(prog(t,t0,0.4));if(k<=0)return;sz=sz||38;const p1=[c[0]+u[0]*sz,c[1]+u[1]*sz],p2=[p1[0]+v[0]*sz,p1[1]+v[1]*sz],p3=[c[0]+v[0]*sz,c[1]+v[1]*sz];ctx.save();ctx.globalAlpha=k;hline(p1[0],p1[1],p2[0],p2[1],C.ink,3,1);hline(p2[0],p2[1],p3[0],p3[1],C.ink,3,1);ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(c[0]+(u[0]+v[0])*sz*0.5,c[1]+(u[1]+v[1])*sz*0.5,4.5,0,7);ctx.fill();ctx.restore()})}
const backK=k=>{const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};const D2R=Math.PI/180;const CA_=C.blue,CB_=C.org,CC_=C.red;
const CHAPS=[[3,'Werkzeug','Der Prozent-Faktor'],[9,'Mythos 1','+20 % / −20 %'],[14,'Mythos 2','Rabatt auf Rabatt'],[19,'Mythos 3','Prozentpunkte'],[25,'Mythos 4','Mehrwertsteuer'],[31,'Mythos 5','x % von y'],[36,'Bonus','Häufige Fehler']];
const ACC='#E8590C';
// level heading: coloured badge + title (purple accent, different from chapter style)
function headingV(s,t0,badge,title,col){col=col||PUR;custom(s,t0,t=>{const k=prog(t,t0,0.45);if(k<=0)return;const sc=lerp(0.5,1,backK(eo(k)));ctx.save();ctx.font='800 34px Inter';const bw=ctx.measureText(badge).width+44;ctx.translate(170+bw/2,140);ctx.scale(sc,sc);ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(-bw/2,-30,bw,60,30);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(badge,0,2);ctx.restore()});WRITES.push([t0,0.3]);
 ctx.font='800 34px Inter';const bw=ctx.measureText(badge).width+44;const w=note(s,t0+0.25,170+bw+28,150,title,78,col);el(t0+0.7,t=>{const k=eo(prog(t,t0+0.7,0.6));if(k>0)hline(170+bw+28,196,170+bw+28+tw(title,78),196,col,4,k,7)},{sec:s});return w}
// sticky note
function sticky(s,t0,x,y,w,h,rot,col){custom(s,t0,t=>{const k=prog(t,t0,0.4);if(k<=0)return;const sc=lerp(0.6,1,backK(eo(k)));ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(rot||0);ctx.scale(sc,sc);ctx.globalAlpha=Math.min(1,k*2);ctx.shadowColor='rgba(0,0,0,0.18)';ctx.shadowBlur=18;ctx.shadowOffsetY=8;ctx.fillStyle=col||'#FFE97A';ctx.fillRect(-w/2,-h/2,w,h);ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle='rgba(255,255,255,0.35)';ctx.fillRect(-w/2,-h/2,w,22);ctx.restore()});WRITES.push([t0,0.3])}
// hand-drawn ring around a token rect
function ring(s,t0,r,col){WRITES.push([t0,0.4]);custom(s,t0,t=>{const k=eo(prog(t,t0,0.5));if(k<=0)return;const cx=r[0]+r[2]/2,cy=r[1]+r[3]/2,rx=r[2]/2+8,ry=r[3]/2+6;ctx.save();ctx.strokeStyle=col||C.org;ctx.lineWidth=4.5;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<=60*k;i++){const a=-Math.PI*0.6+i/60*Math.PI*2.15,wob=1+0.03*Math.sin(i*1.7);const px=cx+Math.cos(a)*rx*wob,py=cy+Math.sin(a)*ry*wob;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.stroke();ctx.restore()})}
function tipBox(s,t0,x,y,w,h){custom(s,t0,t=>{const k=eo(prog(t,t0,0.5));if(k<=0)return;ctx.save();ctx.globalAlpha=k;ctx.fillStyle='rgba(255,224,70,0.30)';ctx.beginPath();ctx.roundRect(x,y,w*k,h,18);ctx.fill();ctx.restore();hrect(x,y,w,h,'#C9A000',3.5,k)})}
function pill(s,t0,x,y,w,txt,col){custom(s,t0,t=>{const k=prog(t,t0,0.4);if(k<=0)return;const sc=lerp(0.5,1,backK(eo(k)));ctx.save();ctx.translate(x+w/2,y);ctx.scale(sc,sc);ctx.fillStyle=col;ctx.globalAlpha=0.16;ctx.beginPath();ctx.roundRect(-w/2,-42,w,84,22);ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle=col;ctx.lineWidth=4;ctx.stroke();ctx.font=HF(52);ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ftm(txt,0,4);ctx.restore()});WRITES.push([t0,0.3])}
// verdict stamp (WAHR / FALSCH)
function verdict(s,t0,x,y,txt,col){CK.push(t0);custom(s,t0,t=>{const k=prog(t,t0,0.3);if(k<=0)return;const sc=lerp(2.4,1,eo(k));ctx.save();ctx.translate(x,y);ctx.rotate(-0.12);ctx.scale(sc,sc);ctx.globalAlpha=Math.min(1,k*1.6);ctx.font=HF(100);const w=ctx.measureText(txt).width+70,h=126;ctx.strokeStyle=col;ctx.lineWidth=8;ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,18);ctx.stroke();ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,0,6);ctx.restore()})}
// myth header: badge + claim card + guess countdown in the pause after the claim
function myth(s,l,n,claim){headingV(s,E(l,0.05),'MYTHOS #'+n,'Wahr oder falsch?',ACC);
 custom(s,E(l,0.3),t=>{const k=eo(prog(t,E(l,0.3),0.5));if(k<=0)return;ctx.save();ctx.globalAlpha=k;ctx.fillStyle='rgba(232,89,12,0.08)';ctx.beginPath();ctx.roundRect(210,255,1500*k,120,20);ctx.fill();ctx.restore();hrect(210,255,1500,120,ACC,3.5,k);ctx.save();ctx.globalAlpha=k*0.5;ctx.font=HF(110);ctx.fillStyle=ACC;ctx.fillText('„',225,330);ctx.restore()});
 note(s,E(l,0.5),290,318,claim,58,C.ink);
 const g0=LE(l)+0.1,g1=LE(l)+3.4;
 custom(s,g0,t=>{const a=prog(t,g0,0.3)*(1-prog(t,g1,0.3));if(a<=0)return;const k=clamp((t-g0)/(g1-g0),0,1);ctx.save();ctx.globalAlpha=a;ctx.translate(1560,560);ctx.rotate(0.04);ctx.shadowColor='rgba(0,0,0,0.18)';ctx.shadowBlur=16;ctx.shadowOffsetY=6;ctx.fillStyle='#FFE97A';ctx.fillRect(-170,-140,340,280);ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.font=HF(60);ctx.fillStyle='#8A6A00';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Rate mit! 🤔',0,-70);ctx.font=HF(130);ctx.fillStyle=ACC;ctx.fillText(String(Math.max(1,Math.ceil((1-k)*3))),0,40);ctx.restore()});WRITES.push([g0,0.3]);
}
// ---------- S0 HOOK ----------
{const s=0;
 note(s,0.1,170,150,'Prozent-Mythos-Check',84,ACC);custom(s,0.6,t=>{const k=eo(prog(t,0.6,0.6));if(k>0)hline(170,196,170+tw('Prozent-Mythos-Check',84),196,ACC,4,k)});
 note(s,0.2,230,420,'👕 100 €',110,C.ink);
 note(s,Wd(0,'teurer')-0.3,700,420,'+20 %',90,C.green);note(s,Wd(0,'teurer')-0.1,960,420,'→',90,'#7A869A');
 note(s,Wd(0,'billiger')-0.3,1060,420,'−20 %',90,C.red);note(s,Wd(0,'billiger')-0.1,1330,420,'→',90,'#7A869A');
 note(s,Wd(0,'wieder hundert')-0.2,1430,420,'100 € ?',110,ACC);
 note(s,Wd(1,'Fast alle sagen')-0.2,230,580,'🙋 Fast alle sagen: ja!',62,'#7A869A');
 for(let i=0;i<5;i++)pill(s,Wd(1,'fünf Behauptungen')-0.2+i*0.25,230+i*300,720,260,'Mythos '+(i+1),ACC);
 note(s,Wd(1,'wahr oder')-0.2,230,870,'✅ WAHR  oder  ❌ FALSCH ?',64,C.ink);
 sticky(s,E(2,0),1350,790,420,140,-0.03);note(s,E(2,0.2),1560,862,'✏️ Rate mit!',64,'#8A6A00',{align:'c'});
}
// ---------- S1 WERKZEUG ----------
camTo(E(3,-0.7),1);
{const s=1;headingV(s,E(3,0.1),'WERKZEUG','Der Prozent-Faktor',ACC);
 write(s,[Wd(4,'Zwanzig Prozent')-0.1,Wd(4,'Hundertstel')-0.1,Wd(4,'null Komma zwei')-0.1],230,330,['20 %','= ',F('20','100'),'= 0,2'],76,C.ink,{cols:[C.ink,C.ink,C.ink,ACC]});
 write(s,[Wd(5,'steigt')-0.2,Wd(5,'hundertzwanzig')-0.1,Wd(5,'Faktor')-0.1],230,480,['+20 %','→ 120 %','→  × 1,2'],68,C.green);
 write(s,[Wd(6,'fällt')-0.2,Wd(6,'achtzig')-0.1,Wd(6,'Faktor')-0.1],230,590,['−20 %','→ 80 %','→  × 0,8'],68,C.red);
 tipBox(s,Wd(7,'Trick')-0.3,210,650,1500,110);note(s,Wd(7,'Trick')-0.1,250,705,'💡 Trick: einfach mit dem Faktor malnehmen – ein Schritt!',54,'#9A7A00');
 note(s,Wd(8,'Handy')-0.3,230,850,'📱 300 €,  15 % billiger:',60,C.ink);
 const w=write(s,[Wd(8,'Dreihundert mal')-0.1,Wd(8,'zweihundert')-0.1],930,850,['300 · 0,85','= 255 €'],68,C.ink,{cols:[C.ink,C.green]});marker(s,Wd(8,'zweihundert')+0.5,tokRect(w,1,1,6));
}
// ---------- S2 MYTHOS 1 ----------
camTo(E(9,-0.7),2);
{const s=2;myth(s,9,1,'+20 % und dann −20 % = wieder der alte Preis');
 write(s,[Wd(10,'Hundert Euro mal')-0.1,Wd(10,'hundertzwanzig Euro')-0.1],230,470,['100 € · 1,2','= 120 €'],76,C.ink);
 note(s,Wd(11,'Aber zwanzig')-0.2,230,570,'⚠️ 20 % von 120 – nicht von 100!',56,C.red);
 const w=write(s,[Wd(11,'Hundertzwanzig mal')-0.1,Wd(11,'sechsundneunzig')-0.1],230,680,['120 € · 0,8','= 96 €'],76,C.ink);marker(s,Wd(11,'sechsundneunzig')+0.4,tokRect(w,1,1,6));
 verdict(s,Wd(12,'falsch')-0.25,1450,640,'FALSCH',C.red);
 note(s,Wd(13,'Eins Komma zwei mal')-0.2,230,820,'1,2 · 0,8 = 0,96   →   unterm Strich −4 %',62,ACC);
}
// ---------- S3 MYTHOS 2 ----------
camTo(E(14,-0.7),3);
{const s=3;myth(s,14,2,'20 % Rabatt + 30 % Rabatt = 50 % Rabatt');
 note(s,Wd(15,'Achtung')-0.2,230,470,'🏷️ 2. Rabatt gilt auf den schon reduzierten Preis!',56,C.ink);
 write(s,[Wd(16,'null Komma acht mal')-0.1,Wd(16,'null Komma fünf sechs')-0.1],230,590,['0,8 · 0,7','= 0,56'],76,C.ink);
 note(s,Wd(16,'zahlst')-0.2,820,590,'→ du zahlst 56 %',60,C.blue);
 note(s,Wd(17,'vierundvierzig')-0.2,230,700,'Rabatt = 44 %,  nicht 50 %',66,C.green);
 verdict(s,Wd(17,'falsch')-0.25,1450,620,'FALSCH',C.red);
 tipBox(s,Wd(18,'Profi')-0.3,210,770,1500,120);note(s,Wd(18,'Profi')-0.1,250,832,'💡 Profi-Tipp: Rabatte nie addieren – Faktoren multiplizieren!',54,'#9A7A00');
}
// ---------- S4 MYTHOS 3 ----------
camTo(E(19,-0.7),4);
{const s=4;myth(s,19,3,'Zins von 2 % auf 3 %  =  1 % mehr');
 note(s,E(20,0),230,470,'🤔 Hier verstecken sich zwei verschiedene Dinge …',56,'#7A869A');
 note(s,Wd(21,'Prozentpunkt')-0.3,230,580,'3 % − 2 % = 1 Prozentpunkt',70,C.blue);
 write(s,[Wd(22,'Hälfte')-0.3,Wd(22,'Hälfte')+0.2,Wd(22,'fünfzig')-0.1],230,700,['(3 − 2) : 2','= 0,5','= +50 %'],70,C.ink,{cols:[C.ink,C.ink,C.green]});
 verdict(s,Wd(23,'falsch')-0.25,1450,620,'FALSCH',C.red);
 note(s,Wd(23,'Nachrichten')-0.3,230,830,'📰 Vorsicht bei Nachrichten & Werbung!',58,ACC);
}
// ---------- S5 CTA ----------
camTo(E(24,-0.7),5);
{const s=5;
 note(s,E(24,0.0),W/2,230,'Kurze Pause! ✋',110,C.red,{align:'c'});
 const btn=(t0,x,y,w,col,txt,ts)=>{custom(s,t0,t=>{const k=prog(t,t0,0.45);if(k<=0)return;const pu=1+0.035*Math.sin((t-t0)*6);const sc=lerp(0.4,1,backK(eo(k)))*pu;ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.fillStyle=col;ctx.shadowColor='rgba(0,0,0,0.15)';ctx.shadowBlur=16;ctx.beginPath();ctx.roundRect(-w/2,-70,w,140,28);ctx.fill();ctx.shadowBlur=0;ctx.font=HF(ts||76);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,0,6);ctx.restore()});WRITES.push([t0,0.3]);CK.push(t0+0.2)};
 btn(Wd(24,'Like')-0.2,620,470,420,'#1D6FE0','👍 Like',80);
 btn(Wd(24,'abonnier')-0.2,1300,470,520,'#E8344E','🔔 Abonnieren',76);
 note(s,Wd(24,'Woche')-0.4,W/2,660,'Jede Woche neue Mathe-Themen – einfach erklärt',62,C.ink,{align:'c'});
 note(s,Wd(24,'Kommentare')-0.6,W/2,770,'💬 Wie viele Mythen hattest du bis jetzt?',60,ACC,{align:'c'});
}
// ---------- S6 MYTHOS 4 ----------
camTo(E(25,-0.7),6);
{const s=6;myth(s,25,4,'MwSt. rausrechnen = einfach 19 % abziehen');
 note(s,E(26,0),230,470,'📺 119 € inkl. 19 % MwSt.  →  ohne Steuer?',58,C.ink);
 note(s,Wd(27,'hundertneunzehn mal')-0.2,230,575,'119 € · 0,81 ≈ 96,39 €',62,'#9AA4B5');cross(s,Wd(27,'Leider')-0.1,230+tw('119 € · 0,81 ≈ 96,39 €',62)+50,575,26);
 write(s,[Wd(28,'Netto mal')-0.1,Wd(28,'gleich hundertneunzehn')-0.1],230,685,['netto · 1,19','= 119 €'],70,C.ink);
 const w=write(s,[Wd(29,'Hundertneunzehn geteilt')-0.1,Wd(29,'genau hundert')-0.1],230,795,['119 € : 1,19','= 100 €'],76,C.ink);marker(s,Wd(29,'genau hundert')+0.5,tokRect(w,1,1,6));
 verdict(s,Wd(29,'falsch')-0.25,1450,600,'FALSCH',C.red);
 note(s,E(30,0),1000,800,'💡 rückwärts = teilen!',60,ACC);
}
// ---------- S7 MYTHOS 5 ----------
camTo(E(31,-0.7),7);
{const s=7;myth(s,31,5,'8 % von 50  =  50 % von 8');
 write(s,[Wd(32,'Acht Prozent von')-0.1,Wd(32,'null Komma null acht')-0.1,Wd(32,'also vier')-0.1],230,470,['8 % von 50','= 0,08 · 50','= 4'],72,C.ink,{cols:[C.ink,C.ink,C.green]});
 write(s,[Wd(33,'fünfzig Prozent')-0.1,Wd(33,'Hälfte')-0.1,Wd(33,'auch vier')-0.1],230,580,['50 % von 8','= Hälfte von 8','= 4'],72,C.ink,{cols:[C.ink,C.ink,C.green]});
 verdict(s,Wd(33,'wahr')-0.25,1450,560,'WAHR',C.green);
 note(s,Wd(34,'acht mal fünfzig')-0.2,230,700,'beides:  8 · 50 : 100',66,ACC);
 sticky(s,Wd(35,'Kopfrechentrick')-0.3,210,770,1500,140,-0.01);note(s,Wd(35,'Dreh es um')-0.2,250,842,'🧠 16 % von 25  =  25 % von 16  =  ¼ von 16  =  4',58,C.ink);
}
// ---------- S8 BONUS ----------
camTo(E(36,-0.7),8);
{const s=8;headingV(s,E(36,0.1),'BONUS','Die 3 häufigsten Prozent-Fehler',C.red);
 const R=[[37,'Prozente addiert, obwohl der Grundwert wechselt','→ Faktoren multiplizieren'],[38,'Prozent und Prozentpunkte verwechselt','→ Differenz = Prozentpunkte'],[39,'rückwärts abgezogen statt geteilt','→ durch den Faktor teilen']];
 R.forEach(([l,bad,good],i)=>{const y=330+i*190;note(s,E(l,0),170,y,'#'+(i+1),62,C.red);note(s,E(l,0.3),290,y,bad,60,C.ink);cross(s,LE(l)-0.6,290+tw(bad,60)+50,y,24);note(s,LE(l)-0.3,290,y+75,good,54,C.green)});
}
// ---------- S9 Übung ----------
camTo(E(40,-0.7),9);
{const s=9;headingE(s,E(40,0.1),0,'Jetzt du! ✏️');
 note(s,Wd(40,'Pausiere'),1150,150,'⏸ Video pausieren!',60,C.blue);
 const T=[[Wd(41,'Aufgabe',1),'a)','80 €:  erst +10 %, dann −10 %  = ?'],[Wd(41,'Aufgabe',2),'b)','−20 %, dann −10 %  = ? % Rabatt'],[Wd(41,'Aufgabe',3),'c)','4 % von 75 = ?']];
 T.forEach(([t0,lb,str],i)=>{const y=310+i*200;note(s,t0,200,y,lb,70,C.red);note(s,t0+0.6,310,y,str,64,C.ink)});
 const T0=LE(41)+0.3,T1=E(42,-0.3);
 custom(s,T0-0.3,t=>{const a=prog(t,T0-0.3,0.4)*(1-prog(t,T1,0.4));if(a<=0)return;const k=clamp((t-T0)/(T1-T0),0,1);ctx.save();ctx.globalAlpha=a;const cx=1620,cy=560,r=130;
   ctx.fillStyle='rgba(232,89,12,0.14)';ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*k);ctx.closePath();ctx.fill();hcircle(cx,cy,r,ACC,4,1);
   ctx.font=HF(110);ctx.fillStyle=ACC;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(Math.max(1,Math.ceil((1-k)*10))),cx,cy+6);ctx.font=HF(50);ctx.fillText('Denk-Pause',cx,cy+r+50);ctx.restore()});
 const SOL=[[Wd(42,'achtzig mal')-0.2,'= 80 · 1,1 · 0,9 = 79,20 €',LE(42)],[Wd(43,'null Komma acht mal')-0.2,'= 0,8 · 0,9 = 0,72  →  28 % Rabatt',LE(43)],[Wd(44,'Dreh es um')-0.2,'= 75 % von 4 = 3',LE(44)]];
 SOL.forEach(([t0,str,tc],i)=>{const y=310+i*200+85;note(s,t0,310,y,str,58,C.green);check(s,tc-0.2,310+tw(str,58)+40,y,26)});
 note(s,Wd(45,'Punktzahl')-0.6,200,860,'Wie viele Mythen hattest du?  →  Kommentare 💬',56,C.blue);
 sticky(s,Wd(45,'Punktzahl')-0.3,1360,720,380,130,-0.04,'#FFE97A');note(s,Wd(45,'Punktzahl'),1550,795,'__ / 5 ✓ ',64,C.ink,{align:'c'});
}
// ---------- S10 Summary ----------
camTo(E(46,-0.7),10);
{const s=10;headingE(s,E(46,0.1),0,'Kurz zusammengefasst');
 const B=[[Wd(46,'als Faktor')-0.3,'①  Prozente als Faktor:  +20 % = × 1,2',ACC],[Wd(46,'Nacheinander')-0.2,'②  nacheinander  →  multiplizieren',C.blue],[Wd(46,'Rückwärts')-0.2,'③  rückwärts  →  teilen',C.green],[Wd(46,'Prozentpunkte')-0.2,'④  Prozentpunkte  ≠  Prozent',C.red]];
 B.forEach(([t0,str,col],i)=>note(s,t0,230,320+i*105,str,62,col));
 camTo(E(47,-0.4),10,180);
 custom(s,E(47,0),t=>{const k=eo(prog(t,E(47,0),0.6));if(k>0)hrect(230,850,1050,260,C.ink,3.5,k)});
 note(s,E(47,0.2),270,905,'Nächstes Video:',56,C.ink);
 note(s,Wd(47,'lineare')-0.3,270,980,'Lineare Funktionen',62,C.blue);
 note(s,Wd(47,'Handytarif')-0.4,270,1060,'📱 Welcher Handytarif ist günstiger?',58,ACC);
 custom(s,Wd(47,'Abonnier')-0.2,t=>{const k=prog(t,Wd(47,'Abonnier')-0.2,0.4);if(k<=0)return;const pu=1+0.04*Math.sin(t*7);ctx.save();ctx.translate(1550,980);ctx.rotate(-0.05);ctx.scale(lerp(0.5,1,eo(k))*pu,lerp(0.5,1,eo(k))*pu);ctx.fillStyle='#E8344E';ctx.beginPath();ctx.roundRect(-230,-62,460,124,20);ctx.fill();ctx.font=HF(72);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('🔔 Abonnieren',0,6);ctx.restore()});
 note(s,Wd(47,'Bis')-0.1,1350,860,'Bis dann! 👋',70,C.green);
}
