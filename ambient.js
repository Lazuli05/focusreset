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
  const rate=16000,random=Math.random,tau=2*Math.PI
  function layer(seconds,pan,draw){
   const buffer=ac.createBuffer(1,seconds*rate,rate)
   draw(buffer.getChannelData(0))
   const src=ac.createBufferSource(),p=ac.createStereoPanner()
   src.buffer=buffer;src.loop=true;p.pan.value=pan
   src.connect(p).connect(bus);src.start()
   sources.push(src)
  }
  for(const side of [-1,1]){
   layer(20+side*3,side*.5,x=>{
    // Prime each filter with the end of its own noise stream. The filter
    // continues across the seam without the old fade to silence.
    for(let i=0;i<x.length;i++)x[i]=random()*2-1
    let low=0,slow=0,soft=0,air=0,rustle=0
    const offset=random()*tau
    for(let j=-rate;j<x.length;j++){
     const i=j<0?j+x.length:j,z=x[i]
     low+=.055*z-.023*low
     slow+=.012*(low-slow)
     soft+=.42*(low-slow-soft)
     air+=.3*(z-air)
     rustle+=.079*(air-rustle)
     if(j<0)continue
     if(mode===1)x[i]=soft
     if(mode===2)x[i]=soft*.29+air*.22+z*.028
     if(mode===3){
      const u=tau*i/x.length
      const gust=.56+.21*Math.sin(u*2+offset)+.14*Math.cos(u*3)+.09*Math.sin(u*7)
      x[i]=soft*(.45+gust*.6)+rustle*.42*gust+(air-rustle)*.44*gust**2
     }
    }
   })
   if(mode===2)layer(14+side,side*.77,x=>{
    // Small impacts on different surfaces, spread across the stereo field.
    for(let i=0;i<x.length;i+=1+Math.floor(random()*rate*.038)){
     const pitch=450+2400*random(),level=.013+.095*random()**4
     const decay=70+180*random()
     for(let k=0;k<rate*.08;k++){
      const t=k/rate
      x[(i+k)%x.length]+=level*(1-Math.exp(-2200*t))*Math.exp(-t*decay)*
       (.7*Math.sin(tau*pitch*t*(1+1.6*t))+.6*(random()-.5))
     }
    }
   })
  }
 }
 room.bus.gain.setTargetAtTime(volume/240,ac.currentTime,.12)
}
