const {chromium}=require(process.env.PW||'playwright');const VP=(JSON.parse(require('fs').readFileSync(__dirname+'/spec.json','utf8')).mode==='long')?{width:1920,height:1080}:{width:1080,height:1920};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:VP});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log('LOG',m.text()));
await p.goto('file://'+__dirname+'/h.html');await p.waitForFunction(()=>window.frame);await p.evaluate(async()=>{await document.fonts.load('700 40px Caveat');await document.fonts.ready});
for(const t of process.argv.slice(2).map(Number)){const a=Date.now();await p.evaluate(f=>frame(f),Math.round(t*30));await p.screenshot({path:`rt_${t}.jpg`,type:'jpeg',quality:88});}await b.close()})();
