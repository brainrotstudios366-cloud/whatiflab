const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const cases=JSON.parse(process.argv[2]);
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(!m.text().includes('GPU stall'))console.log('LOG',m.text())});
await p.goto('file://'+__dirname+'/test.html');await p.evaluate(()=>document.fonts.ready);
for(const [i,c] of cases.entries()){const a=Date.now();await p.evaluate(c=>test(...c),c);await p.screenshot({path:`st_${i}.jpg`,type:'jpeg',quality:85});console.log(i,c[0],'ms',Date.now()-a)}await b.close()})();
