import { readFile, writeFile, mkdir, stat, rm } from "node:fs/promises";
import { BUSINESS, CATALOGUE } from "../src/anvi-ai/business.mjs";
import { SEO_PAGES, SEO_HOME } from "../src/seo-data.mjs";
import { renderHome, productImages } from "../.seo-build/seo-entry.js";

const base = BUSINESS.website.replace(/\/$/, "");
const absolute = p => base + p;
const escape = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const asJsonLd = obj => '<script type="application/ld+json">'+JSON.stringify(obj).replace(/</g,"\\u003c")+'</script>';
const menuPath = page => '/menu/'+page.id+'/';
const productPrice = p => p.pricePerKg ? p.pricePerKg / 2 : p.price;
const money = n => "₹" + Number(n).toLocaleString("en-IN", {maximumFractionDigits:2});
const imageFor = p => productImages["./assets/products/"+p.imageFile];
const orderLink = p => "/?product="+encodeURIComponent(p.id)+"#order-form";

for(const p of CATALOGUE){
 const image=imageFor(p);
 if (!image || !image.startsWith("/assets/")) throw Error("Missing image for "+p.name);
 await stat("dist"+image);
}
const bakery = {
 "@type":"Bakery", "@id":base+"/#bakery", name:BUSINESS.name,
 url:base+"/", description:SEO_HOME.description, telephone:"+"+BUSINESS.whatsapp,
 image:[absolute("/bakery-preview.jpg")], logo:absolute("/anvi-favicon-192.png"),
 address:{"@type":"PostalAddress", streetAddress:"Khanpur Masodha, Jyoti Sadan", addressLocality:"Ayodhya", addressRegion:"Uttar Pradesh", addressCountry:"IN"},
 openingHoursSpecification:[{"@type":"OpeningHoursSpecification",dayOfWeek:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],opens:"10:00",closes:"21:00"}],
 hasMap:"https://maps.app.goo.gl/MoMVDRG4NRkCXJKy9?g_st=aw",
 hasMenu:absolute("/#catalogue")
};
const site = {"@type":"WebSite","@id":base+"/#website",name:BUSINESS.name,url:base+"/",publisher:{"@id":base+"/#bakery"},inLanguage:"en-IN"};
const homeSchema={"@context":"https://schema.org","@graph":[bakery,site,{"@type":"WebPage","@id":base+"/#webpage",url:base+"/",name:SEO_HOME.title,description:SEO_HOME.description,isPartOf:{"@id":site["@id"]},about:{"@id":bakery["@id"]}}]};

let home=await readFile("dist/index.html","utf8");
if(!home.includes("<div id=\"root\"></div>")||!home.includes("<!-- ANVI_SEO_SCHEMA -->"))throw Error("HTML template missing expected SEO slots");
home=home.replace("<!-- ANVI_SEO_SCHEMA -->",()=>asJsonLd(homeSchema));
// Render the real page markup for every visitor, not a separate crawler-only site.
// React's existing createRoot mounts the interactive application, ensuring fresh date/form state.
home=home.replace('<div id="root"></div>',()=>'<div id="root">'+renderHome()+'</div>');
await writeFile("dist/index.html",home);
const navigation = SEO_PAGES.map(p=>'<a href="'+menuPath(p)+'">'+escape(p.label)+'</a>').join("");
const css = `
*{box-sizing:border-box}body{margin:0;background:#fffaf7;color:#302226;font:16px/1.65 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}a{color:#713b47;text-underline-offset:3px}a:focus-visible{outline:2px solid #713b47;outline-offset:4px}header{background:#fff;border-bottom:1px solid #efdfd9;padding:16px 5%}header .inner{max-width:1180px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:15px;flex-wrap:wrap}.brand{font:bold 24px Georgia,serif;color:#713b47;text-decoration:none}.brand img{width:42px;height:42px;vertical-align:middle;margin-right:9px;border-radius:8px}.cta{display:inline-block;border-radius:999px;padding:10px 20px;background:#713b47;color:#fff;text-decoration:none;font-weight:650}.container{max-width:1180px;margin:auto;padding:35px 5% 65px}.breadcrumb{font-size:13px}h1,h2{font-family:Georgia,serif;line-height:1.16;margin:26px 0 15px}h1{font-size:clamp(32px,5vw,50px)}h2{font-size:28px}.intro{max-width:800px;color:#665357;margin-bottom:22px}.menu-nav{display:flex;gap:10px;overflow-x:auto;padding:12px 0 18px}.menu-nav a{white-space:nowrap;border:1px solid #e3cecb;border-radius:30px;padding:7px 13px;text-decoration:none;background:#fff;font-size:14px}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px 18px;margin-top:22px}.p{min-width:0}.p img{width:100%;aspect-ratio:1/1.08;object-fit:cover;display:block;border-radius:15px;background:#f0e3de}.p h2{font-size:21px;margin:12px 0 5px}.p span{font-size:13px;color:#786368}.price{margin:6px 0 12px}.price strong{font-size:19px;color:#713b47}.p .cta{font-size:13px;padding:9px 12px}.box{margin-top:44px;padding:25px;background:#f5e9e4;border-radius:20px}.box h2{margin-top:0}.box p{max-width:760px}.box .cta{margin:6px 7px 6px 0}footer{background:#39282b;color:#fff;padding:26px 5%}footer a{color:#f5d6ce}footer .inner{max-width:1180px;margin:auto}footer p{margin:4px 0}.offer{padding:13px 16px;margin:16px 0;background:#f8e4d1;border-radius:12px;color:#542b36}@media(max-width:800px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:560px){.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 12px}.p h2{font-size:18px}.container{padding-top:22px}.p .cta{padding:8px 11px}.brand{font-size:20px}.brand img{width:34px;height:34px}.cta{padding:9px 15px;font-size:14px}.box{padding:20px}}
`;
await mkdir("dist/menu",{recursive:true});
await writeFile("dist/menu/menu.css",css);
for(const page of SEO_PAGES){
 const items=CATALOGUE.filter(p=>p.group===page.id);
 if(!items.length) throw Error("Empty menu: "+page.id);
 const path=menuPath(page),url=absolute(path), title=page.title+" | "+BUSINESS.name;
 const schema={"@context":"https://schema.org","@graph":[
 {"@type":"CollectionPage","@id":url+"#page",url,name:title,description:page.description,isPartOf:{"@id":base+"/#website"},about:{"@id":base+"/#bakery"},mainEntity:{"@id":url+"#items"}},
 {"@type":"ItemList","@id":url+"#items",name:page.label,itemListElement:items.map((p,i)=>({"@type":"ListItem",position:i+1,name:p.name,url:absolute(orderLink(p))}))},
 {"@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Anvi Bakers",item:base+"/"},{"@type":"ListItem",position:2,name:page.label,item:url}]}
 ]};
 const cards=items.map(p=>`<article class="p"><img src="${escape(imageFor(p))}" alt="${escape(p.name)}" loading="lazy" decoding="async"><h2>${escape(p.name)}</h2><span>${escape(p.category)}</span><p class="price"><strong>${money(productPrice(p))}</strong> / ${escape(page.unit)}</p><a class="cta" href="${escape(orderLink(p))}">Choose product</a></article>`).join("");
 const offer=page.id==="cakes"&&BUSINESS.offer.enabled?`<p class="offer"><strong>Special offer:</strong> ${escape(BUSINESS.offer.text)} <a href="/#offers">See offer</a></p>`:"";
 const doc=`<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}</title><meta name="description" content="${escape(page.description)}"><meta name="robots" content="index, follow, max-image-preview:large"><link rel="canonical" href="${escape(url)}"><link rel="icon" type="image/png" sizes="96x96" href="/anvi-favicon.png"><link rel="apple-touch-icon" href="/anvi-favicon-192.png"><meta property="og:type" content="website"><meta property="og:site_name" content="Anvi Bakers"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(page.description)}"><meta property="og:url" content="${escape(url)}"><meta property="og:image" content="${escape(absolute(imageFor(items[0])))}"><meta name="twitter:card" content="summary_large_image"><link rel="stylesheet" href="/menu/menu.css">${asJsonLd(schema)}</head><body><header><div class="inner"><a class="brand" href="/"><img src="/anvi-favicon.png" alt="">Anvi Bakers</a><a class="cta" href="/#order-form">Order now</a></div></header><main class="container"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> / ${escape(page.label)}</nav><h1>${escape(page.title)}</h1><p class="intro">${escape(page.intro)}</p><nav class="menu-nav" aria-label="More bakery categories">${navigation}</nav>${offer}<div class="grid">${cards}</div><p>Listed menu prices. Stock, delivery charge and final order details are confirmed by Anvi Bakers.</p><section class="box"><h2>${page.id==="cakes"?"Custom cake enquiries":"Ready to place an order?"}</h2><p>${page.id==="cakes"?escape(BUSINESS.customisation):"Choose an item above to open the existing order form. Enter your preferred quantity, date and delivery address."}</p><p>${escape(BUSINESS.delivery)}</p><a class="cta" href="/#order-form">Open order form</a><a class="cta" href="https://wa.me/${BUSINESS.whatsapp}">WhatsApp enquiry</a></section></main><footer><div class="inner"><strong>Anvi Bakers</strong><p>${escape(BUSINESS.address)}</p><p><a href="tel:+${BUSINESS.whatsapp}">${escape(BUSINESS.phoneDisplay)}</a> · ${escape(BUSINESS.hours)}</p><p><a href="https://maps.app.goo.gl/MoMVDRG4NRkCXJKy9?g_st=aw" rel="noopener">Get directions</a> · <a href="/">Back to full website</a></p><p>Developed by <a href="https://prudotech.com">PRUDOTECH</a></p></div></footer></body></html>`;
 await mkdir("dist"+path,{recursive:true});
 await writeFile("dist"+path+"index.html",doc);
}
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+
 '<url><loc>'+base+'/</loc><image:image><image:loc>'+absolute("/bakery-preview.jpg")+'</image:loc></image:image></url>\n'+
 SEO_PAGES.map(page=>'<url><loc>'+absolute(menuPath(page))+'</loc>'+CATALOGUE.filter(p=>p.group===page.id).map(p=>'<image:image><image:loc>'+escape(absolute(imageFor(p)))+'</image:loc></image:image>').join('')+'</url>').join('\n')+'\n</urlset>\n';
await writeFile("dist/sitemap.xml",sitemap);
await writeFile("dist/robots.txt","User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: "+base+"/sitemap.xml\n");
await writeFile("dist/404.html",'<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Anvi Bakers</title><link rel="stylesheet" href="/menu/menu.css"></head><body><main class="container"><h1>Page not found</h1><p>Explore the latest bakery menu instead.</p><a class="cta" href="/">Visit Anvi Bakers</a></main></body></html>');
await rm(".seo-build",{recursive:true,force:true});
console.log("SEO generated: pre-rendered home, "+SEO_PAGES.length+" crawlable menu pages, sitemap and branded metadata.");
