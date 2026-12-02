function shakeAmt(t){const tt=sceneT(t);let a=0;const S=(t0,amp,d)=>{const k=tt-t0;if(k>=0&&k<d)a+=amp*(1-k/d)};
  S(EV.h0,16,0.4);S(EV.h1,16,0.4);S(EV.hit1,40,1.4);S(EV.hit2,14,0.5);S(EV.boom2,12,0.5);S(EV.hit3,14,0.8);S(EV.c4,32,1.2);S(EV.hit5,18,0.6);S(EV.fall5+0.35,12,0.4);
  const rn=roundAt(tt);if(rn===0&&tt>=EV.e1+0.8&&tt<EV.hit1)a+=2+3*(tt-EV.e1-0.8);if(rn===0&&tt>=EV.hit1&&tt<EV.hit1+2.6)a+=5;if(rn===2&&tt>=EV.hit3&&tt<EV.res3)a+=3;if(rn===3&&tt>=EV.c4-1.2&&tt<EV.c4)a+=3;if(rn===3&&tt>=EV.c4&&tt<EV.res4)a+=4;return a}
function drawHUD(t){const rn=roundAt(t);if(rn<0||t>=R[5])return;const k=t-R[rn];
  const [lab,cap1,cap2,t2]=ROUNDS[rn];
  const pp=k<0.2?0.6+0.4*easeOut(k/0.2)+Math.sin(k/0.2*Math.PI)*0.18:1;ctx.save();ctx.translate(W/2,250);ctx.scale(pp,pp);txt(lab,0,0,rn===4?104:120,rn===4?'#5AF0FF':'#ffd84a');ctx.restore();
  if(t<t2)pill(cap1,385,rn===4?'rgba(30,90,160,0.85)':'rgba(15,10,30,0.72)',58,Math.min(1,k/0.12));else pill(cap2,385,rn===4?'rgba(200,40,40,0.88)':'rgba(40,140,60,0.88)',rn===4?50:54,Math.min(1,(t-t2)/0.12));
  const ko=t>=EV.fall5+0.3;drawHP(t,ko?0:0.03+0.01*Math.sin(t*9),'#ff4a4a',ko?'K.O.':'1%');
  const C1=1600,C2=1715,C3=1830;
  // R1 speed
  if(rn===0&&t>=EV.e1+0.2&&t<EV.hit1)card('Falling toward the Sun ☀️',C1,DARK,52,EV.e1+0.2,t);
  if(rn===0&&t>=EV.e1+1.2&&t<EV.hit1)card('…and speeding up 😳',C2,ORANGE,52,EV.e1+1.2,t);
  if(rn===0&&t>=EV.hit1&&t<EV.res1)card('690,000 km/h 😵',660,PINK,92,EV.hit1,t);
  if(rn===0&&t>=EV.hit1+0.6&&t<EV.res1)card('fastest object humans ever built 🚀',C1,ORANGE,44,EV.hit1+0.6,t);
  if(rn===0&&t>=EV.res1+0.4&&t<R[1]-0.2)card('Real: NASA’s Parker Solar Probe',C1,BLUE,46,EV.res1+0.4,t);
  if(rn===0&&t>=EV.res1+1.1&&t<R[1]-0.2)card('New York → Tokyo in ~1 minute',C2,BLUE,46,EV.res1+1.1,t);
  if(rn===0&&t>=EV.res1+1.9&&t<R[1]-0.2)card('It flew past the Sun AGAIN on Dec 2 🔥',C3,CYAN,40,EV.res1+1.9,t);
  // R2 Venus
  if(rn===1&&t>=EV.s2+0.3&&t<EV.hit2)card('Incoming: VENUS 🪐',C1,ORANGE,54,EV.s2+0.3,t);
  if(rn===1&&t>=EV.s2+1.3&&t<EV.hit2)card('surface: 465 °C, acid clouds ☠️',C2,DARK,46,EV.s2+1.3,t);
  if(rn===1&&t>=EV.hit2&&t<EV.res2)card('SLINGSHOT 🌀',660,PURPLE,88,EV.hit2,t);
  if(rn===1&&t>=EV.res2+0.4&&t<R[2]-0.2)card('Real: Parker swung past Venus',C1,BLUE,48,EV.res2+0.4,t);
  if(rn===1&&t>=EV.res2+1.1&&t<R[2]-0.2)card('7 times – each pass = closer to the Sun',C2,BLUE,40,EV.res2+1.1,t);
  if(rn===1&&t>=EV.res2+1.9&&t<R[2]-0.2)card('Venus brakes you, the Sun pulls you in 🧲',C3,CYAN,38,EV.res2+1.9,t);
  // R3 corona
  if(rn===2&&t>=EV.b3+0.5&&t<EV.hit3)card('6.1 million km from the Sun ☀️',C1,ORANGE,48,EV.b3+0.5,t);
  if(rn===2&&t>=EV.b3+1.5&&t<EV.hit3)card('closer than anything ever 😰',C2,DARK,48,EV.b3+1.5,t);
  if(rn===2&&t>=EV.hit3&&t<EV.res3)card('1,000,000 °C 🔥',660,PINK,96,EV.hit3,t);
  if(rn===2&&t>=EV.res3+0.3&&t<R[3]-0.2)card('Shield front: ~1,000 °C 🥵',C1,RED,48,EV.res3+0.3,t);
  if(rn===2&&t>=EV.res3+1.0&&t<R[3]-0.2)card('Behind it: ~30 °C 😎',C2,GREEN,52,EV.res3+1.0,t);
  if(rn===2&&t>=EV.res3+1.9&&t<R[3]-0.2)card('Real: the corona is so thin it can’t heat you much',C3,BLUE,34,EV.res3+1.9,t);
  // R4 CME
  if(rn===3&&t>=EV.k4+0.3&&t<EV.c4)card('The Sun is loading… 💥',C1,DARK,50,EV.k4+0.3,t);
  if(rn===3&&t>=EV.k4+1.3&&t<EV.c4)card('CME = up to a billion tons of plasma',C2,PINK,42,EV.k4+1.3,t);
  if(rn===3&&t>=EV.c4&&t<EV.res4)card('IT HITS 😱',660,PINK,96,EV.c4,t);
  if(rn===3&&t>=EV.res4+0.4&&t<R[4]-0.2)card('Real: in Sept 2022 Parker flew',C1,BLUE,46,EV.res4+0.4,t);
  if(rn===3&&t>=EV.res4+1.1&&t<R[4]-0.2)card('straight through a huge CME',C2,BLUE,46,EV.res4+1.1,t);
  if(rn===3&&t>=EV.res4+1.9&&t<R[4]-0.2)card('…and survived 💪',C3,GREEN,50,EV.res4+1.9,t);
  // FINAL
  if(rn===4&&t>=R[4]+0.5&&t<EV.look5)card('Rule #1: STAY IN THE SHADOW ⚠️',C1,RED,46,R[4]+0.5,t);
  if(rn===4&&t>=R[4]+1.4&&t<EV.look5)card('Ant: “I want a better view” 🐜',C2,DARK,46,R[4]+1.4,t);
  if(rn===4&&t>=EV.look5&&t<EV.hit5)card('…ant, NO 😳',660,'rgba(30,120,190,0.92)',70,EV.look5,t);
  if(rn===4&&t>=EV.look5+0.6&&t<EV.hit5)card('👈 shadow ends here',C1,ORANGE,50,EV.look5+0.6,t);
  if(rn===4&&t>=EV.hit5&&t<EV.res5+0.6)card('TOASTED 🔥',660,PINK,100,EV.hit5,t);
  if(rn===4&&t>=EV.res5+0.7)card('Real: Parker keeps every part',1400,BLUE,48,EV.res5+0.7,t);
  if(rn===4&&t>=EV.res5+1.4)card('inside the shield’s shadow 🛡️',1515,BLUE,48,EV.res5+1.4,t);
  if(rn===4&&t>=EV.res5+2.4)card('sensors fix any slip automatically 🤖',1630,PURPLE,44,EV.res5+2.4,t)}
function drawTitle(t){if(t>=R[0]+0.2)return;const a=t<R[0]-0.3?1:clamp((R[0]+0.2-t)/0.5,0,1);const pop=t<0.3?0.7+0.3*easeOut(t/0.3):1;ctx.save();ctx.globalAlpha=a;ctx.translate(W/2,330);ctx.scale(pop,pop);ctx.shadowColor='rgba(0,0,0,0.5)';ctx.shadowBlur=18;ctx.shadowOffsetY=6;
  txt('6 MILLION KM FROM',0,-170,fitSize('6 MILLION KM FROM',960,88),'#5AF0FF');txt('THE SUN ☀️',0,-50,fitSize('THE SUN ☀️',980,130),'#FFD84A');txt('vs',0,50,70,'#ffffff');txt('ONE DYING ANT 🐜',0,145,92,'#ff6a5a');ctx.restore();
  if(t>0.9){ctx.save();ctx.globalAlpha=a*clamp((t-0.9)/0.3,0,1);pill('Riding NASA’s Parker Solar Probe 🛰️',1500,'rgba(15,10,30,0.66)',48);ctx.restore()}}
function drawEnd(t){const t0=R[5];const k=ease((t-t0)/0.5)*clamp((EV.loop-t)/0.25,0,1);if(k<=0)return;ctx.fillStyle=`rgba(10,8,25,${0.66*k})`;ctx.fillRect(0,0,W,H);const pop=t-t0<0.5?0.7+0.3*ease((t-t0-0.1)/0.4):1;ctx.save();ctx.globalAlpha=k;ctx.translate(W/2,640);ctx.scale(pop,pop);
  const l1='Survived 690,000 km/h, Venus,';txt(l1,0,-260,fitSize(l1,980,60),'#FFD84A');const l2='1,000,000 °C & a CME ☀️';txt(l2,0,-180,fitSize(l2,960,62),'#FFD84A');
  txt('Lost to ONE',0,-50,fitSize('Lost to ONE',960,96),'#ffffff');txt('step 🦶',0,60,fitSize('step 🦶',960,120),'#FF8A4A');txt('👇',0,240+Math.abs(Math.sin((t-t0)*5))*26,110,'#fff','center',900,false);ctx.restore();
  ctx.save();ctx.globalAlpha=k*ease((t-t0-0.6)/0.4);const l3='Would YOU ride Parker to the Sun? ☀️';txt(l3,W/2,1100,fitSize(l3,960,54),'#ffffff','center',800);ctx.restore()}
