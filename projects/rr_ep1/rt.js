const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(!m.text().includes('GPU stall'))console.log('LOG',m.text())});
await p.goto('file://'+__dirname+'/ep1.html'+(process.env.LO?'#lo':''));await p.evaluate(()=>document.fonts.ready);
for(const t of process.argv.slice(2).map(Number)){const a=Date.now();await p.evaluate(f=>frame(f),Math.round(t*30));await p.screenshot({path:`rt/rt_${t}.jpg`,type:'jpeg',quality:85});console.log('t',t,Date.now()-a)}await b.close()})();
