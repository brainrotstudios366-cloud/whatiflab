const {chromium}=require(process.env.PW||'playwright');const VP=(JSON.parse(require('fs').readFileSync(__dirname+'/spec.json','utf8')).mode==='long')?{width:1920,height:1080}:{width:1080,height:1920};const {spawn}=require('child_process');const fs=require('fs');
const [a,b,out]=process.argv.slice(2);
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:VP});
await p.goto('file://'+__dirname+'/h.html');await p.waitForFunction(()=>window.frame);await p.evaluate(async()=>{await document.fonts.load('700 40px Caveat');await document.fonts.load('600 38px Inter');await document.fonts.ready});
const tmp=out.replace(/\.mp4$/,'.part.mp4');
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf',process.env.CRF||'20','-pix_fmt','yuv420p','-r','30',tmp]);
for(let i=+a;i<+b;i++){await p.evaluate(f=>frame(f),i);const buf=await p.screenshot({type:'jpeg',quality:93});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();ff.on('close',code=>{if(code===0){fs.renameSync(tmp,out);console.log('ok',out)}else console.log('fail',code);br.close()})})();
