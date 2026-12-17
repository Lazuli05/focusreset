// Bundle with esbuild (see README). Only loaded for users choosing sync.
import {initializeApp} from 'firebase/app'
import {getAuth,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,onAuthStateChanged} from 'firebase/auth'
import {getFirestore,doc,getDoc,setDoc,updateDoc,deleteDoc,collection,query,where,onSnapshot} from 'firebase/firestore'
import config from './firebase-config.json'

export async function start(ui){
 const {pulse,device,message}=ui
 const app=initializeApp(config),auth=getAuth(app),db=getFirestore(app)
 const profile=id=>doc(db,'people',id)
 const days=id=>collection(profile(id),'days')
 const links=collection(db,'links')
 let current='',stops=[],edges=new Map(),peers=new Map(),sent=new Map(),pending=null
 function idle(){if(pulse.busy)throw Error('Pause the timer and stop screen tracking before changing profiles.')}
 async function credentials(code){
  const raw=code.toLowerCase().replace(/[\s-]/g,'')
  if(!/^[a-f0-9]{32}$/.test(raw))throw Error('Enter your 32-character private study ID, not your friend code.')
  const derive=async purpose=>{
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(purpose+raw))
   return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
  }
  return [(await derive('login:')).slice(0,40)+'@id.invalid',await derive('password:')]
 }
 function disconnect(){
  current=''
  stops.forEach(stop=>stop());stops=[]
  peers.forEach(p=>p.stop?.());peers.clear();edges.clear();sent.clear()
 }
 function error(e){message('Sync unavailable · '+e.code);ui.status(false)}
 function show(){
  const people=[...peers.values()]
  ui.links(people)
  ui.board(people.filter(x=>x.status==='Friends'))
 }
 function refreshLinks(){
  const keep=new Set()
  for(const [key,link] of edges){
   const incoming=link.recipient===current
   const id=incoming?link.sender:link.recipient
   if(keep.has(id)&&peers.get(id)?.status==='Friends')continue
   keep.add(id)
   const existing=peers.get(id)
   if(existing?.key===key&&existing.accepted===link.accepted)continue
   existing?.stop?.()
   const ref=doc(links,key)
   const person={key,name:id.slice(0,7),accepted:link.accepted,rows:[],actions:{}}
   peers.set(id,person)
   getDoc(profile(id)).then(snapshot=>{person.name=snapshot.data()?.name||person.name;show()}).catch(error)
   if(link.accepted){
    person.status='Friends'
    person.actions.Remove=()=>deleteDoc(ref)
    const start=pulse.shift(pulse.day(),-6)
    person.stop=onSnapshot(query(days(id),where('date','>=',start)),snap=>{
     person.rows=snap.docs.map(x=>x.data());show()
    },e=>{person.rows=[];show();if(e.code!=='permission-denied')error(e)})
   }else if(incoming){
    person.status='Wants to connect'
    person.actions.Accept=()=>updateDoc(ref,{accepted:true})
    person.actions.Decline=()=>deleteDoc(ref)
   }else{
    person.status='Pending'
    person.actions.Cancel=()=>deleteDoc(ref)
   }
  }
  for(const [id,p] of peers)if(!keep.has(id)){p.stop?.();peers.delete(id)}
  show()
 }
 async function flush(){
  if(!current||pulse.owner!==current||auth.currentUser?.uid!==current)return
  if(pending)return pending
  const id=current
  const dirty=pulse.totals().filter(d=>sent.get(d.date)!==d.study+':'+d.dist)
  if(!dirty.length)return
  pending=Promise.all(dirty.map(async d=>{
   await setDoc(doc(days(id),d.date+'_'+device),{...d,device})
   if(current===id)sent.set(d.date,d.study+':'+d.dist)
  })).then(()=>ui.status(true)).catch(error).finally(()=>{pending=null})
  return pending
 }
 async function attach(user,secret='',name=''){
  const id=user.uid
  disconnect()
  pulse.switchOwner(id,!!secret)
  current=id
  ui.session(id,name||'My profile',secret)
  const profileRef=profile(id)
  if(name)await setDoc(profileRef,{name})
  else{
   const snapshot=await getDoc(profileRef)
   if(!snapshot.exists())await setDoc(profileRef,{name:'Student'})
   ui.session(id,snapshot.data()?.name||'Student','')
  }
  stops.push(onSnapshot(days(id),{includeMetadataChanges:true},snap=>{
   if(current!==id)return
   ui.stats(snap.docs.map(x=>x.data()))
   ui.status(!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites)
  },error))
  for(const role of ['sender','recipient']){
   stops.push(onSnapshot(query(links,where(role,'==',id)),{includeMetadataChanges:true},snap=>{
    if(current!==id||snap.metadata.hasPendingWrites)return
    for(const [key,link] of edges)if(link[role]===id)edges.delete(key)
    for(const change of snap.docs)edges.set(change.id,change.data())
    refreshLinks()
   },error))
  }
  flush()
 }
 await auth.authStateReady()
 if(auth.currentUser)await attach(auth.currentUser)
 else if(pulse.owner!=='local'){pulse.switchOwner('local');ui.session('','','')}
 onAuthStateChanged(auth,user=>{if(current&&current!==user?.uid)location.reload()})
 setInterval(flush,30000)
 addEventListener('online',flush)
 return {
  flush,
  async create(name){
   idle()
   if(!name||name.length>24)throw Error('Choose a display name of 1–24 characters.')
   const code=ui.randomHex(16).match(/.{4}/g).join('-')
   const result=await createUserWithEmailAndPassword(auth,...await credentials(code))
   await attach(result.user,code,name)
  },
  async login(code){
   idle()
   const result=await signInWithEmailAndPassword(auth,...await credentials(code))
   await attach(result.user)
  },
  async logout(){
   idle()
   await flush()
   disconnect()
   await signOut(auth)
   pulse.switchOwner('local')
   ui.session('','','')
  },
  async add(id){
   if(!current||!id.match(/^[a-zA-Z0-9]{20,40}$/)||id===current)throw Error('Enter someone else’s friend code.')
   if(peers.has(id))throw Error('Check your existing friends and requests below.')
   if(!(await getDoc(profile(id))).exists())throw Error('Friend code not found.')
   await setDoc(doc(links,current+'_'+id),{sender:current,recipient:id,accepted:false})
  }
 }
}
