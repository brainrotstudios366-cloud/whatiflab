// node still.js out.jpg '<json spec>' [lo]
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(!m.text().includes('GPU stall'))console.log('LOG',m.text())});
await p.goto('file://'+__dirname+'/test.html'+(process.argv[4]?'#lo':''));await p.evaluate(()=>document.fonts.ready);
const specs=JSON.parse(process.argv[3]);let i=0;for(const s of specs){const a=Date.now();await p.evaluate(s=>frame(s),s);await p.screenshot({path:process.argv[2].replace('%d',i++),type:'jpeg',quality:85});console.log('ms',Date.now()-a)}await b.close()})();
