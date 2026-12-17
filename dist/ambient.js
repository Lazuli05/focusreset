// Independent loop lengths keep the room, voices and occasional details out of sync.
let room
function mix(ac,mode,volume){
 const now=ac.currentTime
 if(room&&room.mode!==mode){
  room.bus.gain.setTargetAtTime(0,now,.13)
  room.sources.forEach(s=>s.stop(now+1))
  room=null
 }
 if(!mode)return
 if(!room){
  const bus=ac.createGain(),sources=[]
  bus.gain.value=0
  bus.connect(ac.destination)
  room={mode,bus,sources}
  const rate=16000,pi=2*Math.PI,random=Math.random,noise=()=>random()*2-1
  function layer(seconds,pan,draw){
   const buffer=ac.createBuffer(1,rate*seconds,rate)
   const x=buffer.getChannelData(0)
   draw(x)
   // Smooth the join without a simultaneous drop in both channels.
   for(let i=0;i<800;i++){x[i]*=i/800;x[x.length-i-1]*=i/800}
   const src=ac.createBufferSource(),p=ac.createStereoPanner()
   src.buffer=buffer;src.loop=true;p.pan.value=pan
   src.connect(p).connect(bus);src.start(0,random()*seconds)
   sources.push(src)
  }
  for(const side of [-1,1]){
   layer(12+side,side*.48,x=>{
    let low=0,slow=0,soft=0
    for(let i=0;i<x.length;i++){
     low=.977*low+.055*noise()
     slow+=.012*(low-slow)
     soft+=.42*(low-slow-soft)
     x[i]=soft*(mode===1?1:.55)
    }
   })
  }
  if(mode>1){
   // A diffuse crowd. Each little group has its own pitch range and pauses.
   for(let j=0;j<6;j++)layer(7+j,j*.26-.65,x=>{
    let a=0,b=0,phase=0
    for(let i=0;i<x.length;){
     const pitch=110+17*j+random()*30,n=(.11+random()*.24)*rate|0
     const level=(mode===2?.028:.014)*(.4+random())
     for(let k=0;k<n&&i<x.length;k++,i++){
      const u=k/n,z=noise()
      a+=.36*(z-a);b+=.12*(a-b)
      phase+=pi*pitch/rate*(1+.05*Math.sin(pi*u)+.065*z)
      const voice=Math.sin(phase)+.55*Math.sin(phase*2)+.3*Math.sin(phase*3)
      x[i]=level*Math.sin(Math.PI*u)*(3*(a-b)+.42*voice)
     }
     i+=rate*(random()<.22?random()*.85:.025)|0
    }
   })
  }
  if(mode===2){
   layer(23,-.34,x=>{
    for(const start of [1,12,19]){
     let smooth=0
     for(let k=0;k<rate*2;k++){
      const z=noise();smooth+=.5*(z-smooth)
      x[start*rate+k]=.055*(z-smooth)*Math.sin(Math.PI*k/(2*rate))**2
     }
    }
   })
   layer(29,.39,x=>{
    for(const start of [2,2.16,10,16,16.28,25]){
     const hz=910+random()*540
     for(let k=0;k<rate*.5;k++){
      let t=k/rate
      x[Math.floor(start*rate)+k]+=.037*(1-Math.exp(-500*t))*Math.exp(-18*t)*(Math.sin(pi*hz*t)+.4*Math.sin(pi*hz*1.63*t))
     }
    }
   })
  }
  if(mode===3){
   for(const side of [-1,1])layer(28+side*5,.55*side,x=>{
    let bass=0,air=0,phase=0
    for(let i=0;i<x.length;i++){
     const u=i/x.length
     bass+=.048*(noise()-bass);air+=.17*(noise()-air)
     phase+=pi*(98-22*u)/rate
     x[i]=Math.sin(Math.PI*u)**4*(.6*bass+.115*air+.035*Math.sin(phase)+.009*Math.sin(phase*3))
    }
   })
  }
 }
 room.bus.gain.setTargetAtTime(volume/240,ac.currentTime,.12)
}
