const $=id=>document.getElementById(id)
const paths={
 logo:'M2 14Q6 2 12 10T22 8M2 19Q6 7 12 15T22 13M5 6Q9 1 14 5T21 3',
 wind:'M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 leaf:'M4 20L16 8M6 18C-2 6 13 6 21 2c0 11-2 21-15 16Z',
 play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
 pause:'M6 4h4v16H6zM14 4h4v16h-4z',
 gear:'M10 2h4l.8 2.4 2 .9 2.4-1 2 3.5-1.8 2 .1 3.7 1.8 2-2 3.6-2.6-.8-2 .9L14 22h-4l-.8-2.8-2-.9-2.6.8-2-3.6 1.8-2V10L2.6 8l2-3.6L7 5.3l2.2-.9ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 sound:'M2 10v4M6 6v12M10 2v20M14 8v8M18 5v14M22 10v4',
 expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
 x:'M5 5l14 14M19 5 5 19',
 pen:'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1ZM14 6l4 4',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 down:'M6 9l6 6 6-6',
 chart:'M5 19v-6M12 19V5M19 19V9',
 bell:'M4 17q2-3 2-8a6 6 0 0 1 12 0q0 5 2 8ZM10 20q2 3 4 0',
 off:'M3 3l18 18M5 7q1 6-2 10h14M9 4a6 6 0 0 1 9 5l1 4M10 20q2 3 4 0'}
function icon(k){return '<i aria-hidden="true"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(k==='logo'?2.4:1.7)+'" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'"><path d="'+paths[k]+'"/></svg></i>'}
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
let pref={type:0,long:0,preset:0,bell:true,noise:false,custom:[30,5],volume:30,count:0}
try{Object.assign(pref,JSON.parse(localStorage.getItem('focus-v1')))}catch{}
function save(){try{localStorage.setItem('focus-v1',JSON.stringify(pref))}catch{}}
function today(add=0){
 let day=new Date().toDateString()
 if(pref.day!==day){pref.day=day;pref.count=0}
 pref.count+=add;save()
 $('count').innerHTML=icon('chart')+pref.count+' today'
 $('count').title=pref.count+' focus sessions completed today'
}
today()
let ctx,lock,asking=false
pref.scene??=pref.noise?1:0
function audio(){
 if(!window.AudioContext){$('soundInfo').textContent='This browser does not support Web Audio.';return}
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 mix(ctx,pref.scene,pref.volume)
}
function chime(){
 if(!ctx||!pref.bell)return
 ;[523.25,784].forEach((hz,i)=>{
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.22
 o.frequency.value=hz;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.095,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+1.6)
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+1.7)
 })
}
function sounds(){
 $('bell').checked=pref.bell;$('volume').value=pref.volume
 mark($('scenes'),pref.scene)
 $('noise').dataset.active=!!(pref.scene&&pref.volume)
 $('noise').title='Ambient sounds · '+['Off','Brown noise','Café','Airport'][pref.scene]
 $('mute').innerHTML=icon(pref.bell?'bell':'off')
 $('mute').setAttribute('aria-pressed',pref.bell)
 save()
}
function toggle(k){pref[k]=!pref[k];audio();sounds();if(k==='bell')chime()}
$('noise').onclick=$('openSound').onclick=()=>$('mixer').showModal()
bind($('scenes'),i=>{pref.scene=i;audio();sounds()})
$('mute').onclick=$('bell').onchange=()=>toggle('bell')
$('volume').oninput=e=>{pref.volume=+e.target.value;audio();sounds()}
$('settings').onclick=()=>$('options').showModal()
sounds()
document.addEventListener('pointerdown',audio,{once:true})
const presets=[[15,3,'Gentle ramp'],[25,5,'Classic'],[50,10,'Deep work'],[...pref.custom,'Custom']]
let running=false,rest=false,deadline=0,remaining,total,stage=-1,stepEnd,stepMs,stepLeft,paused,plan='',loose='',startPreset=0
function wanted(){return !document.hidden&&(stage>=0||running&&!rest)}
async function wake(){
 if(!wanted()){lock?.release();lock=null;return}
 if(lock&&!lock.released||asking||!navigator.wakeLock)return
 asking=true
 try{lock=await navigator.wakeLock.request('screen');if(!wanted())lock.release()}catch{}finally{asking=false}
}
function mark(el,index){Array.from(el.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))}
function bind(el,fn){Array.from(el.children).forEach((b,i)=>b.onclick=()=>fn(i))}
const choices=document.querySelector('#reset .choices')
mark(choices,pref.type);mark($('duration'),pref.long)
bind(choices,i=>{pref.type=i;mark(choices,i);save()})
bind($('duration'),i=>{pref.long=i;mark($('duration'),i);save()})
function buttons(el,i){
 const list=el.id==='ramps'&&draft?[...presets.slice(0,3),[...draft,'Custom']]:presets
 el.innerHTML=list.map(([m,b,n],j)=>'<button type="button" title="'+n+' · '+m+' min focus · '+b+' min break">'+(j===3?'Custom':m+' min')+'</button>').join('')
 mark(el,i)
 bind(el,j=>j===3?editLength():selectLength(j))
 if(el.id==='ramps')$('rampInfo').textContent=list[i][0]+' min focus · '+list[i][1]+' min break'
}
function editLength(){
 const i=stage===4?startPreset:pref.preset
 ;[$('work').value,$('restTime').value]=stage===4&&draft&&i===3?draft:presets[i]
 $('lengthNote').textContent=stage!==4&&(running||remaining<total)?'Elapsed time counts toward your new length. A shorter interval that has already elapsed will restart.':'Choose 1–180 minutes of focus and 1–60 minutes of rest.'
 $('custom').showModal();$('work').select()
}
function selectLength(i){
 if(stage===4){startPreset=i;buttons($('ramps'),i);return}
 const elapsed=total-(running?deadline-Date.now():remaining)
 pref.preset=i;save()
 total=presets[i][+rest]*60000
 remaining=elapsed>=total?total:total-Math.max(0,elapsed)
 if(running)deadline=Date.now()+remaining
 buttons($('presets'),i);render()
}
$('digits').onclick=editLength
$('lengthForm').onsubmit=e=>{
 e.preventDefault()
 const values=[+$('work').value,+$('restTime').value]
 $('custom').close()
 if(stage===4){draft=values}
 else{pref.custom=values;presets[3]=[...values,'Custom']}
 selectLength(3)
}
let draft
function clock(ms){let s=Math.max(0,Math.ceil(ms/1000));return [Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')}
function display(){
 let time=clock(remaining)
 if($('digits').textContent!==time){$('digits').textContent=time;$('digits').setAttribute('aria-label',time+' · Edit timer')}
 $('arc').style.setProperty('--remaining',100*remaining/total+'%')
 if(stage<0&&$('digits').dataset.last!==time+running+rest){$('digits').dataset.last=time+running+rest;document.title=(running||remaining<total?time+(rest?' Break':' Focus')+' · ':'')+'Focus Reset'}
}
function render(){
 let [m,b,name]=presets[pref.preset]
 let state=rest?'break':running?'focus':'idle'
 document.body.dataset.state=state
 $('phase').textContent=rest?'Break':remaining<total&&!running?'Paused':name
 $('caption').textContent=rest?m+' min focus next':b+' min break'
 $('go').innerHTML=icon(running?'pause':'play')+(running?'Pause':remaining<total?'Resume':rest?'Start break':'Start focus')
 $('rewind').title=rest?'End break':'Reset timer'
 $('rewind').setAttribute('aria-label',$('rewind').title)
 $('begin').disabled=running
 $('digits').classList.toggle('wide',total>=6000000)
 mark($('presets'),pref.preset)
 $('favicon').href='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="'+({idle:'#8493a7',focus:'#48dda6',break:'#7ecfff'})[state]+'"/></svg>')
 display();wake()
}
function reset(i=pref.preset){
 pref.preset=i;save();rest=running=false;remaining=total=presets[i][0]*60000;render()
}
function play(){
 audio()
 if(running){remaining=deadline-Date.now();if(remaining<=0)return finish()}
 else deadline=Date.now()+remaining
 running=!running;render()
}
function finish(){
 chime()
 if(rest){reset();$('notice').textContent='Break complete';return}
 today(1);rest=true;remaining=total=presets[pref.preset][1]*60000;deadline+=total
 $('notice').textContent='Focus complete. Break time.'
 if(deadline<=Date.now())reset()
 else{remaining=deadline-Date.now();render()}
}
function expand(){
 let large=document.body.classList.toggle('big')
 $('expand').innerHTML=icon(large?'x':'expand')
 $('expand').title=large?'Exit expanded timer':'Expand timer'
 $('expand').setAttribute('aria-label',$('expand').title)
 for(let el of document.querySelectorAll('header,#reset,article,footer,.more'))el.inert=large
}
$('expand').onclick=expand
$('go').onclick=play
$('rewind').onclick=()=>reset()
buttons($('presets'),pref.preset);reset()
const guide=$('guide'),content=$('content')
const lengths=[[[10,30,20,20,10],[15,60,45,45,15]],[[10,15,35,20,10],[15,35,75,40,15]],[[10,10,40,20,10],[15,35,40,75,15]]]
function page(title,copy,extra=''){
 content.innerHTML='<h2 id="heading" tabindex="-1">'+title+'</h2><p>'+copy+'</p>'+extra
 $('heading').focus({preventScroll:true})
}
function next(n,base=Date.now()){
 stage=n;paused=false;$('skip').textContent='Skip step'
 let k=pref.type
 stepLeft=stepMs=lengths[k][pref.long][n]*1000;stepEnd=base+stepMs
 guide.className=n===3&&k===0?'dot dim':(n===2&&k===0||n===3)?'dim':''
 $('step').textContent='Step '+(n+1)+' of 5'
 $('pause').textContent='Pause'
 $('controls').hidden=n===4
 $('progress').innerHTML='<b></b>'.repeat(5)
 Array.from($('progress').children).forEach((b,i)=>b.style.setProperty('--p',i<n||n===4?'100%':'0%'))
 if(n===0)page('Clear the loop','Make a little room for the next task. Check either item if it helps.','<label><input type="checkbox"> Silence alerts and put your phone out of reach if you can.</label><label><input type="checkbox"> Close feeds and social tabs.</label>')
 else if(n===4){
 page('Take one small step','When the timer starts, I’ll…','<form><input type="text" id="first" maxlength="140" aria-label="First two-minute action" placeholder="Open problem 4 and draw the diagram"><small id="hint">Pick one action you can start in two minutes.</small><div class="seg" id="ramps"></div><small id="rampInfo"></small><button type="submit" class="primary">'+icon('play')+'Start focus</button></form>')
 $('first').value=$('task').value
 buttons($('ramps'),startPreset)
 content.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 if(startPreset===3&&draft){pref.custom=draft;presets[3]=[...draft,'Custom'];buttons($('presets'),3)}
 $('task').value=$('first').value.trim();exitGuide();reset(startPreset);play();$('timer').scrollIntoView({block:'center'});$('go').focus({preventScroll:true})
 }
 }else if(k===0){
 if(n===1)page('Breathe in','Inhale through your nose, add a small sip of air, then exhale through your mouth. Keep it easy. Breathe normally if uncomfortable.','<div id="halo"></div><small id="cycle"></small>')
 if(n===2)page('Rest for a moment','Close your eyes or look away. Let your breathing find its own pace.'+(pref.bell?' Listen for the chime.':' Chimes are off.'))
 if(n===3)page('Rest your gaze','Let your eyes rest on the dot. Blink naturally.','<div id="point"></div>')
 }else if(k===1){
 if(n<3){
 page(n===1?'What’s still on your mind?':'Make a return plan',n===1?'Name one unfinished task. A few words will do.':'When will you come back to it, and what will you do first? Save the plan in your own notes if you’ll need it later.','<small id="prior"></small><input type="text" id="thought" maxlength="140" aria-label="Optional note"><small>Optional · Cleared when this reset ends</small>')
 $('prior').textContent=n===2?loose:''
 $('thought').placeholder=n===1?'Reply to Alex':'After lunch, open Alex’s email'
 $('thought').oninput=e=>{if(n===1)loose=e.target.value;else plan=e.target.value; if(!paused)stepEnd=Math.max(stepEnd,Date.now()+5000)}
 }else{
 page('Set it aside','Read your plan once. Picture returning to the task at that time. Then turn to the work in front of you.','<strong id="prior"></strong>')
 $('prior').textContent=[loose,plan].filter(Boolean).join(' — ')
 }
 }else{
 if(n===1)page('Take a screen break','Look up and let your gaze settle somewhere comfortable. Next, you’ll have 40 seconds to take in a landscape.')
 if(n===2){page('Take in the view','Look at greenery nearby or explore the lake below. Nothing to count or memorize.','<canvas role="img" aria-label="Evergreen forests by a mountain lake"></canvas>');landscape(content.querySelector('canvas'),true)}
 if(n===3)page('Linger a little','Keep looking at the landscape or look out a window. Let your eyes wander.','<canvas role="img" aria-label="Evergreen forests by a mountain lake"></canvas>'),landscape(content.querySelector('canvas'),true)
 }
 
 
 $('notice').textContent=$('heading').textContent
 guide.scrollTop=0;wake();paint()
}
function paint(){
 let t=Math.max(0,stepMs-stepLeft)
 $('left').textContent=clock(stepLeft)
 document.title=stage===4?'First step · Focus Reset':clock(stepLeft)+' · Reset'
 $('progress').children[stage].style.setProperty('--p',Math.min(100,t/stepMs*100)+'%')
 if(stage===4){if(stepLeft<=0)$('hint').textContent='Take your time. Start when you’re ready.';return}
 if($('halo')){
 let s=t%10000/1000
 $('heading').textContent=s<2.5?'Breathe in':s<4?'One small sip of air':'Breathe out slowly'
 $('cycle').textContent='Breath '+(1+Math.floor(t/10000))+' of '+stepMs/10000
 $('halo').style.transform='scale('+(s<2.5?.55+.14*s:s<4?.9+(s-2.5)/15:1-(s-4)*.075)+')'
 }
}
function pauseGuide(){
 if(stage===4)return
 if(paused)stepEnd=Date.now()+stepLeft
 else stepLeft=Math.max(0,stepEnd-Date.now())
 paused=!paused;$('pause').textContent=paused?'Resume':'Pause'
}
function exitGuide(){
 delete $('digits').dataset.last;stage=-1;plan=loose='';guide.close();content.replaceChildren();render()
}
$('begin').onclick=()=>{audio();guide.showModal();draft=null;startPreset=pref.preset;next(0)}
$('skip').onclick=()=>next(stage+1)
$('pause').onclick=pauseGuide
guide.oncancel=e=>{e.preventDefault();exitGuide()}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog')===guide?exitGuide():b.closest('dialog').close())
document.addEventListener('keydown',e=>{
 if(e.repeat||document.querySelector('dialog[open]:not(#guide)'))return
 if(e.key==='Escape'&&document.body.classList.contains('big'))expand()
 if(e.code!=='Space'||e.target.matches('input,textarea,summary')||e.target.matches('button:focus-visible')&&e.target!==$('begin')&&e.target!==$('skip'))return
 e.preventDefault()
 if(stage>=0)pauseGuide();else play()
})
function tick(){
 let now=Date.now()
 if(stage>=0&&!paused){
 stepLeft=Math.max(0,stepEnd-now)
 if(!stepLeft&&stage<4){

 if(now-stepEnd<1000)chime();next(stage+1,stepEnd)
 }else if(stepLeft>0||stage!==4||!$('hint').textContent.startsWith('Take'))paint()
 }else if(running){
 remaining=deadline-now
 if(remaining<=0)finish();else display()
 }
}
setInterval(tick,50)
setInterval(()=>{if(pref.day!==new Date().toDateString())today()},10000)
document.addEventListener('visibilitychange',()=>{tick();wake()})
