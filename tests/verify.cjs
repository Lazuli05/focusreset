const {chromium}=require('playwright-core')
const assert=require('node:assert')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await browser.newPage();const errors=[]
 p.setDefaultTimeout(3000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/dist/index.html').href)
 for(const [width,height] of [[1280,800],[390,844]]){
 await p.setViewportSize({width,height})
 await p.screenshot({path:'tests/'+width+'.png'})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 
 await p.click('#begin')
 await p.keyboard.press('Space')
 assert(await p.evaluate(()=>paused))
 await p.keyboard.press('Escape')
 for(let i=1;i<=3;i++)for(let full=1;full<=2;full++){
 await p.click('#duration button:nth-child('+full+')')
 await p.click('.choices button:nth-child('+i+')')
 await p.click('#begin')
 
 assert.equal(await p.evaluate(()=>lengths[pref.type][pref.long].reduce((a,b)=>a+b)),full*90)
 for(let j=0;j<4;j++){
 await p.evaluate(()=>{stepEnd=Date.now();tick()})
 assert.equal(await p.evaluate(()=>stage),j+1)
 }
 
 await p.fill('#first','Write a test');await p.click('#ramps button:nth-child(2)')
 await p.click('#content .primary')
 await p.waitForSelector('#go:has-text("Pause")')
 assert.equal(await p.inputValue('#task'),'Write a test');await p.click('#rewind')
 }
 await p.evaluate(()=>{document.activeElement.blur()})
 await p.keyboard.press('Space')
 await p.evaluate(()=>{deadline=Date.now()-1000;tick()})
 assert.equal(await p.innerText('#phase'),'BREAK')
 await p.evaluate(()=>{deadline=Date.now()-1000;tick()})
 assert.equal(await p.innerText('#count'),'1 today');assert.deepEqual(errors,[]);console.log('Passed')
 }finally{await browser.close()}
})()
