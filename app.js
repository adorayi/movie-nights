const $=s=>document.querySelector(s), dlg=$('dialog'), page=$('#page')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const norm=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'')
const groups={'If you loved Song of the Sea':f=>f.folk&&f.id!=='mn-0005','If you loved Meet the Robinsons':f=>f.like,'Under 30 minutes':f=>f.short,'Studio Ghibli':f=>f.studio==='Studio Ghibli','World cinema':f=>f.country!=='US','Inventions and curiosity':f=>f.ideas,'Animal stories':f=>f.animal}
const films=window.catalogue,art=Object.fromEntries(['hero','glove','grid','sheet0','sheet1','sheet2','sheet3','sheet4','sheet5','sheet6','sheet7','sheet8','ihsan-habits','tv','draw','budget'].map(k=>[k,'/assets/'+k+'.webp'])),start=location.pathname.split('/')[2]||'home'
// Keep previously generated film pages in sync when the first review goes live.
if(films.some(f=>f.essay)&&!$('nav a[href="/#reviews"]')){
 const reviews=document.createElement('a')
 reviews.href='/#reviews'
 reviews.textContent='Our Family Reviews'
 $('nav a[href="/#about"]').before(reviews)
}
const key='muhsinaire-movies-v1'
let db={saved:[],watched:[],prefs:{}},volatile=false
try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'));localStorage.setItem(key,JSON.stringify(db))}catch{volatile=true}
function persist(){try{localStorage.setItem(key,JSON.stringify(db))}catch{volatile=true}}
let route,q,sort,group,lookup=false
const opts={age:['Youngest viewer',...Array.from({length:16},(_,i)=>i+2)],min:['Running time','Under 30 min','Under 90 min','Under 2 hours'],mood:['Mood','Adventure','Gentle','Funny','Curious'],genre:['Genre',...new Set(films.map(f=>f.genre))],format:['Format',...new Set(films.map(f=>f.format))],country:['Country',...new Set(films.map(f=>f.country))],studio:['Studio',...new Set(films.map(f=>f.studio))],language:['Original language',...new Set(films.map(f=>f.language))],sort:['Sort','Our picks','Title','Newest','Oldest','Shortest','Youngest age']}
// Discard retired controls so old settings cannot silently narrow results.
for(const k of Object.keys(db.prefs))if(!Object.hasOwn(opts,k))delete db.prefs[k]
persist()
const select=(k,value=db.prefs[k],first='Any')=>'<select name="'+k+'" aria-label="'+opts[k][0]+'">'+[first,...opts[k].slice(1)].map((s,i)=>'<option value="'+(i?s:'')+'" '+(i&&s==value?'selected':'')+'>'+s+'</option>').join('')+'</select>'
function match(f,p,search=false){
 if(f.selection!=='pick'&&!(search&&f.selection==='skip'))return false
 if(p.age&&(!f.age||f.age>+p.age))return false
 if(p.min&&(!f.min||f.min>=(p.min.includes('30')?30:p.min.includes('90')?90:120)))return false
 if(['mood','genre','format','country','studio','language'].some(k=>p[k]&&f[k]!==p[k]))return false
 return true
}
function mark(f){let on=db.saved.includes(f.id);return '<button class="mark" data-save="'+f.id+'" aria-label="'+(on?'Remove from watchlist':'Save to watchlist')+' · '+f.title+' '+f.year+'" aria-pressed="'+on+'"><svg width="18" height="22" viewBox="0 0 18 22"><path d="M3 2h12v17l-6-4-6 4Z" stroke="currentColor" stroke-width="1.6" fill="'+(on?'currentColor':'none')+'"/></svg></button>'}
const age=f=>f.selection==='skip'?'Outside our picks':'About '+f.age+'+'
function illustration(f){
 if(f.art==='glove')return 'background-image:var(--glove)'
 if(typeof f.art!=='number')return ''
 const n=f.sheet==null?3:4
const key=n===3?'grid':'sheet'+f.sheet
 return 'background-image:var(--'+key+');background-size:'+(n*101)+'% '+(n*101)+'%;background-position:'+(f.art%n)*100/(n-1)+'% '+Math.floor(f.art/n)*100/(n-1)+'%'
}
function card(f,pick=false){
 let pic=illustration(f)
 return '<article><a href="/films/'+f.slug+'/"><div aria-hidden="true" class="pic" style="'+pic+'">'+(pic?'':f.title)+'</div><div class="copy"><div class="meta">'+f.year+(f.min?' · '+f.min+' min':'')+' · '+age(f)+(db.watched.includes(f.id)?' · Watched':'')+'</div><h3>'+f.title+'</h3><p>'+esc(f.selection==='skip'?f.note:f.story)+'</p></div></a>'+mark(f)+'</article>'
}
const standardsLink='<a class="standards" href="/#standards">How we choose our films →</a>'
const reassurance='<p class="reassure">AI summaries of published reviews can miss details. '+standardsLink+'</p>'
const standardsPage=`<section class="wrap policy"><a href="/">← Discover</a>
<h1>How we choose our films</h1>
<p>We started with a question we kept asking at home. What’s worth watching with the kids tonight?</p>
<p>We use AI to pull together what other reviewers have written and shortlist stories we think Muslim families might enjoy. We leave out films when the reports describe sexualisation, explicit sexual content, exposed nudity or the promotion of same-sex romance.</p>
<p>We generally skip films where romance is the main story. A brief kiss, a crush or mild flirting can still appear in our picks. We mention these details when we find them.</p>
<p>Some of our favourite stories deal with loss. Others draw on mythology or show people making bad choices. Those can be the very things we end up talking about afterwards.</p>
<p>We haven’t watched every film. Ages are rough suggestions, and summaries can miss things. Each film links to longer reviews.</p>
<a class="standards" href="/">Back to Discover →</a></section>`
const empty='<div class="box"><h3>No matches yet</h3>Try removing a filter or changing your search.<p><button data-reset>Reset filters and search</button></p></div>'
const chips=()=>'<div class="chips"><b>Explore collections</b>'+Object.keys(groups).filter(g=>films.some(f=>groups[g](f)&&match(f,db.prefs))).map(g=>'<a href="/#collections?group='+encodeURIComponent(g)+'">'+g+'</a>').join('')+'</div>'
function results(){
 let fs=films.filter(f=>match(f,db.prefs,lookup&&!!q.trim()&&route==='home')&&(!group||groups[group](f))&&norm(f.title+f.year).includes(norm(q)))
 const cmp={Title:(a,b)=>a.title.localeCompare(b.title),Newest:(a,b)=>b.year-a.year,Oldest:(a,b)=>a.year-b.year,Shortest:(a,b)=>(a.min||999)-(b.min||999),'Youngest age':(a,b)=>(a.age||99)-(b.age||99)}
 if(cmp[sort])fs.sort((a,b)=>cmp[sort](a,b)||a.id.localeCompare(b.id))
 $('#count').textContent=fs.length+(fs.length===1?' film':' films')
 $('#results').innerHTML=fs.length?'<div class="grid '+(group?'list':'')+'">'+fs.map(f=>card(f)).join('')+'</div>':empty
 $('#chips').innerHTML=Object.keys(db.prefs).filter(k=>opts[k]&&db.prefs[k]).map(k=>'<button data-remove="'+k+'">'+opts[k][0]+' · '+esc(db.prefs[k])+' ×</button>').join('')
}
function setURL(){let params=new URLSearchParams();if(q)params.set('q',q);if(sort)params.set('sort',sort);if(group)params.set('group',group);history.replaceState(null,'','#'+route+'?'+params)}
function form(pick=false){
 const field=k=>'<label>'+opts[k][0]+select(k)+'</label>'
 return '<form id="'+(pick?'picker':'filters')+'">'+(pick?['age','min','mood']:['age','min','mood','genre','format','country','studio','language']).map(field).join('')+(pick?'<p>We’ll skip films you’ve marked watched.</p>':(route==='home'?'<label>Include films outside our picks in title searches<input type="checkbox" name="lookup" '+(lookup?'checked':'')+'></label>':'')+'<p class="meta">Filters stay in this browser when storage is available.</p>')+'<div class="row actions">'+(pick?'':'<button type="button" data-reset>Reset</button>')+'<button class="dark">'+(pick?'Pick for us':'Apply filters')+'</button></div></form>'
}
dlg.addEventListener("close",()=>{if(!dlg.open)dlg.replaceChildren()})
function modal(title,html){dlg.innerHTML='<div class="row"><h2 id="heading">'+title+'</h2><button class="plain" data-close aria-label="Close">✕</button></div>'+html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function sources(f){
 return f.sources.map(url=>'<a class="standards" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(new URL(url).hostname.replace(/^www\./,''))+' ↗</a>').join(' ')
}
function essay(f){
 const e=f.essay
 if(!e)return ''
 return '<div class="tint"><small>Our family review · '+esc(e.date)+'</small><h3>'+esc(e.title)+'</h3><p>'+esc(e.excerpt)+'</p><a class="standards" href="'+esc(e.url)+'">Read on Substack ↗</a></div>'
}
const apps=[
 ["ihsan-habits","Habits","Give each child a routine they can follow on their own, from making the bed to reading Quran.","https://habits.muhsinaire.com/public"],
 ["budget","Budget","Help your children decide how much of their allowance to spend, save or give in sadaqah.","https://budget.muhsinaire.com"],
 ["tv","TV","Choose the YouTube channels your kids can watch. They pick a video from your list.","https://tv.muhsinaire.com"],
 ["draw","Game","Take turns drawing clues and guessing the answer. Can the kids beat the parents?","https://game.muhsinaire.com"]
]
const appCards=()=>apps.map(([k,name,copy,url])=>`<a class="appcard" href="${url}" target="_blank" rel="noopener noreferrer"><img src="${art[k]}" alt=""><div class="copy"><h3>${name} ↗</h3><p>${copy}</p></div></a>`).join('')
function movie(f){
 let saved=db.saved.includes(f.id),watched=db.watched.includes(f.id)
 const pos=illustration(f)
 const picture=pos?'<div class="pic" style="'+pos+'"></div>':'<div class="pic">'+esc(f.title)+'</div>'
 return `<section class="wrap film"><a href="/">← Discover</a><div class="feature"><div class="artwork">${picture}</div><div><small>${age(f)} · ${f.year} · ${f.min?f.min+' min · ':''}${f.format} · ${f.language}</small><h1>${esc(f.title)}</h1><div class="chips"><button class="gold" data-save="${f.id}">${saved?'Remove from watchlist':'♡ Save to watchlist'}</button><button data-watch="${f.id}">${watched?'✓ Watched · Undo':'Mark watched'}</button></div><p class="lead">${esc(f.plot)}</p><p class="reason">${esc(f.why)}</p><p><b>${f.selection==='skip'?'Why it’s outside our picks':'Worth knowing'}</b> &nbsp;${esc(f.note)}</p>${f.ask?'<div class="tint"><small>On the way to bed</small><h3>'+esc(f.ask)+'</h3></div>':''}${essay(f)}<div class="meta">AI summary · Ages are approximate. More detail from</div><div class="links">${sources(f)}</div></div></div></section>`
}
function render(){
 const [r,s]=location.hash.slice(1).split('?'),params=new URLSearchParams(s)
 route=r||start;q=params.get('q')||'';sort=params.get('sort')||'';group=route==='collections'&&Object.hasOwn(groups,params.get('group'))?params.get('group'):''
 const reviewed=films.filter(f=>f.essay).sort((a,b)=>b.essay.date.localeCompare(a.essay.date))
 if(route==='research'||(route==='reviews'&&!reviewed.length))route='home'
 const f=films.find(f=>f.slug===route)
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+route||(route==='home'&&!a.hash)))
 document.title=(f?.title||group||({'standards':'How we choose our films','home':'Discover','saved':'Watchlist','about':'About','reviews':'Our Family Reviews','collections':'Collections'}[route]||'Discover'))+' | Muhsinaire Movie Nights'
 let html=''
 if(f)html=movie(f)
 else if(route==='about')html='<div class="about"><div class="wrap"><div><small>About Muhsinaire</small><h1>Built for modern<br>Muslim families</h1><p>We build tools that help children take more responsibility at home, from keeping up with salah to managing their first allowance.</p><small>Coming soon</small><h2>Muhsinaire Home</h2><p>When is Maghrib? Whose turn is it to do the dishes? Is robotics club today? Our <strong>6-in-1 family tablet</strong> puts prayer times, chores and the week’s plans on one screen your children can check for themselves.</p><p>Hear the adhan, play Quran recitations and follow along with daily du’as. All four apps below come built in.</p></div><a class="home-preview" href="/assets/home-week.webp" aria-label="Enlarge the Muhsinaire Home weekly calendar"><img width="1672" height="941" alt="Muhsinaire Home showing a week of family activities, prayer time and each child’s progress" src="/assets/home-week.webp"></a></div></div><section class="wrap family-apps"><h2>Four apps you can use today</h2><p>You don’t need the tablet. Choose an app to get started on your own device.</p><div class="grid two">'+appCards()+'</div></section>'
 else if(route==='standards')html=standardsPage
 else if(route==='reviews')html='<section class="wrap policy"><h1>Our Family Reviews</h1>'+reviewed.map(f=>'<h2>'+esc(f.title)+' ('+f.year+')</h2>'+essay(f)+'<a class="standards" href="/films/'+f.slug+'/">See the film →</a>').join('')+'</section>'
 else if(route==='saved')html='<section class="wrap"><h2>Watchlist</h2><p>Saved in this browser. Your lists include films outside your current filters.</p>'+['saved','watched'].map(k=>'<h3>'+(k==='saved'?'Saved for later':'Watched')+'</h3><div class="grid">'+(films.filter(f=>db[k].includes(f.id)).map(f=>card(f)).join('')||'<p>No films here yet.</p>')+'</div><br>').join('')+'<button data-clear>Clear both lists</button></section>'
 else {
 let collection=route==='collections'
 html=(collection?'':'<div class="hero">'+(art.hero?'<img alt="" src="'+art.hero+'">':'')+'<div class="wrap"><small>Muhsinaire Movie Nights</small><h1>What shall we<br>watch <em>tonight?</em></h1><p>Stories worth watching together and talking about afterwards.</p><button class="gold" data-pick>✧ &nbsp; Pick a movie for us</button></div></div>')+'<section class="wrap">'+(collection?'<h2>Explore world cinema</h2>'+chips()+'<div class="split aside"><aside class="box"><h3>Film details</h3>'+form()+'</aside><div>':'')+'<div class="row"><h2>'+(group||(collection?'All collections':'Our picks'))+'</h2><span class="meta" id="count" aria-live="polite"></span></div>'+reassurance+'<div class="bar"><input type="search" aria-label="Search movies" placeholder="⌕   Search movies" value="'+esc(q)+'">'+(collection?'':'<div class="quick">'+select('age',db.prefs.age,'Age')+'</div><div class="quick">'+select('genre',db.prefs.genre,'Genre')+'</div>')+'<button data-filter>☷ Filters</button>'+select('sort',sort,matchMedia('(max-width:650px)').matches?'Sort':'Our picks')+'</div><div id="chips" class="chips"></div><div id="results"></div>'+(collection?'</div></div>':chips())+'</section>'
 }
 page.innerHTML=(volatile?'<p class="wrap">Storage unavailable. Changes last for this session only.</p>':'')+html
 if($('#results'))results()
}
document.addEventListener('input',e=>{if(e.target.type==='search'){q=e.target.value;setURL();results()}})
document.addEventListener('change',e=>{let t=e.target;if(!t.matches('select')||!t.closest('.bar'))return;if(t.name==='sort'){sort=t.value;setURL()}else{db.prefs[t.name]=t.value;persist()}results()})
document.addEventListener('submit',e=>{
 e.preventDefault()
 let p=Object.fromEntries(new FormData(e.target))
 if(e.target.id==='picker'){
 let fs=films.filter(f=>match(f,{...db.prefs,...p})&&!db.watched.includes(f.id)),picks=[]
 while(fs.length&&picks.length<3)picks.push(...fs.splice(Math.floor(Math.random()*fs.length),1))
 modal('Tonight’s picks','<div class="list">'+(picks.map(f=>card(f,true)).join('')||'No unwatched films match. Try another mood or running time.')+'</div><button data-pick>Choose again</button>')
 }else{lookup=!!p.lookup;delete p.lookup;db.prefs=p;persist();dlg.close();render()}
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return
 const d=b.dataset
 if(b.id==='menu'){b.setAttribute('aria-expanded',$('nav').classList.toggle('open'));return}
 if(b.tagName==='A'){dlg.close();$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');return}
 if('close'in d)dlg.close()
 if('pick'in d)modal('Pick a movie',form(true))
 if('filter'in d)modal('Filters',form())
 if('reset'in d){db.prefs={};lookup=false;q='';sort='';setURL();persist();dlg.close();render()}
 if(d.remove){delete db.prefs[d.remove];persist();render()}
 if('clear'in d&&confirm('Clear saved and watched films?')){db.saved=[];db.watched=[];persist();render()}
 if(d.save||d.watch){
 let k=d.save?'saved':'watched',id=d.save||d.watch
 db[k]=db[k].includes(id)?db[k].filter(x=>x!==id):[...db[k],id];persist()
 if(dlg.open){b.outerHTML=mark(films.find(f=>f.id===id))}
 render();document.querySelector((dlg.open?'dialog ':'main ')+'[data-'+(d.save?'save':'watch')+'="'+id+'"]')?.focus({preventScroll:true})
 }
})
window.addEventListener('pageshow',e=>{if(e.persisted){try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}render()}})
window.addEventListener('hashchange',()=>{dlg.close();render();window.scrollTo(0,0)})
for(let k of ['grid','glove','sheet0','sheet1','sheet2','sheet3','sheet4','sheet5','sheet6','sheet7','sheet8'])document.documentElement.style.setProperty('--'+k,'url('+art[k]+')')
render()
