// ---------- background world: deep-sea floor, rock spires, coral, seamounts ----------
let SF_BG;{const m=new MB();ground(m,-2e4,-2e4,2e4,2e4,null,-0.05,4000,(x,z)=>seaCol(x*0.01,z*0.01));const r=rngG(55);
  const CO=['#ff7a5a','#ff5a8a','#ffb04a','#c070ff','#5af0c0','#ffe070'];
  for(let i=0;i<180;i++){const a=r()*TAU2,d=60+r()*1800;const s=1+r()*5;m.ico([Math.cos(a)*d,0,Math.sin(a)*d],s,mix3(hx('#262c34'),hx('#4a5462'),r()),0,0.6,[5,7]);
    if(r()<0.6)for(let k=0;k<4;k++){const b=r()*TAU2;m.ico([Math.cos(a)*d+Math.cos(b)*s*0.6,s*0.5,Math.sin(a)*d+Math.sin(b)*s*0.6],s*(0.2+r()*0.2),hx(CO[Math.floor(r()*6)]),r()<0.5?MAT.emis:0,1,[4,6])}}
  // rock spires + tall sponges
  for(let i=0;i<200;i++){const a=r()*TAU2,d=150+Math.pow(r(),0.7)*3200;const x=Math.cos(a)*d,z=Math.sin(a)*d;const h=20+r()*90;
    if(r()<0.55){m.prism([x,0,z],h*0.22,h*0.05,h,7,mix3(hx('#1e242c'),hx('#3a4450'),r()));m.ico([x,h,z],h*0.07,mix3(hx('#2a3038'),hx('#465260'),r()),0,0.7,[4,6])}
    else{const c=hx(CO[Math.floor(r()*6)]);for(let k=0;k<3;k++){const ox=(r()-0.5)*h*0.3,oz=(r()-0.5)*h*0.3,hh=h*(0.3+r()*0.4);m.prism([x+ox,0,z+oz],h*0.05,h*0.07,hh,8,V.sc(c,0.7));m.prism([x+ox,hh,z+oz],h*0.07,h*0.05,h*0.02,8,c,MAT.emis)}}}
  // seamounts
  for(let i=0;i<46;i++){const a=i*0.137+hsh(i,2)*0.1,d=4200+hsh(i,3)*1800;const s=700+hsh(i,4)*900;const x=Math.sin(a)*d,z=Math.cos(a)*d;
    m.ico([x,-150,z],s,mix3(hx('#1a2a38'),hx('#2e4458'),hsh(i,6)),0,0.6,[8,12])}
  SF_BG=m.build(0.5)}
// colossal squid state (bg meters)
function sqAt(t){const rn=roundAt(t);if(rn!==2)return null;
  if(t<EV.hit3-1.4){const k=clamp((t-R[2]+0.3)/(EV.hit3-1.4-R[2]+0.3),0,1);return{p:[1.6,0.8+Math.sin(t*1.1)*0.3,lerp(40,17,ease(k))],yaw:0.1,ph:t*2.2}}
  if(t<EV.res3+0.4)return null;
  const k=clamp((t-EV.res3-0.4)/4,0,1);return{p:[-1.5-k*4,0+k*6,lerp(15,30,k)],yaw:0.3,ph:t*3.2}}
function squidItems(items,st){const B=M4.trs(st.p,st.yaw,0,0,1.9);const S=(M,pos,sc,rot)=>items.push({mesh:SQSKIN,M:M4.mul(M,M4.trs(pos,rot?rot[0]:0,rot?rot[1]:0,rot?rot[2]:0,sc))});
  const pulse=1+0.06*Math.sin(st.ph*1.3);
  S(B,[0,3.0,0],[1.35*pulse,1.25,1.5]);
  S(B,[0,4.4,3.6],[1.55*pulse,1.5*pulse,3.9],[0,-0.32,0]);
  for(const s of[-1,1])S(B,[s*1.0,5.5,6.6],[1.3,0.18,1.1],[s*0.3,-0.3,s*0.25]);
  for(const s of[-1,1])items.push({mesh:SQEYE,M:M4.mul(B,M4.trs([s*1.05,3.25,-0.55],s*-0.35,0,0,0.62))});
  for(let i=0;i<10;i++){const a=(i/10)*TAU2;const ox=Math.cos(a)*0.75,oy=Math.sin(a)*0.6;const sw=Math.sin(st.ph+i*0.9)*0.18;const spread=i>=8?0.05:0.32;
    items.push({mesh:SQARMS[i],M:M4.mul(B,M4.trs([ox,2.6+oy,-1.0],Math.cos(a)*spread+sw*0.5,Math.sin(a)*spread*0.6+sw*0.3,0,1))})}
  for(const s of[-1,1])BGPTS.push({p:V.add(st.p,[s*2.0,6.2,-2.0]),c:'150,230,255',r:1.0,a:0.4})}
// blue whale state (bg meters): swims toward and over the camera
function whaleAt(t){if(roundAt(t)!==3)return null;let z;if(t<EV.c4)z=lerp(170,45,ease((t-R[3])/(EV.c4-R[3])));else z=lerp(45,-50,clamp((t-EV.c4)/5,0,1));
  return{p:[5,21+Math.sin(t*0.7)*0.6,z],pitch:Math.sin(t*1.4)*0.05}}
let BGPTS=[],QPTS_BG=[];
function bgItems(t){BGPTS=[];QPTS_BG=[];const items=[{mesh:SF_BG}];const rn=roundAt(t);const cam=camAt(t);const dir=V.norm([cam.at[0]-cam.eye[0],0,cam.at[2]-cam.eye[2]]);const side=[dir[2],0,-dir[0]];
  const st=sqAt(t);if(st)squidItems(items,st);
  const wh=whaleAt(t);if(wh){items.push({mesh:WHALE,M:M4.trs(wh.p,0,wh.pitch,0,1)});}
  return{items,dir,side}}
