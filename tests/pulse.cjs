const {chromium}=require('playwright-core'), fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 for(const folder of ['site','web']){
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const path=process.env.USERPROFILE+'/Documents/studytracker/'+folder+'/index.html'
 const days=Array.from({length:7},(_,i)=>{
  const d=new Date();d.setDate(d.getDate()-6+i)
  const date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
  return {date,study_secs:[4200,1200,3300,4800,2700,3900,3600][i],distracted_secs:720,focus_score:83,blocks:[],topics:[],top_sources:[],best_streak_secs:900}
 })
 await p.addInitScript(days=>{
  window.WebSocket=class {close(){}}
  const blocks={}
  for(const day of days){
   let ts=Math.floor(+new Date(day.date+'T10:00:00')/1000)
   blocks[day.date]=[['studying',day.study_secs],['distracted',day.distracted_secs]].map(([state,duration_secs])=>({start_ts:ts,end_ts:ts+=duration_secs,duration_secs,state,category_label:state,category:state==='studying'?'notes_reading':'social_gaming'}))
  }
  localStorage.setItem('studypulse_web_blocks_v1',JSON.stringify(blocks))
 },days)
 await p.route('http://127.0.0.1:18005/**',r=>{
  const u=new URL(r.request().url())
  if(u.pathname==='/')return r.fulfill({path,contentType:'text/html; charset=utf-8'})
  const data={'/api/week':{days,total_study_secs:23700,avg_focus_score:82},'/api/day':days.find(x=>x.date===u.searchParams.get('date'))||days[6],'/api/settings':{daily_goal_minutes:180},'/api/rules':[]}
  return r.fulfill({json:data[u.pathname]||{}})
 })
 await p.goto('http://127.0.0.1:18005/')
 await p.waitForSelector('#dailyBars button',{timeout:3000})
 assert.match(await p.innerText('#dailyScore'),/83%/)
 for(const width of [1280,880,390,320]){
  await p.setViewportSize({width,height:960})
  const overflow=await p.evaluate(()=>Array.from(document.querySelectorAll('.card,.nav,.tools,.seg')).filter(el=>el.scrollWidth>el.clientWidth+3).map(el=>el.className))
  console.log(folder,width,overflow,await p.evaluate(()=>document.documentElement.scrollWidth))
  if(width===1280)await p.screenshot({path:'tests/'+folder+'-log.png',clip:{x:0,y:0,width:1280,height:960}})
 }
 await p.click('#dailyBars button:nth-child(3)')
 await p.waitForFunction(()=>document.querySelector('#dateLabel').textContent!=='Today')
 await p.click('#resetLockBtn')
 await p.locator('.phonePrompt').first().waitFor({state:'visible',timeout:3000})
 await p.click('#resetNextBtn')
 for(let i=0;i<3;i++)await p.click('#resetSkipBtn',{timeout:3000})
 await p.click('#finishOffline',{timeout:3000})
 await p.waitForSelector('#finishOffline',{state:'hidden',timeout:3000})
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await b.close()}
})()
