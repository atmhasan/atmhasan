import { readFileSync, writeFileSync } from 'node:fs';
const read = name => JSON.parse(readFileSync(`public/data/${name}.json`, 'utf8'));
const write = (path, value) => writeFileSync(path, value, 'utf8');
const site = read('site'), profile = read('profile');
const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
site.dateModified = date;
write('public/data/site.json', JSON.stringify(site, null, 2)+'\n');
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ref = id => ({'@id':site.url+'#'+id});
const graph = {'@context':'https://schema.org','@graph':[
 {'@type':'WebSite',...ref('website'),url:site.url,name:site.siteName,publisher:ref('person')},
 {'@type':'ProfilePage',...ref('profile-page'),url:site.url,name:site.title,description:site.description,dateModified:date,mainEntity:ref('person'),isPartOf:ref('website'),breadcrumb:ref('breadcrumbs')},
 {'@type':'Person',...ref('person'),name:'A T M Hasan',alternateName:['ATM Hasan','A. T. M. Hasan','ATM Hassan','A T M Hassan'],jobTitle:'Senior Software Engineer & Technical Lead',url:site.url,image:new URL(profile.profileImage,site.url).href,email:'mailto:info@atmhasan.com',telephone:profile.phone,address:{'@type':'PostalAddress',addressLocality:'Kuala Lumpur',addressCountry:'MY'},sameAs:profile.socialLinks.map(x=>x.url),knowsAbout:site.keywords,alumniOf:read('education').items.filter(x=>x.endDate!=='Present').map(x=>({'@type':'CollegeOrUniversity',name:x.institution})),affiliation:read('education').items.filter(x=>x.endDate==='Present').map(x=>({'@type':'CollegeOrUniversity',name:x.institution})),contactPoint:[{'@type':'ContactPoint',contactType:'Business and consulting',email:'info@atmhasan.com'},{'@type':'ContactPoint',contactType:'Direct recruitment',email:'atmhasan.oop@gmail.com'}],hasCredential:[['Google Cloud','Building Scalable Java Microservices with Spring Boot and Spring Cloud (coursework)'],['Red Hat','Red Hat Certified System Administrator (RHCSA)'],['Oracle','Oracle Certified Professional, Java SE 6 Programmer']].map(([issuer,name])=>({'@type':'EducationalOccupationalCredential',name,recognizedBy:{'@type':'Organization',name:issuer}}))},
 ...read('publications').items.filter(x=>x.visible).map(x=>({'@type':'ScholarlyArticle',...ref(x.id),headline:x.title,author:x.authors.map(name=>name==='A. T. M. Hasan'?ref('person'):{'@type':'Person',name}),description:x.status})),
 {'@type':'BreadcrumbList',...ref('breadcrumbs'),itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:site.url}]},
]};
write('src/data/seo-schema.json',JSON.stringify(graph,null,2)+'\n');
let html=readFileSync('index.html','utf8');
html=html.replace(/<title>.*?<\/title>/s,`<title>${esc(site.title)}</title>`);
const values={description:site.description,keywords:site.keywords.join(', '),'og:title':site.title,'twitter:title':site.title,'og:description':site.description,'twitter:description':site.description,'og:image:alt':site.imageAlt,'twitter:image:alt':site.imageAlt};
for(const [key,value] of Object.entries(values)) html=html.replace(new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*`),(_,prefix)=>prefix+esc(value));
html=html.replace(/<script id="profile-structured-data" type="application\/ld\+json">.*?<\/script>/s,`<script id="profile-structured-data" type="application/ld+json">${JSON.stringify(graph).replace(/</g,'\\u003c')}</script>`);
const section=(id,title,body)=>`<section id="${id}"><h2>${esc(title)}</h2>${body}</section>`;
const para=text=>`<p>${esc(text)}</p>`;
let body=`<header><a href="${site.url}">A T M Hasan</a></header><main><section id="home"><h1>A T M Hasan</h1>${para(profile.headline)}${para(profile.summary)}<a href="#contact">Start a Conversation</a></section>`;
body+=section('about','About Me',para(read('about').summary));
body+=section('research','Research Focus',para(read('research').summary));
for(const [key,title] of [['experience','Professional Experience'],['projects','Featured Projects'],['education','Education & Research'],['publications','Publications'],['certifications','Certifications']]) body+=section(key,title,read(key).items.filter(x=>x.visible).sort((a,b)=>a.sortOrder-b.sortOrder).map(x=>`<article><h3>${esc(x.title||x.degree||x.name)}</h3>${['organization','institution','location','startDate','endDate','summary','description','focus','grade','issuer','date','status'].filter(k=>x[k]).map(k=>para(x[k])).join('')}${x.techStack?para(x.techStack.join(', ')):''}${x.responsibilities?.map(para).join('')||''}${x.roles?.map(r=>`<h4>${esc(r.title)}</h4>${para(r.startDate+' – '+r.endDate)}${r.responsibilities.map(para).join('')}`).join('')||''}</article>`).join(''));
body+=section('skills','Technical Skills',read('skills').groups.map(g=>`<h3>${esc(g.label)}</h3>${para(g.items.join(', '))}`).join(''));
body+=section('engagement','Additional Professional Engagement',para('Rapporteur (Official Appointment) | National Cyber Security Summit (NCSS) 2026, PICC, Putrajaya | Jul 2026')+para('Appointed by NACSA to document and synthesize high-level discussions among government, industry, academia, and cybersecurity leaders.'));
body+=section('contact','Contact',`<a href="/${profile.cvUrl}" download>Download CV</a> <a href="mailto:info@atmhasan.com">info@atmhasan.com</a> <a href="tel:+60197170089">${esc(profile.phone)}</a> <a href="https://wa.me/60197170089">WhatsApp</a> ${profile.socialLinks.map(x=>`<a href="${esc(x.url)}">${esc(x.label)}</a>`).join(' ')}`)+'</main><footer>A T M Hasan · Kuala Lumpur, Malaysia</footer>';
html=html.replace(/<div id="root">.*?<\/div>(?=\s*(?:<noscript>|<script type="module"))/s,`<div id="root">${body}</div>`).replace(/\s*<noscript>.*?<\/noscript>/s,'');
write('index.html',html);
write('public/robots.txt',['*','Googlebot','Bingbot','OAI-SearchBot','ChatGPT-User','GPTBot','ClaudeBot','PerplexityBot','Applebot'].map(bot=>`User-agent: ${bot}\nAllow: /\n`).join('\n')+'\nSitemap: '+site.url+'sitemap.xml\n');
write('public/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[site.url,new URL(profile.cvUrl,site.url).href].map(url=>`<url><loc>${esc(url)}</loc><lastmod>${date}</lastmod></url>`).join('')}</urlset>\n`);
const summary=`# A T M Hasan\n\nA T M Hasan (also searched as ATM Hasan, A. T. M. Hasan, ATM Hassan or A T M Hassan) is a Kuala Lumpur-based Senior Software Engineer & Technical Lead.\n\n${profile.summary}\n\nPrimary business contact: info@atmhasan.com\nDirect recruitment / CV email: atmhasan.oop@gmail.com\nPhone: ${profile.phone}\n\n## Verified production highlights\n- Election platform: 25% better performance under heavy load; AWS EC2 (Linux).\n- Telecom EDMS: 35% faster document retrieval.\n- Banking workflow automation: 20% faster document retrieval.\n- Production LHDN MyInvois integration: PHP, MySQL, OAuth2, UBL-JSON and digital signatures.\n- Six-member remote engineering team across five countries.\n\n## Research\nOngoing PhD, UniKL-MIIT: privacy-preserving multimodal RAG. Local prototypes and ColQwen2 research pilots; no commercial production AI claim.\n\n## Canonical links\n${[site.url,...profile.socialLinks.map(x=>x.url),new URL(profile.cvUrl,site.url).href].map(x=>'- '+x).join('\n')}\n`;
write('public/llms.txt',summary);
const strip=body.replace(/<\/(?:p|h[1-6]|article|section|details|summary)>/g,'\n\n').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"');
write('public/llms-full.txt',summary+'\n## Full portfolio profile\n\n'+strip);
console.log(`Generated SEO: ${site.title.length}-character title; ${site.description.length}-character description; ${graph['@graph'].length} schema nodes.`);
