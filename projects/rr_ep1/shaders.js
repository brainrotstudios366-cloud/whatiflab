// ===== CINE engine: full-screen GLSL scene shaders (award-style cinematic look) =====
const GL_HEAD=`#version 300 es
precision highp float;uniform vec2 uRes;uniform float uT;uniform vec4 uP;uniform vec4 uQ;uniform vec4 uC;uniform vec4 uR;uniform vec4 uS;out vec4 o;
#define PI 3.14159265
float h12(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h13(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat2 M2=mat2(1.6,1.2,-1.2,1.6);
float fbm2(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=M2*p;a*=.5;}return s;}
float fbm3(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;float id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 r=g+vec2(h12(i+g),h12(i+g+17.3))-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=h12(i+g+3.1);}else if(d<d2)d2=d;}return vec2(sqrt(d2)-sqrt(d1),id);}
vec3 stars(vec3 rd){vec3 c=vec3(0);vec3 q=rd*220.;vec3 i=floor(q);float h=h13(i);if(h>0.985){vec3 f=fract(q)-.5;float d=length(f);c+=vec3(.8,.9,1.)*smoothstep(.25,0.,d)*(h-0.985)*60.;}return c;}
mat3 camM(vec3 ro,vec3 ta){vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);return mat3(r,u,f);}
vec3 sunsetSky(vec3 rd,vec3 sd,float warm){float y=max(rd.y,0.);vec3 zen=mix(vec3(.10,.16,.34),vec3(.13,.12,.30),warm);vec3 hor=mix(vec3(.62,.74,.86),vec3(.98,.62,.45),warm);
  vec3 c=mix(hor,zen,pow(y,.45));float s=max(dot(rd,sd),0.);c+=vec3(1.,.72,.45)*pow(s,12.)*.28*warm+vec3(1.,.9,.7)*pow(s,200.)*.5+vec3(1.,.97,.9)*smoothstep(.99965,.9999,s)*3.;
  float cl=fbm2(rd.xz/(rd.y+.08)*1.6+vec2(uT*.01,0.));c=mix(c,mix(vec3(.9,.65,.6),vec3(.55,.5,.65),y*2.)*(.8+warm*.3),smoothstep(.55,.85,cl)*smoothstep(0.,.25,y)*.55);return c;}
`;
// ---------------- OCEAN / ICE FIELD ----------------
// uP: x=ice(0..1) y=floes(0..1 coverage) z=warm sky w=camera speed ; uQ: x=cam height y=pitch z=crack glow w=freeze front
const FS_OCEAN=GL_HEAD+`
float soct(vec2 uv,float ch){uv+=n2(uv);vec2 wv=1.-abs(sin(uv));vec2 sw=abs(cos(uv));wv=mix(wv,sw,wv);return pow(1.-pow(wv.x*wv.y,.65),ch);}
float waves(vec2 p,int it){float fr=.16,am=.55,ch=4.,h=0.;vec2 uv=p;uv.x*=.75;float T=uT*.9+10.;for(int i=0;i<it;i++){float d=soct((uv+T)*fr,ch)+soct((uv-T)*fr,ch);h+=d*am;uv*=M2;fr*=1.9;am*=.22;ch=mix(ch,1.,.2);}return h;}
float iceAmt(vec2 p){float ice=uP.x;if(uP.y>0.){vec2 v=vor(p*.12);float fl=step(v.y,uP.y)*smoothstep(.02,.09,v.x);ice=max(ice,fl);}if(uQ.w>0.){ice=max(ice,smoothstep(0.,6.,uQ.w*120.-length(p-vec2(0.,uC.x+20.))));}return ice;}
float hgt(vec2 p,int it){float ia=iceAmt(p);float w=waves(p,it)*(1.-ia);return mix(w,.35+.06*fbm2(p*.4),ia);}
float trace(vec3 ro,vec3 rd,out vec3 p){float tm=0.,tx=1000.;float hx=ro.y+tx*rd.y-hgt((ro+rd*tx).xz,3);if(hx>0.){p=ro+rd*tx;return tx;}float hm=ro.y-hgt(ro.xz,3);float tmid=0.;for(int i=0;i<9;i++){tmid=mix(tm,tx,hm/(hm-hx));p=ro+rd*tmid;float hmid=p.y-hgt(p.xz,3);if(hmid<0.){tx=tmid;hx=hmid;}else{tm=tmid;hm=hmid;}}return tmid;}
void main(){vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;float z0=uC.x;vec3 ro=vec3(0.,uQ.x,z0);vec3 ta=ro+vec3(0.,uQ.y,1.);vec3 rd=camM(ro,ta)*normalize(vec3(uv,1.6));
  vec3 sd=normalize(vec3(.3,.07+.08*(1.-uP.z),1.));vec3 sky=sunsetSky(rd,sd,uP.z);vec3 col=sky;
  if(rd.y<0.){vec3 p;float t=trace(ro,rd,p);float e=.12*t/uRes.y*2.+.01;float h0=hgt(p.xz,5);vec3 n=normalize(vec3(h0-hgt(p.xz+vec2(e,0),5),e,h0-hgt(p.xz+vec2(0,e),5)));
    float ia=iceAmt(p.xz);float fr=pow(clamp(1.-dot(n,-rd),0.,1.),3.)*.65;vec3 refl=sunsetSky(reflect(rd,n),sd,uP.z);
    vec3 deep=mix(vec3(.02,.09,.14),vec3(.05,.07,.12),uP.z*.5),shal=vec3(.25,.55,.55);vec3 wc=mix(deep+shal*pow(dot(n,sd)*.4+.6,80.)*.12*(p.y+.6),refl,fr);wc+=vec3(.25,.42,.45)*.18*max(p.y-.4,0.);
    wc+=vec3(1.,.85,.65)*pow(max(dot(reflect(rd,n),sd),0.),300.)*2.5;
    vec2 v=vor(p.xz*.35);float crack=1.-smoothstep(0.,.035,v.x);vec2 v2=vor(p.xz*1.3+5.);crack=max(crack,(1.-smoothstep(0.,.05,v2.x))*.5);
    vec3 ic=mix(vec3(.62,.78,.88),vec3(.93,.97,1.),fbm2(p.xz*.5));ic=mix(ic,vec3(.85,.92,1.),smoothstep(.5,.8,fbm2(p.xz*2.1)));
    float dif=max(dot(n,sd),0.)*.5+.6;ic*=dif;ic=mix(ic,refl*.9+.1,.25);ic=mix(ic,vec3(.42,.6,.75)+uQ.z*vec3(.3,.8,1.),crack*(.45+uQ.z*.4));ic+=vec3(1.,.9,.8)*pow(max(dot(reflect(rd,n),sd),0.),40.)*.6;
    col=mix(wc,ic,ia);col=mix(col,sky,smoothstep(0.,1.,pow(t/900.,.6)));}
  o=vec4(col,1.);}`;
// ---------------- TERRAIN (mountains / Antarctica) ----------------
// uP: x=snow cover y=ice sheet z=water level w=warm ; uQ: cam z, cam height, look x, rock darkness ; uC: x=sheetDome
const FS_TERR=GL_HEAD+`
float terr(vec2 p){vec2 q=p*.09;float a=0.,b=.55,s=0.;for(int i=0;i<6;i++){float n=n2(q);n=1.-abs(n*2.-1.);s+=b*n*n;q=M2*q;b*=.48;}float val=smoothstep(-6.,18.,abs(p.x-sin(p.y*.05)*6.))*1.0;return s*6.5*mix(.25,1.,val)-3.2+val*2.;}
float sheet(vec2 p){return 2.0+1.1*fbm2(p*.04)+.06*n2(p*1.2)+.015*sin(p.x*3.+p.y*.6);}
float H(vec2 p){float t=terr(p);if(uP.y>0.){float s=mix(-20.,sheet(p),uP.y);return max(t,s);}return t;}
void main(){vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;vec3 ro=vec3(uQ.z,uQ.y,uQ.x);vec3 ta=ro+vec3(0.,-.32,1.);vec3 rd=camM(ro,ta)*normalize(vec3(uv,1.5));
  vec3 sd=normalize(vec3(.5,.22+.1*(1.-uP.w),.7));vec3 sky=sunsetSky(rd,sd,uP.w);vec3 col=sky;
  float t=.1,h=0.;bool hit=false;for(int i=0;i<110;i++){vec3 p=ro+rd*t;h=p.y-H(p.xz);if(h<.002*t){hit=true;break;}t+=max(h*.45,.01*t);if(t>160.)break;}
  float tw=(uP.z-ro.y)/rd.y;bool water=rd.y<0.&&tw>0.&&(!hit||tw<t);
  if(hit||water){vec3 p=ro+rd*t;vec2 e=vec2(.03*max(1.,t*.05),0.);vec3 n=normalize(vec3(H(p.xz-e.xy)-H(p.xz+e.xy),2.*e.x,H(p.xz-e.yx)-H(p.xz+e.yx)));
    float dif=max(dot(n,sd),0.);float sh=1.;{float s=.05;for(int i=0;i<18;i++){vec3 q=p+sd*s+n*.02;float hh=q.y-H(q.xz);sh=min(sh,10.*hh/s);s+=max(.15,hh*.5);if(sh<.01||s>25.)break;}sh=clamp(sh,0.,1.);}
    vec3 rock=mix(vec3(.16,.13,.12),vec3(.36,.31,.27),fbm2(p.xz*.7))*(1.-uQ.w*.35);rock=mix(rock,vec3(.08,.07,.08),smoothstep(.55,.75,fbm2(p.xz*2.3))*.6);
    float sn=uP.x*smoothstep(.55,.8,n.y+.15*fbm2(p.xz*1.5))*smoothstep(-2.5,-1.,p.y);vec3 snow=mix(vec3(.78,.86,.95),vec3(.98,.99,1.),fbm2(p.xz*1.2));
    bool onSheet=uP.y>0.&&p.y>terr(p.xz)+.01;vec3 sheetC=mix(vec3(.6,.72,.86),vec3(.94,.97,1.),.5+.5*sin(p.x*3.+p.z*.6+fbm2(p.xz*.5)*6.))*mix(.9,1.,fbm2(p.xz*3.));vec3 alb=onSheet?sheetC:mix(rock,snow,sn);
    float amb=.35+.25*n.y;vec3 lit=alb*(dif*sh*vec3(1.,.93,.85)*1.25+amb*vec3(.45,.55,.75));if(onSheet||sn>.5)lit+=vec3(1.,.95,.9)*pow(max(dot(reflect(rd,n),sd),0.),60.)*.25*sh;
    col=lit;if(water){vec3 pw=ro+rd*tw;float dep=uP.z-H(pw.xz);vec3 nw=normalize(vec3(.06*(n2(pw.xz*2.+uT)-.5),1.,.06*(n2(pw.zx*2.-uT)-.5)));float fr=.04+.96*pow(1.-max(dot(-rd,nw),0.),5.);
      vec3 wc=mix(vec3(.04,.18,.22),vec3(.01,.05,.09),smoothstep(0.,2.5,dep));wc=mix(wc,sunsetSky(reflect(rd,nw),sd,uP.w),fr);wc+=vec3(1.,.9,.8)*pow(max(dot(reflect(rd,nw),sd),0.),200.)*1.5;
      float foam=smoothstep(.12,0.,dep)*(.6+.4*n2(pw.xz*6.+uT*2.));wc=mix(wc,vec3(.9,.95,1.),foam*.8);col=hit&&tw>t?col:mix(wc,col,0.);col=wc;t=tw;}
    col=mix(col,sky*.95,1.-exp(-t*t*.000022));}
  o=vec4(col,1.);}`;
// ---------------- SATURN ----------------
// uP: x=ring(0..1) y=earth size z=earth x w=light ; uQ cam
const FS_SAT=GL_HEAD+`
vec2 isph(vec3 ro,vec3 rd,vec3 c,float r){vec3 oc=ro-c;float b=dot(oc,rd),k=dot(oc,oc)-r*r,h=b*b-k;if(h<0.)return vec2(-1);h=sqrt(h);return vec2(-b-h,-b+h);}
vec3 earthCol(vec3 n){float l=fbm3(n*2.3+3.);vec3 c=l>.52?mix(vec3(.25,.42,.2),vec3(.55,.48,.33),fbm3(n*5.)):mix(vec3(.02,.1,.3),vec3(.05,.2,.45),l*1.5);c=mix(c,vec3(.95),smoothstep(.75,.82,abs(n.y)));return c;}
void main(){vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;float a=uQ.x;vec3 ro=vec3(sin(a)*uQ.y,uQ.z,-cos(a)*uQ.y);vec3 rd=camM(ro,vec3(uQ.w,0.,0.))*normalize(vec3(uv,1.7));
  vec3 sd=normalize(vec3(-.8,.25,-.35));float tl=.42;mat3 R=mat3(1,0,0,0,cos(tl),sin(tl),0,-sin(tl),cos(tl));vec3 lro=R*ro,lrd=R*rd;vec3 lsd=R*sd;
  vec3 col=stars(rd)+vec3(.01,.012,.03);float glow=0.;
  // planet (oblate)
  vec3 sro=lro*vec3(1,1.11,1),srd=normalize(lrd*vec3(1,1.11,1));vec2 hp=isph(sro,srd,vec3(0),1.);float tp=hp.x>0.?hp.x/length(lrd*vec3(1,1.11,1)):1e9;
  // ring
  float tr=-lro.y/lrd.y;vec3 rp=lro+lrd*tr;float rr=length(rp.xz);float ringA=0.;vec3 ringC=vec3(0);
  if(tr>0.&&rr>1.22&&rr<2.3){float b=n2(vec2(rr*38.,1.))*.6+n2(vec2(rr*140.,3.))*.4;float gap=smoothstep(.02,.0,abs(rr-1.95)-.035);float den=(.35+.65*b)*(1.-gap)*smoothstep(1.22,1.3,rr)*smoothstep(2.3,2.24,rr)*(rr<1.52?.45:1.);
    float ang=atan(rp.z,rp.x);float cell=h12(floor(vec2(ang*60.,rr*55.)));float th=uP.x*1.1;float diss=smoothstep(th-.08,th,1.-cell);den*=mix(1.,0.,diss);float sp=smoothstep(.06,0.,abs((1.-cell)-th))*step(.01,uP.x)*step(uP.x,.99);
    vec2 shp=isph(rp,lsd,vec3(0),1.);float shad=shp.y>0.?.15:1.;ringC=mix(vec3(.72,.62,.48),vec3(.95,.88,.74),b)*shad*(.55+.6*uP.w);ringA=den*.92;glow=sp;}
  vec3 pc=vec3(0);if(tp<1e8){vec3 p=lro+lrd*tp;vec3 n=normalize(p*vec3(1,1.23,1));float lat=p.y;float band=fbm2(vec2(lat*9.,lat*3.))+.3*sin(lat*26.);vec3 base=mix(vec3(.78,.64,.42),vec3(.96,.88,.68),band*.7+.15);base=mix(base,vec3(.86,.73,.5),smoothstep(.6,1.,abs(lat)));
    float d=max(dot(n,lsd),0.);float rs=1.;{float t2=-p.y/lsd.y;vec3 q=p+lsd*t2;float r2=length(q.xz);if(t2>0.&&r2>1.22&&r2<2.3&&uP.x>.05)rs=.45+.55*smoothstep(1.9,2.0,r2)*0.+.55*(1.-uP.x*.8);}
    pc=base*(d*rs*1.2+.03)+vec3(.9,.7,.5)*pow(1.-max(dot(n,-lrd),0.),3.)*d*.4;}
  if(tp<1e8&&(tr<0.||tp<tr)){col=pc;}else{if(tp<1e8)col=pc;col=mix(col,ringC,ringA);}
  if(tp<1e8&&tr>0.&&tr<tp){col=mix(pc,ringC,ringA);}
  col+=vec3(.75,.9,1.)*glow*1.5;
  if(uP.y>0.){vec3 ec=vec3(uP.z,.4,-1.2);vec2 he=isph(ro,rd,ec,uP.y);if(he.x>0.){vec3 n=normalize(ro+rd*he.x-ec);float d=max(dot(n,sd),0.);col=earthCol(n)*(d*1.2+.04)+vec3(.3,.6,1.)*pow(1.-max(dot(n,-rd),0.),2.)*.6;}
    else{float dd=length(cross(ec-ro,rd))-uP.y;col+=vec3(.2,.5,1.)*exp(-max(dd,0.)/uP.y*6.)*.35;}}
  o=vec4(col,1.);}`;
// ---------------- EARTH ----------------
// uP: x=ice y=dark/warm tint z=rot w=- ; uQ: cam dist, cam pitch, cam yaw, look y
const FS_EARTH=GL_HEAD+`
vec2 isph(vec3 ro,vec3 rd,float r){float b=dot(ro,rd),k=dot(ro,ro)-r*r,h=b*b-k;if(h<0.)return vec2(-1);h=sqrt(h);return vec2(-b-h,-b+h);}
void main(){vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;float p=uQ.y,y=uQ.z;vec3 ro=uQ.x*vec3(sin(y)*cos(p),sin(p),-cos(y)*cos(p));vec3 rd=camM(ro,vec3(0,uQ.w,0))*normalize(vec3(uv,1.8));
  vec3 sd=normalize(length(uC.xyz)>0.?uC.xyz:vec3(-.7,.35,-.6));vec3 col=stars(rd)+vec3(.006,.01,.025);vec2 h=isph(ro,rd,1.);
  float dd=length(cross(-ro,rd))-1.;col+=vec3(.25,.55,1.)*exp(-max(dd,0.)*18.)*.6*smoothstep(-.02,.0,dd)*(.3+.7*max(dot(normalize(cross(cross(-ro,rd),rd)),sd)*-1.+.5,0.));
  if(uC.w>0.){vec2 h2=isph(ro,rd,1.04);if(h2.x>0.){vec3 q2=normalize(ro+rd*h2.x);float nl=max(q2.y,0.);col+=vec3(.2,1.,.5)*exp(-pow((nl-.9)/.04,2.))*uC.w*.35*(1.-max(dot(q2,sd),0.));}}
  if(h.x>0.){vec3 q=ro+rd*h.x;vec3 n=normalize(q);float c=cos(uP.z),s=sin(uP.z);vec3 m=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
    float l=fbm3(m*2.2+3.);float land=smoothstep(.5,.52,l);vec3 oc=mix(vec3(.01,.07,.22),vec3(.03,.18,.4),smoothstep(.3,.5,l));vec3 ld=mix(vec3(.2,.38,.15),vec3(.6,.5,.32),smoothstep(.4,.7,fbm3(m*6.)+abs(m.y)*.3));
    vec3 c0=mix(oc,ld,land);float lat=m.y;float ant=smoothstep(-.78,-.84,lat+.04*fbm3(m*5.));float arc=smoothstep(.8,.86,lat+.04*fbm3(m*5.+2.));
    vec3 icec=mix(vec3(.85,.92,.98),vec3(1.),fbm3(m*9.));float ia=uP.x;c0=mix(c0,icec,max(ant,arc)*ia);c0=mix(c0,mix(vec3(.28,.22,.18),vec3(.05,.14,.32),smoothstep(-.9,-.86,lat)*0.+fbm3(m*4.)*.0+.0),ant*(1.-ia)*.9);
    c0=mix(c0,vec3(.03,.1,.26),arc*(1.-ia));c0*=mix(vec3(1.),vec3(1.08,.82,.7),uP.y);
    float cl=smoothstep(.55,.8,fbm3(m*3.5+vec3(uT*.01,0,0)));float d=max(dot(n,sd),0.);vec3 lit=c0*(d*1.25+.02);lit=mix(lit,vec3(1.)*(d*1.1+.02),cl*.55);
    lit+=vec3(1.,.9,.75)*pow(max(dot(reflect(rd,n),sd),0.),40.)*.35*(1.-land)*(1.-max(ant,arc)*ia);lit+=vec3(.3,.6,1.)*pow(1.-max(dot(n,-rd),0.),2.5)*.7*(d*.8+.2);if(uC.w>0.){float nl=max(n.y,0.);float ring=exp(-pow((nl-.9+.02*fbm3(n*6.))/.025,2.));float cur=.55+.45*fbm3(vec3(atan(n.z,n.x)*6.,nl*20.,uT*.3));lit+=vec3(.15,.95,.55)*ring*cur*uC.w*(1.-d)*.8+vec3(.6,.2,.7)*exp(-pow((nl-.925)/.02,2.))*uC.w*(1.-d)*.15;}col=lit;}
  o=vec4(col,1.);}`;
// ---------------- NEBULA / title background ----------------
// uP: x=intensity y=hue shift(0 blue,1 ice-cyan) z=lines(fluid) w=-
const FS_NEB=GL_HEAD+`
void main(){vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;float t=uT*.06;vec2 q=uv*1.2;vec2 w=vec2(fbm2(q+t+vec2(0,1.7)),fbm2(q-t+vec2(5.2,1.3)));vec2 w2=vec2(fbm2(q+3.*w+vec2(1.7,9.2)+t),fbm2(q+3.*w+vec2(8.3,2.8)));float f=fbm2(q+3.5*w2);
  vec3 c=mix(vec3(.006,.02,.07),vec3(.04,.2,.45),smoothstep(.25,.7,f));c=mix(c,vec3(.3,.65,1.),smoothstep(.55,.9,f)*.6);c=mix(c,c.gbr*vec3(.8,1.,1.1)+vec3(0.,.05,.06),uP.y*.4);
  float ln=0.;if(uP.z>0.){float g=fbm2(uv*2.2+2.*w2+t*2.);ln=smoothstep(.43,.5,abs(fract(g*7.)-.5))*uP.z;}c+=vec3(.35,.75,1.)*ln*.6;
  c*=uP.x*(1.-.55*dot(uv*vec2(.8,.5),uv*vec2(.8,.5)));o=vec4(c,1.);}`;
// ---------------- ICE ORB countdown ----------------
// uP: x=pop(0..1 size) y=burst(0..1) z=frost
const FS_ORB=GL_HEAD+`
void main(){vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;vec3 bg=mix(vec3(.02,.2,.3),vec3(.0,.05,.12),length(uv*vec2(.7,.5)));bg+=vec3(.1,.35,.4)*pow(max(0.,1.-abs(uv.x*1.6+uv.y*.3-.4)),6.)*.25;
  for(int i=0;i<24;i++){float fi=float(i);vec2 c=vec2(h12(vec2(fi,1.))*2.-1.,mod(h12(vec2(fi,2.))*3.+uT*(.05+.08*h12(vec2(fi,3.))),3.)-1.5)*vec2(.65,1.);float r=.012+.03*h12(vec2(fi,4.));float d=length(uv-c);bg+=vec3(.5,.85,.95)*smoothstep(r,r*.6,d)*.25+vec3(.6,.95,1.)*smoothstep(r*1.,r*.9,d)*smoothstep(r*.7,r*.9,d)*.3;}
  float R=.42*uP.x*(1.+.03*sin(uT*3.));vec2 p=uv-vec2(0.,.05);float wob=.015*sin(atan(p.y,p.x)*3.+uT*2.);float d=length(p)-(R+wob);vec3 c=bg;
  if(uP.y<1.&&d<0.){float z=sqrt(max(R*R-dot(p,p),0.))/R;vec3 n=normalize(vec3(p/R,z));float fr=pow(1.-n.z,2.5);vec3 inside=mix(vec3(.55,.85,.95),vec3(.15,.55,.7),n.y*.5+.5);float frost=uP.z*fbm2(p*14.);
    vec3 ic=mix(inside,vec3(.9,.97,1.),frost*.6)+vec3(.7,.95,1.)*fr*.7;ic+=vec3(1.)*smoothstep(.93,.99,dot(n,normalize(vec3(-.4,.5,.75))))*.9;float cr=1.-smoothstep(0.,.03,vor(p*9.).x);ic=mix(ic,vec3(.95,1.,1.),cr*uP.z*.5);c=mix(c,ic,(1.-uP.y)*.92);}
  c+=vec3(.5,.9,1.)*smoothstep(.04,0.,abs(d))*(.4)*(1.-uP.y);o=vec4(c,1.);}`;
