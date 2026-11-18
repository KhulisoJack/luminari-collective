import { mkdir,readFile,writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { render,pages,origin,meta } from '../.render/render.js'
const base=await readFile('dist/index.html','utf8')
const escape=s=>s.replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]))
for(const path of [...Object.keys(pages),'/404']){
 const m=meta(path)
 const schema={ '@context':'https://schema.org','@type':'Organization',name:'Luminari Collective',url:origin,logo:origin+'/brand/logo-email.png',telephone:'+27716398188',areaServed:'South Africa'}
 const metadata='<meta name="description" content="'+escape(m.description)+'"><meta name="robots" content="'+(m.valid?'index,follow':'noindex,follow')+'"><link rel="canonical" href="'+m.url+'">'+Object.entries({title:m.title,description:m.description,url:m.url,type:'website',image:origin+'/brand/hero.webp',site_name:'Luminari Collective',locale:'en_ZA'}).map(([k,v])=>'<meta property="og:'+k+'" content="'+escape(v)+'">').join('')+'<script type="application/ld+json">'+JSON.stringify(schema)+'</script>'
 const html=base.replace('<title>Luminari Collective</title>','<title>'+escape(m.title)+'</title>').replace('<!--meta-->',metadata).replace('<div id="root"></div>',()=>'<div id="root">'+render(path)+'</div>')
 const output=path==='/404'?'dist/404.html':join('dist',path,'index.html')
 await mkdir(join(output,'..'),{recursive:true});await writeFile(output,html)
}
await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(pages).map(p=>'<url><loc>'+meta(p).url+'</loc></url>').join('')+'</urlset>')
await writeFile('dist/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml\n')
