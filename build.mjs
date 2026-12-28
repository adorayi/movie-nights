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
function page(f){
 const title=(f?f.title+' ('+f.year+') | ':'')+'Muhsinaire Movie Nights'
 const desc=f?f.story:'Explore family films by age, running time and mood. Short summaries and questions for Muslim families to share after the credits.'
 const image=origin+'/assets/'+(f?.art==='glove'?'glove':'hero')+'.webp'
 const body=f?'<h1>'+escape(f.title)+'</h1><p>'+f.year+' · '+(f.min?f.min+' min · ':'')+escape(f.format)+'</p><p>'+escape(f.plot)+'</p><p>'+escape(f.why)+'</p><p>'+escape(f.note)+'</p><p>'+escape(f.ask)+'</p>':'<h1>What shall we watch tonight?</h1><p>'+desc+'</p><ul>'+picks.map(t=>'<li><a href="'+url(t)+'">'+escape(t.title)+'</a> ('+t.year+')</li>').join('')+'</ul>'
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}</title><meta name="description" content="${escape(desc)}"><link rel="canonical" href="${origin+url(f)}">${f?.selection==='skip'?'<meta name="robots" content="noindex">':''}<meta property="og:type" content="website"><meta property="og:url" content="${origin+url(f)}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(desc)}"><meta property="og:image" content="${image}"><link rel="stylesheet" href="/style.css"><link rel="icon" href="/assets/icon.svg"><script defer src="/catalogue.js?v=${catalogueVersion}"></script><script defer src="/app.js?v=${appVersion}"></script></head><body>${header}<main id="page"><section class="wrap">${body}</section></main><footer class="wrap">AI summaries can miss details. <a href="/#standards">How we choose films</a><a href="/#about">About Muhsinaire</a></footer><dialog aria-labelledby="heading"></dialog></body></html>`
}
write('catalogue.js','window.catalogue='+JSON.stringify(films))
write('index.html',page())
for(const f of films){const dir='films/'+f.slug;mkdirSync(dir,{recursive:true});write(dir+'/index.html',page(f))}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[null,...picks].map(f=>'<url><loc>'+origin+url(f)+'</loc></url>').join('')+'</urlset>')
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml')
write('404.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Film not found | Muhsinaire Movie Nights</title><link rel="stylesheet" href="/style.css"><main class="wrap"><h1>Film not found</h1><a href="/">Explore Movie Nights</a></main></html>')
console.log(picks.length+' picks and '+(films.length-picks.length)+' lookup-only films')
