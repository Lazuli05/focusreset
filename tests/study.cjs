const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const server=require('http').createServer((req,res)=>{
 const f=req.url.split('?')[0].slice(1)||'index.html'
 if(!/^[\w.-]+$/.test(f)||!fs.existsSync('dist/'+f)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({'js':'application/javascript','css':'text/css','html':'text/html'})[f.split('.').pop()]+';charset=utf-8')
 res.end(fs.readFileSync('dist/'+f))
}).listen(0,'127.0.0.1')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'}),errors=[]
 const source='http://127.0.0.1:'+server.address().port+'/'
 async function page(){
  const p=await b.newPage()
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>{console.error(e.message);errors.push(e)})
  p.on('console',msg=>{if(msg.type()==='error') console.log(msg.text().slice(0,140))})
  await p.goto(source)
  return p
 }
 try{
 const p=await page()
 assert.equal(await p.textContent('#shareStudy'),'—')
 await p.click('#go')
 await p.click('#studyMode')
 assert(await p.evaluate(()=>running))
 assert.match(await p.title(),/^\d+:\d+ Focus/)
 await p.waitForTimeout(1300)
 await p.click('#go')
 assert(await p.evaluate(()=>pulse.totals()[0].study>=1))
 assert.match(await p.title(),/^Screen off · 00:0[1-9]/)
 await p.click('#resetLockBtn')
 await p.click('#chooseTime button:first-child')
 await p.keyboard.press('Escape')
 await p.click('#settingsBtn');await p.click('#closeSettingsBtn')
 await p.evaluate(()=>{
  navigator.mediaDevices.getDisplayMedia=async()=>{
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
   canvas.width=640;canvas.height=360
   window.drawFrame=setInterval(()=>{ctx.fillStyle='white';ctx.fillRect(0,0,640,360);ctx.fillStyle='black';ctx.fillText('Chapter 4 lecture notes',10,40)},200)
   return canvas.captureStream(2)
  }
  window.Tesseract={createWorker:async()=>({recognize:async()=>{window.sampled=true;return {data:{text:'Chapter 4 lecture notes and homework'}}}})}
 })
 await p.click('#trackBtn')
 await p.waitForFunction(()=>document.title.startsWith('Neutral · '))
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('pulse.blocks.local'))[pulse.day()].at(-1).category==='tracker_ui')
 assert.equal(await p.innerText('#statusText'),'Neutral')
 assert(!await p.evaluate(()=>window.sampled))
 await p.evaluate(()=>{document.hasFocus=()=>false})
 await p.waitForFunction(()=>pulse.tracking&&window.sampled)
 await p.waitForFunction(()=>document.title.startsWith('Studying · '))
 await p.click('#go')
 assert.match(await p.title(),/^\d+:\d+ Focus/)
 await p.evaluate(()=>{deadline=Date.now()-10;tick()})
 assert.match(await p.title(),/^\d+:\d+ Break/)
 await p.click('#go')
 assert.match(await p.title(),/^Studying · /)
 await p.click('#trackBtn')
 assert(await p.evaluate(()=>{clearInterval(window.drawFrame);return !pulse.tracking}))
 await p.click('#simpleMode');await p.click('#studyMode')
 await p.evaluate(()=>{
  const data={}
  for(let i=0;i<7;i++){
   let date=pulse.shift(pulse.day(),-i)
   let ts=Math.floor(+new Date(date+'T10:00:00')/1000)
   data[date]=[ ['studying','Lecture notes',[2100,900,1560,1980,1500,900,540][i]],['distracted','Social media',720],['neutral','Dashboard',360],['idle','Away',120],['studying','Problem set',1500]].map(([state,title,duration_secs])=>({state,title,start_ts:ts,end_ts:ts+=duration_secs,duration_secs,category_label:title,category:state==='studying'?'notes_reading':'social_gaming'}))
  }
  localStorage.setItem('pulse.blocks.local',JSON.stringify(data))
 })
 await p.reload()
 assert.match(await p.title(),/^Screen off · 1:00:00/)
 assert.equal(await p.textContent('#ringTime'),'1h')
 assert.deepEqual(await p.locator('.activity-key b').allTextContents(),['75%','15%','8%','2%'])
 assert.match(await p.locator('#activityArc').evaluate(el=>getComputedStyle(el).backgroundImage),/conic-gradient/)
 for(const width of [1280,861,750,390,320]){
  await p.setViewportSize({width,height:950})
  await p.evaluate(()=>scrollTo(0,0))
  assert(await p.locator('.activity-summary').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  if([1280,390,320].includes(width))await p.screenshot({path:'tests/study'+width+'.png'})
  console.log(width,await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...Array.from(study.shadowRoot.querySelectorAll('.card,.pulseNav,.stat-row,.scene-top')).filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.className)]))
 }
 assert.match(await p.innerText('#dayStats'),/83%/)
 await p.setViewportSize({width:320,height:568})
 await p.click('#resetLockBtn')
 await p.click('#chooseTime button:first-child')
 assert.match(await p.innerText('#content'),/put my phone away after this reset/)
 for(let i=0;i<4;i++)await p.click('#skip')
 await p.fill('#first','Read page one')
 await p.click('#phoneAway')
 assert(await p.evaluate(()=>!running&&!guide.open&&document.querySelector('#task').value==='Read page one'))
 assert.equal(errors.length,0)
 if(!process.env.CLOUD_TEST)return
 const q=await page(),r=await page()
 async function create(tab,name){
  await tab.click('#accountBtn')
  await tab.fill('#nickname',name);await tab.click('#signup button')
  try{await tab.waitForSelector('#privateID',{timeout:15000})}catch(e){console.log(await tab.innerText('#cloudMessage'));throw e}
  const key=await tab.inputValue('#privateID')
  await tab.click('#savedID')
  const uid=await tab.inputValue('#friendCode')
  console.log('Synthetic profile',uid)
  await tab.waitForFunction(()=>!document.querySelector('#account').dataset.busy)
  return {key,uid}
 }
 const a=await create(p,'Demo A'),other=await create(q,'Demo B')
 await p.reload()
 await p.click('#accountBtn')
 for(let i=0;i<2;i++){
  await p.click('#showID')
  assert((await p.inputValue('#privateID'))===a.key)
  await p.click('#savedID')
 }
 await r.click('#accountBtn');await r.fill('#secret',a.key);await r.click('#login button')
 await r.waitForSelector('#friendCode')
 assert.equal(await r.inputValue('#friendCode'),a.uid)
 await r.click('#showID')
 assert((await r.inputValue('#privateID'))===a.key)
 await r.click('#savedID')
 await r.keyboard.press('Escape');await r.click('#studyMode')
 await r.waitForFunction(()=>dayStats.textContent.includes('83%'))
 console.log('Synced on second device')
 await p.fill('#invite',other.uid);await p.click('#addFriend button')
 await q.waitForSelector('#requests button:has-text("Accept")')
 const checkAccess=async expected=>{
  const code=await q.evaluate(async([key,uid])=>{
   const cfg=await (await fetch('/firebase-config.json')).json()
   const derive=async label=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(label+key.replaceAll('-','')))),n=>n.toString(16).padStart(2,'0')).join('')
   const auth=await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+cfg.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:(await derive('login:')).slice(0,40)+'@id.invalid',password:await derive('password:'),returnSecureToken:true})})).json()
   if(!auth.idToken)throw Error('Test login failed')
   return (await fetch('https://firestore.googleapis.com/v1/projects/'+cfg.projectId+'/databases/(default)/documents/people/'+uid+'/days',{headers:{Authorization:'Bearer '+auth.idToken}})).status
  },[other.key,a.uid])
  console.log('Friend access',code);assert.equal(code,expected)
 }
 await checkAccess(403)
 await q.click('#requests button:has-text("Accept")')
 await p.waitForSelector('#requests button:has-text("Remove")')
 await q.keyboard.press('Escape');await q.click('#studyMode')
 await checkAccess(200)
 console.log('Daily',await q.innerText('#rankings'))
 await q.waitForFunction(()=>rankings.textContent.includes('83%'))
 await q.click('#boardPeriod button:last-child')
 console.log('Friend week',await q.innerText('#rankings'))
 await p.click('#requests button:has-text("Remove")')
 await q.waitForFunction(()=>!rankings.textContent.includes('Demo A'))
 await checkAccess(403)
 assert.equal(errors.length,0)
 await r.click('#accountBtn')
 r.once('dialog',dialog=>dialog.accept())
 await r.click('#logout')
 await r.waitForSelector('#guest')
 await r.waitForFunction(()=>!Object.keys(localStorage).some(k=>k.startsWith('pulse.private.')))
 console.log('Passed')
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1})
