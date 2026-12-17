(()=>{
const $=id=>document.getElementById(id)
const host=$('study'), timer=$('timer'), account=$('account')
let week=false,selected=pulse.day(),uid='',friends=[],remote=[],chosenDay=pulse.day(),online=false
let device=localStorage.getItem('pulse.device')
function randomHex(size){return Array.from(crypto.getRandomValues(new Uint8Array(size)),b=>b.toString(16).padStart(2,'0')).join('')}
if(!device){device=randomHex(12);localStorage.setItem('pulse.device',device)}
window.studyTitle=()=>!host.hidden&&pulse.title()
window.studyClock=()=>{pulse.accountTime();if(!host.hidden)draw();if(!running)sync?.flush()}
window.studySettingsOpen=()=>pulse.settingsOpen
function mode(study){
 if(!study&&pulse.tracking){
  if(!confirm('Stop screen sharing and switch to Focus reset? Your timer will continue.'))return
  pulse.stop()
 }
 host.hidden=!study
 document.querySelector('main').hidden=study
 timer.slot=study?'clock':''
 ;(study?host:document.querySelector('main')).append(timer)
 mark($('modes'),study?1:0)
 if(!study&&location.hash==='#study')history.replaceState(null,'',location.pathname+location.search)
 if(study){pulse.refresh();draw()}
 updateTabTitle()
 localStorage.setItem('pulse.mode',study?'study':'focus')
}
$('studyMode').onclick=()=>mode(true)
$('simpleMode').onclick=()=>mode(false)
bind($('chooseTime'),i=>{$('resetChoice').close();setDuration(i);$('begin').click()})
for(const b of document.querySelectorAll('[data-dismiss]'))b.onclick=()=>b.closest('dialog').close()
function node(tag,text,cls){
 const el=document.createElement(tag)
 el.textContent=text
 if(cls)el.className=cls
 return el
}
function total(rows){
 let study=0,dist=0
 for(const x of rows){study+=x.study;dist+=x.dist}
 return {study,dist,percent:study+dist?Math.round(100*study/(study+dist))+'%':'—'}
}
function score(label,stats){
 const el=node('div','','scoreRow')
 el.append(node('span',label),node('b',stats?pulse.format(stats.study):'Studied'),node('span',stats?stats.percent:'Focus','eff'))
 return el
}
function mine(){
 const local=pulse.totals()
 return [...local,...remote.filter(x=>x.device!==device||!local.some(y=>y.date===x.date))]
}
function dateText(day){return new Date(day+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'})}
function draw(){
 const today=pulse.day()
 if(chosenDay!==today){chosenDay=selected=today;pulse.refresh()}
 const monday=pulse.shift(today,-((new Date().getDay()+6)%7))
 const rows=mine()
 $('logScope').textContent=uid?(online?'All devices · synced':'Local totals · syncing…'):'This device · sign in to sync'
 const days=Array.from({length:7},(_,i)=>pulse.shift(today,i-6))
 const data=days.map(day=>total(rows.filter(x=>x.date===day)))
 const peak=Math.max(1,...data.map(x=>x.study))
 const active=document.activeElement?.dataset?.day
 $('weekBars').replaceChildren(...days.map((day,i)=>{
  const b=node('button','')
  b.dataset.day=day;b.setAttribute('aria-pressed',selected===day)
  b.setAttribute('aria-label',dateText(day)+' '+pulse.format(data[i].study)+' '+data[i].percent+' focused')
  const bar=node('span','','bar')
  bar.style.height=(4+data[i].study*62/peak)+'px'
  b.append(bar,node('small',new Date(day+'T12:00:00').toLocaleDateString(undefined,{weekday:'short'})))
  b.onclick=()=>{selected=day;draw()}
  return b
 }))
 if(active)$('weekBars').querySelector('[data-day="'+active+'"]')?.focus({preventScroll:true})
 $('dayStats').replaceChildren(...score(selected===today?'Today':dateText(selected),total(rows.filter(x=>x.date===selected))).childNodes)
 const entries=[{name:'You',rows},...friends].map(person=>({name:person.name,...total(person.rows.filter(x=>x.date>=(week?monday:today)&&x.date<=today))})).sort((a,b)=>b.study-a.study||a.name.localeCompare(b.name))
 $('rankings').replaceChildren(score('Rank',null),...entries.map((person,i)=>score((i+1)+'. '+person.name,person)))
 $('boardNote').textContent=(week?'Monday through today. ':'')+(friends.length?'Ranked by study time. Each device uses its local date.':'Add a friend to compare study time and focus.')
}
$('historyBtn').onclick=()=>{
 const rows=mine(),days=[...new Set([pulse.day(),...rows.map(x=>x.date)])].sort().reverse()
 $('historyRows').replaceChildren(score('Date',null),...days.map(d=>score(d,total(rows.filter(x=>x.date===d)))))
 $('history').showModal()
}
bind($('boardPeriod'),i=>{week=!!i;mark($('boardPeriod'),i);draw()})
let sync=null,loading
const idKey=id=>'pulse.private.'+id
function rememberID(id,code){
 try{localStorage.setItem(idKey(id),code)}catch{message('Could not save the ID in this browser. Keep a copy.')}
}
function showID(code){
 $('privateID').value=code
 $('backup').hidden=!code
 $('connections').hidden=!!code
 const saved=uid&&localStorage.getItem(idKey(uid))
 $('showID').hidden=!saved
 $('missingID').hidden=!!saved
}
function message(text){$('cloudMessage').textContent=text}
function connect(){
 if(loading)return loading
 loading=new Promise((resolve,reject)=>{
  const s=document.createElement('script')
  s.src='cloud.bundle.js'
  s.onload=()=>resolve(window.StudyCloud)
  s.onerror=()=>reject(Error('Could not load sync. Check your connection.'))
  document.head.append(s)
 }).then(async api=>{
  sync=await api.start({
   device,randomHex,pulse,message,
   session(id,name,secret){
    uid=id;remote=[];friends=[];online=false;pulse.shared([],!!id)
    $('accountBtn').textContent=id?'My profile':'Sync & friends'
    $('guest').hidden=!!id;$('member').hidden=!id
    $('friendCode').value=id;$('who').textContent=name
    if(secret)rememberID(id,secret)
    showID(secret||'')
    $('secret').value='';$('invite').value=''
    $('requests').replaceChildren()
    draw()
   },
   stats(rows){remote=rows;pulse.shared(rows.filter(x=>x.device!==device),true);draw()},
   status(ok){online=ok;draw()},
   board(list){friends=list;draw()},
   links(list){
    $('requests').replaceChildren(...list.map(x=>{
     const row=node('div','','friendRow')
     row.append(node('span',x.name+' · '+x.status))
     for(const [label,action] of Object.entries(x.actions)){
      const b=node('button',label);b.onclick=()=>run(action);row.append(b)
     }
     return row
    }))
   }
  })
  return sync
 }).catch(e=>{loading=null;message(e.message);throw e})
 return loading
}
async function run(fn){
 if(account.dataset.busy)return
 account.dataset.busy='yes';message('Connecting…')
 try{const api=await connect();message('');await fn(api)}
 catch(e){message(e.code==='auth/invalid-credential'?'Check your private study ID.':e.code?'Sync failed · '+e.code:e.message)}
 finally{delete account.dataset.busy}
}
$('manageFriends').onclick=$('accountBtn').onclick=()=>{account.showModal();run(()=>{})}
account.oncancel=e=>{if(account.dataset.busy)e.preventDefault()}
account.onclose=()=>{showID('');message('')}
account.querySelector('[data-dismiss]').onclick=()=>{if(!account.dataset.busy)account.close()}
$('showID').onclick=()=>{showID(localStorage.getItem(idKey(uid))||'');message('')}
$('savedID').onclick=()=>{showID('');message('')}
for(const b of document.querySelectorAll('[data-copy]'))b.onclick=async()=>{
 const field=$(b.dataset.copy)
 try{await navigator.clipboard.writeText(field.value);message('Copied.')}catch{field.select();message('Copy the selected code.')}
}
$('signup').onsubmit=e=>{e.preventDefault();run(api=>api.create($('nickname').value.trim()))}
$('login').onsubmit=e=>{
 e.preventDefault()
 const code=$('secret').value.trim()
 run(async api=>{
  await api.login(code)
  rememberID(uid,code.replace(/[\s-]/g,'').toLowerCase().match(/.{4}/g).join('-'))
  showID('')
 })
}
$('addFriend').onsubmit=e=>{e.preventDefault();run(async api=>{await api.add($('invite').value.trim());$('invite').value='';message('Request sent.')})}
$('logout').onclick=()=>{if(confirm('Signing out removes the saved ID from this browser. Do you have a copy?'))run(async api=>{
 const key=idKey(uid)
 await api.logout()
 localStorage.removeItem(key)
})}
mode(location.hash==='#study'||localStorage.getItem('pulse.mode')==='study')
if(pulse.owner!=='local')connect().catch(()=>{})
setInterval(()=>{if(!host.hidden&&!document.hidden)draw()},5000)
document.addEventListener('visibilitychange',()=>{if(document.hidden)sync?.flush()})
})()
