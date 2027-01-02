// ===== Rendered Reality – Episode 1 shaders (Sun, space, probe) =====
// Shared: Parker Solar Probe SDF (local frame: shield faces +z = toward the Sun)
const PROBE_GLSL=`
float sdCyl(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xy),p.z))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float sdHex(vec3 p,float r,float h){vec3 k=vec3(-.8660254,.5,.57735);p=abs(p);p.xy-=2.*min(dot(k.xy,p.xy),0.)*k.xy;vec2 d=vec2(length(p.xy-vec2(clamp(p.x,-k.z*r,k.z*r),r))*sign(p.y-r),p.z-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float sdSeg(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
// returns distance, id in y: 1 shield front,2 shield back/rim,3 body,4 panel,5 boom/struts,6 cup
vec2 probeMap(vec3 p){
  vec2 r=vec2(1e5,0.);
  float sh=sdCyl(p-vec3(0,0,.0),1.15,.057)-.01; if(sh<r.x)r=vec2(sh,p.z>.04?1.:2.);
  float bd=sdHex(p.yxz-vec3(0,0,-.75),.5,.45); if(bd<r.x)r=vec2(bd,3.);
  // struts shield->body
  float st=min(min(sdSeg(p,vec3(.7,.4,-.06),vec3(.35,.2,-.35),.025),sdSeg(p,vec3(-.7,.4,-.06),vec3(-.35,.2,-.35),.025)),min(sdSeg(p,vec3(.7,-.4,-.06),vec3(.35,-.2,-.35),.025),sdSeg(p,vec3(-.7,-.4,-.06),vec3(-.35,-.2,-.35),.025)));
  if(st<r.x)r=vec2(st,5.);
  // solar panels (retracted, tucked in the shadow)
  vec3 q=p;q.x=abs(q.x);q-=vec3(.66,0.,-.62);float ca=cos(.35),sa=sin(.35);q.xz=mat2(ca,-sa,sa,ca)*q.xz;float pn=sdBox(q,vec3(.2,.3,.01));
  if(pn<r.x)r=vec2(pn,4.);
  float arm=sdSeg(vec3(abs(p.x),p.y,p.z),vec3(.42,0.,-.6),vec3(.55,0.,-.6),.03);if(arm<r.x)r=vec2(arm,5.);
  // magnetometer boom + antennas
  float bm=sdSeg(p,vec3(0,0,-1.2),vec3(0,0,-2.4),.01);bm=min(bm,sdSeg(p,vec3(.3,.35,-.2),vec3(1.5,1.3,-.25),.008));bm=min(bm,sdSeg(p,vec3(-.3,-.35,-.2),vec3(-1.5,-1.3,-.25),.008));
  if(bm<r.x)r=vec2(bm,5.);
  // Faraday cup peeking over the shield rim
  float cp=sdCyl(p-vec3(0.,1.02,.2),.07,.12);if(cp<r.x)r=vec2(cp,6.);
  return r;}
vec3 probeN(vec3 p){vec2 e=vec2(.002,0.);return normalize(vec3(probeMap(p+e.xyy).x-probeMap(p-e.xyy).x,probeMap(p+e.yxy).x-probeMap(p-e.yxy).x,probeMap(p+e.yyx).x-probeMap(p-e.yyx).x));}
// frame: probe at P (world), size S, shield normal toward origin (Sun), roll ang
mat3 probeFrame(vec3 z,float roll){vec3 up=abs(z.y)>.95?vec3(1,0,0):vec3(0,1,0);vec3 x=normalize(cross(up,z));vec3 y=cross(z,x);float c=cos(roll),s=sin(roll);vec3 x2=c*x+s*y,y2=-s*x+c*y;return mat3(x2,y2,z);}
// trace probe; returns vec4(color, hit alpha)
vec4 probeTrace(vec3 ro,vec3 rd,vec3 P,vec3 zd,float S,float roll,float glow,vec3 fill){
  mat3 F=probeFrame(normalize(zd),roll);vec3 lro=transpose(F)*(ro-P)/S,lrd=transpose(F)*rd;
  float b=dot(lro,lrd),c=dot(lro,lro)-12.;float hh=b*b-c;if(hh<0.)return vec4(0);float t=max(-b-sqrt(hh),0.),tx=-b+sqrt(hh);
  for(int i=0;i<90;i++){vec3 p=lro+lrd*t;vec2 d=probeMap(p);if(d.x<.0015*max(t,1.)){vec3 n=probeN(p);vec3 L=vec3(0,0,1);float id=d.y;vec3 col;
      float dl=max(dot(n,L),0.);float rim=pow(1.-max(dot(n,-lrd),0.),3.);
      float sunSeen=step(.05,p.z);// in front of shield plane = sunlit
      if(id<1.5){vec3 alb=vec3(.93,.9,.86);col=alb*(dl*2.6+.15)*vec3(1.,.93,.8);col+=vec3(1.,.55,.2)*glow*(.6+.4*dl);}
      else if(id<2.5){float edge=smoothstep(1.06,1.16,length(p.xy));col=vec3(.05,.05,.06)+fill*.5+vec3(1.,.6,.3)*edge*(.35+glow*1.2);}
      else if(id<3.5){vec3 mli=mix(vec3(.08,.07,.06),vec3(.55,.42,.18),smoothstep(.3,.9,fract(p.z*7.+p.x*3.)));col=mli*(.18+fill*2.5)+vec3(1.,.8,.5)*pow(max(dot(reflect(lrd,n),normalize(vec3(.2,.5,-.3))),0.),20.)*.25;}
      else if(id<4.5){float g=step(.9,fract(p.y*9.))+step(.85,fract(p.x*6.));col=mix(vec3(.02,.04,.12),vec3(.1,.2,.35),g*.3)*(.6+fill*3.)+vec3(.4,.8,1.)*pow(max(dot(reflect(lrd,n),normalize(vec3(0,.3,1.))),0.),30.)*.6;}
      else if(id<5.5){col=vec3(.5,.5,.52)*(.15+fill*2.)+vec3(1.,.7,.4)*sunSeen*dl;}
      else {col=vec3(.75,.75,.8)*(dl*2.+.2)+vec3(.5,.9,1.)*pow(max(dot(reflect(lrd,n),L),0.),60.)*2.;}
      col+=fill*rim*.6;return vec4(col,1.);}
    t+=d.x*.9;if(t>tx)break;}
  return vec4(0);}
`;
// ---------------- SUN (photosphere, chromosphere, prominences, corona, solar wind, Alfvén shell, probe) ----------------
// uQ: x=cam distance from Sun centre (solar radii) y=pitch z=yaw w=focal length
// uC: xyz = look-at target (world), w = surface zoom detail (0..1, granulation strength)
// uP: x=corona brightness y=prominence amount z=solar-wind streak amount w=Alfvén shell (0..1)
// uR: xyz probe position (world), w probe size (solar radii) ; uS: x roll, y shield glow, z probe on, w exposure
const FS_SUN=GL_HEAD+PROBE_GLSL+`
vec2 isph(vec3 ro,vec3 rd,float r){float b=dot(ro,rd),k=dot(ro,ro)-r*r,h=b*b-k;if(h<0.)return vec2(-1);h=sqrt(h);return vec2(-b-h,-b+h);}
vec3 sphUV(vec3 n){return n;}
vec3 gcell(vec2 p){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=vec2(h12(i+g),h12(i+g+17.3));o=.5+.42*sin(uT*.35+6.28*o);vec2 r=g+o-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=h12(i+g+3.1);}else if(d<d2)d2=d;}return vec3(sqrt(d1),sqrt(d2)-sqrt(d1),id);}
float granP(vec2 p){vec2 wp=vec2(fbm2(p*.3),fbm2(p*.3+7.))*1.6;vec3 c=gcell(p+wp);float dome=1.-smoothstep(0.,.75,c.x);float lane=.35+.65*smoothstep(0.,.3,c.y);return (dome*.6+.4)*lane*(.8+.4*c.z)+ .25*smoothstep(.05,0.,c.y)*smoothstep(.6,.9,n2(p*3.))*0.;}
float gran(vec3 n,float sc){vec3 w=abs(n);w=pow(w,vec3(6.));w/=w.x+w.y+w.z;return granP(n.yz*sc)*w.x+granP(n.zx*sc+3.)*w.y+granP(n.xy*sc+7.)*w.z;}
vec3 photo(vec3 n,vec3 rd,float pix){
  float mu=max(dot(n,-rd),0.);
  float sg=fbm3(n*7.+uT*.01);
  float g1=gran(n,70.),g2=gran(n,190.),g3=gran(n,520.);
  float k1=smoothstep(.03,.006,pix),k2=smoothstep(.011,.002,pix),k3=smoothstep(.004,.0008,pix)*uC.w;
  float gv=mix(.6,g1,k1)*.45+mix(.6,g2,k2)*.35+mix(.6,g3,k3)*.2;
  float I=.5+.75*gv+.18*(sg-.5);
  float sp=fbm3(n*3.2+vec3(3.1,1.7,0.));float um=smoothstep(.735,.765,sp),pe=smoothstep(.69,.735,sp);I*=1.-.45*pe-.45*um;
  I+=.22*smoothstep(.58,.72,fbm3(n*16.))*pow(1.-mu,1.5);
  float ld=.3+.7*pow(mu,.55);
  vec3 c=mix(vec3(.85,.2,.02),vec3(1.,.5,.1),smoothstep(0.,.55,mu));c=mix(c,vec3(1.,.74,.38),smoothstep(.55,1.,mu)*.7);c=mix(c,vec3(1.,.42,.06),k3*.35);
  return c*I*ld*1.35*(1.+uC.w*.0);}
vec3 cbasis(vec3 ro,vec3 u,out float phi){vec3 w=normalize(ro);vec3 e1=normalize(cross(w,abs(w.y)>.9?vec3(1,0,0):vec3(0,1,0)));vec3 e2=cross(w,e1);phi=atan(dot(u,e2),dot(u,e1));return e1;}
float coronaDir(vec3 u,float phi,float b){
  float lat=u.y;float belt=.35+.65*pow(abs(cos(lat*1.3+.35*(fbm3(u*1.8)-.5))),2.);
  float big=fbm3(u*2.6+vec3(1.3,0,0));float mid=fbm3(u*6.+4.);
  float hair=n2(vec2(phi*70.,b*.15))*.6+n2(vec2(phi*190.,b*.3+3.))*.4;
  return belt*(.35+1.1*smoothstep(.3,.75,big))*(.7+.6*mid)*(.75+.5*hair);}
void main(){vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;float pp=uQ.y,yw=uQ.z;vec3 ro=uQ.x*vec3(sin(yw)*cos(pp),sin(pp),-cos(yw)*cos(pp));
  float fl=uQ.w>0.?uQ.w:1.8;vec3 rd=camM(ro,uC.xyz)*normalize(vec3(uv,fl));float pix=length(ro)/(uRes.y*fl)*2.;
  vec3 col=stars(rd)*.45+vec3(.002,.003,.008);
  float b=length(cross(ro,rd));float tc=-dot(ro,rd);vec3 pc=ro+rd*max(tc,0.);
  vec2 hs=isph(ro,rd,1.);
  float t1=hs.x>0.?hs.x:1e4;float bb=max(b,1.0005);
  float I=max((atan((t1-tc)/bb)-atan((0.-tc)/bb))/bb,0.);
  vec3 u=normalize(hs.x>0.?ro+rd*hs.x:pc);float phi;cbasis(ro,u,phi);float cd=coronaDir(u,phi,b);
  float K=I*pow(bb,-1.25)*uP.x;
  vec3 cor=mix(vec3(1.,.72,.42),vec3(.92,.92,1.),smoothstep(1.,5.,bb))*K*(.18+cd*.75);
  cor+=vec3(1.,.8,.55)*exp(-(bb-1.)/.08)*.5*uP.x*(hs.x<0.?1.:0.);
  float h=b-1.;
  if(hs.x<0.){
    float chrom=exp(-max(h,0.)/(.004+pix*.8));float spic=smoothstep(.62,.8,n2(vec2(phi*420.,uT*.6)))*exp(-max(h,0.)/(.012+pix));
    cor+=vec3(1.,.22,.15)*(chrom*1.4+spic*.9);
    if(uP.y>0.){float pr=0.;for(int k=0;k<4;k++){float fk=float(k);float pa=-2.6+fk*1.55+.3*sin(fk*3.);float wdt=.09+.05*fk*.5;float x=(phi-pa)/wdt;
        if(abs(x)<1.){float H=(.07+.05*h12(vec2(fk,2.)))*sqrt(max(1.-x*x,0.));float fil=fbm2(vec2(phi*90.,h*60.-uT*.15)+fk*11.);
          float band=smoothstep(.028,.0,abs(h-H))*(.5+fil);float fill=smoothstep(H,H*.2,h)*smoothstep(.0,.004,h)*.35*fil;pr+=(band+fill)*smoothstep(1.,.75,abs(x));}}
      cor+=vec3(1.,.32,.2)*pr*uP.y*3.;}
  }
  col+=cor;
  if(hs.x>0.){vec3 n=normalize(ro+rd*hs.x);col=photo(n,rd,pix)+cor*.1;}
  if(uP.z>0.){for(int k=0;k<3;k++){float fk=float(k);float d=(.5+fk*.9)*uR.w*5.+.015*uQ.x*(fk+1.);vec3 p=ro+rd*d;if(hs.x>0.&&d>hs.x)continue;float r=length(p);vec3 un=p/r;float ph2;cbasis(ro,un,ph2);
      float ln=smoothstep(.78,.95,n2(vec2(ph2*(300.+fk*200.),fk*7.)))*smoothstep(.55,.8,n3(un*40.*(fk+1.)));float ph=fract(r*3./(uR.w*5.+.02*uQ.x)-uT*1.8*(1.+fk*.6)+h12(vec2(floor(ph2*300.),fk)));
      float dash=smoothstep(0.,.15,ph)*smoothstep(.6,.2,ph);col+=vec3(1.,.82,.6)*ln*dash*uP.z*.5/(1.+fk*.6);}}
  if(uP.w>0.){float R0=19.7;vec2 ha=isph(ro,rd,R0*1.12);for(int k=0;k<2;k++){float ta=k==0?ha.x:ha.y;if(ta<0.)continue;
      // refine intersection with wrinkled shell r = R0*(1+0.14*(fbm-0.5))
      float tt=ta;for(int j=0;j<6;j++){vec3 q=ro+rd*tt;vec3 qn=normalize(q);float R=R0*(1.+.22*(fbm3(qn*3.2)-.5));float f=length(q)-R;tt+=(k==0?1.:-1.)*f*.8*(k==0?1.:1.);}
      vec3 q=ro+rd*tt;vec3 qn=normalize(q);float wr=fbm3(qn*3.2);float fr=pow(1.-abs(dot(qn,rd)),3.);
      float lines=smoothstep(.47,.5,abs(fract(wr*14.-uT*.03)-.5));vec3 ir=.5+.5*cos(6.28*(wr*2.+vec3(0.,.33,.67)));
      float near=smoothstep(40.,21.,length(ro));col+=(vec3(.35,.8,1.)*fr*.55+mix(vec3(.5,.9,1.),ir,.35)*lines*(.22*(.15+fr)+.22*near)+vec3(.3,.7,1.)*(.015+.05*near))*uP.w*(k==0?1.:.35);}}
  if(uS.z>0.){vec3 fill=vec3(1.,.7,.45)*.05*uP.x+vec3(.015,.02,.035);vec4 pr=probeTrace(ro,rd,uR.xyz,-uR.xyz,uR.w,uS.x,uS.y,fill);if(pr.a>0.)col=pr.rgb;}
  float ex=uS.w>0.?uS.w:1.;col*=ex;col=1.-exp(-col*1.3);o=vec4(col,1.);}`;
// ---------------- SPACE (stars, Milky Way, distant Sun, planet, probe) ----------------
// uQ: cam pos xyz (world, units arbitrary), w focal ; uC: xyz look target, w planet type (0 none,1 Venus,2 Mercury,3 Moon)
// uP: xyz sun direction (from camera), w sun angular radius (rad) ; uR: planet centre xyz + radius w ; uS: probe on (x), probe size (y), shield glow (z), exposure (w)
// probe placed at uC target position when on
const FS_SPACE=GL_HEAD+PROBE_GLSL+`
vec2 isph(vec3 ro,vec3 rd,vec3 c,float r){vec3 oc=ro-c;float b=dot(oc,rd),k=dot(oc,oc)-r*r,h=b*b-k;if(h<0.)return vec2(-1);h=sqrt(h);return vec2(-b-h,-b+h);}
void main(){vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;vec3 ro=uQ.xyz;float fl=uQ.w>0.?uQ.w:1.8;vec3 rd=camM(ro,uC.xyz)*normalize(vec3(uv,fl));
  vec3 sd=normalize(uP.xyz);float sr=uP.w;
  // Milky Way band
  vec3 gn=normalize(vec3(.3,1.,.2));float gb=exp(-pow(dot(rd,gn)/.22,2.));float mw=fbm3(rd*6.)*gb;vec3 col=vec3(.01,.012,.025)+vec3(.35,.3,.4)*mw*.12*smoothstep(.3,.8,fbm3(rd*12.+2.))+vec3(.2,.25,.4)*gb*.02;
  col+=stars(rd)*(.7+.6*gb);col+=stars(rd.yzx*1.7)*.4;
  // Sun: disc + glare
  float ca=dot(rd,sd);float ang=acos(clamp(ca,-1.,1.));
  col+=vec3(1.,.95,.85)*smoothstep(sr*1.02,sr*.98,ang)*8.;col+=vec3(1.,.8,.55)*(.9*exp(-ang/(sr*2.5+.002))+.25*exp(-ang/(sr*12.+.02)))*min(1.,sr*60.+.25);
  // planet
  if(uC.w>.5){vec2 h=isph(ro,rd,uR.xyz,uR.w);if(h.x>0.){vec3 q=ro+rd*h.x;vec3 n=normalize(q-uR.xyz);float d=max(dot(n,sd),0.);vec3 pc;
      if(uC.w<1.5){// Venus: sulphuric cloud bands
        vec3 m=n;float band=fbm3(vec3(m.x*2.,m.y*9.,m.z*2.)+vec3(uT*.02,0,0)+fbm3(m*4.)*1.5);pc=mix(vec3(.75,.62,.38),vec3(.98,.9,.7),band);pc*=d*1.15+.01;pc+=vec3(.9,.7,.4)*pow(1.-max(dot(n,-rd),0.),3.)*d*.4;
        pc+=vec3(.6,.15,.05)*.03*(1.-d)*fbm3(m*5.);}
      else if(uC.w<2.5){float cr=fbm3(n*8.);float cr2=1.-smoothstep(0.,.06,vor(n.xy*14.+n.z*3.).x);pc=vec3(.42,.4,.38)*(.7+.5*cr)*(1.-cr2*.25);pc*=d*1.3+.005;}
      else {float cr=fbm3(n*5.);pc=mix(vec3(.35,.34,.33),vec3(.75,.73,.7),smoothstep(.4,.65,cr));pc*=d*1.2+.004;}
      col=pc;}
    float dd=length(cross(ro-uR.xyz,rd))-uR.w;if(uC.w<1.5)col+=vec3(1.,.85,.6)*exp(-max(dd,0.)/(uR.w*.03))*.35*smoothstep(-.001,0.,dd);}
  if(uS.x>0.){vec3 fill=vec3(.03,.035,.05);vec4 pr=probeTrace(ro,rd,uC.xyz,sd,uS.y,0.3,uS.z,fill);if(pr.a>0.){// recompute lighting for distant sun: shield normal faces origin-of-sun direction
      col=pr.rgb;}}
  float ex=uS.w>0.?uS.w:1.;col*=ex;col=1.-exp(-col*1.2);o=vec4(col,1.);}`;

// ---------------- LAUNCH (night beach, rocket plume over the Atlantic) ----------------
// uP: x = rocket altitude (0..1 of sky), y = plume brightness, z = camera tilt (pitch), w = cloud cover ; uQ: x cam height, y rocket x offset
const FS_LAUNCH=GL_HEAD+`
void main(){vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;vec3 ro=vec3(0.,uQ.x>0.?uQ.x:1.5,0.);vec3 rd=camM(ro,ro+vec3(0.,uP.z,1.))*normalize(vec3(uv,1.6));
  vec3 L=vec3(uQ.y,2.+uP.x*60.,60.);vec3 pad=vec3(uQ.y,0.5,60.);float B=uP.y;
  // sky
  float y=rd.y;vec3 col=mix(vec3(.02,.035,.07),vec3(.004,.008,.02),smoothstep(0.,.5,y));col+=stars(rd)*.6*smoothstep(0.,.2,y);
  // plume glow on sky
  vec3 dl=normalize(L-ro);float g=max(dot(rd,dl),0.);col+=vec3(1.,.6,.25)*B*(pow(g,6000.)*12.+pow(g,300.)*.6+pow(g,12.)*.08);
  // exhaust trail: segment pad->L
  vec3 ba=L-pad;vec3 w=normalize(cross(rd,ba));float dist=abs(dot(pad-ro,w));vec3 nn=cross(w,rd);float tt=clamp(dot(ro-pad,nn)/dot(ba,nn),0.,1.);
  float wid=.6+(1.-tt)*6.+3.*fbm2(vec2(tt*5.,uT*.1));float sm=fbm2(vec2(tt*14.,uT*.3))*.6+.4;col+=mix(vec3(.35,.3,.28),vec3(1.,.55,.25),pow(tt,4.))*B*smoothstep(wid,wid*.1,dist)*sm*(.08+.92*pow(tt,3.))*.9*smoothstep(-.01,.02,rd.y);
  // low clouds lit from below
  if(y>0.){vec2 cp=rd.xz/(y+.02)*4.;float cl=fbm2(cp*.5+vec2(uT*.02,0.));float cov=smoothstep(.55-uP.w*.3,.8,cl);vec3 cc=vec3(.03,.04,.06)+vec3(1.,.55,.25)*B*.5*pow(g,6.)*(.5+cl);col=mix(col,cc,cov*.8*smoothstep(0.,.12,y));}
  // ocean + beach
  if(y<0.){float t=-ro.y/rd.y;vec3 p=ro+rd*t;vec2 q=p.xz*.35;float e=.02;float h0=fbm2(q+uT*.15),hx=fbm2(q+vec2(e,0)+uT*.15),hz=fbm2(q+vec2(0,e)+uT*.15);vec3 n=normalize(vec3((h0-hx)*1.2,e*4.,(h0-hz)*1.2));
    vec3 r=reflect(rd,n);float gr=max(dot(r,normalize(L-p)),0.);vec3 wc=vec3(.005,.012,.02)+vec3(1.,.55,.2)*B*(pow(gr,200.)*4.+pow(gr,12.)*.12);
    float sand=smoothstep(8.,3.,t);vec3 sc=vec3(.06,.05,.045)*(.6+.4*fbm2(p.xz*3.))+vec3(1.,.5,.2)*B*.05;col=mix(wc,sc,sand);col=mix(col,vec3(.02,.03,.05),smoothstep(30.,200.,t)*.7);}
  col=1.-exp(-col*1.6);o=vec4(col,1.);}`;
