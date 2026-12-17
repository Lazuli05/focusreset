const {chromium}=require('playwright-core')
const assert=require('node:assert')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge'})
 try{
 const p=await browser.newPage();const errors=[]
 p.setDefaultTimeout(3000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/dist/index.html').href)
 for(const [width,height] of [[1440,900],[1280,800],[1024,768],[801,850],[800,850],[750,850],[691,850],[690,850],[320,568],[360,740],[430,932],[390,844]]){
 await p.setViewportSize({width,height});await p.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)})
 if([1280,390,320].includes(width))await p.screenshot({path:'tests/'+width+'.png'})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert(await p.evaluate(()=>document.querySelector('header strong').getBoundingClientRect().right<=document.querySelector('.tools').getBoundingClientRect().left))
 assert(await p.evaluate(()=>{
  const tools=[...document.querySelectorAll('.tools > *')].filter(el=>el.offsetWidth)
  return tools.every((el,i)=>{
   const box=el.getBoundingClientRect()
   return (!i||tools[i-1].getBoundingClientRect().right<=box.left)&&
    [...el.children].every(child=>!child.offsetWidth||child.getBoundingClientRect().left>=box.left&&child.getBoundingClientRect().right<=box.right)
  })
 }), 'Header content overlaps at '+width)
 await p.locator('#presets').scrollIntoViewIfNeeded()
 for(const [label,value] of [['25 min','25:00'],['50 min','50:00'],['15 min','15:00'],['Custom',null]]){
  const button=p.locator('#presets button',{hasText:label})
  const box=await button.boundingBox()
  await p.mouse.click(box.x+box.width/2,box.y+box.height/2)
  if(value){
   assert.equal(await p.innerText('#digits'),value,'Preset '+label+' at '+width)
   assert.equal(await button.getAttribute('aria-pressed'),'true')
   assert.equal(await p.innerText('#phase'),'FOCUS')
  }else{
   assert(await p.isVisible('#custom'))
   await p.keyboard.press('Escape')
  }
 }
 await p.click('#noise')
 assert(await p.evaluate(()=>mixer.scrollWidth<=mixer.clientWidth))
 await p.keyboard.press('Escape')
 }
 assert.equal(await p.title(),'unscroll.study')
 assert.deepEqual(await p.locator('#scenes button').evaluateAll(items=>items.map(b=>(b.querySelector('span')||b).firstChild.textContent)),['Off','Brown noise','Rain','Breeze'])
 const levels=await p.evaluate(async()=>{
  const ac=new OfflineAudioContext(2,48000*47,48000)
  mix(ac,1,30)
  const result=await ac.startRendering()
  room=null
  const samples=result.getChannelData(0),rms=[]
  for(let i=48000;i<samples.length;i+=1200){
   rms.push(Math.sqrt(samples.subarray(i,i+1200).reduce((sum,x)=>sum+x*x,0)/1200))
  }
  return [Math.min(...rms),Math.max(...rms)]
 })
 console.log('Brown noise RMS range over 46 seconds',levels)
 assert(levels[0]>.001&&levels[1]<.2)
 
 await p.click('#science summary')
 assert(!(await p.isVisible('article')))
 await p.click('.research')
 assert(await p.isVisible('article'))
 assert.equal(await p.locator('#science a[href^="https"]').count(),7)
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
 for(let full=1;full<=2;full++){
 await p.click('#duration button:nth-child('+full+')')
 assert.deepEqual(await p.locator('#steps small').allTextContents(),full===1?['10s','30s','20s','20s','10s']:['15s','60s','45s','45s','15s'])
 await p.reload()
 assert.equal(await p.getAttribute('#duration button:nth-child('+full+')','aria-pressed'),'true')
 await p.click('#begin')
 
 assert.equal(await p.evaluate(()=>lengths[pref.long].reduce((a,b)=>a+b)),full*90)
 for(let j=0;j<4;j++){
 await p.evaluate(()=>{stepEnd=Date.now();tick()})
 assert.equal(await p.evaluate(()=>stage),j+1)
 await p.waitForSelector(['#halo','#guide.dim','#point','#first'][j])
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
