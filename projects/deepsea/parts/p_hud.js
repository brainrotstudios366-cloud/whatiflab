function shakeAmt(t){const tt=sceneT(t);let a=0;const S=(t0,amp,d)=>{const k=tt-t0;if(k>=0&&k<d)a+=amp*(1-k/d)};
  S(EV.h0,20,0.45);S(EV.h1,18,0.45);S(EV.hit1,14,0.5);S(EV.crk1,16,0.4);S(EV.s2,14,0.8);S(EV.hit2,26,1.0);S(EV.boom2,10,0.4);S(EV.hit3,50,1.0);S(EV.crk3,6,0.5);S(EV.hit5,4,0.4);S(EV.fall5+0.35,14,0.4);
  const rn=roundAt(tt);if(rn===0&&tt>=EV.e1&&tt<EV.crk1)a+=2+5*clamp((tt-EV.e1)/3,0,1);if(rn===1&&tt>=EV.s2+1.1&&tt<EV.hit2)a+=2.5;
  if(rn===3&&tt>=EV.c4-1&&tt<EV.c4+2.5)a+=3;if(rn<0)a+=1.2;return a}
function drawDepth(t){const d=depthAt(t);if(d==null||t>=EV.res1)return;const k=clamp((t-R[0]-0.2)/0.3,0,1);ctx.save();ctx.globalAlpha=k;ctx.translate(W/2,1470);
  ctx.fillStyle='rgba(5,10,30,0.72)';rrect(-250,-62,500,124,62);ctx.fill();txt('DEPTH',-150,0,40,'#5AF0FF','center',900,false);txt(d.toLocaleString('en-US')+' m',75,2,62,d>=10900?'#FF5A8A':'#ffffff','center',900,false);ctx.restore()}
function drawHUD(t){const rn=roundAt(t);if(rn<0||t>=R[5])return;const k=t-R[rn];
  const [lab,cap1,cap2,t2]=ROUNDS[rn];
  const pp=k<0.2?0.6+0.4*easeOut(k/0.2)+Math.sin(k/0.2*Math.PI)*0.18:1;ctx.save();ctx.translate(W/2,250);ctx.scale(pp,pp);txt(lab,0,0,rn===4?104:120,rn===4?'#5AF0FF':'#ffd84a');ctx.restore();
  if(t<t2)pill(cap1,385,rn===4?'rgba(150,40,130,0.88)':'rgba(15,10,30,0.72)',60,Math.min(1,k/0.12));else pill(cap2,385,rn===4?'rgba(200,40,40,0.88)':'rgba(40,140,60,0.88)',rn===4?50:54,Math.min(1,(t-t2)/0.12));
  const ko=t>=EV.fall5+0.3;drawHP(t,ko?0:0.03+0.01*Math.sin(t*9),'#ff4a4a',ko?'K.O.':'1%');
  const C1=1600,C2=1715;
  // R1
  drawDepth(t);
  if(rn===0&&t>=EV.e1+0.3&&t<EV.hit1)card('Challenger Deep: deepest spot on Earth 🌊',C1,CYAN,42,EV.e1+0.3,t);
  if(rn===0&&t>=EV.e1+1.3&&t<EV.hit1)card('pressure: ~1,000x the surface 😱',C2,DARK,50,EV.e1+1.3,t);
  if(rn===0&&t>=EV.hit1&&t<EV.crk1)card('*SQUEEEZE* 🫠',660,PINK,80,EV.hit1,t);
  if(rn===0&&t>=EV.crk1&&t<EV.res1)card('*BOING*',660,ORANGE,84,EV.crk1,t);
  if(rn===0&&t>=EV.res1+0.5&&t<R[1]-0.2)card('Real: no air pockets = nothing to crush',C1,BLUE,42,EV.res1+0.5,t);
  if(rn===0&&t>=EV.res1+1.2&&t<R[1]-0.2)card('that’s how deep-sea fish survive 🐟',C2,BLUE,46,EV.res1+1.2,t);
  // R2
  if(rn===1&&t>=EV.s2+0.4&&t<EV.hit2)card('A black smoker vent erupts… 🌋',C1,ORANGE,48,EV.s2+0.4,t);
  if(rn===1&&t>=EV.s2+1.4&&t<EV.hit2)card('water up to ~400 °C 🔥',C2,DARK,54,EV.s2+1.4,t);
  if(rn===1&&t>=EV.hit2+0.05&&t<EV.hit2+0.7)card('*HISSSS* 🔥',660,PINK,86,EV.hit2+0.05,t);
  if(rn===1&&t>=EV.hit2+0.7&&t<EV.boom2)card('…is he cooked? 👀',660,DARK,64,EV.hit2+0.7,t);
  if(rn===1&&t>=EV.boom2&&t<EV.res2)card('…wait, he’s FINE?! 🔥',660,GREEN,66,EV.boom2,t);
  if(rn===1&&t>=EV.res2+0.4&&t<R[2]-0.2)card('Real: that water doesn’t even boil 🤯',C1,BLUE,44,EV.res2+0.4,t);
  if(rn===1&&t>=EV.res2+1.1&&t<R[2]-0.2)card('the crushing pressure stops it 💧',C2,BLUE,46,EV.res2+1.1,t);
  if(rn===1&&t>=EV.res2+2.0&&t<R[2]-0.2)card('worms live right on the vents 🪱',1830,CYAN,46,EV.res2+2.0,t);
  // R3
  if(rn===2&&t>=EV.b3+0.3&&t<EV.hit3-0.2)card('Colossal squid: up to ~500 kg 🦑',C1,PURPLE,48,EV.b3+0.3,t);
  if(rn===2&&t>=EV.b3+1.3&&t<EV.hit3-0.2)card('eyes as big as dinner plates 👁️',C2,DARK,48,EV.b3+1.3,t);
  if(rn===2&&t>=EV.hit3+0.05&&t<EV.res3)card('*SLAP* 🦑',660,PINK,86,EV.hit3+0.05,t);
  if(rn===2&&t>=EV.res3+0.5&&t<R[3]-0.2)card('Real: first filmed alive only in 2025 🎥',C1,BLUE,42,EV.res3+0.5,t);
  if(rn===2&&t>=EV.res3+1.2&&t<R[3]-0.2)card('the biggest eyes of any animal 👀',C2,BLUE,46,EV.res3+1.2,t);
  // R4
  if(rn===3&&t>=EV.k4+0.3&&t<EV.c4)card('Blue whale: up to ~30 m long 🐋',C1,PURPLE,50,EV.k4+0.3,t);
  if(rn===3&&t>=EV.k4+1.2&&t<EV.c4)card('heavier than ANY dinosaur 🦕',C2,DARK,50,EV.k4+1.2,t);
  if(rn===3&&t>=EV.c4&&t<EV.res4-0.4)card('it’s right above him 😳',1640,PINK,52,EV.c4,t);
  if(rn===3&&t>=EV.res4+0.4&&t<R[4]-0.2)card('Real: blue whales eat tiny krill 🦐',C1,BLUE,46,EV.res4+0.4,t);
  if(rn===3&&t>=EV.res4+1.1&&t<R[4]-0.2)card('up to ~4 tonnes of them a day 😳',C2,BLUE,46,EV.res4+1.1,t);
  if(rn===3&&t>=EV.res4+2.0&&t<R[4]-0.2)card('…ant: too small to bother 😎',1830,CYAN,46,EV.res4+2.0,t);
  // FINAL
  if(rn===4&&t>=R[4]+0.6&&t<EV.dot5+0.4)card('He survived the ocean… 😌',C1,DARK,50,R[4]+0.6,t);
  if(rn===4&&t>=EV.dot5+0.6&&t<EV.look5+0.2)card('…wait 😳',660,'rgba(150,40,130,0.92)',66,EV.dot5+0.6,t);
  if(rn===4&&t>=EV.look5+0.3&&t<EV.hit5)card('ONE Irukandji jellyfish',1730,PURPLE,54,EV.look5+0.3,t);
  if(rn===4&&t>=EV.hit5&&t<EV.res5+0.4)card('*boop*',660,ORANGE,76,EV.hit5,t);
  if(rn===4&&t>=EV.res5+0.7)card('Real: its bell is only ~1 cm wide',1400,BLUE,46,EV.res5+0.7,t);
  if(rn===4&&t>=EV.res5+1.3)card('one of the most venomous animals ☠️',1515,BLUE,44,EV.res5+1.3,t);
  if(rn===4&&t>=EV.res5+2.4)card('he lost to a fingernail-sized jelly 💀',1630,RED,44,EV.res5+2.4,t)}
function drawTitle(t){if(t>=R[0]+0.2)return;const a=t<R[0]-0.3?1:clamp((R[0]+0.2-t)/0.5,0,1);const pop=t<0.3?0.7+0.3*easeOut(t/0.3):1;ctx.save();ctx.globalAlpha=a;ctx.translate(W/2,330);ctx.scale(pop,pop);ctx.shadowColor='rgba(0,0,0,0.5)';ctx.shadowBlur=18;ctx.shadowOffsetY=6;
  txt('THE DEEP',0,-175,96,'#5AF0FF');txt('OCEAN 🌊',0,-50,fitSize('OCEAN 🌊',960,150),'#FFD84A');txt('vs',0,50,70,'#ffffff');txt('ONE DYING ANT 🐜',0,145,92,'#ff6a5a');ctx.restore();
  if(t>0.9){ctx.save();ctx.globalAlpha=a*clamp((t-0.9)/0.3,0,1);pill('11 km down. Who wins? 🤔',1500,'rgba(15,10,30,0.66)',50);ctx.restore()}}
function drawEnd(t){const t0=R[5];const k=ease((t-t0)/0.5)*clamp((EV.loop-t)/0.25,0,1);if(k<=0)return;ctx.fillStyle=`rgba(5,8,25,${0.66*k})`;ctx.fillRect(0,0,W,H);const pop=t-t0<0.5?0.7+0.3*ease((t-t0-0.1)/0.4):1;ctx.save();ctx.globalAlpha=k;ctx.translate(W/2,640);ctx.scale(pop,pop);
  const l1='Survived 11 km of pressure, a 400 °C vent,';txt(l1,0,-260,fitSize(l1,980,56),'#FFD84A');const l2='a colossal squid & a blue whale 🐋';txt(l2,0,-180,fitSize(l2,960,60),'#FFD84A');
  txt('Lost to ONE',0,-50,fitSize('Lost to ONE',960,96),'#ffffff');txt('tiny jellyfish',0,60,fitSize('tiny jellyfish',960,120),'#FF8AD8');txt('👇',0,240+Math.abs(Math.sin((t-t0)*5))*26,110,'#fff','center',900,false);ctx.restore();
  ctx.save();ctx.globalAlpha=k*ease((t-t0-0.6)/0.4);const l3='What should he fight next? 👇';txt(l3,W/2,1100,fitSize(l3,960,56),'#ffffff','center',800);ctx.restore()}
