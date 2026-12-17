;(()=>{
const BROWSERS=['chrome','google chrome','safari','firefox','arc','edge','microsoft edge','brave','brave browser','opera','vivaldi','chromium','zen','orion','dia']
const TLDS=new Set('com org net edu gov io ai app dev co ca uk us tv gg me so ly fm info xyz de fr au in jp nz ie es it nl se ch site page study school online tech cloud to sh is be eu art blog news live video wiki'.split(' '))
const FIRST_MENU_WORD=/^(file|fiie|flle|fi1e|shell|edit|fdit|edlt)$/
const SECOND_MENU_WORD=/^(edit|fdit|edlt|view|vlew|selection|window|shell|go|format|insert)$/
const WINDOW_BUTTONS=/\s*[—–-]?\s*[0oO□☐▢]\s*[x×✕X]{1,2}\s*$/

function domainsIn(text){
  const fixed=text.replace(/\bh\w{1,3}s?:?\/\/?/gi,' ').replace(/[“”"'|]/g,' ')
  const domains=[]
  for(const m of fixed.matchAll(/(?:^|[\s(<«])(?:www\.)?((?:[a-z0-9][a-z0-9-]*\.)+([a-z]{2,10}))(?=$|[\/:\s?#>)»])/gi)){
    if(TLDS.has(m[2].toLowerCase()))domains.push(m[1].toLowerCase().replace(/^www\./,''))
  }
  return domains
}

function menuBarApp(line){
  const words=line.split(/\s+/)
  const looksLikeWord=w=>/[a-z]{2}/i.test(w)
  for(let i=1;i<Math.min(words.length-1,6);i++){
    if(!FIRST_MENU_WORD.test(words[i].toLowerCase())||!SECOND_MENU_WORD.test(words[i+1].toLowerCase().replace(/[.,]$/,'')))continue
    const name=words.slice(0,i).filter(looksLikeWord).slice(-3).join(' ')
    return name||null
  }
  return null
}

function titleBarApp(line){
  if(!WINDOW_BUTTONS.test(line))return null
  const title=line.replace(WINDOW_BUTTONS,'').trim()
  if(!title)return null
  const parts=title.split(/\s+[-–—]\s+/)
  const app=parts[parts.length-1].trim()
  if(parts.length===1&&app.split(/\s+/).length>3)return null
  if(looksLikeFileName(app))return null
  if(app.length<2||app.length>32||!/[a-z]{2}/i.test(app))return null
  return app
}

const DOTLESS_ADDRESS=/(?:^|\s)([a-z0-9-]{2,})(com|org|net|edu|ai|io|ca|app|dev|gg|tv)\/\S*/i
function domainMissingItsDot(text){
  const m=text.match(DOTLESS_ADDRESS)
  return m?(m[1]+'.'+m[2]).toLowerCase().replace(/^www/,''):null
}

const looksLikeFileName=name=>/\.[a-z0-9]{1,5}$/i.test(name)

function trimSymbols(name){return name.replace(/^[^a-z0-9]+|[^a-z0-9+)]+$/gi,'')}

function identifyApp(topStripLines,{ignoreSites=[]}={}){
  const wanted=domains=>domains.filter(domain=>!ignoreSites.includes(domain)).at(-1)
  const sorted=[...topStripLines].filter(l=>l.text&&l.text.trim()).sort((a,b)=>a.top-b.top)
  let menuApp=null
  if(sorted.length)menuApp=menuBarApp(sorted[0].text.trim())
  if(menuApp)menuApp=trimSymbols(menuApp)
  const isBrowser=name=>BROWSERS.includes(name.toLowerCase())
  if(menuApp&&!isBrowser(menuApp))return {key:'app:'+menuApp.toLowerCase(),name:menuApp,kind:'app',via:'menu bar'}
  let site=null
  for(const l of sorted)site=wanted(domainsIn(l.text))||site
  if(!site)for(const l of sorted)site=wanted([domainMissingItsDot(l.text)].filter(Boolean))||site
  if(site)return {key:'site:'+site,name:site,kind:'site',browser:menuApp||'',via:'address bar'}
  if(menuApp)return {key:'app:'+menuApp.toLowerCase(),name:menuApp,kind:'app',via:'menu bar',browserOnly:true}
  for(const l of sorted){
    const app=titleBarApp(l.text.trim())
    if(app){const name=trimSymbols(app);if(name)return {key:'app:'+name.toLowerCase(),name,kind:'app',via:'title bar'}}
  }
  return null
}

if(typeof module!=='undefined')module.exports={identifyApp}
else window.identifyApp=identifyApp
})()
