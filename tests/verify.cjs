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
 
 await p.click('.research')
 assert.equal(await p.locator('#science a[href^="https"]').count(),11)
 await p.click('#noise')
 for(const mode of [1,2,3,0]){
  await p.click('#scenes button:nth-child('+(mode+1)+')')
  assert.equal(await p.evaluate(()=>room?.mode??0),mode)
  if(mode){
   const rms=await p.evaluate(async()=>{
    const meter=ctx.createAnalyser()
    room.bus.connect(meter)
    await new Promise(resolve=>setTimeout(resolve,350))
    const x=new Float32Array(meter.fftSize)
    meter.getFloatTimeDomainData(x)
    return Math.sqrt(x.reduce((a,b)=>a+b*b,0)/x.length)
   })
   console.log('Audio',mode,rms);assert(rms>0&&rms<.3)
  }
 }
 await p.keyboard.press('Escape')
 await p.click('#presets button:nth-child(2)')
 assert.equal(await p.innerText('#digits'),'25:00')
 await p.click('#go')
 await p.evaluate(()=>{deadline-=60000})
 await p.click('#presets button:nth-child(3)')
 assert(await p.evaluate(()=>running&&remaining<=49*60000&&remaining>48*60000))
 await p.click('#rewind')
 async function custom(selector,min,brk){
  await p.click(selector);await p.fill('#work',min);await p.fill('#restTime',brk)
  await p.click('#custom .primary')
 }
 await custom('#digits','37','8')
 await p.reload()
 assert.equal(await p.innerText('#digits'),'37:00')
 await p.click('#begin')
 for(let j=0;j<4;j++)await p.click('#skip')
 assert.equal(await p.innerText('#rampInfo'),'37 min focus · 8 min break')
 await custom('#ramps button:last-child','21','4')
 await p.click('#content .primary')
 assert.equal(await p.evaluate(()=>total),21*60000)
 assert.equal(await p.innerText('#caption'),'4 min break')
 await p.click('#rewind')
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
