import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
const version=data=>createHash('sha256').update(data).digest('hex').slice(0,12)
const appVersion=version(readFileSync('app.js'))
const origin='https://movies.muhsinaire.com'
const films=JSON.parse(readFileSync('catalogue.json','utf8'))
const catalogueVersion=version(JSON.stringify(films))
const picks=films.filter(f=>f.selection==='pick')
const url=f=>f?'/films/'+f.slug+'/':'/'
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const write=(file,text)=>writeFileSync(file,text+'\n')
assert(picks.length>=100)
for(const prop of ['id','slug'])assert.equal(new Set(films.map(f=>f[prop])).size,films.length)
for(const f of films){
 assert(/^[a-z0-9-]+$/.test(f.slug)&&f.slug.endsWith('-'+f.year))
 assert(['pick','skip'].includes(f.selection))
 assert(f.selection==='skip'||(f.age>0&&f.min>0&&f.ask))
 assert(f.plot&&f.why&&f.story&&f.note&&f.sources.length&&f.sources.every(s=>new URL(s).protocol==='https:'))
 assert(!f.essay||/^https:\/\/muhsinaire\.substack\.com\/p\/[a-z0-9-]+$/.test(f.essay.url))
 if(f.sheet!=null)assert(existsSync('assets/sheet'+f.sheet+'.webp')&&f.art>=0&&f.art<16)
}
const header='<header><div class="wrap"><a class="logo" href="/"><strong>Muhsinaire™</strong><span>Movie Nights</span></a><button id="menu" aria-expanded="false" aria-label="Menu">☰</button><nav><a href="/">Discover</a><a href="/#collections">Collections</a>'+(films.some(f=>f.essay)?'<a href="/#reviews">Our Family Reviews</a>':'')+'<a href="/#about">About Muhsinaire</a><a href="/#saved">♡ Watchlist</a></nav></div></header>'
const email='muhsinaire@gmail.com'
const contactURL='https://muhsinaire.com/contact'
const org={'@type':'Organization','@id':'https://muhsinaire.com/#organization',name:'Muhsinaire',
 url:'https://muhsinaire.com/',description:'Muhsinaire creates apps, articles and a podcast for Muslim families.',
 email,contactPoint:{'@type':'ContactPoint',contactType:'Movie Nights questions and corrections',email,url:origin+'/contact/',availableLanguage:'English'},
 sameAs:['https://muhsinaire.substack.com/','https://www.youtube.com/@muhsinaire','https://open.spotify.com/show/4hctV8K2YL8zhsbYxYlrmv']}
const ref=node=>({'@id':node['@id']})
const site={'@type':'WebSite','@id':origin+'/#website',name:'Muhsinaire Movie Nights',url:origin+'/',publisher:ref(org),inLanguage:'en'}
const tools=JSON.parse(readFileSync('tools.json','utf8'))
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c')
const webTool='<script type="application/json" id="movie-tool">'+json(tools[0])+'</script><script defer src="/webmcp.js?v='+version(readFileSync('webmcp.js'))+'"></script>'
const footer='<footer class="wrap"><span>AI summaries can miss details.</span><a href="/#standards">How we choose films</a><a href="/about/">About</a><a href="/contact/">Contact</a><a href="mailto:'+email+'">'+email+'</a><a href="/terms/">Terms of use</a></footer>'
const info={
 about:['About Movie Nights','AboutPage','Muhsinaire Movie Nights helps Muslim families choose a film together.',
 '<p>We use AI to compare published reviews and summarise each film. We include sources, approximate ages and short notes so families can decide what fits. Our <a href="/#reviews">family reviews</a> share what we watched at home.</p><p><a href="/#standards">How we choose films</a> · <a href="https://muhsinaire.com/">Visit Muhsinaire</a></p><small>Coming soon</small><h2>Muhsinaire Home</h2><p>When is Maghrib? Whose turn is it to do the dishes? Is robotics club today? Our <strong>6-in-1 family tablet</strong> puts prayer times, chores and the week’s plans on one screen your children can check for themselves.</p><p>Hear the adhan, play Quran recitations and follow along with daily du’as. All four apps below come built in.</p><a class="home-preview" href="/assets/home-week.webp" aria-label="Enlarge the Muhsinaire Home weekly calendar"><img width="1672" height="941" alt="Muhsinaire Home showing a week of family activities, prayer time and each child’s progress" src="/assets/home-week.webp"></a><h2>Four apps you can use today</h2><p>You don’t need the tablet. Choose an app to get started on your own device.</p><div class="links"><a href="https://habits.muhsinaire.com/public">Habits ↗</a><a href="https://budget.muhsinaire.com">Budget ↗</a><a href="https://tv.muhsinaire.com">TV ↗</a><a href="https://game.muhsinaire.com">Game ↗</a></div>'],
 contact:['Contact Muhsinaire','ContactPage','Found something we missed in a film or have a suggestion for movie night?',
 '<p>Email <a href="mailto:'+email+'">'+email+'</a>. For a correction, include the film title, release year and a link to the source if you have one. Please leave out children’s personal details.</p><p>You can also use the <a href="'+contactURL+'">Muhsinaire contact form</a>.</p>'],
 terms:['Terms of use','WebPage','Movie Nights helps families discover films. Each family decides what to watch.',
 '<h2>Film information</h2><p>Our AI-assisted summaries can miss details. Age suggestions are approximate. A listing does not mean our family has watched the film. Reviews on other sites reflect their authors’ views.</p><h2>Saved films</h2><p>This site stores watchlists, watched titles and preferences in your browser when available. Clearing site data removes them. The public movie search tools only return catalogue information.</p><h2>Sharing and corrections</h2><p>You can share links to our pages. Please credit Muhsinaire when quoting our summaries. Follow the terms of the sites linked from our pages when using their content. <a href="/contact/">Contact us</a> about corrections or reuse.</p>']
}
function schema(path,title,description,f,type){
 const link=origin+path
 const page={'@type':type,'@id':link+'#page',name:title,url:link,description,isPartOf:ref(site),publisher:ref(org),inLanguage:'en'}
 const graph=[org,site,page]
 if(f){
  const movie={'@type':'Movie','@id':link+'#movie',name:f.title,url:link,description:f.story,datePublished:String(f.year),genre:f.genre,inLanguage:f.language}
  if(f.min)movie.duration='PT'+f.min+'M'
  page.mainEntity=ref(movie)
  page.citation=f.sources
  graph.push(movie)
  if(f.essay)graph.push({'@type':'BlogPosting','@id':f.essay.url,headline:f.essay.title,url:f.essay.url,datePublished:f.essay.date,about:ref(movie),author:ref(org)})
 }else if(path==='/'){
  const list={'@type':'ItemList','@id':link+'#picks',name:'Our picks',numberOfItems:picks.length,
   itemListElement:picks.map((t,i)=>({'@type':'ListItem',position:i+1,name:t.title,url:origin+url(t)}))}
  page.mainEntity=ref(list)
  graph.push(list)
 }
 return '<script type="application/ld+json">'+json({'@context':'https://schema.org','@graph':graph})+'</script>'
}
function page(f){
 const title=(f?f.title+' ('+f.year+') | ':'')+'Muhsinaire Movie Nights'
 const desc=f?f.story:'Explore family films by age, running time and mood. Short summaries and questions for Muslim families to share after the credits.'
 const image=origin+'/assets/'+(f?.art==='glove'?'glove':'hero')+'.webp'
 const body=f?'<h1>'+escape(f.title)+'</h1><p>'+f.year+' · '+(f.min?f.min+' min · ':'')+escape(f.format)+'</p><p>'+escape(f.plot)+'</p><p>'+escape(f.why)+'</p><p>'+escape(f.note)+'</p><p>'+escape(f.ask)+'</p>'+(f.essay?'<a href="'+escape(f.essay.url)+'">'+escape(f.essay.title)+'</a>':''):'<h1>What shall we watch tonight?</h1><p>'+desc+'</p><ul>'+picks.map(t=>'<li><a href="'+url(t)+'">'+escape(t.title)+'</a> ('+t.year+')</li>').join('')+'</ul>'
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}</title><meta name="description" content="${escape(desc)}"><link rel="canonical" href="${origin+url(f)}">${f?.selection==='skip'?'<meta name="robots" content="noindex">':''}<meta property="og:type" content="website"><meta property="og:url" content="${origin+url(f)}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(desc)}"><meta property="og:image" content="${image}"><link rel="stylesheet" href="/style.css${f?"":"?v=family3"}"><link rel="icon" href="/assets/icon.svg"><script defer src="/catalogue.js?v=${catalogueVersion}"></script><script defer src="/app.js?v=${appVersion}"></script>${webTool}${schema(url(f),title,desc,f,f?'WebPage':'CollectionPage')}${f?'':'<link rel="alternate" type="text/markdown" href="/index.md"><link rel="describedby" href="/llms.txt">'}</head><body>${header}<main id="page"><section class="wrap">${body}</section></main>${footer}<dialog aria-labelledby="heading"></dialog></body></html>`
}
write('catalogue.js','window.catalogue='+JSON.stringify(films))
const datesFile='page-dates.json'
const previous=existsSync(datesFile)?JSON.parse(readFileSync(datesFile,'utf8')):{}
const dates={}
const today=new Date().toISOString().slice(0,10)
function record(path,html) {
 const hash=version(html.replace(/(\.js\?v=)[a-f0-9]{12}/g,'$1'))
 dates[path]=previous[path]?.hash===hash?previous[path]:{hash,lastmod:today}
}
const home=page()
write('index.html',home)
record('/',home)
for(const f of films){
 const dir='films/'+f.slug
 mkdirSync(dir,{recursive:true})
 const html=page(f)
 write(dir+'/index.html',html)
 if(f.selection==='pick')record(url(f),html)
}
for(const [key,[title,type,desc,body]] of Object.entries(info)){
 const path='/'+key+'/'
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' | Movie Nights</title><link rel="canonical" href="'+origin+path+'"><meta name="description" content="'+escape(desc)+'"><link rel="stylesheet" href="/style.css'+(path==="/about/"?"?v=family3":"")+'">'+schema(path,title,desc,null,type)+'</head><body><header><div class="wrap"><a href="/" class="logo"><strong>Muhsinaire™</strong><span>Movie Nights</span></a></div></header><main class="wrap policy"><a class="standards" href="/">← Discover</a><h1>'+title+'</h1><p>'+desc+'</p>'+body+'</main>'+footer+'</body></html>'
 mkdirSync(key,{recursive:true})
 write(key+'/index.html',html)
 record(path,html)
}
write(datesFile,JSON.stringify(dates,null,2))
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.entries(dates).map(([path,v])=>'<url><loc>'+origin+path+'</loc><lastmod>'+v.lastmod+'</lastmod></url>').join('\n')+'\n</urlset>')
write('robots.txt','User-agent: *\nContent-Signal: search=yes, ai-train=no\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml')
const intro='# Muhsinaire Movie Nights\n\n> Find films for Muslim families by title, age, mood or running time. Age suggestions are approximate. AI summaries can miss details. Each film page links to sources.'
const links=[
 ['Discover','/'],['About','/about/'],['How we choose films','/#standards'],['Collections','/#collections'],['Our Family Reviews','/#reviews'],['Contact','/contact/'],['Terms of use','/terms/']
].map(([name,path])=>'- ['+name+']('+origin+path+')').join('\n')
const reviews=picks.filter(f=>f.essay).map(f=>'- ['+f.essay.title+']('+f.essay.url+')').join('\n')
write('index.md',intro+'\n\n'+links+'\n\n## Family reviews\n\n'+reviews+'\n\n## '+picks.length+' recommended films\n\n'+picks.map(f=>'- ['+f.title+' ('+f.year+')]('+origin+url(f)+') · '+f.min+' min · About '+f.age+'+ · '+f.genre).join('\n'))
write('llms.txt',intro+'\n\n## Site\n\n'+links+'\n\n## Film discovery\n\n- [Recommended films in Markdown]('+origin+'/index.md)\n- [Sitemap]('+origin+'/sitemap.xml)\n- [Catalogue JSON]('+origin+'/catalogue.json) — Only records with `selection` equal to `pick` are recommendations. Other titles are for explicit lookup only.\n- [MCP server card]('+origin+'/.well-known/mcp/server-card.json) — Use search_movies for public catalogue searches.\n\n## Published family reviews\n\n'+reviews+'\n\n## Contact\n\n- [Email Muhsinaire](mailto:'+email+')')
const endpoint=origin+'/mcp.php'
mkdirSync('.well-known/mcp',{recursive:true})
write('.well-known/mcp/server-card.json',JSON.stringify({
 $schema:'https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json',
 version:'1.0',protocolVersion:'2025-11-25',name:'muhsinaire-movie-nights',
 serverInfo:{name:'muhsinaire-movie-nights',title:site.name,version:'1.0.0'},
 description:tools[0].description,documentationUrl:origin+'/llms.txt',endpoint,
 transport:{type:'streamable-http',endpoint:'/mcp.php',url:endpoint},
 capabilities:{tools:{listChanged:false}},authentication:{required:false},tools
},null,2))
write('404.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Film not found | Muhsinaire Movie Nights</title><link rel="stylesheet" href="/style.css"><main class="wrap"><h1>Film not found</h1><a href="/">Explore Movie Nights</a></main></html>')
console.log(picks.length+' picks and '+(films.length-picks.length)+' lookup-only films')
