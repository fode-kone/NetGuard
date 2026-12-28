const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),url=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 for(const width of [1440,390,320,768]){
 const p=await b.newPage({viewport:{width,height:900}}),errors=[];
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
 await p.goto(url.pathToFileURL(path.resolve(__dirname,'index.html')).href);
 const t=s=>p.innerText('#'+s),seek=v=>p.locator('input').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))},v);
 assert.equal(await p.locator('.node').count(),9);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
 assert.equal(await t('count'),'7 événements');
 if(process.env.SHOTS)await p.screenshot({path:'../work/net'+width+'.png'});
 await p.click('[data-node="3"]');assert.equal(await t('state'),'Hors ligne');assert.equal(await t('up'),'87,5 %');
 await p.click('#ack');assert.ok(await p.isDisabled('#ack'));
 const dl=p.waitForEvent('download');await p.click('#save');const file=fs.readFileSync(await (await dl).path(),'utf8');
 assert.equal(file.split('\n').length,145);assert.ok(file.includes('Alerte acquittée'));
 await seek(14);assert.ok(await p.isEnabled('#ack'));await seek(30);assert.equal(await t('count'),'14 événements');
 assert.ok(await p.isDisabled('#ack'));await p.click('#restart');assert.equal(await t('count'),'0 événements');
 await p.click('#play');await p.waitForFunction(()=>document.querySelector('#clock').innerText!=='09:00');await p.click('#play');
 await p.locator('[data-node="4"]').press('Enter');assert.equal(await t('name'),'Web');
 assert.deepEqual(errors,[]);await p.close();console.log(width,'OK');
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

