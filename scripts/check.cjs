// Validate editorial structure, practice links and the actual script order used by index.html.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const path = require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const context = vm.createContext({})
context.window=context
const html = fs.readFileSync('index.html','utf8')
const js = file=>fs.readFileSync(file,'utf8')
// Site progress uses the question's 1-based position. Snapshot the published prefix
// before updates.js mutates the arrays so a reordered or replaced item is detectable.
const expectedQuestions=new Map()
for(const [,file,inline] of html.matchAll(/<script(?: src="([^"]+)")?>(.*?)<\/script>/gs)){
  if(file==='data/updates.js'){
    assert.equal(expectedQuestions.size,0,'data/updates.js was loaded twice')
    for(const track of context.tracks)for(const chapter of track.chapters){
      expectedQuestions.set(chapter.id,Array.from(chapter.questions))
    }
  }
  if(file==='site.js'||file?.startsWith('vendor/')){
    if(file==='site.js')assert(context.interviewUpdates,'Load data/updates.js before site.js')
    new vm.Script(js(file),{filename:file})
    continue
  }
  vm.runInContext(file?js(file):inline,context)
}
const {tracks,weeks,roles,companies,related}=vm.runInContext('({tracks,weeks,roles,companies,related})',context)
const chapters=new Map(), questions=new Set(), titles=new Set(), tasks=[]
const text=value=>assert(typeof value==='string'&&value.trim().length>0)
for(const t of tracks)for(const c of t.chapters){
  assert(!chapters.has(c.id),c.id)
  chapters.set(c.id,c)
  ;[c.title,c.summary,c.drill].forEach(text)
    for(const field of ['history','points','sources']){
      assert(!Object.hasOwn(c,field),c.id+' should link to learning materials instead of bundling '+field)
    }
  c.questions.forEach((q,i)=>{
    for(const k of ['q','a','follow','deep','pitfall'])text(q[k])
    assert([1,2,3].includes(q.level))
    assert(!titles.has(q.q),q.q)
    titles.add(q.q);questions.add(c.id+'.'+(i+1))
  })
}
const {reading,interviewUpdates,jobRounds}=context
assert(reading && typeof reading==='object','Missing data/reading.js')
assert.deepEqual(Object.keys(reading).sort(),Array.from(chapters.keys()).sort(),'Learning links must match the chapter IDs')
const learningLinks=new Set()
for(const [id,items] of Object.entries(reading)){
  assert(Array.isArray(items)&&items.length>0,'Missing learning links for '+id)
  const seen=new Set()
  for(const pair of items){
    assert(Array.isArray(pair)&&pair.length===2,'Invalid learning entry for '+id)
    const [label,url]=pair
    text(label);text(url)
    const link=new URL(url)
    assert.equal(link.protocol,'https:',url)
    assert(['daiwk.github.io','www.daiwk.net'].includes(link.hostname),url)
    assert(link.pathname.includes('/learning/')&&link.pathname.endsWith('.html'),url)
    assert(!seen.has(url),'Duplicate learning link in '+id+': '+url)
    seen.add(url);learningLinks.add(url)
  }
}
assert(Array.isArray(interviewUpdates)&&interviewUpdates.length,'Missing interview updates')
let lastDate=''
const added=new Set()
for(const batch of interviewUpdates){
  const {date,revision,title,questions:items}=batch
  text(title)
  assert.match(date,/^\d{4}-\d{2}-\d{2}$/)
  const timestamp=Date.parse(date)
  assert(Number.isFinite(timestamp)&&new Date(timestamp).toISOString().slice(0,10)===date,'Invalid update date '+date)
  assert(date>lastDate,'Update dates must be unique and ascending: '+date)
  lastDate=date
  assert.match(revision,/^[0-9a-f]{40}(?:[0-9a-f]{24})?$/i,'Expected full source commit SHA for '+date)
  assert(Array.isArray(items)&&items.length,'Empty interview update '+date)
  for(const q of items){
    text(q.id)
    assert(!added.has(q.id),'Duplicate update question '+q.id)
    const chapter=q.id.split('.')[0]
    const expected=expectedQuestions.get(chapter)
    assert(expected,'Unknown update chapter '+chapter)
    assert.equal(q.id,chapter+'.'+(expected.length+1),'Unexpected next question ID for '+chapter)
    assert.equal(q.added,date,'Incorrect batch for '+q.id)
    assert.match(q.lesson,/^[\w-]+(?:#[\w-]+)?$/,'Invalid lesson for '+q.id)
    const [slug,anchor='']=q.lesson.split('#')
    const source=reading[chapter].find(([,url])=>{
      const {pathname,hash}=new URL(url)
      return pathname.endsWith('/'+slug+'.html')&&hash.slice(1)===anchor
    })
    assert(source,'Missing source in '+chapter+' for '+q.lesson)
    assert.deepEqual(q.reading,source,'Incorrect registered source for '+q.id)
    added.add(q.id)
    expected.push(q)
  }
}
for(const [id,c] of chapters){
  const expected=expectedQuestions.get(id)
  assert(expected,'Chapter loaded after data/updates.js: '+id)
  assert.equal(c.questions.length,expected.length,'Wrong registered count for '+id)
  expected.forEach((q,i)=>assert.equal(c.questions[i],q,'Registration mismatch at '+id+'.'+(i+1)))
}

assert(Array.isArray(jobRounds)&&jobRounds.length,'Missing job rounds')
const jobIds=new Set(),jobSets=new Set()
for(const {id,name,topics,qs} of jobRounds){
  assert.match(id,/^[a-z][a-z0-9_-]*$/,'Invalid job round ID')
  assert(!jobIds.has(id),'Duplicate job round '+id)
  jobIds.add(id)
  text(name)
  text(topics)
  assert(Array.isArray(qs)&&qs.length===3,'Expected three questions for job '+id)
  assert.equal(new Set(qs).size,qs.length,'Repeated question in job '+id)
  for(const q of qs)assert(questions.has(q),'Unknown question '+q+' in job '+id)
  const key=[...qs].sort().join(',')
  assert(!jobSets.has(key),'Duplicate job question set for '+id)
  jobSets.add(key)
  assert(qs.some(q=>reading[q.split('.')[0]].some(([,url])=>url.endsWith('/practice/interview.html#'+id))),
    'No matching Learning interview source in the selected chapters for job '+id)
}

function visit(id,path=[]){
  assert(chapters.has(id),id)
  assert(!path.includes(id),'circular prerequisite '+id)
  for(const dep of chapters.get(id).prereq)visit(dep,[...path,id])
}
for(const id of chapters.keys()){
  visit(id)
  for(const peer of related[id].split(' '))assert(chapters.has(peer),peer)
}
const day=s=>Date.parse((s.startsWith('12')?'2026-':'2027-')+s.replace('.','-'))
let next=Date.parse('2026-12-16')
for(const w of weeks){
  assert.equal(day(w.start),next)
  next=day(w.end)+86400000
  assert.equal(w.tasks.length,4)
  assert.equal(w.tasks.reduce((n,x)=>n+x[3],0),w.hours)
  for(const [name,body,id] of w.tasks){
    text(name);text(body)
    assert(chapters.has(id)||['roles','lab','review'].includes(id),id);tasks.push(name)
  }
}
assert.equal(next,Date.parse('2027-03-01'))
for(const r of roles)r.path.forEach(id=>assert(chapters.has(id),id))
for(const item of [...weeks,...roles,...companies]){
  assert.equal(new Set(item.qs).size,item.qs.length)
  for(const id of item.qs)assert(questions.has(id),id)
}
for(const c of companies){
 assert.equal(c.qs.length,5)
 for(const url of [c.url,c.link].filter(Boolean))assert.equal(new URL(url).protocol,'https:')
}
const syllabus=vm.runInContext('syllabus',context)
assert.equal(syllabus.length,weeks.length)
assert.deepEqual(Array.from(syllabus.flat()).sort(),Array.from(chapters.keys()).sort())
console.log(chapters.size,'chapters,',questions.size,'Q&A pairs,',learningLinks.size,'unique learning links,',tasks.length,'tasks,',weeks.reduce((n,x)=>n+x.hours,0),'hours')
console.log(interviewUpdates.length,'updates,',added.size,'added questions,',jobRounds.length,'job rounds, latest',lastDate)
