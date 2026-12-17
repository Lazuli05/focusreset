const $=id=>document.getElementById(id)
const paths={
 logo:'M3.5 4v8.5a7 7 0 0 0 14 0V7a3 3 0 1 0-3 3H21',
 wind:'M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3',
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
function icon(k){return '<i aria-hidden="true"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(k==='logo'?2.7:1.7)+'" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'"><path d="'+paths[k]+'"/></svg></i>'}
document.querySelector('.research').onclick=()=>{$('science').open=true}
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
let pref={long:0,preset:0,bell:true,noise:false,custom:[30,5],volume:30,count:0}
try{Object.assign(pref,JSON.parse(localStorage.getItem('focus-v1')))}catch{}
delete pref.type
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
 $('noise').title='Ambient sounds · '+['Off','Brown noise','Rain','Breeze'][pref.scene]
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
const presets=[[15,3],[25,5],[50,10],pref.custom]
let running=false,rest=false,deadline=0,remaining,total,stage=-1,stepEnd,stepMs,stepLeft,paused,startPreset=0
function wanted(){return !document.hidden&&(stage>=0||running&&!rest)}
async function wake(){
 if(!wanted()){lock?.release();lock=null;return}
 if(lock&&!lock.released||asking||!navigator.wakeLock)return
 asking=true
 try{lock=await navigator.wakeLock.request('screen');if(!wanted())lock.release()}catch{}finally{asking=false}
}
function mark(el,index){Array.from(el.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))}
function bind(el,fn){Array.from(el.children).forEach((b,i)=>b.onclick=()=>fn(i))}
const MIND=0,CLEAR=1,BREATHE=2,QUIET=3,GAZE=4,FIRST=5,STEPS=6
const MIND_LINES=5
const lengths=[[0,10,30,20,20,10],[0,15,60,45,45,15]]
function setDuration(i){
 pref.long=i
 mark($('duration'),i)
 document.querySelectorAll('#steps small').forEach((el,j)=>el.textContent=j===MIND?'Optional':lengths[i][j]+'s')
 save()
}
pref.mind??=[]
function renderMind(){
 const list=$('mind')
 list.hidden=!pref.mind.length
 list.replaceChildren(...pref.mind.map((item,i)=>{
  const li=document.createElement('li'),label=document.createElement('label'),box=document.createElement('input'),text=document.createElement('span')
  box.type='checkbox';box.checked=item.done
  box.onchange=()=>{item.done=box.checked;save();renderMind()}
  text.textContent=item.text
  li.classList.toggle('done',item.done)
  label.append(box,text);li.append(label)
  return li
 }))
 if(pref.mind.length&&pref.mind.every(item=>item.done)){
  const clear=document.createElement('button')
  clear.textContent='All done · clear list'
  clear.onclick=()=>{pref.mind=[];save();renderMind()}
  const li=document.createElement('li');li.className='clear';li.append(clear);list.append(li)
 }
}
renderMind()
function didResetToday(){return pref.resetDay===new Date().toDateString()}
function resetLabel(){$('begin').innerHTML=icon('play')+(didResetToday()?'Take another reset':'Start reset')}
resetLabel()
setDuration(pref.long)
bind($('duration'),setDuration)
function buttons(el,i){
 const list=el.id==='ramps'&&draft?[...presets.slice(0,3),draft]:presets
 el.innerHTML=list.map(([m,b],j)=>'<button type="button" title="'+m+' min focus · '+b+' min break">'+(j===3?'Custom':m+' min')+'</button>').join('')
 mark(el,i)
 bind(el,j=>j===3?editLength():selectLength(j))
 if(el.id==='ramps')$('rampInfo').textContent=list[i][0]+' min focus · '+list[i][1]+' min break'
}
function editLength(){
 const i=stage===FIRST?startPreset:pref.preset
 ;[$('work').value,$('restTime').value]=stage===FIRST&&draft&&i===3?draft:presets[i]
 $('lengthNote').textContent=stage!==FIRST&&(running||remaining<total)?'Elapsed time counts toward your new length. A shorter interval that has already elapsed will restart.':'Choose 1–180 minutes of focus and 1–60 minutes of rest.'
 $('custom').showModal();$('work').select()
}
function selectLength(i){
 if(stage===FIRST){startPreset=i;buttons($('ramps'),i);return}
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
 if(stage===FIRST){draft=values}
 else{pref.custom=values;presets[3]=values}
 selectLength(3)
}
let draft
function clock(ms){let s=Math.max(0,Math.ceil(ms/1000));return [Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')}
function updateTabTitle(){
 if(stage>=0)return
 const study=!running&&window.studyTitle?.()
 const label=study||(running||remaining<total?clock(remaining)+(rest?' Break':' Focus'):'')
 const title=(label?label+' · ':'')+'unscroll.study'
 if(document.title!==title)document.title=title
}
function display(){
 let time=clock(remaining)
 if($('digits').textContent!==time){$('digits').textContent=time;$('digits').setAttribute('aria-label',time+' · Edit timer')}
 $('arc').style.setProperty('--remaining',100*remaining/total+'%')
 if(stage<0&&$('digits').dataset.last!==time+running+rest){$('digits').dataset.last=time+running+rest;updateTabTitle()}
}
function render(){
 window.studyClock?.()
 let [m,b]=presets[pref.preset]
 let state=rest?'break':running?'focus':'idle'
 document.body.dataset.state=state
 $('phase').textContent=rest?'Break':remaining<total&&!running?'Paused':'Focus'
 $('caption').textContent=rest?m+' min focus next':b+' min break'
 $('go').innerHTML=icon(running?'pause':'play')+(running?'Pause':remaining<total?'Resume':rest?'Start break':'Start focus')
 $('rewind').title=rest?'End break':'Reset timer'
 $('rewind').setAttribute('aria-label',$('rewind').title)
 $('begin').disabled=running
 $('digits').classList.toggle('wide',total>=6000000)
 mark($('presets'),pref.preset)
 const color={idle:'#86eed5',focus:'#48dda6',break:'#7ecfff'}[state]
 $('favicon').href='data:image/svg+xml,'+encodeURIComponent(icon('logo').replace(/^.*?<svg/,'<svg xmlns="http://www.w3.org/2000/svg"').replace('</i>','').replace('currentColor',color))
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
 for(let el of document.querySelectorAll('header,#reset,#science,footer'))el.inert=large
}
$('expand').onclick=expand
$('go').onclick=play
$('rewind').onclick=()=>reset()
buttons($('presets'),pref.preset);reset()
const guide=$('guide'),content=$('content')
function page(title,copy,extra=''){
 content.innerHTML='<h2 id="heading" tabindex="-1">'+title+'</h2><p>'+copy+'</p>'+extra
 $('heading').focus({preventScroll:true})
}
function next(n,base=Date.now()){
 stage=n;paused=false;$('skip').textContent='Skip step'
 stepLeft=stepMs=lengths[pref.long][n]*1000;stepEnd=base+stepMs
 guide.className=n===GAZE?'dot dim':n===QUIET?'dim':''
 $('step').textContent='Step '+(n+1)+' of '+STEPS
 $('pause').textContent='Pause'
 $('controls').hidden=n===FIRST||n===MIND
 $('progress').innerHTML='<b></b>'.repeat(STEPS)
 Array.from($('progress').children).forEach((b,i)=>b.style.setProperty('--p',i<n||n===FIRST?'100%':'0%'))
 if(n===FIRST){pref.resetDay=new Date().toDateString();save();resetLabel()}
 if(n===MIND)askWhatsOnYourMind()
 else if(n===CLEAR)page('Clear the loop','Make a little room for the next task. Check either item if it helps.','<label><input type="checkbox"> <span class="wideReset">Silence alerts and put your phone out of reach if you can.</span><span class="phoneReset">I’ll put my phone away after this reset.</span></label><label><input type="checkbox"> Close feeds and social tabs.</label>')
 else if(n===FIRST){
 page('Take one small step','<span class="wideReset">When the timer starts, I’ll…</span><span class="phoneReset">After this reset, I’ll…</span>','<form><input type="text" id="first" maxlength="140" aria-label="First two-minute action" placeholder="Open problem 4 and draw the diagram"><small id="hint">Pick one action you can start in two minutes.</small><div class="seg" id="ramps"></div><small id="rampInfo"></small><button type="submit" class="primary">'+icon('play')+'Start focus</button><button class="phoneReset" id="phoneAway" type="button">I’ll turn my phone off and start</button></form>')
 $('phoneAway').onclick=()=>{
   $('task').value=$('first').value.trim()
   if(running)play()
   exitGuide()
 }
 $('first').value=$('task').value
 buttons($('ramps'),startPreset)
 content.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 if(startPreset===3&&draft){pref.custom=draft;presets[3]=draft;buttons($('presets'),3)}
 $('task').value=$('first').value.trim();exitGuide();reset(startPreset);play();$('timer').scrollIntoView({block:'center'});$('go').focus({preventScroll:true})
 }
 }else{
 if(n===BREATHE)page('Breathe in','Inhale through your nose, add a small sip of air, then exhale through your mouth. Keep it easy. Breathe normally if uncomfortable.','<div id="halo"></div><small id="cycle"></small>')
 if(n===QUIET)page('Rest for a moment','Close your eyes or look away. Let your breathing find its own pace.'+(pref.bell?' Listen for the chime.':' Chimes are off.'))
 if(n===GAZE)page('Rest your gaze','Let your eyes rest on the dot. Blink naturally.','<div id="point"></div>')
 }
 $('notice').textContent=$('heading').textContent
 guide.scrollTop=0;wake();paint()
}
function askWhatsOnYourMind(){
 page('What’s on your mind?','Any tasks stressing you out? Write them down so you can set them aside. They’ll wait on your timer.','<form><textarea id="worries" rows="'+MIND_LINES+'" aria-label="What’s on your mind, one per line" placeholder="Finish the lab report&#10;Email my TA&#10;Study for Friday’s quiz"></textarea><small>One per line, up to '+MIND_LINES+'.</small><button type="submit" class="primary">Continue</button><button type="button" id="skipMind">Skip</button></form>')
 const worries=$('worries')
 worries.value=pref.mind.filter(item=>!item.done).map(item=>item.text).join('\n')
 worries.onkeydown=e=>{if(e.key==='Enter'&&worries.value.split('\n').length>=MIND_LINES)e.preventDefault()}
 worries.oninput=()=>{const lines=worries.value.split('\n');if(lines.length>MIND_LINES)worries.value=lines.slice(0,MIND_LINES).join('\n')}
 $('skipMind').onclick=()=>next(CLEAR)
 content.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  pref.mind=worries.value.split('\n').map(line=>line.trim().slice(0,140)).filter(Boolean).slice(0,MIND_LINES).map(text=>({text,done:false}))
  save();renderMind();next(CLEAR)
 }
}
function paint(){
 if(stage===MIND){document.title='What’s on your mind · unscroll.study';return}
 let t=Math.max(0,stepMs-stepLeft)
 $('left').textContent=clock(stepLeft)
 document.title=stage===FIRST?'First step · unscroll.study':clock(stepLeft)+' · Reset · unscroll.study'
 $('progress').children[stage].style.setProperty('--p',Math.min(100,t/stepMs*100)+'%')
 if(stage===FIRST){if(stepLeft<=0)$('hint').textContent='Take your time. Start when you’re ready.';return}
 if($('halo')){
 let s=t%10000/1000
 $('heading').textContent=s<2.5?'Breathe in':s<4?'One small sip of air':'Breathe out slowly'
 $('cycle').textContent='Breath '+(1+Math.floor(t/10000))+' of '+stepMs/10000
 $('halo').style.transform='scale('+(s<2.5?.55+.14*s:s<4?.9+(s-2.5)/15:1-(s-4)*.075)+')'
 }
}
function pauseGuide(){
 if(stage===FIRST||stage===MIND)return
 if(paused)stepEnd=Date.now()+stepLeft
 else stepLeft=Math.max(0,stepEnd-Date.now())
 paused=!paused;$('pause').textContent=paused?'Resume':'Pause'
}
function exitGuide(){
 delete $('digits').dataset.last;stage=-1;guide.close();content.replaceChildren();render()
}
$('begin').onclick=()=>{audio();guide.showModal();draft=null;startPreset=pref.preset;next(0)}
$('skip').onclick=()=>next(stage+1)
$('pause').onclick=pauseGuide
guide.oncancel=e=>{e.preventDefault();exitGuide()}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog')===guide?exitGuide():b.closest('dialog').close())
document.addEventListener('keydown',e=>{
 if(e.target.id==='study'||window.studySettingsOpen?.())return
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
 if(!stepLeft&&stage!==MIND&&stage<FIRST){

 if(now-stepEnd<1000)chime();next(stage+1,stepEnd)
 }else if(stepLeft>0||stage!==FIRST||!$('hint').textContent.startsWith('Take'))paint()
 }else if(running){
 remaining=deadline-now
 if(remaining<=0)finish();else display()
 }
}
setInterval(tick,50)
setInterval(()=>{if(pref.day!==new Date().toDateString())today()},10000)
document.addEventListener('visibilitychange',()=>{tick();wake()})
