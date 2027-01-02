#!/usr/bin/env python3
"""Sound for "mode":"holz": voice mastering, wooden clicks, tuned notes per cube, pencil, soft pad (all own synthesis). Reads sfx.json, spec.json, vo/vo_full.wav -> mix.wav.
run inside the work dir (make.sh render does it)"""
import numpy as np,subprocess,sys
from scipy.signal import butter,sosfilt,fftconvolve
import json,wave,zlib
spec=json.load(open('spec.json',encoding='utf-8'));d=json.load(open('sfx.json'));tim=json.load(open('vo/timing.json'))
SR=48000;DUR=round(tim['dur']*30)/30;n=int(SR*DUR);rng=np.random.default_rng(zlib.crc32(spec.get('slug','x').encode()))
KEY={'calm':0,'puzzle':-3,'upbeat':4}.get(spec.get('music'),0)          # transposes the cube notes + pad
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).astype(float).copy()
def filt(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'hp',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(o,hi,'lp',fs=SR,output='sos'),x)
    return x
def bell(x,f,g,q=1.):
    A=10**(g/40);w=2*np.pi*f/SR;a=np.sin(w)/2/q
    b=np.array([1+a*A,-2*np.cos(w),1-a*A]);d=np.array([1+a/A,-2*np.cos(w),1-a/A])
    return sosfilt(np.r_[b/d[0],d/d[0]][None],x)
def comp(x,th=-22,ratio=2.6,at=.006,re=.12):
    e=np.abs(x);o=np.zeros_like(x);g=0.;ka=np.exp(-1/SR/at);kr=np.exp(-1/SR/re)
    for i,v in enumerate(e):
        g=(ka if v>g else kr)*(g-v)+v;o[i]=g
    db=20*np.log10(o+1e-6);gr=np.minimum(0,(th-db)*(1-1/ratio));return x*10**(gr/20)
def ir(t,lp,pre=.008):
    m=int(SR*t);e=rng.standard_normal((2,m))*np.exp(-np.arange(m)/SR*6.9/t)
    e=np.array([filt(c,250,lp) for c in e]);e/=np.sqrt((e**2).sum(1,keepdims=True));return np.pad(e,((0,0),(int(pre*SR),0)))
def master_voice(x):
    x=filt(x,75);x=bell(x,180,1.5,.8);x=bell(x,380,-2.2,1);x=bell(x,3200,1.6,.9);x=bell(x,7200,-1.5,2);x=bell(x,11000,2.5,.7)
    x=comp(x);return x/np.sqrt(np.mean(x[np.abs(x)>.02]**2))*.115
def wet(x,t,lp,amt):
    h=ir(t,lp);return np.array([x+amt*fftconvolve(x,h[c])[:len(x)] for c in (0,1)])

vo=master_voice(load('vo/vo_full.wav'))[:n];vo=np.pad(vo,(0,n-len(vo)))
fx=np.zeros((2,n));mu=np.zeros((2,n))
def put(buf,x,t,g=1,pan=0):
    i=int((t%DUR)*SR);idx=(i+np.arange(len(x)))%n    # wraps: seamless loop
    a=(pan+1)*np.pi/4;np.add.at(buf[0],idx,x*g*np.cos(a)*1.41);np.add.at(buf[1],idx,x*g*np.sin(a)*1.41)
def wood(p=1.,hard=1.):
    m=int(.16*SR);t=np.arange(m)/SR;x=0
    for f,a,d in ((620,.7,.022),(1180,1,.016),(2050,.55,.010),(3350,.35,.006),(5200,.2*hard,.004)):
        x=x+a*np.sin(2*np.pi*f*p*rng.uniform(.985,1.015)*t+rng.uniform(0,6))*np.exp(-t/d)
    x+=filt(rng.standard_normal(m),1500,9000)*np.exp(-t/.0022)*.9*hard
    x+=np.sin(2*np.pi*165*p*t)*np.exp(-t/.03)*.55
    return x*np.minimum(1,t/.0004)*.25
def mar(f,d=.55):
    m=int(1.6*SR);t=np.arange(m)/SR
    return (np.sin(2*np.pi*f*t)*np.exp(-t/d)+.28*np.sin(2*np.pi*f*3.93*t)*np.exp(-t/(d*.16))+.07*np.sin(2*np.pi*f*9.2*t)*np.exp(-t/.03))*np.minimum(1,t/.002)*.3
def slide(d):
    m=int(d*SR);e=np.sin(np.pi*np.linspace(0,1,m))**1.5;return filt(rng.standard_normal(m),500,3200)*e*.06
def thud():
    m=int(.25*SR);t=np.arange(m)/SR;return np.sin(2*np.pi*(95*t+12*np.exp(-t/.03)*.03))*np.exp(-t/.06)*.35*np.minimum(1,t/.004)
mid=lambda k:440*2**((k+KEY-69)/12)
S=[57,60,62,64,67,69,72,74,76,79,81,84]                        # A minor pentatonic, 12 steps for 12 cubes
def pen(dd):
    m=int(dd*SR);t=np.arange(m)/SR;x=filt(rng.standard_normal(m),2200,8500);st=.35+.65*np.abs(np.sin(2*np.pi*(4.6+rng.uniform(-.5,.5))*t+rng.uniform(0,3)))**1.4
    return x*st*np.minimum(1,t/.02)*np.minimum(1,(dd-t)/.03)*.05
nm=sum(1 for e in d['SND'] if e.get('m')is not None)
for e in d['SND']:
    k,t,p=e['k'],e['t'],max(-.9,min(.9,e.get('p',0) or 0))
    if k=='tick':put(fx,wood(rng.uniform(1,1.2),.5),t,.10,p)
    if k=='wood':
        put(fx,wood(rng.uniform(.94,1.08)),t,{1:.34,2:.10,3:.26}.get(e.get('soft'),.78 if nm<20 else .3),p)
        if e.get('m'):put(mu,mar(mid(e['m'])),t,.5 if nm<20 else .2,p)
    if k=='slide':put(fx,slide(e['d']),t,1)
    if k=='clack':
        g=.45 if e.get('soft') else 1;put(fx,wood(.72,1.2),t,1.2*g,p);put(fx,wood(.8),t+.008,.7*g,p+.1)
    if k=='pen':put(fx,pen(e['d']),t,1.0,p)
    if k=='chord':[put(mu,mar(mid(q),.9),t,.42) for q in (45,57,64,67,72)]
for q in (45,):put(mu,mar(mid(q),.8),0,.4)
# quiet periodic pad (frequencies snapped to the loop length)
t=np.arange(n)/SR;snap=lambda f:round(f*DUR)/DUR
pad=np.zeros((2,n))
for k,a in ((33,.5),(45,.5),(52,.3),(57,.26),(60,.16),(64,.14)):
    for c in (0,1):
        for de in (-.0015,.0015):
            f=snap(mid(k)*(1+de*(1+c*.4)));pad[c]+=a*np.sin(2*np.pi*f*t+rng.uniform(0,6))*(.8+.2*np.sin(2*np.pi*(1+c)*t/DUR+k))
pad*=.016
def loopwet(b,T,lp,amt):
    o=b.copy()
    for c in (0,1):
        h=ir(T,lp)[c];x=np.fft.irfft(np.fft.rfft(b[c])*np.fft.rfft(h,n),n);o[c]+=amt*x
    return o
fx=loopwet(fx,.45,6500,.16);mu=loopwet(mu,1.3,5000,.35)
V=wet(vo,.28,7000,.07)
env=np.abs(vo);env=sosfilt(butter(1,5,'lp',fs=SR,output='sos'),env);duck=1-.38*np.clip(env/.05,0,1)
mix=V*1.25+fx*.54*(.75+.25*duck)+(mu*.45+pad)*duck
mix=np.tanh(mix*1.15)/1.05
o=(np.clip(mix.T,-1,1)*32767).astype('<i2')
w=wave.open('mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(o.tobytes());w.close()
