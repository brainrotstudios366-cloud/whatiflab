// ===== CINE engine core =====
const W=1920,H=1080,FPS=30;let RW=1280,RH=720;if(location.hash.includes('lo')){RW=960;RH=540}
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const glc=document.createElement('canvas');glc.width=RW;glc.height=RH;const gl=glc.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});
const VSQ=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
function mkProg(fs,name){const s=(t,src)=>{const x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(name+': '+gl.getShaderInfoLog(x));return x};
  const p=gl.createProgram();gl.attachShader(p,s(gl.VERTEX_SHADER,VSQ));gl.attachShader(p,s(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(name+' link');
  const u={};for(const k of['uRes','uT','uP','uQ','uC','uR','uS'])u[k]=gl.getUniformLocation(p,k);return{p,u}}
const PROG={};const vao=gl.createVertexArray();
function shade(name,t,P,Q,Cc,R,S){const pr=PROG[name];gl.viewport(0,0,RW,RH);gl.useProgram(pr.p);gl.bindVertexArray(vao);gl.uniform2f(pr.u.uRes,RW,RH);gl.uniform1f(pr.u.uT,t);
  gl.uniform4fv(pr.u.uP,P||[0,0,0,0]);gl.uniform4fv(pr.u.uQ,Q||[0,0,0,0]);gl.uniform4fv(pr.u.uC,Cc||[0,0,0,0]);gl.uniform4fv(pr.u.uR,R||[0,0,0,0]);gl.uniform4fv(pr.u.uS,S||[0,0,0,0]);gl.drawArrays(gl.TRIANGLES,0,3)}
// helpers
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,easeOut=k=>1-Math.pow(1-k,3);
function hsh(a,b){let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function glowAt(x,y,r,col,a){if(a<=0||r<=0)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
// ---- award-style typography ----
// rich text: *word* = cyan accent, _word_ = yellow, ~word~ = pink
const ACC={'*':'#7fe3ff','_':'#ffd84a','~':'#ff6f8f'};
function richLine(s,x,y,size,weight,a,rise,maxW){ctx.save();ctx.font=`${weight} ${size}px Montserrat`;const parts=[];const re=/([*_~])([^*_~]+)\1|([^*_~]+)/g;let m;while((m=re.exec(s)))parts.push(m[3]!=null?[m[3],null]:[m[2],m[1]]);
  let tot=parts.reduce((w,p)=>w+ctx.measureText(p[0]).width,0);let sc=maxW&&tot>maxW?maxW/tot:1;ctx.translate(x,y+(1-rise)*24);ctx.scale(sc,sc);let cx=-tot/2;ctx.textBaseline='middle';ctx.globalAlpha=a;
  ctx.shadowColor='rgba(0,0,0,0.55)';ctx.shadowBlur=size*0.35;ctx.shadowOffsetY=size*0.06;for(const[t,k]of parts){ctx.fillStyle=k?ACC[k]:'#ffffff';ctx.fillText(t,cx,0);cx+=ctx.measureText(t).width}ctx.restore()}
// L = [t0,t1,y,size,weight,text]
function drawLines(t,L){for(const[t0,t1,y,size,wt,s]of L){if(t<t0||t>t1)continue;const a=Math.min(seg(t,t0,t0+.35),1-seg(t,t1-.3,t1));{ctx.save();ctx.font=`${wt} ${size}px Montserrat`;const tw=Math.min(ctx.measureText(s.replace(/[*_~]/g,'')).width,980);ctx.globalAlpha=a*(wt>=700?0.5:0.4);ctx.translate(W/2,y);ctx.scale((tw/2+90)/100,(size*0.9)/100);const g=ctx.createRadialGradient(0,0,0,0,0,100);g.addColorStop(0,'rgba(0,4,14,0.9)');g.addColorStop(1,'rgba(0,4,14,0)');ctx.fillStyle=g;ctx.fillRect(-100,-100,200,200);ctx.restore()}richLine(s,W/2,y,size,wt,a,easeOut(seg(t,t0,t0+.5)),980)}}
function smallCaps(s,x,y,a,col){ctx.save();ctx.globalAlpha=a;ctx.font='700 30px Montserrat';ctx.letterSpacing='8px';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=col||'rgba(255,255,255,0.85)';ctx.shadowColor='rgba(0,0,0,0.6)';ctx.shadowBlur=10;ctx.fillText(s,x,y);ctx.restore()}
function secDots(n,y,a,lit){ctx.save();ctx.globalAlpha=a;for(let i=0;i<5;i++){ctx.fillStyle=i<n?(lit?'#7dff9a':'#7fe3ff'):'rgba(255,255,255,0.3)';ctx.beginPath();ctx.arc(W/2-80+i*40,y,i===n-1?9:6,0,7);ctx.fill();if(i===n-1)glowAt(W/2-80+i*40,y,30,lit?'125,255,154':'127,227,255',0.5)}ctx.restore()}
function factCard(t,t0,t1,label,val,y){if(t<t0||t>t1)return;const a=Math.min(seg(t,t0,t0+.35),1-seg(t,t1-.3,t1));const r=easeOut(seg(t,t0,t0+.5));ctx.save();ctx.globalAlpha=a;ctx.translate(W/2,y+(1-r)*20);
  ctx.font='600 30px Montserrat';ctx.letterSpacing='4px';const lw=ctx.measureText(label).width;ctx.letterSpacing='0px';ctx.font='800 58px Montserrat';const vw=ctx.measureText(val.replace(/[*_~]/g,'')).width;const w=Math.min(Math.max(lw,vw)+90,1000);
  ctx.fillStyle='rgba(6,14,32,0.55)';ctx.strokeStyle='rgba(127,227,255,0.35)';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-w/2,-70,w,150,26);ctx.fill();ctx.stroke();ctx.restore();
  ctx.save();ctx.globalAlpha=a*0.85;ctx.font='600 30px Montserrat';ctx.letterSpacing='4px';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#bfe9ff';ctx.fillText(label,W/2,y-28+(1-r)*20);ctx.restore();
  richLine(val,W/2,y+28+(1-r)*20-24*(1-r)*0,58,800,a,1,940)}
// film grain + vignette
const GRAIN=document.createElement('canvas');GRAIN.width=512;GRAIN.height=512;{const g=GRAIN.getContext('2d');const id=g.createImageData(512,512);for(let i=0;i<id.data.length;i+=4){const v=hsh(i,7)*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=14}g.putImageData(id,0,0)}
function finish(fi){const vg=ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.5)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalCompositeOperation='overlay';const ox=(hsh(fi,1)*512)|0,oy=(hsh(fi,2)*512)|0;ctx.fillStyle=ctx.createPattern(GRAIN,'repeat');ctx.translate(-ox,-oy);ctx.fillRect(ox,oy,W,H);ctx.restore()}
