const {chromium}=require(process.env.PW||'playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/h.html');await p.waitForFunction(()=>window.frame);await p.evaluate(async()=>{await document.fonts.load('700 40px Caveat');await document.fonts.ready});
await p.evaluate(()=>window.thumb());await p.screenshot({path:__dirname+'/thumbnail.jpg',type:'jpeg',quality:90});console.log('thumbnail.jpg');await b.close()})();
