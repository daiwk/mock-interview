'use strict'
const $=s=>document.querySelector(s)
const paths={
  search:'M17 17l5 5 M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  prefs:'M4 7h7m4 0h5M4 17h3m4 0h9M15 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  go:'M5 12h14m-6-6 6 6-6 6',next:'M9 6l6 6-6 6',back:'M15 6l-6 6 6 6',up:'M6 18 18 6M7 6h11v11',
  book:'M12 20Q7 17 2 19V5q5-2 10 1 5-3 10-1v14q-5-2-10 1V6',
  list:'M4 6l1 1 3-3M11 6h9M4 13l1 1 3-3m3 2h9M4 19l1 1 3-3m3 2h9',
  play:'M7 4 20 12 7 20Z',mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1M12 19v3',
  repeat:'M20 10a8 8 0 0 0-14-4L3 9M3 4v5h5m-4 5a8 8 0 0 0 14 4l3-3m0 5v-5h-5',
  check:'M5 12l4 4 10-10',close:'M6 6l12 12M6 18 18 6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  flag:'M5 21V4q3-2 7 0t7 0v9q-3 2-7 0t-7 0',code:'M7 6l-6 6 6 6m10 0 6-6-6-6M14 4l-4 16',
  star:'M6 3h12v18l-6-4-6 4z',bolt:'M14 2 4 14h7l-1 8 10-12h-7z',date:'M3 6h18v15H3zM3 11h18M7 3v5m10-5v5'
}
const icon=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
$('#glass').innerHTML=icon('search')
$('#prefs').innerHTML=icon('prefs',21)
const pad=n=>String(n).padStart(2,'0')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const makeLink=(title,url)=>`<a class="ref" href="${esc(url)}" target="_blank" rel="noreferrer">${esc(title)} ${icon('up',14)}</a>`
const main=$('#main'), modal=$('#modal'), levels=['','讲清原理','推导与实作','诊断与取舍']
const chapters={},bank={},all=[]
tracks.forEach(t=>t.chapters.forEach(c=>{
 c.track=t.title;c.group=t.id;chapters[c.id]=c
 c.questions.forEach((q,i)=>{q.id=c.id+'.'+(i+1);q.ch=c.id;bank[q.id]=q;all.push(q.id)})
}))
const key='mock-interview.v1'
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date())
const dayMs=86400000
const defaultTarget=new Date(Date.parse(today())+72*dayMs).toISOString().slice(0,10)
const validTarget=value=>typeof value==='string' && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)
 && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value
const empty=()=>({tasks:{},marks:{},notes:{},stars:{}})
let state={...empty(),target:defaultTarget,start:null},storage=true
function parseBackup(raw){
 const src=JSON.parse(raw),dst=empty()
 for(const [name,obj] of Object.entries(dst)){
  if(!src[name]||typeof src[name]!=='object'||Array.isArray(src[name]))throw Error('format')
  for(const [id,v] of Object.entries(src[name])){
   if(name==='tasks'? !/^([0-9]|10)-[0-3]$/.test(id):!Object.hasOwn(bank,id))continue
   if(name==='notes'?typeof v==='string':name==='marks'?['again','pass'].includes(v):typeof v==='boolean')obj[id]=v
  }
 }
 const target=validTarget(src.target)?src.target:defaultTarget
 return {...dst,target,start:validTarget(src.start)&&src.start<=target?src.start:null}
}
try{let raw=localStorage.getItem(key);if(raw)state=parseBackup(raw)}catch{storage=false}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));storage=true}catch{storage=false}
 $('#saving').textContent=storage?'进度保存在本机 · 备份':'未能保存 · 请导出进度'
}
if(!storage)$('#saving').textContent='未能读取进度 · 检查浏览器存储'
function schedule(){
 const start=Date.parse(state.start)
 const days=Math.max(1,(Date.parse(state.target)-start)/dayMs+1)
 const date=offset=>new Date(start+offset*dayMs).toISOString().slice(0,10)
 const boundary=i=>Math.ceil(days*i/weeks.length)
 const format=d=>d.slice(days>365?0:5).replaceAll('-','.')
 for(const w of weeks){
  // Short plans may share a day across several stages.
  const first=days<weeks.length?Math.floor(days*w.i/weeks.length):boundary(w.i)
  w.startDate=date(first)
  w.endDate=date(Math.max(first,boundary(w.i+1)-1))
  w.start=format(w.startDate)
  w.end=format(w.endDate)
 }
 $('#period').textContent=state.start.replaceAll('-','.')+' — '+state.target.replaceAll('-','.')
}
if(!state.start){state.start=today();if(storage)save()}
schedule()
const current=()=>weeks.find(w=>w.endDate>=today())||weeks.at(-1)
const done=w=>w.tasks.filter((_,j)=>state.tasks[w.i+'-'+j]).length
const marked=(flag='pass')=>all.filter(id=>state.marks[id]===flag)
const filters={group:'',level:'',status:'',text:''}
let quiz=null,timer=null
function route(){
 clearInterval(timer)
 if(modal.open)modal.close()
 const [page,id,extra]=(location.hash.slice(1)||'home').split('/')
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+({chapter:'map',updates:'map',round:'practice',lab:'map'}[page]||page)))
 if(page==='updates')updates(id)
 else if(page==='map')mapPage(id)
 else if(page==='chapter'&&Object.hasOwn(chapters,id))read(chapters[id],extra)
 else if(page==='roles')rolePage(Number(id)||0)
 else if(page==='practice')practice(id)
 else if(page==='round')startRound(id,extra)
 else if(page==='lab')labs()
 else home(weeks[Number(id)]||current())
 document.title=(main.querySelector('h1')?.textContent||'学习计划')+' · 大模型面试手册'
 window.scrollTo(0,0)
 if(page==='chapter'&&extra)document.getElementById('q'+extra)?.scrollIntoView({block:'start'})
}
function go(h){if(location.hash==='#'+h)route();else location.hash=h}
const btn=(action,label,cls='link')=>`<button class="${cls}" data-do="${action}">${label}</button>`
const goChapter=id=>`<a href="#chapter/${id}" class="chip">${chapters[id].title}${icon('next',13)}</a>`
const heading=(small,title,lead)=>`<div class="heading"><span class="eyebrow">${small}</span><h1>${title}</h1><p>${lead}</p></div>`
// A sampled loss surface. Rendering back to front hides far edges behind near ridges.
function terrain(){
 function point(u,v){
  const hill=(x,y,scale)=>Math.exp(-scale*((u-x)**2+(v-y)**2))
  const z=118*hill(.62,.29,18)+62*hill(.16,.48,22)+81*hill(1,.89,14)-35*hill(.54,.78,17)+14*Math.sin(7*u+4*v)
  return [(114+u*465-v*150).toFixed(1),(94+u*63+v*120-z).toFixed(1)]
 }
 let net=''
 for(let j=0;j<36;j++){
  let row=[],cross=''
  for(let i=0;i<=48;i++){
   let a=point(i/48,j/36),b=point(i/48,(j+1)/36)
   row.push(a);cross+='M'+a+'L'+b
  }
  for(let i=48;i>=0;i--)row.push(point(i/48,(j+1)/36))
  net+=`<polygon points="${row.join(' ')}" fill="url(#sky)"/><path d="${cross}M${row.slice(0,49).join('L')}" fill="none" stroke="#387af7" stroke-width=".78"/>`
 }
 const pts=[[.62,.29],[.6,.39],[.65,.43],[.58,.52],[.62,.61],[.54,.66],[.55,.76]]
 return `<svg class="terrain" viewBox="0 0 560 300" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
 <defs><linearGradient id="sky" x2="0" y2="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(1,285)"><stop stop-color="#75abff"/><stop offset=".6" stop-color="#c9e0ff"/><stop offset="1" stop-color="#ecf5ff"/></linearGradient>
 <linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".32" stop-color="white"/><stop offset=".87" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
 <mask id="haze"><rect width="560" height="300" fill="url(#fade)"/></mask></defs>
 <g mask="url(#haze)">${net}</g>
 <polyline points="${pts.map(p=>point(...p)).join(' ')}" fill="none" stroke="#ff723e" stroke-width="3.5" stroke-linejoin="round"/>
 ${pts.map((p,i)=>{let [x,y]=point(...p);return `<circle cx="${x}" cy="${y}" r="${i===6?7:4.3}" stroke="white" stroke-width="2" fill="#fa632f"/>`}).join('')}
 </svg>`
}
let graphic,hot=0,shown
function home(w){
 shown=w;hot=0
 const count=done(w),thisWeek=w.i===current().i
 const delta=Math.ceil((Date.parse(state.target)-Date.parse(today()))/dayMs)
 main.innerHTML=`
 <div class="scope"><h1>学习计划</h1><span class="subtle">${icon('flag',17)}目标 <button class="link target" data-do="target" aria-label="修改拿到 Offer 的目标日期">${state.target.replaceAll('-','.')} 修改</button> 前拿到 Offer <i></i>${delta>=0?'还剩 <b>'+delta+'</b> 天':'计划已结束'}</span></div>
 <section class="hero">
  ${graphic??=terrain()}
  <div class="heroBody">
   <div class="meta"><b>第 ${pad(w.i+1)} 阶段</b><span>${w.startDate===w.endDate?w.start:w.start+' — '+w.end}</span><i></i><span>${icon('clock',15)} ${w.hours} 小时</span></div>
   <h2>${w.title}</h2><p>${w.desc}</p>
   <div class="actions"><a class="primary" href="#round/week/${w.i}">${icon('play',15)} 开始精选练习</a><a class="link" href="#chapter/${shown.qs[0].split('.')[0]}">查看精选专题 ${icon('go',16)}</a>${learningIndex()}</div>
  </div>
 </section>
 <div class="weeks" aria-label="切换学习阶段">${weeks.map(x=>`<a href="#home/${x.i}" title="${x.start} 至 ${x.end}" class="${w===x?'picked':''}" ${x===w?'aria-current="step"':''}><span>S${pad(x.i+1)}${done(x)===4?icon('check',13):x===current()?'<em></em>':''}</span>${x.tag}</a>`).join('')}</div>
 ${updateNotice()}
 <div class="homegrid">
  <section class="panel tasks"><div class="row"><h2>${icon('list',22)}${thisWeek?'当前阶段':'本阶段'}任务</h2><div class="progress"><span><b id="count">${count}</b> / 4</span><progress value="${count}" max="4"></progress></div></div>
   ${w.tasks.map(([name,note,link,h],i)=>{
    const id=w.i+'-'+i
    return `<div class="task"><input type="checkbox" aria-label="完成${name}" data-task="${id}" ${state.tasks[id]?'checked':''}><a href="#${chapters[link]?'chapter/'+link:link==='review'?'practice/review':link}"><div><h3>${name}</h3><p>${note}</p></div><span>${h} h</span>${icon('next',16)}</a></div>`
   }).join('')}
  </section>
  <section class="panel warm"><div class="row"><h2>${icon('mic',21)}面试热身</h2>${btn('swap',icon('repeat',16)+'换一题','quiet')}</div><div id="hot"></div></section>
 </div>
 <div class="panel fullweek"><div class="row"><h2>${icon('book',21)}${syllabus[w.i].length?'本阶段面试专题':'集中复习'}</h2>${syllabus[w.i].length?`<a class="link" href="#round/full/${w.i}">练全部 ${fullWeek(w.i).length} 题 ${icon('go',16)}</a>`:'<a class="link" href="#practice/review">重看待复习题 →</a>'}</div>
 <div class="chips">${syllabus[w.i].length?syllabus[w.i].map(goChapter).join(''):'本阶段不加新专题。按在面岗位重做薄弱题，重点看上次没答出的追问。'}</div>
 <div class="sources weekly-reading"><strong>配套讲义</strong>${(syllabus[w.i].length?syllabus[w.i]:[...new Set(w.qs.map(id=>bank[id].ch))]).map(id=>makeLink(...window.reading[id][0])).join('')}</div>
 <p class="hint">精选练习含跨专题复习。建议按可用时间安排错题复习。</p></div>
 <div class="tail">${thisWeek?'<span>学习投入可按面试进度调整。任务勾选与答题自评独立记录。</span>':'<a class="link" href="#home">回到当前阶段</a>'}<a href="#lab" class="link">${icon('code')} 白板题与实验 ${icon('go',16)}</a></div>`
 const wrap=$('.weeks')
 wrap.scrollLeft=$('.picked').offsetLeft-(wrap.clientWidth-$('.picked').clientWidth)/2
 warmup()
}
function warmup(){
 const q=bank[shown.qs[hot]]
 $('#hot').innerHTML=`<div class="subtags">${tags(q)}</div><h3>${q.q}</h3><div class="hint">先用 90 秒口述，再核对证据和结论。</div><div class="warmfoot"><a href="#round/one/${q.id}" class="link">作答与解析 ${icon('go',16)}</a><span>${pad(hot+1)} / ${pad(shown.qs.length)}</span></div>`
}
function tags(q){return `<span class="tag t${q.level}">L${q.level} · ${levels[q.level]}</span><span>${chapters[q.ch].track}</span>`}
const learningURL='https://www.daiwk.net/7.learning'
const learningIndex=()=>makeLink('知识讲义目录',learningURL)
const learningLinks=id=>window.reading[id].map(([name,url])=>makeLink(name,url)).join('')
const topicProgress=c=>c.questions.filter(q=>state.marks[q.id]==='pass').length
const topicLevels=c=>levels.slice(1).map((label,i)=>{
 const total=c.questions.filter(q=>q.level===i+1).length
 return total?`<span class="tag t${i+1}">L${i+1} · ${label} ${total}</span>`:''
}).join('')
function samplePool(level,group){
 return all.filter(k=>bank[k].level===level&&(!group||chapters[bank[k].ch].group===group))
}
const latestBatch=window.interviewUpdates.at(-1)
const practiceURL='https://daiwk.github.io/collections/learning/llm-interview/practice/interview.html'
function updateNotice(){
 const {date,questions}=latestBatch
 const remaining=questions.filter(q=>state.marks[q.id]!=='pass').length
 return `<div class="newset">
 <a href="#updates" class="new-head">${icon('bolt',17)}<strong>${date.slice(5).replace('-','.')} 新题 · ${questions.length} 道</strong><span>${remaining?'待练 '+remaining+' 道':'本期已掌握'}</span></a>
 <a class="link" href="#updates">查看新题 ${icon('go',15)}</a></div>`
}
function jobPreview(job){
 return `<span>${esc(job.topics)}</span>
 <div>${makeLink('Learning 岗位题',practiceURL+'#'+job.id)}<a class="link" href="#round/job/${job.id}">${icon('play',12)} 盲答 ${job.qs.length} 题</a></div>`
}
function jobPicker(id){
 const job=window.jobRounds.find(j=>j.id===id)||window.jobRounds[0]
 return `<section class="panel job-pick"><div><label for="job">社招专项</label>
 <select id="job">${window.jobRounds.map(j=>`<option value="${j.id}" ${j===job?'selected':''}>${esc(j.name)}</option>`).join('')}</select></div>
 <div id="job-preview">${jobPreview(job)}</div></section>`
}
function updates(date){
 const batch=window.interviewUpdates.find(b=>b.date===date)||latestBatch
 const remaining=batch.questions.filter(q=>state.marks[q.id]!=='pass')
 main.innerHTML=heading('面试专题　/　'+batch.date,'本期新题',batch.title+'。共 '+batch.questions.length+' 道模拟题。点击题目先盲答，展开解析可回到对应的 Learning 专题。')+
 `<div class="batch-actions">
 ${window.interviewUpdates.length>1?`<select id="batch" aria-label="选择更新日期">${window.interviewUpdates.slice().reverse().map(b=>`<option ${b===batch?'selected':''}>${b.date}</option>`).join('')}</select>`:''}
 <a class="primary" href="#round/update/${batch.date}">${icon('play',14)} 全部盲答</a>
 ${remaining.length===batch.questions.length?'':remaining.length?`<a class="secondary" href="#round/remaining/${batch.date}">待练 ${remaining.length} 题</a>`:'<strong>本期已掌握</strong>'}
 <a class="link" href="#map">全部专题 ${icon('go',16)}</a></div>
 ${jobPicker()}
 <div class="update-groups">${tracks.map(t=>{
  const list=batch.questions.filter(q=>chapters[q.ch].group===t.id)
  if(!list.length)return ''
  const ids=list.map(q=>q.id)
  return `<section class="panel"><div class="row"><h2>${esc(t.title)} <small>${ids.length} 题</small></h2>
  <a class="link" href="#round/set/${ids.join(',')}">${icon('play',12)} 练本组</a></div>
  ${list.map(q=>`<div class="result">${starBtn(q.id)}
   <a href="#round/recent/${q.id}"><div><span class="subtle">${q.id.toUpperCase()}　·　L${q.level}　·　${esc(chapters[q.ch].title)}　${{again:'待复习',pass:'已掌握'}[state.marks[q.id]]||''}</span><h3>${esc(q.q)}</h3></div>${icon('next',17)}</a></div>`).join('')}
  </section>`
 }).join('')}</div>`
}
document.addEventListener('change',event=>{
 if(event.target.id==='job'){
  const job=window.jobRounds.find(j=>j.id===event.target.value)
  $('#job-preview').innerHTML=jobPreview(job)
 }else if(event.target.id==='batch')go('updates/'+event.target.value)
})


function mapPage(group){
 const visible=tracks.some(t=>t.id===group)?tracks.filter(t=>t.id===group):tracks
 const focus=visible.length===1?visible[0].id:''
 const quicksets=levels.slice(1).map((label,i)=>{
  const level=i+1,total=Math.min(samplePool(level,focus).length,5)
  if(!total)return ''
  return btn('sample:'+level+(focus?':'+focus:''),`<span class="tag t${level}">L${level}</span><span>${label}</span><span>抽 ${total} 题</span>${icon('play',12)}`,'secondary')
 }).join('')
 main.innerHTML=heading('题库 / 专项练习','面试专题',`${Object.keys(chapters).length} 个专题，${all.length} 道主问，每题含一轮追问。选一个专题直接盲答，或按题型抽题。`)+`
 ${updateNotice()}
 <div class="studytools">
  <div class="quicksets">${quicksets}</div>
  <div class="sources"><a class="link" href="#lab">${icon('code')} 白板与实验</a>${learningIndex()}</div>
 </div>
 <details class="panel routebox"><summary>按目标岗位选择练习顺序</summary>
 ${roles.map(r=>`<div class="path"><strong>${r.name}</strong><div class="breadcrumbs">${r.path.map(id=>`<a href="#chapter/${id}">${chapters[id].title}</a>`).join(icon('go',14))}</div></div>`).join('')}</details>
 <div class="tabs topic-tabs"><a class="${visible.length>1?'selected':''}" href="#map">全部专题</a>${tracks.map(t=>`<a class="${t.id===group?'selected':''}" href="#map/${t.id}">${t.title}</a>`).join('')}</div>
 <div class="topiclist">${visible.map(t=>`<section class="panel">
 <div class="row"><h2>${t.title}</h2><span class="subtle">${t.chapters.length} 个专题 · ${t.chapters.reduce((n,c)=>n+c.questions.length,0)} 题</span></div>
 ${t.chapters.map(c=>{
   const q=c.questions.find(q=>state.marks[q.id]==='again')||c.questions.find(q=>!state.marks[q.id])||c.questions[0]
   return `<div class="topicentry">
   <a class="topicname" href="#chapter/${c.id}"><small>${c.id.toUpperCase()}</small><div><h3>${esc(c.title)} ${icon('next',14)}</h3><p>${esc(q.q)}</p></div></a>
   <span class="subtle">已掌握 ${topicProgress(c)} / ${c.questions.length}</span>
   <a class="link" href="#round/ch/${c.id}" aria-label="${esc(c.title)}，盲答 ${c.questions.length} 题">${icon('play',12)} 盲答 ${c.questions.length} 题</a>
   </div>`
 }).join('')}</section>`).join('')}</div>`
}
function answer(q,full=true){
 const a=esc(q.a).split('\n')
 return `<div class="solution">${full?`<b>参考回答</b><p>${a[0]}</p>${a.length>1?`<pre>${a.slice(1,-1).join('\n')}</pre><p>${a.at(-1)}</p>`:''}<b>面试官追问</b><p>${q.follow}</p>`:''}<b>追问示范</b><p>${esc(q.deep)}</p><p class="warning"><strong>易错点</strong>　${esc(q.pitfall)}</p>${q.reading?makeLink("本题讲义 · "+q.reading[0],q.reading[1]):""}</div>`
}
function read(c,n){
 const links=related[c.id].split(' ')
 main.innerHTML=`<div class="reader"><aside><a class="link" href="#map">${icon('back')} 面试专题</a>
 ${tracks.map(t=>`<details ${c.group===t.id?'open':''}><summary>${t.title}</summary>${t.chapters.map(x=>`<a class="${x===c?'selected':''}" href="#chapter/${x.id}">${x.title}</a>`).join('')}</details>`).join('')}</aside>
 <article class="panel">${heading(c.track+'　/　'+c.id.toUpperCase(),c.title,c.summary)}
 <div class="actions topic-actions"><a class="primary" href="#round/ch/${c.id}">${icon('play',15)} 盲答全部 ${c.questions.length} 题</a>
 <a class="link" href="#lab">${icon('code')} 白板与实验</a></div>
 <div id="interview" class="row"><h2>模拟问答</h2><span class="subtle">已掌握 ${topicProgress(c)} / ${c.questions.length}</span></div>
 <div class="subtags breakdown">${topicLevels(c)}</div>
 ${c.questions.map((q,i)=>`<div class="question-item">
 <details class="qa" id="q${i+1}" ${Number(n)===i+1?'open':''}><summary><span class="tag t${q.level}">L${q.level}</span><span>${esc(q.q)}${q.added===latestBatch.date?'<small class="new-label">本期新题</small>':''}${state.marks[q.id]?`<small>${state.marks[q.id]==='pass'?'已掌握':'待复习'}</small>`:''}</span></summary>${answer(q)}</details>
 <div class="question-actions">${starBtn(q.id)}<a href="#round/one/${q.id}" class="link" aria-label="单题盲答第 ${i+1} 题">盲答 ${icon('go',14)}</a></div></div>`).join('')}
 <details class="recap"><summary>考前速记 · ${c.questions.length} 个易错点</summary><ol>${c.questions.map(q=>`<li>${esc(q.pitfall)}</li>`).join('')}</ol></details>
 <div class="row"><h2>${icon('book',20)}配套知识讲义</h2>${learningIndex()}</div>
 <div class="sources reading-links">${learningLinks(c.id)}</div>
 <div class="drill"><b>动手验证</b><p>${esc(c.drill)}</p><a href="#lab" class="link">打开白板与实验 ${icon('go',15)}</a></div>
 ${c.prereq.length?'<h3>建议先练</h3><div class="chips">'+c.prereq.map(goChapter).join('')+'</div>':''}
 <h3>关联专题</h3><div class="chips">${links.map(goChapter).join('')}</div>
 </article></div>`
}
function rolePage(i){
 const r=roles[i]||roles[0]
 main.innerHTML=heading('模拟面试','岗位练习','选择方向练习五题，或按团队进行专项模拟。')+
 `<div class="tabs">${roles.map((x,j)=>`<a class="${r===x?'selected':''}" href="#roles/${j}">${x.name}</a>`).join('')}</div>
 <div class="panel role"><div><h2>${r.name}</h2><a class="primary" href="#round/role/${i}">模拟这类面试</a></div>
 <div class="prepare"><b>建议学习顺序</b><div class="chips">${r.path.map(goChapter).join('')}</div></div></div>
 <div class="heading"><h2>六组团队专项练习</h2><p>招聘页用于了解方向，个人面经只提供题型线索。未找到可信面经的团队按公开论文设题。以下均为编写的模拟题，不代表在招承诺或官方题库。</p></div>
 <div class="companies">${companies.map((co,j)=>`<div class="panel"><div class="row"><h2>${co.name}</h2><a href="#round/company/${j}" class="link">练 5 题 ${icon('go',16)}</a></div><h3>${co.focus}</h3><p>${co.desc}</p><div class="sources">${makeLink(co.label,co.url)}${co.more?makeLink(co.more,co.link):''}</div></div>`).join('')}</div>
 <div class="panel role"><div><h2>从投递到书面 offer</h2><p>前期投递并收集反馈，中期争取两条并行面试流程，最后两个阶段跟进终面和审批，在 ${state.target} 前确认书面结果。</p></div><div class="prepare"><b>每周日复盘 20 分钟</b><p>记录定向投递、有效沟通、技术面、终面、书面录用五个数量。首批无回复先检查岗位匹配，连续两次技术面卡在同一问题先补实验，终面卡住则重讲取舍和协作。</p><a class="link" href="#chapter/s2">练资深综合面 ${icon('go',16)}</a></div></div>`
}
function labs(){
 const list=['稳定 softmax','因果多头注意力','旋转位置编码','含平分的 AUC','LRU 缓存','流式 Top-K','最长无重复子串','编辑距离','DPO 损失','组内优势']
 main.innerHTML=heading('实作练习','白板题与实验','在仓库根目录用 Python 3.10+ 运行，均只用标准库。先写自己的解法，再用参考实现和边界用例核对。')+
 `<div class="companies">
 <div class="panel"><h2>01　前缀共享是否等价？</h2><p>两层微型注意力。先预测哪些候选会互相影响，再验证分数、位置与回填。计数结果不能代表 GPU 实测速率。</p><pre>python3 labs/prefix.py</pre>${makeLink('实验指南','docs/prefix.md')}${makeLink('参考实现','labs/prefix.py')}<a class="link" href="#chapter/s1">在线推理答辩</a></div>
 <div class="panel"><h2>02　未点击就是负偏好吗？</h2><p>用合成日志比较位置与可见性如何影响线性排序，再检查 DPO 损失。没有训练大语言模型。</p><pre>python3 labs/preference.py --self-test
python3 labs/preference.py</pre>${makeLink('一周指南','docs/preference.md')}${makeLink('参考实现','labs/preference.py')}<a class="link" href="#chapter/p4">偏好数据答辩</a></div></div>
 <div class="panel drillset"><div class="row"><h2>十道白板题</h2>${makeLink('查看题意、答案和测试','lab.py')}</div>
 <pre>python3 lab.py</pre><div class="chips">${list.map((x,i)=>`<span class="chip">${pad(i+1)}　${x}</span>`).join('')}</div><p>每题限时 20 分钟。先讲输入输出与复杂度，再写主路径、空输入和一个反例。单练示例为 python3 lab.py Lab.test_02_attention。</p></div>
 <div class="panel drillset"><div class="row"><h2>社招白板加练</h2>${makeLink('参考实现与测试','labs/whiteboard.py')}</div>
 <p>先选题，在纸上写出边界条件，再运行对应单测。SQL 练习使用内存中的合成订单。</p>
 <pre>python3 labs/whiteboard.py</pre>
 <div class="sources code-drills">${[['tokens','有效 token 交叉熵'],['batch','保序动态组批'],['sql','SQL 七日支付率'],['sampling','Top-p 采样'],['dag','DAG 最早完成时间']].map(([id,title])=>`<div>${makeLink(title,practiceURL+'#'+id)}<code>Whiteboard.test_${id}</code></div>`).join('')}</div></div>`
}
function practice(mode){
 if(mode==='review')Object.assign(filters,{group:'',level:'',text:'',status:'again'})
 const select=(field,items)=>`<select aria-label="${items[0][1]}" data-filter="${field}">${items.map(([id,label])=>`<option value="${id}" ${filters[field]===id?'selected':''}>${label}</option>`).join('')}</select>`
 main.innerHTML=heading('模拟面试','先回答，再看解析',`共 ${all.length} 题 · 已掌握 ${marked().length} 题 · 待复习 ${marked('again').length} 题。每题可先口述，再记录要点，按追问表现自评。`)+`
 <div class="panel mock"><div class="row"><h2>整轮模拟</h2><a href="#roles" class="link">按团队选题 ${icon('go',16)}</a></div><div class="mocklist">${roles.map((r,i)=>`<a href="#round/role/${i}">${icon('mic')} ${r.name}<span>5 题 ${icon('next',14)}</span></a>`).join('')}</div></div>
 ${jobPicker(mode)}
 <div class="filters"><input type="search" id="query" placeholder="搜索题目或答案" aria-label="搜索题目或答案" value="${esc(filters.text)}">
 ${select('group',[['','全部方向'],...tracks.map(t=>[t.id,t.title])])}
 ${select('level',[['','全部深度'],...levels.slice(1).map((x,i)=>[String(i+1),'L'+(i+1)+' '+x])])}
 ${select('status',[['','全部状态'],['new','未练习'],['again','待复习'],['pass','已掌握'],['star','已收藏']])}
 ${btn('shuffle','随机练 5 题','primary')}</div><div class="panel" id="results"></div>`
 $('#query').oninput=e=>{filters.text=e.target.value;results()}
 document.querySelectorAll('[data-filter]').forEach(el=>el.onchange=()=>{filters[el.dataset.filter]=el.value;results()})
 results()
}
function match(q,text){
 return [q.q,q.a,q.follow,q.deep,q.pitfall,q.reading?.[0],q.lesson,q.id,chapters[q.ch].title].join(' ').toLowerCase().includes(text.trim().toLowerCase())
}
function filtered(){
 const {group,level,status,text}=filters
 return all.filter(id=>{
  const q=bank[id]
  return (!group||chapters[q.ch].group===group)&&(!level||String(q.level)===level)&&
   (!status||(status==='star'?state.stars[id]:(state.marks[id]||'new')===status))&&match(q,text)
 })
}
function starBtn(id){
 return btn('star:'+id,icon('star',18)+'<span class="sr">收藏或取消收藏</span>','icon bookmark '+(state.stars[id]?'filled':''))
}
function results(){
 const list=filtered()
 $('[data-do="shuffle"]').disabled=!list.length
 $('[data-do="shuffle"]').textContent='随机练 '+Math.min(list.length,5)+' 题'
 $('#results').innerHTML=`<div class="row"><h2>全部匹配　<small>${list.length} 题</small></h2>${btn('clear','清除筛选','quiet')}</div>`+
 (list.length?list.map(id=>{
  const q=bank[id]
  return `<div class="result">${starBtn(id)}<a href="#round/one/${id}"><div><span class="subtle">${chapters[q.ch].title}　·　L${q.level}　${{again:'待复习',pass:'已掌握'}[state.marks[id]]||''}</span><h3>${esc(q.q)}</h3></div>${icon('next',17)}</a></div>`
 }).join(''):'<p class="empty">这里还没有题目。清除筛选，或在答题后标记“待复习”。</p>')
}
const fullWeek=i=>syllabus[i].flatMap(ch=>chapters[ch].questions.map(q=>q.id))
function startRound(type,value){
 let ids=[],name,back='practice'
 if(type==='update'||type==='remaining'){
  const batch=window.interviewUpdates.find(b=>b.date===value)
  if(batch){
   ids=batch.questions.map(q=>q.id).filter(id=>type==='update'||state.marks[id]!=='pass')
   name=value.slice(5).replace('-','.')+' 新题'
   back='updates/'+value
   if(!ids.length){go(back);return}
  }
 }
 if(type==='job'){
  const job=window.jobRounds.find(j=>j.id===value)
  if(job){ids=job.qs;name=job.name;back='practice/'+job.id}
 }
 if(type==='full'&&weeks[+value]){ids=fullWeek(+value);name='第 '+pad(+value+1)+' 阶段全练';back='home/'+value}
 if(type==='week'&&weeks[+value]){ids=weeks[+value].qs;name='第 '+pad(+value+1)+' 阶段';back='home/'+value}
 if(type==='company'&&companies[+value]){ids=companies[+value].qs;name=companies[+value].name;back='roles'}
 if(type==='role'&&roles[+value]){ids=roles[+value].qs;name=roles[+value].name}
 if(type==='ch'&&Object.hasOwn(chapters,value)){ids=chapters[value].questions.map(q=>q.id);name=chapters[value].title;back='chapter/'+value}
 if(type==='recent'&&Object.hasOwn(bank,value)&&bank[value].added){ids=[value];name=chapters[bank[value].ch].title;back='updates/'+bank[value].added}
 if(type==='one'&&Object.hasOwn(bank,value)){ids=[value];name=chapters[bank[value].ch].title}
 if(type==='set'){ids=(value||'').split(',').filter(id=>Object.hasOwn(bank,id));name='专项练习'}
 if(!ids.length){go('practice');return}
 quiz={ids,name,back,pos:0,stage:0};renderQuestion()
}
function renderQuestion(){
 clearInterval(timer)
 const {ids,name,pos,stage,back}=quiz,id=ids[pos],q=bank[id]
 if(pos===ids.length){
  const again=ids.filter(id=>state.marks[id]==='again')
  main.innerHTML=`<div class="round panel">${heading(name,'本轮完成',`本轮自评掌握 ${ids.length-again.length} / ${ids.length} 题。待复习的题会出现在模拟面试的筛选里。`)}
  ${ids.map(i=>`<a class="clink" href="#chapter/${i.replace('.','/')}">${esc(bank[i].q)}<span>${state.marks[i]==='pass'?'已掌握':'待复习'}</span>${icon('next',16)}</a>`).join('')}
  <div class="actions">${again.length?`<a class="primary" href="#round/set/${again.join(',')}" data-do="retry">重练薄弱题</a>`:''}<a class="link" href="#${back}">返回${icon('go')}</a></div></div>`
  window.scrollTo(0,0);return
 }
 if(!stage)quiz.start=Date.now()
 main.innerHTML=`<div class="round"><div class="row"><a class="quiet" href="#${back}">${icon('back')} 结束练习</a><b>${name}　${pos+1} / ${ids.length}</b><span class="clock">${icon('clock',16)}<span id="timer"></span></span></div>
 <section class="panel"><div class="row"><div class="subtags">${tags(q)}</div>${starBtn(id)}</div>
 <h1>${esc(q.q)}</h1>${stage?`<div class="follow"><b>追问</b>　${esc(q.follow)}</div>`:''}
 <textarea aria-label="答题笔记" placeholder="先口述 90 秒，或在这里写下思路。笔记仅保存在当前浏览器。">${esc(state.notes[id]||'')}</textarea>
 ${stage<2?`<div class="actions">${btn('advance',stage?'查看示范回答 '+icon('go'):'查看追问 '+icon('go'),'primary')}${stage?'':btn('reveal','直接看解析')}</div>`:
 answer(q)+`<p class="hint">能讲原理、给出证据并接住追问，再标为已掌握。</p>
 <div class="actions">${btn('grade:again','待复习','secondary')}${btn('grade:pass','已掌握 '+icon('check'),'primary')}
 <a class="link" href="#chapter/${q.ch}/${id.split('.')[1]}">回看专题</a></div>
 <div class="review-links"><div class="row"><b>配套知识讲义</b>${learningIndex()}</div><div class="sources reading-links">${window.reading[q.ch].filter(pair=>pair!==q.reading).map(s=>makeLink(...s)).join('')}</div></div>`}
 </section></div>`
 $('textarea').oninput=e=>{state.notes[id]=e.target.value;save()}
 const tick=()=>{const d=Math.floor((Date.now()-quiz.start)/1000);$('#timer').textContent=pad(Math.floor(d/60))+':'+pad(d%60)}
 tick();if(stage<2)timer=setInterval(tick,500)
 if(!stage)window.scrollTo(0,0)
 if(stage===2) $('.solution').scrollIntoView({block:'nearest'})
}
function popup(title,content){
 modal.innerHTML=`<div class="row"><h2>${title}</h2>${btn('close',icon('close')+'<span class="sr">关闭</span>','icon')}</div>${content}`
 modal.showModal()
}
function search(){
 popup('搜索专题与题目','<input id="lookup" type="search" aria-label="搜索" placeholder="试试 KV、长上下文、DPO、候选错位…"><div id="matches"></div>')
 const box=$('#lookup')
 box.focus()
 box.oninput=()=>{
  const term=box.value.trim().toLowerCase()
  const cs=Object.values(chapters).filter(c=>[c.id,c.track,c.title,c.summary,...(c.points||[]).flat(),...(c.history||[]).flat(),c.drill,...window.reading[c.id].map(([title])=>title)].join(' ').toLowerCase().includes(term))
  const qs=term?all.filter(id=>match(bank[id],term)):[]
  $('#matches').innerHTML=cs.map(c=>`<a href="#chapter/${c.id}"><small>${c.track}</small>${c.title}</a>`).join('')+
    qs.map(id=>`<a href="#chapter/${id.replace('.','/')}"><small>问答</small>${esc(bank[id].q)}</a>`).join('')||'<p>没有匹配内容，换一个关键词试试。</p>'
 }
 box.oninput()
 box.onkeydown=e=>{if(e.key==='Enter')$('#matches a')?.click()}
}
function editTarget(){
 popup('设置 Offer 目标日期',`<form id="targetForm">
  <p>选择或输入希望拿到 Offer 的日期。保存后从今天起到目标日分配 11 个学习阶段，已完成的任务和答题记录会保留。</p>
  <label>目标日期 <input type="date" required min="${today()}" max="9999-12-31" value="${state.target}" id="targetDate"></label>
  <div class="actions"><button type="submit" class="primary">保存日期</button><button type="button" class="secondary" data-do="close">取消</button></div>
 </form>`)
 $('#targetForm').onsubmit=e=>{
  e.preventDefault()
  const target=$('#targetDate').value
  if(!validTarget(target)||target<today())return
  state.start=today()
  state.target=target
  save()
  schedule()
  modal.close()
  go('home')
 }
 $('#targetDate').focus()
}
function prefs(){
 popup('进度与备份',`<p>阶段任务 ${Object.values(state.tasks).filter(Boolean).length} / 44　掌握 ${marked().length}　待复习 ${marked('again').length}</p>
 <p>目标日期、任务、收藏、自评和答题笔记保存在当前浏览器。更换浏览器、文件位置或访问地址前请先导出。备份含个人笔记。</p>
 <div class="actions">${btn('export','导出进度','primary')}${btn('import','导入进度','secondary')}<input hidden type="file" id="file" accept=".json"></div><p id="feedback" role="status"></p>`)
 $('#file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  try{
   const next=parseBackup(await file.text())
   if(confirm('导入会替换此浏览器的目标日期、任务、收藏、自评和笔记，继续吗？')){state=next;state.start??=today();save();schedule();route()}
  }catch{$('#feedback').textContent='不是有效的本手册进度文件，现有记录已保留。'}
 }
}
function shuffle(list){
 const ids=list.slice()
 for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 return ids.slice(0,5)
}
document.addEventListener('click',e=>{
 if(e.target.closest('dialog a'))modal.close()
 const el=e.target.closest('[data-do]')
 if(!el)return
 const [action,id,group]=el.dataset.do.split(':')
 switch(action){
 case 'search':search();break
 case 'target':editTarget();break
 case 'prefs':prefs();break
 case 'close':modal.close();break
 case 'swap':hot=(hot+1)%shown.qs.length;warmup();break
 case 'star':state.stars[id]=!state.stars[id];save();el.classList.toggle('filled',state.stars[id]);if($('#results'))results();break
 case 'sample':go('round/set/'+shuffle(samplePool(Number(id),group)).join(','));break
 case 'shuffle':go('round/set/'+shuffle(filtered()).join(','));break
 case 'clear':Object.assign(filters,{group:'',level:'',text:'',status:''});go('practice');break
 case 'advance':quiz.stage++;renderQuestion();break
 case 'reveal':quiz.stage=2;renderQuestion();break
 case 'grade':state.marks[quiz.ids[quiz.pos++]]=id;save();quiz.stage=0;renderQuestion();break
 case 'retry':e.preventDefault();go(el.hash.slice(1));break
 case 'import':$('#file').click();break
 case 'export':{
  const a=document.createElement('a')
  a.download='interview-'+today()+'.local.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  break
 }
 }
})
document.addEventListener('change',e=>{
 const id=e.target.dataset.task
 if(!id)return
 state.tasks[id]=e.target.checked;save()
 $('#count').textContent=done(shown);$('progress').value=done(shown)
 $('.picked span').innerHTML='S'+pad(shown.i+1)+(done(shown)===4?icon('check',13):shown===current()?'<em></em>':'')
})
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!modal.open&&!e.target.matches('textarea,input,select')){e.preventDefault();search()}
})
window.addEventListener('hashchange',route)
route()
