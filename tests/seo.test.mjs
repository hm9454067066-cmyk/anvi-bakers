import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { SEO_PAGES } from "../src/seo-data.mjs";
import { BUSINESS, CATALOGUE } from "../src/anvi-ai/business.mjs";
const get = p=>readFile("dist"+p,"utf8");
const schemas=html=>Array.from(html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g),m=>JSON.parse(m[1]));
test("homepage has pre-rendered original catalogue, order form and canonical",async()=>{
 const h=await get("/index.html");
 assert(h.includes('rel="canonical" href="https://anvibakers.com/"'));
 assert(h.includes('id="order-form"'));
 for(const p of CATALOGUE)assert(h.includes(p.name.replace(/&/g,"&amp;")),p.name);
 assert.equal((h.match(/class="anvi-item-card"/g)||[]).length,CATALOGUE.length);
 assert.equal((h.match(/<h1[ >]/g)||[]).length,1);
 for(const p of SEO_PAGES) assert(h.includes('href="/menu/'+p.id+'/"'));
 const graph=schemas(h)[0]["@graph"];
 assert.equal(graph.find(s=>s["@type"]==="Bakery").telephone,"+"+BUSINESS.whatsapp);
 assert(graph.some(s=>s["@type"]==="WebSite"));
});
test("7 actual category pages have canonical, own products, images, ordering and valid structured data",async()=>{
 for(const page of SEO_PAGES){
  const h=await get("/menu/"+page.id+"/index.html");
  assert(h.includes('rel="canonical" href="https://anvibakers.com/menu/'+page.id+'/"'));
  assert.equal((h.match(/<h1[ >]/g)||[]).length,1);
  const items=CATALOGUE.filter(x=>x.group===page.id);
  assert.equal((h.match(/<article class="p">/g)||[]).length,items.length);
  for(const p of items){
    assert(h.includes(p.name.replace(/&/g,"&amp;")));
    assert(h.includes("/?product="+p.id+"#order-form"));
    const price="₹"+Number(p.pricePerKg?p.pricePerKg/2:p.price).toLocaleString("en-IN",{maximumFractionDigits:2});
    assert(h.includes(price));
  }
  for(const [,img] of h.matchAll(/<img src="([^"]+)"/g)) await stat("dist"+img);
  assert(schemas(h)[0]["@graph"].some(x=>x["@type"]==="BreadcrumbList"));
 }
});
test("robots, sitemap, brand icon, fallback 404 and data exist",async()=>{
 const sitemap=await get("/sitemap.xml");
 assert.equal((sitemap.match(/<url>/g)||[]).length,SEO_PAGES.length+1);
 for(const page of SEO_PAGES)assert(sitemap.includes("<loc>https://anvibakers.com/menu/"+page.id+"/</loc>"));
 for(const [,img] of sitemap.matchAll(/<image:loc>https:\/\/anvibakers.com([^<]+)<\/image:loc>/g))await stat("dist"+img);
 assert((await get("/robots.txt")).includes("Sitemap: https://anvibakers.com/sitemap.xml"));
 assert((await get("/404.html")).includes('content="noindex"'));
 for(const name of ["anvi-favicon.png","anvi-favicon-192.png","bakery-preview.jpg","anvi-ai-catalogue.json"])await stat("dist/"+name);
});
