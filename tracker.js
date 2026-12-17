const pulse=(()=>{
  const host=document.getElementById('study')
  const root=host.attachShadow({mode:'open'})
  const sheet=document.createElement('link')
  sheet.rel='stylesheet';sheet.href='pulse.css?v=7'
  root.append(sheet,document.getElementById('pulseTemplate').content.cloneNode(true))
  const $=id=>root.getElementById(id)
  const pomo={get phase(){return rest?'rest':'focus'},get running(){return running}}
  function setAmbient(state){host.dataset.state=state}
  let owner=localStorage.getItem('pulseOwner')||'local'
  function drawLandscape(canvas) {
    if (!canvas) return;
    const c = canvas.getContext('2d');
    const w = (canvas.width = 1200), h = (canvas.height = 420);
    let seed = 540;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const sky = c.createRadialGradient(860, h * 0.48, 8, 860, h * 0.48, 720);
    ['#75cec9', '#286077', '#10213b', '#0c1221'].forEach((col, i, arr) => sky.addColorStop(i / (arr.length - 1), col));
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);

    for (let i = 0; i < 180; i++) {
      c.fillStyle = 'rgba(226,255,255,' + rand() + ')';
      c.beginPath();
      c.arc(rand() * w, rand() * 230, rand() * 1.6, 0, 7);
      c.fill();
    }
    c.fillStyle = '#d6fff6';
    c.shadowColor = c.fillStyle;
    c.shadowBlur = 45;
    c.beginPath();
    c.arc(860, h * 0.28, 36, 0, 7);
    c.fill();
    c.shadowBlur = 0;

    const palette = ['#33677b', '#21506a', '#12374e', '#0c2539', '#081622'];
    const shore = Math.floor(h * 0.74);
    palette.forEach((color, k) => {
      c.fillStyle = color;
      let d = 0;
      for (let x = 0; x < w; x++) {
        d = d * 0.97 + (rand() - 0.5) * 4;
        let y = h * (0.49 + k * 0.056) - Math.abs(x - 815) * (0.13 + 0.024 * k)
          + Math.sin(x / 98 + k * 3) * 32 + Math.sin(x / 46 + k * 2) * 14 + Math.sin(x / 16) * 4 + d;
        y = Math.min(shore, y);
        c.fillRect(x, y, 1, shore - y);
        if (k >= 2 && rand() < 0.30) {
          let t = (rand() ** 3 + 0.24) * (k - 1) ** 2 * 4;
          if (k === 4 && (x > 1080 || x < 135)) t *= 3;
          for (let j = 0; j < 20; j++) {
            const b = t * (j + 1) / 115 * (rand() * 0.5 + 0.55);
            c.fillRect(x - b, y - t + j * t / 20, b * 2, t / 13);
          }
        }
      }
    });
    c.save();
    c.beginPath();
    c.rect(0, shore, w, h - shore);
    c.clip();
    c.translate(0, shore * 2);
    c.scale(1, -1);
    c.drawImage(canvas, 0, 0);
    c.restore();
    c.fillStyle = '#17476288';
    c.fillRect(0, shore, w, h);
    for (let i = 0; i < 1400; i++) {
      const x = rand() * w, y = shore + rand() * (h - shore);
      c.fillStyle = Math.abs(x - 860) < rand() * 65 ? '#ffffdf66' : '#90dfef28';
      c.fillRect(x, y, rand() * 50, rand() * 2);
    }
  }
  drawLandscape($('sceneCanvas'));

  const STORE_SETTINGS = 'studypulse_web_settings_v2';
  const STORE_RULES = 'studypulse_web_rules_v2';
  const STORE_APPS = 'studypulse_web_apps_v1';
  let STORE_BLOCKS = 'pulse.blocks.'+owner;

  const DEFAULT_SETTINGS = {
    dailyGoalMins: 180,
    idleTimeoutSecs: 240,
    ocrEnabled: true,
    chimesOn: true,
    studyKeywords: ['homework', 'assignment', 'lecture', 'chapter', 'exam'],
  };

  function loadJson(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (_) { return fallback; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  let settings = { ...DEFAULT_SETTINGS, ...loadJson(STORE_SETTINGS, {}) };
  let rules = loadJson(STORE_RULES, []);
  let appMarks = loadJson(STORE_APPS, {});
  let allBlocks = loadJson(STORE_BLOCKS, {});

  function localDateStr(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function shiftDate(str, delta) {
    const [y, m, d] = str.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + delta);
    return localDateStr(dt);
  }
  function fmtDur(secs) {
    secs = Math.max(0, Math.round(secs || 0));
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0 && m > 0) return `${h}h ${m}m`;
    if (h > 0) return `${h}h`;
    if (m > 0) return `${m}m`;
    return `${s}s`;
  }
  function fmtMMSS(secs) {
    secs = Math.max(0, Math.round(secs || 0));
    return `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  }
  function fmtClock(ts) {
    return new Date(ts * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function containsWholePhrase(haystack, phrase) {
    if (!phrase || haystack.length < phrase.length) return false;
    let start = 0;
    while (true) {
      const idx = haystack.indexOf(phrase, start);
      if (idx === -1) return false;
      const leftOk = idx === 0 || !/[a-z0-9]/i.test(haystack[idx - 1]);
      const rightIdx = idx + phrase.length;
      const rightOk = rightIdx >= haystack.length || !/[a-z0-9]/i.test(haystack[rightIdx]);
      if (leftOk && rightOk) return true;
      start = idx + 1;
    }
  }

  const KW_STUDY_GENERAL = [
    'lecture', 'slides', 'syllabus', 'homework', 'assignment', 'essay', 'thesis',
    'chapter', 'textbook', 'midterm', 'final exam', 'practice exam', 'study guide',
    'flashcard', 'flashcards', 'bibliography', 'abstract', 'citations', 'workbook',
    'problem set', 'worksheet', 'research paper', 'reading notes', 'summary',
    'glossary', 'rubric', 'quiz', 'coursework', 'outline', 'obsidian', 'notion',
    'anki', 'quizlet', 'canvas', 'gradescope', 'wikipedia', 'google scholar', 'docs.google',
  ];
  const KW_DIST_DEFAULT = [
    'instagram', 'reddit', 'tiktok', 'reels', 'youtube shorts', '#shorts',
    'twitch', 'netflix', 'hulu', 'disney+', 'crunchyroll', 'steam', 'beamng',
    'valorant', 'league of legends', 'minecraft', 'fortnite', 'elden ring',
    'gameplay', 'playthrough', 'matchmaking', 'leaderboard', 'memes',
    'funny moments', 'unboxing', 'tier list', 'live stream', 'add to cart', 'checkout',
  ];

  function countHits(textL, bank, cap) {
    let pts = 0;
    const hits = [];
    for (const kw of bank) {
      if (containsWholePhrase(textL, kw)) {
        pts += 1.25;
        if (hits.length < 4) hits.push(kw);
        if (pts >= cap) { pts = cap; break; }
      }
    }
    return [pts, hits];
  }

  try {
    navigator.mediaDevices?.setCaptureHandleConfig?.({handle:'unscroll-dashboard',permittedOrigins:[location.origin]})
  } catch {}
  const OWN_SITE='unscroll.study'
  const capturingThisTab=track=>track.getCaptureHandle?.()?.handle==='unscroll-dashboard'
  const wordsOf=text=>text.toLowerCase().match(/[a-z]{3,}/g)||[]
  let dashboardVocabulary=new Set(),dashboardVocabularyAt=0
  function currentDashboardVocabulary(){
    if(Date.now()-dashboardVocabularyAt<10000)return dashboardVocabulary
    const ownInterface=root.querySelector('.app').cloneNode(true)
    ownInterface.querySelectorAll('#whyPanel,#breakdownBody,#nowTitle,#nowSub,#tlHover,#previewFrame').forEach(el=>el.remove())
    const pageText=['header','.switchbar','#reset','#timer','#progressHub'].map(sel=>document.querySelector(sel)?.innerText||'').join(' ')
    dashboardVocabulary=new Set(wordsOf(ownInterface.textContent+' '+pageText))
    dashboardVocabularyAt=Date.now()
    return dashboardVocabulary
  }
  function withoutDashboardText(lines){
    const vocabulary=currentDashboardVocabulary()
    const kept=[]
    let dashboardLines=0
    for(const line of lines){
      const words=wordsOf(line)
      const ownWords=words.filter(word=>vocabulary.has(word)).length
      if(words.length&&ownWords>=words.length*0.7)dashboardLines++
      else kept.push(line)
    }
    return {text:kept.join('\n'),dashboardLines}
  }
  function dashboardFrame(){
    return {state:'neutral',category:'tracker_ui',categoryLabel:'This dashboard',label:'unscroll.study',app:'self',appName:'unscroll.study',kind:'self',
      summary:'Time on this dashboard counts as neutral.',signals:[{label:'Study dashboard',impact:0}],ocrPreview:''}
  }
  const markable=key=>/^(app|site):/.test(key||'')
  function appInfo(app){
    if(!app)return {app:'unknown',appName:'Unrecognized window',kind:'unknown',categoryLabel:'App not read'}
    return {app:app.key,appName:app.name,kind:app.kind,categoryLabel:app.kind==='site'?(app.browser?'Website · '+app.browser:'Website'):'App'}
  }
  function classifyFrame(ocrText, wordCount, visual, staticSecs, app, dashboardLines=0) {
    const auto=classifyContent(ocrText, wordCount, visual, staticSecs)
    if(auto.state==='idle')return {...auto,auto:'idle'}
    const onlyDashboardReadable=dashboardLines>0&&wordCount<12&&(!app||app.browserOnly)
    if(onlyDashboardReadable)return dashboardFrame()
    const who=appInfo(app)
    const found=app?[{label:`Detected ${app.name} from the ${app.via}`,impact:0}]:[]
    const mark=app&&appMarks[app.key]
    const name={studying:'Studying',neutral:'Neutral',distracted:'Distraction'}
    if(mark){
      const isRest=pomo.phase==='rest'&&pomo.running
      const state=isRest&&mark.state==='distracted'?'neutral':mark.state
      return {...auto,...who,auto:auto.state,state,label:who.appName,
        signals:[{label:`You marked ${who.appName} as ${name[mark.state]}`,impact:state==='studying'?5:state==='distracted'?-5:0},...found],
        summary:`You marked this as ${name[mark.state]}`+(state!==mark.state?' (break time counts as neutral)':'')}
    }
    const summary=app?`Not marked yet · ${auto.summary}`
      :settings.ocrEnabled?'Couldn’t read an app name. Keep the menu bar, title bar or address bar on screen.'
      :'Turn on screen text reading in Tracking settings to see app names.'
    return {...auto,...who,auto:auto.state,label:who.appName,signals:[...found,...auto.signals].slice(0,5),summary}
  }
  function classifyContent(ocrText, wordCount, visual, staticSecs) {
    const isRest = pomo.phase === 'rest' && pomo.running;
    if (staticSecs >= settings.idleTimeoutSecs) {
      return {
        state: 'idle',
        category: 'system_idle',
        categoryLabel: 'AFK',
        label: 'AFK (screen static)',
        signals: [{ label: `No screen change for ${fmtDur(staticSecs)}`, impact: 0 }],
        ocrPreview: '',
        summary: `No screen change for ${fmtDur(staticSecs)}`,
      };
    }

    const textL = (ocrText || '').toLowerCase();

    for (const r of rules) {
      if (r.pattern && containsWholePhrase(textL, r.pattern.toLowerCase())) {
        const effState = (isRest && r.state === 'distracted') ? 'neutral' : r.state;
        return {
          state: effState,
          category: effState === 'studying' ? 'notes_reading' : effState === 'distracted' ? 'social_gaming' : 'browser_other',
          categoryLabel: (isRest && r.state === 'distracted') ? 'Rest Break' : (effState === 'studying' ? 'Pinned Study' : 'Pinned Distraction'),
          label: r.pattern,
          signals: [{ label: (isRest && r.state === 'distracted') ? `Rest break — "${r.pattern}" neutral` : `Pinned rule: "${r.pattern}"`, impact: effState === 'studying' ? 5 : effState === 'distracted' ? -5 : 0 }],
          ocrPreview: (ocrText || '').replace(/\s+/g, ' ').trim().slice(0, 180),
          summary: `Pinned rule: "${r.pattern}"`,
        };
      }
    }

    let study = 0, dist = 0;
    const signals = [];

    for (const kw of (settings.studyKeywords || [])) {
      const k = kw.trim().toLowerCase();
      if (k.length >= 2 && containsWholePhrase(textL, k)) {
        study += 2.4;
        signals.push({ label: `Your study topic: ${kw.trim()}`, impact: 2.4 });
        break;
      }
    }

    const [nPts, nHits] = countHits(textL, KW_STUDY_GENERAL, 3.8);
    if (nPts > 0) {
      study += nPts;
      signals.push({ label: `Study & reading cues: ${nHits.join(', ')}`, impact: nPts });
    }

    const [dPts, dHits] = countHits(textL, KW_DIST_DEFAULT, 4.8);
    if (dPts > 0) {
      dist += dPts;
      signals.push({ label: `Default distraction: ${dHits.join(', ')}`, impact: -dPts });
    }

    if (visual.highSatRatio >= 0.28 && visual.centerMotion >= 0.14 && wordCount < 35) {
      const pen = visual.highSatRatio >= 0.44 ? 2.8 : 1.9;
      dist += pen;
      signals.push({ label: `High-motion vivid media (${Math.round(visual.highSatRatio * 100)}% sat)`, impact: -pen });
    } else if (wordCount >= 40 && visual.bimodalContrast >= 0.52 && visual.highSatRatio < 0.16 && study >= 1.0 && dist < 1.0) {
      study += 0.7;
      signals.push({ label: `Clean reading layout (${wordCount} words)`, impact: 0.7 });
    }

    let state = 'neutral';
    if (dist >= 1.5 && dist >= study * 0.85) state = 'distracted';
    else if (study - dist >= 1.1) state = 'studying';
    else if (dist - study >= 1.1) state = 'distracted';

    let restNeutral = false;
    if (isRest && state === 'distracted') {
      state = 'neutral';
      restNeutral = true;
      signals.unshift({ label: 'Pomodoro break — distractions count as neutral', impact: 0 });
    }

    const category = state === 'studying' ? 'notes_reading' : state === 'distracted' ? 'social_gaming' : 'browser_other';
    const categoryLabel = restNeutral ? 'Rest Break'
      : state === 'studying' ? 'Notes & Reading'
      : state === 'distracted' ? 'Social & Gaming'
      : 'General';

    return {
      state,
      category,
      categoryLabel,
      label: restNeutral ? 'Rest Break' : (dHits[0] || nHits[0] || categoryLabel),
      signals: signals.slice(0, 5),
      ocrPreview: (ocrText || '').replace(/\s+/g, ' ').trim().slice(0, 180),
      summary: signals[0] ? signals[0].label : 'Mark Studying or Distraction below to pin',
    };
  }

  const THUMB_W = 64, THUMB_H = 36;
  let prevThumb = null;

  function analyzeCanvasFrame(ctx, w, h) {
    const img = ctx.getImageData(0, 0, w, h).data;
    const thumb = new Uint8Array(THUMB_W * THUMB_H);
    for (let ty = 0; ty < THUMB_H; ty++) {
      const sy = Math.floor((ty * h) / THUMB_H);
      const row = sy * w * 4;
      for (let tx = 0; tx < THUMB_W; tx++) {
        const sx = Math.floor((tx * w) / THUMB_W);
        const i = row + sx * 4;
        thumb[ty * THUMB_W + tx] = (77 * img[i] + 150 * img[i + 1] + 29 * img[i + 2]) >> 8;
      }
    }

    let frameDelta = 1.0, centerMotion = 1.0;
    if (prevThumb) {
      let tot = 0, cCh = 0, cTot = 0;
      for (let y = 0; y < THUMB_H; y++) {
        for (let x = 0; x < THUMB_W; x++) {
          const idx = y * THUMB_W + x;
          const ch = Math.abs(thumb[idx] - prevThumb[idx]) > 14;
          if (ch) tot++;
          if (x >= 12 && x < 52 && y >= 7 && y < 29) {
            cTot++;
            if (ch) cCh++;
          }
        }
      }
      frameDelta = tot / (THUMB_W * THUMB_H);
      centerMotion = cCh / Math.max(1, cTot);
    }
    prevThumb = thumb;

    let n = 0, highSat = 0, dark = 0, light = 0, mid = 0;
    for (let y = 2; y < h; y += 3) {
      const row = y * w * 4;
      for (let x = 2; x < w; x += 3) {
        const i = row + x * 4;
        const r = img[i], g = img[i + 1], b = img[i + 2];
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        if (mx > 58 && (mx - mn) * 2 > mx) highSat++;
        const lum = (77 * r + 150 * g + 29 * b) >> 8;
        if (lum < 60) dark++;
        else if (lum > 200) light++;
        else mid++;
        n++;
      }
    }
    n = Math.max(1, n);
    const bimodalContrast = Math.min(1, ((dark + light) / n) * (1 - (mid / n) * 0.45));
    return { frameDelta, centerMotion, highSatRatio: highSat / n, bimodalContrast };
  }

  let tessWorker = null, tessLoading = false, ocrBusy = false;
  let cachedOcrText = '', cachedOcrWords = 0, lastOcrAt = 0;

  async function ensureTesseract() {
    if (tessWorker) return tessWorker;
    if (tessLoading) return null;
    tessLoading = true;
    try {
      if (!window.Tesseract) {
        await new Promise((res, rej) => {
          const s = document.createElement('script');
          s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
          s.onload = res;
          s.onerror = rej;
          document.head.appendChild(s);
        });
      }
      tessWorker = await window.Tesseract.createWorker('eng');
      toast('On-device OCR ready');
    } catch (_) {
      toast('OCR offline — using visual tracking');
    } finally {
      tessLoading = false;
    }
    return tessWorker;
  }

  function recordBlock(nowTs, dtSecs, cls) {
    if(dtSecs<=0)return
    const day = localDateStr(new Date((nowTs-1) * 1000));
    const midnight = Math.floor(new Date(day+'T00:00:00').getTime()/1000)
    if(nowTs-dtSecs<midnight){
      recordBlock(midnight,dtSecs-(nowTs-midnight),cls)
      dtSecs=nowTs-midnight
    }
    if (!allBlocks[day]) allBlocks[day] = [];
    const list = allBlocks[day];
    const last = list[list.length - 1];
    const rest = !!(pomo.phase === 'rest' && pomo.running);
    if (last && last.state === cls.state && last.category === cls.category && (last.app || '') === (cls.app || '') && (last.auto || '') === (cls.auto || '') && !!last.rest === rest && (nowTs - last.end_ts) <= 20) {
      last.end_ts = nowTs;
      last.duration_secs += dtSecs;
      if (cls.label) last.title = cls.label;
      if (cls.ocrPreview) last.ocr = cls.ocrPreview;
    } else {
      list.push({
        start_ts: nowTs - dtSecs,
        end_ts: nowTs,
        duration_secs: dtSecs,
        state: cls.state,
        category: cls.category,
        category_label: cls.categoryLabel,
        title: cls.label || cls.categoryLabel,
        ocr: cls.ocrPreview || '',
        ...(cls.app ? { app: cls.app, app_name: cls.appName, kind: cls.kind } : {}),
        ...(cls.auto ? { auto: cls.auto } : {}),
        ...(rest ? { rest: true } : {}),
      });
    }
    saveJson(STORE_BLOCKS, allBlocks);
  }

  function backfillAfk(idleStartTs, nowTs) {
    const day = localDateStr(new Date(nowTs * 1000));
    const list = allBlocks[day];
    if (!list || !list.length) return;
    const updated = [];
    for (const b of list) {
      if (b.state === 'idle' || b.end_ts <= idleStartTs || b.start_ts >= nowTs) {
        updated.push(b);
        continue;
      }
      if (b.start_ts < idleStartTs) {
        updated.push({ ...b, end_ts: idleStartTs, duration_secs: idleStartTs - b.start_ts });
        updated.push({
          start_ts: idleStartTs, end_ts: b.end_ts, duration_secs: b.end_ts - idleStartTs,
          state: 'idle', category: 'system_idle', category_label: 'AFK', title: 'AFK (screen static)', ocr: '',
        });
      } else {
        updated.push({ ...b, state: 'idle', category: 'system_idle', category_label: 'AFK', title: 'AFK (screen static)' });
      }
    }
    allBlocks[day] = updated;
    saveJson(STORE_BLOCKS, allBlocks);
  }

  function applyRuleRetroactively(rule) {
    const day = localDateStr();
    const list = allBlocks[day] || [];
    const pat = rule.pattern.toLowerCase();
    let count = 0;
    for (const b of list) {
      if (b.app && appMarks[b.app]) continue;
      const hay = `${b.title || ''} ${b.ocr || ''}`.toLowerCase();
      if (containsWholePhrase(hay, pat)) {
        b.state = b.rest && rule.state === 'distracted' ? 'neutral' : rule.state;
        if (b.auto) b.auto = b.state;
        count++;
      }
    }
    if (count > 0) saveJson(STORE_BLOCKS, allBlocks);
    return count;
  }

  const simplified=name=>name.toLowerCase().replace(/[^a-z0-9]/g,'')
  function editDistance(a,b){
    let previous=Array.from({length:b.length+1},(_,i)=>i)
    for(let i=1;i<=a.length;i++){
      const current=[i]
      for(let j=1;j<=b.length;j++)current[j]=Math.min(previous[j]+1,current[j-1]+1,previous[j-1]+(a[i-1]===b[j-1]?0:1))
      previous=current
    }
    return previous[b.length]
  }
  function looksLikeMisreadOf(misread,name,kind){
    const a=simplified(misread),b=simplified(name)
    if(!a||!b||a===b)return a===b
    if(editDistance(a,b)<=Math.floor(b.length/6))return true
    const cutOffTitle=kind==='app'&&a.length>=4&&a.length>=b.length*0.5&&b.includes(a)
    return cutOffTitle
  }
  function appTotals(){
    const totals={}
    for(const list of Object.values(allBlocks))for(const b of list){
      if(!markable(b.app))continue
      totals[b.app]??={key:b.app,name:b.app_name||b.title,kind:b.kind,secs:0}
      totals[b.app].secs+=b.duration_secs
    }
    for(const [key,mark] of Object.entries(appMarks)){
      totals[key]??={key,name:mark.name,kind:key.split(':')[0],secs:0}
      totals[key].marked=true
    }
    return Object.values(totals)
  }
  function knownAppFor(read){
    const candidates=appTotals().filter(app=>app.kind===read.kind&&(app.marked||app.secs>=20)&&looksLikeMisreadOf(read.name,app.name,read.kind))
    const best=candidates.sort((a,b)=>(b.marked-a.marked)||(b.secs-a.secs))[0]
    return best?{...read,key:best.key,name:best.name}:null
  }
  let pendingApp=null
  function settleApp(read,screenChangedALot){
    if(!read){
      pendingApp=null
      if(screenChangedALot||Date.now()-cachedAppAt>20000)cachedApp=null
      return
    }
    const known=knownAppFor(read)
    const confirmed=known||(pendingApp&&pendingApp.key===read.key?read:null)
    if(confirmed){
      if(!known)mergeMisreadApps()
      cachedApp=confirmed;cachedAppAt=Date.now();pendingApp=null
      return
    }
    pendingApp=read
    cachedApp=null
  }
  function mergeMisreadApps(){
    const totals=appTotals()
    const targetFor=small=>totals
      .filter(big=>big.key!==small.key&&big.kind===small.kind&&(big.marked||big.secs>=small.secs*3)&&looksLikeMisreadOf(small.name,big.name,small.kind))
      .sort((a,b)=>(b.marked-a.marked)||(b.secs-a.secs))[0]
    const moves={}
    for(const small of totals){
      if(small.marked||small.secs>=60)continue
      const big=targetFor(small)
      if(big)moves[small.key]=big
    }
    if(!Object.keys(moves).length)return
    for(const list of Object.values(allBlocks))for(const b of list){
      const big=moves[b.app]
      if(!big)continue
      b.app=big.key;b.app_name=big.name
      const mark=appMarks[big.key]
      if(mark&&b.state!=='idle')b.state=b.rest&&mark.state==='distracted'?'neutral':mark.state
    }
    saveJson(STORE_BLOCKS,allBlocks)
  }
  mergeMisreadApps()

  function markApp(key, name, state) {
    if (!markable(key)) return;
    const current = appMarks[key] && appMarks[key].state;
    if (current === state) state = null;
    if (state) appMarks[key] = { name, state };
    else delete appMarks[key];
    saveJson(STORE_APPS, appMarks);
    if (state) mergeMisreadApps();
    for (const list of Object.values(allBlocks)) {
      for (const b of list) {
        if (b.app !== key || b.state === 'idle') continue;
        b.state = state ? (b.rest && state === 'distracted' ? 'neutral' : state) : (b.auto || b.state);
      }
    }
    saveJson(STORE_BLOCKS, allBlocks);
    if (lastCls && lastCls.app === key) {
      lastCls = classifyFrame(cachedOcrText, cachedOcrWords, lastVisual, staticSecs, cachedApp, cachedDashboardLines);
      showFrame(lastCls);
    }
    renderDashboard();
    const label = { studying: 'Studying', neutral: 'Neutral', distracted: 'Distraction' }[state];
    toast(state ? `${name} → ${label}` : `${name} is detected automatically again`);
  }

  let mediaStream = null, tickWorker = null, lastSampleTs = 0, staticSecs = 0, afkBackfilled = false;
  let lastCls = null, lastVisual = { frameDelta: 1, centerMotion: 0, highSatRatio: 0, bimodalContrast: 0 };
  let cachedApp = null, cachedAppAt = 0, cachedDashboardLines = 0;
  const OCR_IDLE_INTERVAL = 15000;
  const stripCanvas = document.createElement('canvas');
  async function readTopStrip(video) {
    const h = Math.round(video.videoHeight * 0.13);
    const scale = Math.min(2.5, 5000 / video.videoWidth);
    stripCanvas.width = Math.round(video.videoWidth * scale);
    stripCanvas.height = Math.round(h * scale);
    const c = stripCanvas.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(video, 0, 0, video.videoWidth, h, 0, 0, stripCanvas.width, stripCanvas.height);
    const { data } = await tessWorker.recognize(stripCanvas);
    return (data.lines || []).map(l => ({ text: l.text, top: l.bbox.y0 }));
  }

  function createTickWorker(ms) {
    const code = `let t = setInterval(() => postMessage(Date.now()), ${ms}); onmessage = (e) => { if (e.data === 'stop') clearInterval(t); };`;
    return new Worker(URL.createObjectURL(new Blob([code], { type: 'application/javascript' })));
  }

  async function startScreenTracking() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      toast('Screen sharing requires Chrome, Edge, or Firefox over HTTPS');
      return;
    }
    try {
      mediaStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 1, max: 2 }, width: { ideal: 1920 }, displaySurface: 'monitor' },
        audio: false,
      });
    } catch (_) {
      toast('Screen share cancelled');
      return;
    }
    if(host.hidden){stopScreenTracking();return}
    const video = $('capVideo');
    video.srcObject = mediaStream;
    try{await video.play()}catch{stopScreenTracking();toast('Screen unavailable');return}
    if(!mediaStream)return
    mediaStream.getVideoTracks()[0].addEventListener('ended', stopScreenTracking);

    prevThumb = null; staticSecs = 0; afkBackfilled = false; lastSampleTs = Math.floor(Date.now() / 1000);
    $('trackBtn').classList.add('stop-btn');
    $('shareNote').hidden = true;
    $('trackBtn').innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg><span>Stop Screen Tracking</span>`;
    $('quickOverride').style.display = 'flex';
    $('previewCanvas').style.display = 'block';
    $('previewPlaceholder').style.display = 'none';
    toast('Screen analysis stays on this device');

    if (settings.ocrEnabled) ensureTesseract();
    tickWorker = createTickWorker(4000);
    tickWorker.onmessage = () => runScreenSample();
    runScreenSample();
  }

  function stopScreenTracking() {
    if (tickWorker) { tickWorker.postMessage('stop'); tickWorker.terminate(); tickWorker = null; }
    if (mediaStream) { mediaStream.getTracks().forEach(t => t.stop()); mediaStream = null; }
    $('capVideo').srcObject = null; cachedOcrText='';cachedOcrWords=0;lastCls=null;cachedApp=null;cachedAppAt=0;cachedDashboardLines=0;
    $('whyOcr').textContent='Screen sharing stopped.'
    $('whyReasons').replaceChildren()
    $('trackBtn').classList.remove('stop-btn');
    $('shareNote').hidden = false;
    $('trackBtn').innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg><span>Start Screen Tracking</span>`;
    $('quickOverride').style.display = 'none';
    $('previewCanvas').style.display = 'none';
    $('previewPlaceholder').style.display = 'block';
    $('statusChip').className = 'status-pill';
    $('statusText').textContent = 'Screen off';
    $('topicTag').textContent = 'On device';
    $('nowTitle').textContent = 'Study time';
    $('nowSub').textContent = 'Use the timer or share a screen. Text recognition saves short excerpts in this browser.';
    setAmbient(pomo.running ? (pomo.phase === 'rest' ? 'rest' : 'studying') : 'neutral');
    updateTabTitle()
  }

  async function runScreenSample() {
    if (!mediaStream) return;
    const video = $('capVideo');
    if (video.readyState < 2 || !video.videoWidth) return;

    const nowTs = Math.floor(Date.now() / 1000);
    const dt = Math.min(12, Math.max(0, nowTs - (lastSampleTs || nowTs - 4)));
    lastSampleTs = nowTs;

    const prevCanvas = $('previewCanvas');
    const pCtx = prevCanvas.getContext('2d', { willReadFrequently: true });
    const cropTop = Math.round(video.videoHeight * 0.045);
    pCtx.drawImage(video, 0, cropTop, video.videoWidth, video.videoHeight - cropTop, 0, 0, prevCanvas.width, prevCanvas.height);

    const visual = analyzeCanvasFrame(pCtx, prevCanvas.width, prevCanvas.height);

    const selfView=capturingThisTab(mediaStream.getVideoTracks()[0])
    if(selfView){
      cachedOcrText='';cachedOcrWords=0;lastOcrAt=0
    }
    if (!selfView && visual.frameDelta < 0.004) {
      staticSecs += dt;
      if (staticSecs >= settings.idleTimeoutSecs && !afkBackfilled) {
        backfillAfk(nowTs - staticSecs, nowTs);
        afkBackfilled = true;
      }
    } else {
      staticSecs = 0;
      afkBackfilled = false;
    }

    const shouldOcr = !selfView && settings.ocrEnabled && tessWorker && !ocrBusy && staticSecs < settings.idleTimeoutSecs
      && (visual.frameDelta >= 0.015 || (Date.now() - lastOcrAt) > OCR_IDLE_INTERVAL);
    if (shouldOcr) {
      ocrBusy = true;
      lastOcrAt = Date.now();
      const ocrCanvas = $('ocrCanvas');
      const scale = Math.min(1, 960 / video.videoWidth);
      ocrCanvas.width = Math.round(video.videoWidth * scale);
      ocrCanvas.height = Math.round((video.videoHeight - cropTop) * scale);
      ocrCanvas.getContext('2d').drawImage(video, 0, cropTop, video.videoWidth, video.videoHeight - cropTop, 0, 0, ocrCanvas.width, ocrCanvas.height);
      const source=mediaStream
      const screenChangedALot = visual.frameDelta > 0.2
      tessWorker.recognize(ocrCanvas).then(({ data }) => {
        if(!settings.ocrEnabled||mediaStream!==source||capturingThisTab(source.getVideoTracks()[0]))return
        const lines = data && data.lines ? data.lines.map(l => l.text) : ((data && data.text) || '').split('\n');
        const content = withoutDashboardText(lines);
        cachedOcrText = content.text;
        cachedDashboardLines = content.dashboardLines;
        cachedOcrWords = cachedOcrText.split(/\s+/).filter(Boolean).length;
        const readApp = () => readTopStrip(video).then(lines => {
          if (mediaStream !== source) return;
          const app = window.identifyApp ? window.identifyApp(lines, { ignoreSites: [OWN_SITE] }) : null;
          settleApp(app, screenChangedALot);
        });
        return readApp().then(() => pendingApp && mediaStream === source ? readApp() : null);
      }).catch(() => {}).finally(() => { ocrBusy = false; });
    }

    const cls = selfView ? dashboardFrame() : classifyFrame(cachedOcrText, cachedOcrWords, visual, staticSecs, settings.ocrEnabled ? cachedApp : null, cachedDashboardLines);
    lastCls = cls; lastVisual = visual;
    if(!(rest&&running)&&stage<0)recordBlock(nowTs,dt,cls);
    showFrame(cls);
    renderDashboard();
  }

  function showFrame(cls) {
    const markNow = markable(cls.app) && cls.state !== 'idle';
    $('quickOverride').style.display = markNow ? 'flex' : 'none';
    const mark = markNow && appMarks[cls.app] ? appMarks[cls.app].state : '';
    $('markStudyNow').className = mark === 'studying' ? 'study-active' : '';
    $('markNeutralNow').className = mark === 'neutral' ? 'active' : '';
    $('markDistNow').className = mark === 'distracted' ? 'dist-active' : '';

    const isRest = pomo.phase === 'rest' && pomo.running;
    $('statusChip').className = 'status-pill ' + (isRest ? 'rest' : cls.state);
    $('statusText').textContent = isRest ? 'Rest Break'
      : cls.state === 'studying' ? 'Studying'
      : cls.state === 'distracted' ? 'Distracted'
      : cls.state === 'idle' ? 'AFK' : 'Neutral';
    $('topicTag').textContent = cls.state === 'idle' ? 'AFK' : cls.categoryLabel;
    $('nowTitle').textContent = cls.state === 'idle' ? 'Away from keyboard' : cls.label;
    $('nowSub').textContent = cls.summary || 'Tracking locally on this device';

    $('whyReasons').innerHTML = cls.signals.map(s => {
      const c = s.impact > 0.1 ? 'pos' : s.impact < -0.1 ? 'neg' : '';
      const sign = s.impact > 0 ? `+${s.impact.toFixed(1)}` : s.impact < 0 ? s.impact.toFixed(1) : '0';
      return `<span class="sig-pill ${c}">${esc(s.label)} (${sign})</span>`;
    }).join('') || `<span class="sig-pill">No strong keywords yet — mark Studying or Distraction above</span>`;
    $('whyOcr').textContent = cls.ocrPreview
      ? `On-screen text: “${cls.ocrPreview}”`
      : (tessLoading ? 'Loading on-device WASM OCR...' : 'No readable on-screen text captured yet.');

    setAmbient(isRest ? 'rest' : cls.state);
  }

  let selectedDate = localDateStr();
  let activeTab = 'subjects';

  function appOf(b) {
    if (b.app) return { key: b.app, name: b.app_name || b.title, kind: b.kind || '' };
    if (b.category === 'notes_reading' && b.title === 'Pomodoro') return { key: 'timer', name: 'Pomodoro timer', kind: 'timer' };
    if (b.category === 'tracker_ui') return { key: 'self', name: 'unscroll.study', kind: 'self' };
    return { key: 'earlier', name: 'Earlier tracking', kind: 'earlier' };
  }

  function summarizeDay(dateStr) {
    const blocks = allBlocks[dateStr] || [];
    let study = 0, dist = 0, neutral = 0, idle = 0, streak = 0, bestStreak = 0;
    const topics = {};
    for (const b of blocks) {
      if (b.state === 'studying') {
        study += b.duration_secs;
        streak += b.duration_secs;
        if (streak > bestStreak) bestStreak = streak;
      } else if (b.state === 'distracted') {
        dist += b.duration_secs;
        streak = 0;
      } else if (b.state === 'idle') {
        idle += b.duration_secs;
        streak = 0;
      } else {
        neutral += b.duration_secs;
      }
      if (b.state !== 'idle') {
        const a = appOf(b);
        if (!topics[a.key]) topics[a.key] = { ...a, secs: 0, studying: 0, neutral: 0, distracted: 0, browser: '' };
        const t = topics[a.key];
        t.secs += b.duration_secs;
        t[b.state] = (t[b.state] || 0) + b.duration_secs;
        if (b.category_label && b.category_label.startsWith('Website · ')) t.browser = b.category_label.slice(10);
      }
    }
    const denom = study + dist;
    const focusScore = denom > 0 ? Math.round((study / denom) * 100) : 100;
    return {
      blocks, study, dist, neutral, idle,
      streak: dateStr === localDateStr() ? streak : bestStreak,
      focusScore,
      topics: Object.values(topics).sort((a, b) => b.secs - a.secs),
    };
  }

  let others=[]
  function renderActivityRing(d,hasRemote){
    const seconds=[d.study,d.dist,d.neutral,d.idle]
    const colors=['var(--mint)','var(--coral)','#96aac7','var(--amber)']
    const ids=['shareStudy','shareDist','shareNeutral','shareIdle']
    const total=seconds.reduce((a,b)=>a+b,0)
    const exact=seconds.map(s=>s*100/(total||1))
    const shares=exact.map(Math.floor)
    const order=[0,1,2,3].sort((a,b)=>(exact[b]-shares[b])-(exact[a]-shares[a]))
    const remainder=total?100-shares.reduce((a,b)=>a+b,0):0
    for(let i=0;i<remainder;i++)shares[order[i]]++
    let end=0
    const stops=seconds.map((s,i)=>{
      const start=end
      end+=exact[i]
      const item=$(ids[i])
      item.textContent=total?shares[i]+'%':'—'
      item.parentElement.title=fmtDur(s)
      return colors[i]+' '+start+'% '+end+'%'
    })
    $('activityArc').style.background=total?'conic-gradient('+stops.join(',')+')':''
    const label=fmtDur(d.study)
    $('ringTime').textContent=label
    $('ringTime').classList.toggle('long-time',label.length>6)
    $('ringCaption').textContent=hasRemote?'Studied here':'Studied'
    return shares.map(value=>total?value+'%':'—')
  }
  function renderDashboard() {
    updateTabTitle()
    const today = localDateStr();
    $('dateLabel').textContent = selectedDate === today ? 'Today' : selectedDate;
    const d = summarizeDay(selectedDate);
    const localStudy=d.study,localDist=d.dist
    const synced=others.filter(x=>x.date===selectedDate)
    const shares=renderActivityRing(d,synced.length>0)
    for(const x of synced){d.study+=x.study;d.dist+=x.dist}
    d.focusScore=Math.round(100*d.study/(d.study+d.dist||1))

    const goalSecs = Math.max(60, (settings.dailyGoalMins || 180) * 60);
    const pct = Math.min(1, d.study / goalSecs);
    $('ringGoal').textContent = synced.length ? `All devices · ${fmtDur(d.study)} of ${fmtDur(goalSecs)}` : `Daily goal · ${fmtDur(goalSecs)}`;
    $('goalPct').textContent = `${Math.round(pct * 100)}%`;
    $('goalFill').style.width = `${(pct * 100).toFixed(1)}%`;

    $('kpiFocus').textContent = !(d.study+d.dist)?'—': `${d.focusScore}%`;
    $('kpiFocus').className = `stat-val num ${d.focusScore >= 70 ? 'mint' : 'coral'}`;
    $('kpiDistract').textContent = fmtDur(d.dist);
    $('kpiStreak').textContent = fmtDur(d.streak);

    d.study=localStudy;d.dist=localDist
    const track = $('tlTrack');
    let sleepSecs = 0;
    if (d.blocks.length === 0) {
      track.innerHTML = '';
      $('tlStart').textContent = '—'; $('tlQ1').textContent = ''; $('tlMid').textContent = ''; $('tlQ3').textContent = ''; $('tlEnd').textContent = '—';
      $('tlHover').textContent = 'Start screen tracking or a Focus Pomodoro to build today’s timeline';
    } else {
      const tMin = d.blocks[0].start_ts;
      const tMax = Math.max(tMin + 1, d.blocks[d.blocks.length - 1].end_ts);
      const span = tMax - tMin;
      const segs = [];
      for (let i = 0; i < d.blocks.length; i++) {
        const b = d.blocks[i];
        if (i > 0) {
          const gap = b.start_ts - d.blocks[i - 1].end_ts;
          if (gap >= 45) {
            sleepSecs += gap;
            segs.push({ start_ts: d.blocks[i - 1].end_ts, end_ts: b.start_ts, duration_secs: gap, state: 'gap', label: 'Paused / Closed' });
          }
        }
        segs.push({ start_ts: b.start_ts, end_ts: b.end_ts, duration_secs: b.duration_secs, state: b.state, label: b.title || b.category_label });
      }
      track.innerHTML = segs.map((s, i) => {
        const left = ((s.start_ts - tMin) / span) * 100;
        const width = ((s.end_ts - s.start_ts) / span) * 100;
        return `<div class="tl-seg ${s.state}" style="left:${left.toFixed(4)}%; width:${width.toFixed(4)}%" data-i="${i}"></div>`;
      }).join('');
      track.querySelectorAll('.tl-seg').forEach(el => {
        el.addEventListener('mouseenter', () => {
          const s = segs[Number(el.dataset.i)];
          $('tlHover').textContent = `${fmtClock(s.start_ts)} – ${fmtClock(s.end_ts)} · ${s.label} (${fmtDur(s.duration_secs)})`;
        });
      });
      $('tlStart').textContent = fmtClock(tMin);
      $('tlEnd').textContent = fmtClock(tMax);
      if (span >= 3600) {
        $('tlQ1').textContent = fmtClock(Math.round(tMin + span * 0.25));
        $('tlMid').textContent = fmtClock(Math.round(tMin + span * 0.5));
        $('tlQ3').textContent = fmtClock(Math.round(tMin + span * 0.75));
      } else {
        $('tlQ1').textContent = '';
        $('tlMid').textContent = span >= 1200 ? fmtClock(Math.round(tMin + span * 0.5)) : '';
        $('tlQ3').textContent = '';
      }
      $('tlHover').textContent = 'Hover any segment or gap to inspect';
    }

    $('tlLegend').innerHTML = `
      <span class="leg-item"><span class="leg-dot s"></span> Studying ${shares[0]}</span>
      <span class="leg-item"><span class="leg-dot d"></span> Distracted ${shares[1]}</span>
      <span class="leg-item"><span class="leg-dot n"></span> Neutral ${shares[2]}</span>
      <span class="leg-item"><span class="leg-dot a"></span> Idle ${shares[3]}</span>
      ${sleepSecs >= 60 ? `<span class="leg-item"><span class="leg-dot g"></span> Paused / Closed ${fmtDur(sleepSecs)}</span>` : ''}
    `;

    const body = $('breakdownBody');
    if (activeTab === 'subjects') {
      if (!d.topics.length) {
        body.innerHTML = `<div class="empty">Apps and websites appear here once you share your screen or run a Pomodoro.</div>`;
      } else {
        const mx = Math.max(...d.topics.map(t => t.secs), 1);
        const sub = { site: 'Website', app: 'App', timer: 'Timer only, no screen shared', self: 'This dashboard · always neutral',
          unknown: 'Couldn’t read the menu bar, title bar or address bar', earlier: 'Tracked before app names were added' };
        body.innerHTML = `<div class="app-list">${d.topics.map(t => {
          const w = Math.max(3, (t.secs / mx) * 100);
          const part = k => ((t[k] || 0) / t.secs * w).toFixed(2);
          const mark = appMarks[t.key] && appMarks[t.key].state;
          const kind = t.kind === 'site' && t.browser ? `Website · ${t.browser}` : (sub[t.kind] || 'App');
          const btn = (state, text, cls) => `<button data-mark="${state}" class="${mark === state ? cls : ''}" aria-pressed="${mark === state}">${text}</button>`;
          return `
            <div class="app-row">
              <div class="app-left">
                <div class="app-name-row">
                  <span class="app-title"><span>${esc(t.name)}</span></span>
                  <span class="app-dur num">${fmtDur(t.secs)}</span>
                </div>
                <div class="app-meta"><span class="app-kind">${esc(kind)}${markable(t.key) && !mark ? ' · not marked' : ''}</span>
                  ${markable(t.key) ? `<div class="seg compact mark-seg" data-key="${esc(t.key)}" data-name="${esc(t.name)}" role="group" aria-label="Mark ${esc(t.name)}">
                    ${btn('studying', 'Studying', 'study-active')}${btn('neutral', 'Neutral', 'active')}${btn('distracted', 'Distraction', 'dist-active')}
                  </div>` : ''}</div>
                <div class="bar-bg stack"><div class="bar-val" style="width:${part('studying')}%;background:var(--mint)"></div><div class="bar-val" style="width:${part('neutral')}%;background:#96aac7"></div><div class="bar-val" style="width:${part('distracted')}%;background:var(--coral)"></div></div>
              </div>
            </div>`;
        }).join('')}</div>`;
        body.querySelectorAll('.mark-seg button').forEach(b => {
          b.addEventListener('click', () => { const g = b.parentElement; markApp(g.dataset.key, g.dataset.name, b.dataset.mark); });
        });
      }
    } else {
      const days = [];
      let wStudy = 0, wDist = 0;
      for (let off = 6; off >= 0; off--) {
        const ds = shiftDate(today, -off);
        const s = summarizeDay(ds);
        wStudy += s.study; wDist += s.dist;
        const [y, m, da] = ds.split('-').map(Number);
        const lbl = new Date(y, m - 1, da).toLocaleDateString([], { weekday: 'short' });
        days.push({ ds, lbl, study: s.study, dist: s.dist });
      }
      const maxS = Math.max(1800, ...days.map(x => Math.max(x.study, x.dist)));
      const avgF = (wStudy + wDist) > 0 ? Math.round((wStudy / (wStudy + wDist)) * 100) : 100;
      body.innerHTML = `
        <div class="eyebrow num"><b style="color:#fff">${fmtDur(wStudy)}</b> studied this week · <b style="color:#fff">${avgF}%</b> average focus</div>
        <div class="week-grid">
          ${days.map(x => {
            const sh = Math.max(5, Math.round((x.study / maxS) * 108));
            const dh = x.dist > 0 ? Math.max(5, Math.round((x.dist / maxS) * 108)) : 0;
            return `<div class="week-day ${x.ds === selectedDate ? 'selected' : ''}" data-ds="${x.ds}">
              <div class="week-bar-col">
                <div class="w-bar s" style="height:${sh}px"></div>
                ${dh ? `<div class="w-bar d" style="height:${dh}px"></div>` : ''}
              </div>
              <div class="w-day-lbl">${x.lbl}</div>
              <div class="w-day-val num">${fmtDur(x.study)}</div>
            </div>`;
          }).join('')}
        </div>`;
      body.querySelectorAll('.week-day').forEach(el => {
        el.addEventListener('click', () => { selectedDate = el.dataset.ds; renderDashboard(); });
      });
    }

  }

  let pendingGoalMins = settings.dailyGoalMins;

  function renderRulesChips() {
    const wrap = $('rulesChips');
    if (!rules.length) {
      wrap.innerHTML = `<span class="set-help" style="margin-top:2px;">No custom rules yet.</span>`;
      return;
    }
    wrap.innerHTML = rules.map((r, i) => `
      <span class="rule-chip ${r.state}">${esc(r.pattern)}<button data-del="${i}" aria-label="Remove">×</button></span>`).join('');
    wrap.querySelectorAll('button[data-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        rules.splice(Number(btn.dataset.del), 1);
        saveJson(STORE_RULES, rules);
        renderRulesChips();
        toast('Rule removed');
      });
    });
  }

  function addCustomRule(pattern, state) {
    const p = pattern.trim().toLowerCase();
    if (!p) return;
    rules = rules.filter(r => r.pattern.toLowerCase() !== p);
    rules.unshift({ pattern: p, state });
    saveJson(STORE_RULES, rules);
    const updated = applyRuleRetroactively({ pattern: p, state });
    renderRulesChips();
    renderDashboard();
    toast(`"${p}" → ${state === 'studying' ? 'Studying' : 'Distraction'}${updated ? ` (updated ${updated})` : ''}`);
  }

  function openSettings() {
    pendingGoalMins = settings.dailyGoalMins;
    $('goalPresets').querySelectorAll('.preset-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.mins) === pendingGoalMins));
    $('setStudyKw').value = (settings.studyKeywords || []).join(', ');
    $('setOcr').checked = !!settings.ocrEnabled;
    $('setIdle').value = String(settings.idleTimeoutSecs || 240);
    renderRulesChips();
    $('settingsBg').classList.add('open');
  }
  function closeSettings() { $('settingsBg').classList.remove('open'); }

  $('trackBtn').addEventListener('click', () => {
    if (mediaStream) stopScreenTracking();
    else startScreenTracking();
  });
  for (const [id, state] of [['markStudyNow', 'studying'], ['markNeutralNow', 'neutral'], ['markDistNow', 'distracted']])
    $(id).addEventListener('click', () => { if (lastCls && markable(lastCls.app)) markApp(lastCls.app, lastCls.appName, state); });

  $('whyToggle').addEventListener('click', () => {
    const open = $('whyPanel').classList.toggle('open');
    $('whyArrow').textContent = open ? '▾' : '▸';
  });

  $('prevDayBtn').addEventListener('click', () => { selectedDate = shiftDate(selectedDate, -1); renderDashboard(); });
  $('nextDayBtn').addEventListener('click', () => {
    const nxt = shiftDate(selectedDate, 1);
    if (nxt <= localDateStr()) { selectedDate = nxt; renderDashboard(); }
  });
  $('dateLabel').addEventListener('click', () => { selectedDate = localDateStr(); renderDashboard(); });

  $('breakdownTabs').querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      $('breakdownTabs').querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
      renderDashboard();
    });
  });

  $('settingsBtn').addEventListener('click', openSettings);
  $('goalBox').addEventListener('click', openSettings);
  $('closeSettingsBtn').addEventListener('click', closeSettings);
  $('settingsBg').addEventListener('click', (e) => { if (e.target === $('settingsBg')) closeSettings(); });
  $('goalPresets').querySelectorAll('.preset-btn').forEach(b => {
    b.addEventListener('click', () => {
      pendingGoalMins = Number(b.dataset.mins);
      $('goalPresets').querySelectorAll('.preset-btn').forEach(x => x.classList.toggle('active', x === b));
    });
  });
  $('addStudyRuleBtn').addEventListener('click', () => { addCustomRule($('ruleInput').value, 'studying'); $('ruleInput').value = ''; });
  $('addDistractRuleBtn').addEventListener('click', () => { addCustomRule($('ruleInput').value, 'distracted'); $('ruleInput').value = ''; });

  $('saveSettingsBtn').addEventListener('click', () => {
    settings.dailyGoalMins = pendingGoalMins;
    settings.ocrEnabled = $('setOcr').checked;
    if(!settings.ocrEnabled){cachedOcrText='';cachedOcrWords=0}
    else if(mediaStream)ensureTesseract()
    settings.idleTimeoutSecs = Number($('setIdle').value) || 240;
    settings.studyKeywords = $('setStudyKw').value.split(',').map(x => x.trim()).filter(Boolean);
    saveJson(STORE_SETTINGS, settings);
    closeSettings();
    renderDashboard();
    toast('Settings saved');
  });

  $('exportCsvBtn').addEventListener('click', () => {
    const blocks = allBlocks[selectedDate] || [];
    const rows = ['start_ts,end_ts,duration_secs,state,category,title'];
    for (const b of blocks) {
      rows.push(`${b.start_ts},${b.end_ts},${b.duration_secs},${b.state},${b.category},"${(b.title || '').replace(/"/g, '""')}"`);
    }
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `studypulse-web-${selectedDate}.csv`;
    a.click();
  });

  $('clearTodayBtn').addEventListener('click', () => {
    if(!confirm('Clear local activity for '+selectedDate+'? Synced totals from this device will also be cleared.'))return; allBlocks[selectedDate]=[];
    saveJson(STORE_BLOCKS, allBlocks);
    renderDashboard();
    closeSettings();
    toast(`Cleared ${selectedDate}`);
  });

  let last=0,until=0,lastDay=localDateStr()
  function accountTime(){
    const now=Math.floor(Date.now()/1000)
    if(last && !mediaStream){
      const end=Math.min(until,now)
      if(end>last){
        recordBlock(end,end-last,{state:'studying',category:'notes_reading',categoryLabel:'Focus session',label:'Pomodoro'})
        if(!host.hidden)renderDashboard()
      }
    }
    last=running&&!rest?now:0
    until=Math.floor(deadline/1000)
    if(lastDay!==localDateStr()){
      if(selectedDate===lastDay)selectedDate=localDateStr()
      lastDay=localDateStr()
      renderDashboard()
    }
  }
  setInterval(accountTime,1000)
  window.addEventListener('pagehide',accountTime)
  window.addEventListener('storage',e=>{
    if(e.key===STORE_BLOCKS){allBlocks=loadJson(STORE_BLOCKS,{});renderDashboard()}
    if(e.key==='pulseOwner'&&e.newValue!==owner)location.reload()
  })
  $('resetLockBtn').onclick=()=>{
    if(running){toast('Pause your timer before starting a reset.');return}
    document.getElementById('resetChoice').showModal()
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSettings()})
  const available=!!navigator.mediaDevices?.getDisplayMedia
  if(!available){
    $('trackBtn').disabled=true;$('trackBtn').textContent='Screen sharing unavailable';$('shareHow').hidden=true
    $('nowSub').textContent='Use the timer to log study time here. Screen tracking needs a supported desktop browser.'
  }
  renderDashboard()
  return {
    day:localDateStr,shift:shiftDate,format:fmtDur,accountTime,
    title(){
      const today=localDateStr()
      const seconds=summarizeDay(today).study+others.reduce((s,x)=>s+(x.date===today?x.study:0),0)
      const status=mediaStream?({studying:'Studying',distracted:'Distracted',idle:'AFK'}[lastCls?.state]||'Neutral'):'Screen off'
      const duration=seconds>=3600?Math.floor(seconds/3600)+':'+fmtMMSS(seconds%3600):fmtMMSS(seconds)
      return status+' · '+duration
    },
    get owner(){return owner},
    get tracking(){return !!mediaStream},
    get busy(){return !!mediaStream||running||stage>=0},
    get settingsOpen(){return $('settingsBg').classList.contains('open')},
    stop(){if(mediaStream)stopScreenTracking()},
    shared(rows,signedIn){
      others=rows
      root.querySelector('.pulseTitle small').textContent=signedIn?'All devices':'On this device'
      renderDashboard()
    },
    refresh:renderDashboard,
    totals(){
      return Object.keys(allBlocks).map(date=>{
        const {study,dist}=summarizeDay(date)
        return {date,study,dist}
      })
    },
    switchOwner(uid,importLocal=false){
      if(uid===owner)return
      others=[]
      const nextKey='pulse.blocks.'+uid
      if(importLocal&&owner==='local'){
        localStorage.setItem(nextKey,JSON.stringify(allBlocks))
        localStorage.removeItem(STORE_BLOCKS)
      }
      owner=uid
      localStorage.setItem('pulseOwner',uid)
      STORE_BLOCKS=nextKey
      allBlocks=loadJson(STORE_BLOCKS,{})
      mergeMisreadApps()
      selectedDate=localDateStr()
      document.getElementById('task').value=''
      renderDashboard()
    }
  }
})()
