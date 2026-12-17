// Seeded landscape, drawn locally at high resolution.
function landscape(canvas,green=false){
 const c=canvas.getContext('2d'),w=canvas.width=1200,h=canvas.height=green?760:400
 let seed=540
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const sky=c.createRadialGradient(850,h*.51,8,850,h*.51,720)
 ;(green?['#fff3bf','#9fd5cd','#5e94a4']:['#75cec9','#286077','#10213b','#0c1221']).forEach((x,i,a)=>sky.addColorStop(i/(a.length-1),x))
 c.fillStyle=sky;c.fillRect(0,0,w,h)
 if(!green)for(let i=0;i<185;i++){
 c.fillStyle='rgba(226,255,255,'+rand()+')'
 c.beginPath();c.arc(rand()*w,rand()*230,rand()*1.65,0,7);c.fill()
 }
 c.fillStyle=green?'#fffad9':'#d6fff6';c.shadowColor=c.fillStyle;c.shadowBlur=45
 c.beginPath();c.arc(850,h*.298,green?56:39,0,7);c.fill();c.shadowBlur=0
 const palette=green?['#78aba0','#508d81','#32695b','#1b5142','#0e362a']:['#33677b','#21506a','#12374e','#0c2539','#081622']
 const shore=Math.floor(h*.73)
 palette.forEach((color,k)=>{
 c.fillStyle=color
 let d=0
 for(let x=0;x<w;x++){
 d=d*.97+(rand()-.5)*4
 let y=h*(.49+k*.057)-Math.abs(x-810)*(.13+.025*k)+Math.sin(x/98+k*3)*34+Math.sin(x/46+k*2)*14+Math.sin(x/16)*4+d
 y=Math.min(shore,y)
 c.fillRect(x,y,1,shore-y)
 if(k>=2&&rand()<.32){
 let t=(rand()**3+.24)*(k-1)**2*4*(green?2:1)
 if(k===4&&(x>1080||x<135))t*=3
 for(let j=0;j<22;j++){
 let b=t*(j+1)/115*(rand()*.5+.55)
 c.fillRect(x-b,y-t+j*t/20,b*2,t/13)
 }
 }
 }
 })
 c.save();c.beginPath();c.rect(0,shore,w,h-shore);c.clip();c.translate(0,shore*2);c.scale(1,-1);c.drawImage(canvas,0,0);c.restore()
 c.fillStyle=green?'#539a9077':'#17476288';c.fillRect(0,shore,w,h)
 for(let i=0;i<1500;i++){
 let x=rand()*w,y=shore+rand()*(h-shore)
 c.fillStyle=Math.abs(x-850)<rand()*65?'#ffffdf66':'#90dfef28'
 c.fillRect(x,y,rand()*50,rand()*2)
 }
}
landscape(document.querySelector('.hero canvas'))
