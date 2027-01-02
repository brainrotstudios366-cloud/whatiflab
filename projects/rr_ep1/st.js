for(const n of['SUN','SPACE','EARTH','NEB','LAUNCH'])PROG[n]=mkProg(eval('FS_'+n),n);
function frame(spec){const [name,t,P,Q,C,R,S]=spec;shade(name,t,P,Q,C,R,S);ctx.drawImage(glc,0,0,W,H);finish(1);}
