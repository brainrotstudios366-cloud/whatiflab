import numpy as np, wave, subprocess, json
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; D=592.0; N=int(SR*D)
rng=np.random.default_rng(7)
def lp(x,fc,o=2): return sosfilt(butter(o,fc/(SR/2),'low',output='sos'),x)
def hp(x,fc,o=2): return sosfilt(butter(o,fc/(SR/2),'high',output='sos'),x)
def bp(x,f1,f2,o=2): return sosfilt(butter(o,[f1/(SR/2),f2/(SR/2)],'band',output='sos'),x)
def noise(d): return rng.standard_normal(int(d*SR)).astype(np.float32)
def env(n,a=0.005,d=0.2): x=np.arange(n)/SR; return np.minimum(1,x/a)*np.exp(-x/d)
mus=np.zeros((N,2),np.float32); sfx=np.zeros((N,2),np.float32)
def add(buf,sig,start,gain=1.0,pan=0.0):
    i=int(start*SR)
    if i<0: sig=sig[-i:]; i=0
    n=min(len(sig),N-i)
    if n<=0: return
    l=np.sqrt(0.5*(1-pan)); r=np.sqrt(0.5*(1+pan)); buf[i:i+n,0]+=sig[:n]*gain*l; buf[i:i+n,1]+=sig[:n]*gain*r
# ---------------- event times ----------------
E=dict(go=27.9,aug=29.0,delta=34.4,surprise=49.0,nasaSays=55.2,why=61.5,venus=86.5,along=98.1,merc=111.5,k24=118.3,flip=135.5,sb=147.1,hold=151.0,apr=156.7,atmo=176.4,deeper=192.0,calm=200.3,
 xmas=210.2,m61=215.9,picture=223.2,moving=230.7,sun475=243.1,silence=265.3,beacon=273.5,alive=275.0,wait=277.2,because=284.0,channel=305.5,heats=314.9,mystery=340.7,suspects=364.1,remember=390.6,
 y2023=410.8,windEarth=431.3,pictures=443.3,parker=463.9,nonsense=476.5,four=483.2,died=496.5,dec1=501.4,found=517.3,n3=520.8,n2=528.1,n1=540.5,next=558.8,dis=565.6,end=571.5)
# ---------------- intensity curve (0..1) ----------------
KEYS=[(0,.45),(9,.5),(17,.55),(27.5,.8),(29,.35),(34,.6),(48,.45),(86,.5),(118,.6),(150,.55),(157,.6),(176.4,1.0),(180,.7),(200,.35),(209,.5),(215.9,1.0),(223,.55),(243,.7),(264,.6),(265.5,.08),(273.4,.08),(275.5,.5),
 (284,.35),(305,.55),(315,.5),(340,.55),(364,.6),(390,.55),(431,.7),(443,.5),(463,.25),(500,.35),(517,.6),(540,.8),(556,.95),(558.8,.4),(565.6,.6),(571.5,.55),(592,.0)]
kt=np.array([k[0] for k in KEYS]);kv=np.array([k[1] for k in KEYS])
def inten(t): return np.interp(t,kt,kv)
# ---------------- music: pad progression + sub + arps ----------------
def note(m): return 440*2**((m-69)/12)
# D minor: Dm, Bb, F, C, Gm, Bb, A(sus)...
PROG=[[50,57,62,65],[46,53,58,62],[53,57,60,65],[48,55,60,64],[43,50,55,58],[46,53,58,62],[45,52,57,61],[50,57,62,65]]
BAR=8.0
def saw_pad(freqs,d):
    n=int(d*SR);x=np.arange(n)/SR;s=np.zeros(n,np.float32)
    for f in freqs:
        for det in(-0.11,0.0,0.13):
            ph=(f*(1+det/100*7))*x+rng.random();s+=(2*(ph%1)-1)*0.5
            s+=np.sin(2*np.pi*f*0.5*x)*0.25
    return s/len(freqs)
pad=np.zeros(N,np.float32);sub=np.zeros(N,np.float32);arp=np.zeros((N,2),np.float32)
nb=int(D/BAR)+1
for b in range(nb):
    t0=b*BAR;ch=PROG[b%len(PROG)];d=BAR+2.0
    s=saw_pad([note(m) for m in ch],d);n=len(s);w=np.minimum(1,np.arange(n)/SR/1.6)*np.minimum(1,(d-np.arange(n)/SR)/1.6)
    I=inten(t0+BAR/2);s=lp(s,300+2600*I**1.5,2).astype(np.float32)*w
    i=int(t0*SR);m=min(n,N-i)
    if m>0:pad[i:i+m]+=s[:m]
    # sub bass root
    f0=note(ch[0]-12);x=np.arange(n)/SR;sb=np.sin(2*np.pi*f0*x)*w*0.6
    if m>0:sub[i:i+m]+=sb[:m].astype(np.float32)
    # arpeggio (eighths) when intensity high
    if I>0.5:
        for k in range(16):
            tt=t0+k*0.5;mm=ch[(k*3)%4]+12+(12 if k%8==7 else 0);nn=int(0.9*SR);xx=np.arange(nn)/SR
            pl=(np.sin(2*np.pi*note(mm)*xx)+0.3*np.sin(2*np.pi*note(mm)*2*xx))*env(nn,0.003,0.35)*(I-0.45)*0.5
            add(arp,pl.astype(np.float32),tt,1.0,0.5*np.sin(k*1.3))
tt=np.arange(N)/SR;It=inten(tt).astype(np.float32)
mono=(pad*0.55+sub*0.5)*(0.35+0.65*It)
mus[:,0]+=mono;mus[:,1]+=mono;mus+=arp*0.6
# pulse during action (ticking hi-hat-ish)
for k in range(int(D*2)):
    t=k*0.5;I=inten(t)
    if I>0.62: add(mus,hp(noise(0.05),6000)*env(int(0.05*SR),0.001,0.02),t,0.12*(I-0.55),0.3*((k%2)*2-1))
# simple reverb on music
ir=(rng.standard_normal(int(2.8*SR))*np.exp(-np.arange(int(2.8*SR))/SR*2.2)).astype(np.float32)*0.02
for c in range(2): mus[:,c]=mus[:,c]*0.7+fftconvolve(mus[:,c],ir)[:N]*0.9
# ---------------- SFX ----------------
def boom(f0=50,d=1.5,dec=3):
    n=int(d*SR);x=np.arange(n)/SR;f=f0*(1+1.8*np.exp(-x*14));return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*dec)).astype(np.float32)
def whoosh(d,up=True,f0=300,f1=5000):
    n=int(d*SR);x=np.linspace(0,1,n);s=rng.standard_normal(n);o=np.zeros(n,np.float32)
    for i in range(0,n,1024):
        k=x[i];fc=f0*(f1/f0)**(k if up else 1-k);o[i:i+1024]=lp(s[i:i+1024],min(fc,18000),1)
    return o*np.sin(np.pi*x)**1.5*1.6
def riser(d): n=int(d*SR);x=np.arange(n)/SR;return (whoosh(d,True,200,9000)*0.7+np.sin(2*np.pi*np.cumsum(np.linspace(80,600,n))/SR)*0.15*(x/d)**2).astype(np.float32)
def hit(t,g=1.0): add(sfx,boom(42,2.2,1.8),t,1.0*g);add(sfx,lp(noise(1.2),900)*np.exp(-np.arange(int(1.2*SR))/SR*3).astype(np.float32),t,0.5*g)
def beep(f,d=0.25,g=0.4): n=int(d*SR);x=np.arange(n)/SR;return (np.sin(2*np.pi*f*x)*env(n,0.004,d*0.6)).astype(np.float32)
# chapter whooshes
for t in [E['aug'],E['venus'],E['k24'],E['apr'],E['xmas'],E['wait'],E['remember'],E['parker'],E['dec1'],E['found']]: add(sfx,whoosh(1.4),t-0.5,0.35)
# scene-cut swishes
for t in [9.6,17.8,24.7,E['surprise'],E['why'],E['along'],E['merc'],E['picture'],E['moving'],E['silence'],E['because'],E['channel'],E['heats'],E['mystery'],E['suspects'],E['y2023'],E['windEarth'],E['pictures'],E['four'],E['n3'],E['n2'],E['n1'],E['next']]:add(sfx,whoosh(0.8,False,400,6000),t-0.35,0.18)
# cold open: low drone hit + riser into title
hit(0.2,0.8);add(sfx,riser(3.5),E['go']-3.3,0.35);hit(E['go']+0.2,1.0)
# launch rumble
n=int(15*SR);x=np.arange(n)/SR;rum=lp(noise(15),180,3)*np.minimum(1,x/1.2)*np.exp(-np.maximum(0,x-6)/5);add(sfx,rum.astype(np.float32),E['delta'],1.6);add(sfx,lp(noise(15),1500,2)*np.minimum(1,x/0.6)*np.exp(-x/4)*0.3,E['delta'],1.0)
# big numbers
for t,g in [(56.5,.5),(65.6,.35),(76.4,.35),(E['m61'],.7),(231.5,.5),(244.1,.4),(351.3,.4),(405.5,.35)]: add(sfx,boom(60,1.0,4),t,g)
# switchback zaps
for k in range(6): t=E['flip']+1.5+k*2.2;add(sfx,bp(noise(0.18),1200,5000)*env(int(0.18*SR),0.002,0.05),t,0.25,0.4)
# Alfvén crossing
add(sfx,riser(4.5),E['atmo']-4.3,0.5);hit(E['atmo'],1.3);add(sfx,beep(1568,1.2,0.3),E['atmo'],0.15)
# closest pass
add(sfx,riser(3),E['xmas']+2.5,0.3);hit(E['m61'],0.9)
# silence then beacon
for k in range(3): add(sfx,beep(880,0.35),E['beacon']+k*0.45,0.35)
# stamp
add(sfx,boom(90,0.4,12),E['nonsense'],0.9);add(sfx,bp(noise(0.12),300,3000)*env(int(0.12*SR),0.001,0.04),E['nonsense'],0.6)
# counting ticks for readout
for t0,t1 in [(21.4,26.2),(87.5,92.5),(111.5,115),(118.3,120.3),(158.8,161.2),(193.4,195.6),(215.1,217.7)]:
    k=0;tt0=t0
    while tt0<t1: add(sfx,beep(2400,0.03,0.2),tt0,0.08,0.2);tt0+=0.09;k+=1
# poof + end
add(sfx,whoosh(0.5,True,800,12000),E['dis']-0.05,0.5);hit(E['dis'],0.8)
# ---------------- voice + ducking ----------------
v=subprocess.run(['ffmpeg','-loglevel','error','-i','vo/voice.wav','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout
voice=np.frombuffer(v,np.float32).copy()
voice=hp(voice,70).astype(np.float32)
VO=np.zeros(N,np.float32);VO[:min(len(voice),N)]=voice[:N]
envv=np.abs(VO);k=int(0.25*SR);envv=np.convolve(envv,np.ones(k,np.float32)/k,'same');envv=np.minimum(1,envv/0.05)
duck=1-0.55*envv
mix=np.zeros((N,2),np.float32)
mix[:,0]=VO*1.0+mus[:,0]*0.16*duck+sfx[:,0]*0.8
mix[:,1]=VO*1.0+mus[:,1]*0.16*duck+sfx[:,1]*0.8
# fade out end
fo=np.minimum(1,(D-np.arange(N)/SR)/3.0);mix*=fo[:,None]
pk=np.abs(mix).max();mix=mix/pk*0.9
def wr(fn,a):
    a=np.clip(a,-1,1);w=wave.open(fn,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((a*32767).astype('<i2').tobytes());w.close()
wr('mix_raw.wav',mix)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','mix_raw.wav','-af','alimiter=limit=0.9:level=disabled,loudnorm=I=-14:TP=-1.0:LRA=11','-ar','48000','sfx_norm.wav'])
print('done')
