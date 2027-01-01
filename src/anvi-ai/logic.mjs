// PRUDOTECH reusable business functions. No inference or networking in this module.
export const money = n => "₹" + Number(n).toLocaleString("en-IN", {maximumFractionDigits: 2});
export const basePrice = p => p.pricePerKg ? p.pricePerKg / 2 : p.price;
export const unit = p => p.pricePerKg ? "500g" : p.group === "cookies" ? "250g" : p.group === "cold-drinks" ? "2 litre" : "piece";
export const todayIndia = () => new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
export function privateText(s) {
  return /(?:\+?91[\s-]?)?[6-9]\d{9}\b|\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|\b\d{6}\b|(?:my address|mera address|ghar ka pata|मेरा पता|my (?:phone|mobile|name)|मेरा नंबर|mera (?:number|naam))\s*[:=]?\s*\S/i.test(s);
}
export function redact(s) {
  return String(s).replace(/(?:\+?91[\s-]?)?[6-9]\d{9}\b/g,"[phone removed]").replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi,"[email removed]").replace(/\b\d{6}\b/g,"[PIN removed]").slice(0,1000);
}
export function language(q) {
  return /[\u0900-\u097f]/.test(q) ? "hi" : /\b(kya|hai|chahiye|batao|btao|kitna|kitne|mere|mujhe|karo|wala|wali|andar|kaise|konsa|kaun|rupe|rupaye|liye|karo|kharid|milta|milega|acha|accha|achha|bhejo|sakta|karna)\b/i.test(q) ? "hinglish" : "en";
}
const say=(lang,en,hi,hing)=>lang==="hi"?hi:lang==="hinglish"?hing:en;
export function parseBudget(q) {
 const m = q.match(/(?:₹|rs\.?\s*|inr\s*|budget(?:\s*(?:of|is|=|:|ka))?\s*|under\s*|below\s*|within\s*|less than\s*|up to\s*|upto\s*)\s*(\d[\d,]*(?:\.\d+)?)/i) || q.match(/(\d[\d,]*(?:\.\d+)?)\s*(?:rs\b|rupees?\b|rupaye|रुपये|रुपए|के अंदर|ke andar|tak\b|mein\b|me\b|में|तक|से कम|budget)/i);
 if (!m) return null;
 const n=Number(m[1].replace(/,/g,""));return n>0&&n<=100000?n:null;
}
export function parseWeight(q) {
 const kg=q.match(/\b(\d+(?:\.\d+)?)\s*(?:kg|kilo|किलो)\b/i);
 const g=q.match(/\b(\d+)\s*(?:grams?|g|ग्राम)\b/i);
 return kg?Number(kg[1]):g?Number(g[1])/1000:null;
}
export function orderSubtotal(item,draft) {
 if(!item) return null;
 const q=Number(draft.quantity),w=Number(draft.weight);
 return q>0&&Number.isInteger(q)&&(!item.pricePerKg||w>0) ? (item.pricePerKg?item.pricePerKg*w:item.price)*q : null;
}
export function giftEligible(business,item,draft) {
 return Boolean(business.offer.enabled&&item?.pricePerKg&&business.weights.includes(Number(draft.weight))&&business.quantities.includes(Number(draft.quantity))&&Number(draft.weight)*Number(draft.quantity)>=business.offer.minimumKg);
}
export function detectIntent(question) {
 const q=question.toLowerCase();
 if (/\b(delivery|deliver|shipping|charge|distance|pincode|pin code)\b|डिलीवरी|पहुंच|भेजोगे/.test(q)) return "delivery";
 if (/\b(offer|discount|free|deal|mawa)\b|ऑफर|मुफ्त|छूट/.test(q)) return "offer";
 if (/\b(address|location|hours|opening|closing|contact|phone|whatsapp|number|shop location)\b|पता|समय|नंबर/.test(q)) return "contact";
 if (/\b(custom|customised|customized|design|fondant design|photo cake|customise|personalized)\b|कस्टम|डिजाइन/.test(q)) return "custom";
 if (/\b(stock|available|availability|eggless|egg-less|vegan|allergy)\b|उपलब्ध|एगलेस/.test(q)) return "availability";
 if (/\b(payment|refund|cancel|return policy|cod|upi)\b|भुगतान|रिफंड/.test(q)) return "policy";
 if (/\b(birthday|anniversary|wedding|occasion|engagement|party)\b|जन्मदिन|शादी|सालगिरह/.test(q)) return "occasion";
 if (parseBudget(q)!==null) return "budget";
 if (/\b(place order|order now|book|order|buy|purchase|kharidna)\b|ऑर्डर|मंगवाना/.test(q)) return "order";
 // Only explicit shopping/menu requests; general questions about cake history or recipes can use AI.
 if (/\b(price|prices|rate|cost|menu|catalogue|catalog|flavours|flavors|recommend|suggest|options|products|kitne|kitna)\b|कीमत|दाम|सुझाव|फ्लेवर|मेनू/.test(q)) return "products";
 return null;
}
function matchGroup(q){
 const groups=[["cream-rolls",/cream roll|क्रीम रोल/],["pastries",/pastr|jar|brownie|पेस्ट्री/],["patties",/patt|paneer puff|पैटी/],["muffins",/muffin|मफिन/],["cookies",/cookie|nankhatai|biscuit|कुकी/],["cold-drinks",/cold drink|sprite|thums|thumbs|maaza|कोल्ड ड्रिंक/],["cakes",/cake|केक/]];
 return groups.find(([,r])=>r.test(q.toLowerCase()))?.[0]||null;
}
export function recommend(products,q,options={}){
 const text=q.toLowerCase(),group=matchGroup(text)||options.group||(["occasion","budget"].includes(options.intent)?"cakes":null);
 const budget=parseBudget(q)??options.budget??null;
 const w=parseWeight(q)??options.weight??0.5;
 const eligible=products.filter(p=>p.availability!=="out_of_stock"&&(!group||p.group===group)&&(!Number.isFinite(budget)||(p.pricePerKg?p.pricePerKg*w:p.price)<=budget));
 const ids=new Set(options.ids||[]);
 const words=text.match(/chocolate|truffle|red velvet|black forest|butterscotch|strawberry|pineapple|vanilla|fruit|fondant|blueberry|white forest|paneer|potato|coconut|nankhatai|brownie|sprite|maaza|थ्रफल|चॉकलेट|वनीला|स्ट्रॉबेरी/g)||[];
 const aliases={"चॉकलेट":"chocolate","वनीला":"vanilla","स्ट्रॉबेरी":"strawberry","थ्रफल":"truffle"};
 const score=p=>{const n=p.name.toLowerCase();return (text.includes(n)?100:0)+words.reduce((s,v)=>s+(n.includes(aliases[v]||v)?12:0),0)+(ids.has(p.id)?6:0)+(/wedding|शादी|engagement/.test(text)&&/fondant|fruit|red velvet/.test(n)?9:0)+(/anniversary|सालगिरह/.test(text)&&/red velvet|truffle|fruit/.test(n)?8:0)+(/birthday|जन्मदिन/.test(text)&&/chocolate|butterscotch|black forest/.test(n)?7:0);};
 const exact=eligible.filter(p=>text.includes(p.name.toLowerCase()));
 return (exact.length?exact:eligible).sort((a,b)=>score(b)-score(a)||(budget!==null?basePrice(a)-basePrice(b):0)).slice(0,6);
}
export function businessReply(business,products,question,opts={}){
 const lang=opts.lang||language(question), intent=opts.intent||detectIntent(question);
 const reply=(text,ids=[],action=null,quoteWeight=null)=>({text,ids,action,quoteWeight,source:"catalogue"});
 const disclaimer=say(lang,"Listed prices are from our menu; stock and delivery are confirmed by the bakery.","कीमतें मेनू की हैं; स्टॉक और डिलीवरी की पुष्टि बेकरी करेगी।","Ye menu ke rates hain; stock aur delivery bakery confirm karegi.");
 switch(intent){
  case "delivery": return reply(say(lang,business.delivery,"अयोध्या में स्थानीय डिलीवरी के लिए पूछें। सही पता, शुल्क और समय की पुष्टि बेकरी करेगी।","Ayodhya mein local delivery ke liye request karein. Exact address, delivery charge aur time bakery WhatsApp par confirm karegi."),[],"order");
  case "contact": return reply(business.name+"\n"+business.address+"\n"+business.phoneDisplay+"\n"+business.hours,[],"contact");
  case "offer": return reply(business.offer.enabled?say(lang,"Buy "+business.offer.minimumKg+" kg or more of cake and get one "+business.offer.gift+" FREE per order. Bakery confirms availability.","कम से कम "+business.offer.minimumKg+" kg केक ऑर्डर पर एक "+business.offer.gift+" मुफ्त। स्टॉक की पुष्टि बेकरी करेगी।",business.offer.minimumKg+" kg ya zyada cake par ek "+business.offer.gift+" FREE. Stock bakery confirm karegi."):say(lang,"There is no active offer in the current catalogue.","अभी मेनू में कोई सक्रिय ऑफर नहीं है।","Abhi catalogue mein active offer nahi hai."),business.offer.enabled?recommend(products,"cakes",{intent:"products"}).slice(0,3).map(p=>p.id):[]);
  case "custom":return reply(say(lang,business.customisation,"आप केक का फ्लेवर, मैसेज और डिजाइन बता सकते हैं। कस्टम कीमत और समय बेकरी पुष्टि करेगी।","Cake ka flavour, message aur design bata sakte hain. Custom price aur time bakery confirm karegi."),[],"custom");
  case "availability":return reply(say(lang,business.availability,"मेनू में उत्पाद हैं, लेकिन लाइव स्टॉक उपलब्ध नहीं है। एगलेस, एलर्जी और स्टॉक की पुष्टि बेकरी से करें।","Menu available hai, lekin live stock track nahi hota. Eggless/allergy aur availability bakery se confirm karein."),recommend(products,question,{ids:opts.ids}).slice(0,3).map(p=>p.id),"contact");
  case "policy":return reply(say(lang,business.payment+" Cancellation/refund terms are not listed.", "भुगतान, डिलीवरी शुल्क और रद्द करने की शर्तें बेकरी से पुष्टि करें।", "Payment, delivery charge aur cancellation/refund bakery se confirm karein."),[],"contact");
  case "order":
  case "occasion":
  case "products":
  case "budget":{
   const b=parseBudget(question)??opts.budget??null, w=parseWeight(question)??opts.weight??0.5;
   const suggested=recommend(products,question,{intent,ids:opts.ids,budget:b,weight:w,group:opts.group});
   if(!suggested.length)return reply(say(lang,"I couldn't find a matching menu item within those options. Try another budget or ask for a custom quote.","इन विकल्पों में कोई उत्पाद नहीं मिला। बजट बदलें या कस्टम कीमत पूछें।","Is budget/options mein matching product nahi mila. Budget change karein ya custom quote lein."),[],"custom");
   const heading=b!==null?say(lang,"Options within "+money(b)+" (cake budget calculated for "+w+" kg, delivery extra)."," "+money(b)+" तक के विकल्प ("+w+" kg केक के लिए, डिलीवरी अलग)।",money(b)+" ke andar options ("+w+" kg cake ke liye, delivery extra)."):intent==="occasion"?say(lang,"Here are a few matching celebration cakes.","आपके अवसर के लिए ये केक अच्छे विकल्प हैं।","Aapke occasion ke liye ye cake options ache hain."):say(lang,"Here are some choices from our current menu.","हमारे वर्तमान मेनू के कुछ विकल्प।","Hamare current menu se kuch options.");
   return reply(heading+" "+disclaimer,suggested.map(p=>p.id),intent==="order"?"order":null,w);
  }
  default:return null;
 }
}
export function unavailableReply(q,business,products){
 return businessReply(business,products,q)||{source:"offline",text:say(language(q),"Live AI is currently unavailable. I can still show menu prices, suggest cakes by budget, and prepare an order. Try an example below.","लाइव AI अभी उपलब्ध नहीं है। मेनू, बजट केक और ऑर्डर सुविधा चालू है।","Live AI abhi unavailable hai. Menu, budget recommendations aur ordering abhi bhi working hain."),ids:[],action:null};
}
export function validateDraft(business,item,d){
 if (!d.name.trim()||d.name.trim().length<2) return "Enter your name.";
 if (!/^[6-9]\d{9}$/.test(d.phone)) return "Enter a valid 10-digit Indian mobile number.";
 if (!item&&!d.custom) return "Choose a product.";
 if ((item?.pricePerKg||d.custom)&&!business.weights.includes(Number(d.weight))) return "Choose a cake weight.";
 if (!business.quantities.includes(Number(d.quantity))) return "Choose a valid quantity.";
 if (!d.date||d.date<todayIndia()) return "Choose a valid delivery date.";
 if (!business.deliveryTimes.includes(d.deliveryTime)) return "Choose a delivery time.";
 if (!d.house.trim()||!d.street.trim()||!d.city.trim()||!/^\d{6}$/.test(d.pincode)) return "Complete the delivery address and 6-digit PIN.";
 if (d.custom&&!d.requirements.trim()) return "Describe the custom cake you want.";
 return "";
}
export function makeOrderSummary(business,item,d){
 const total=orderSubtotal(item,d),gift=giftEligible(business,item,d);
 const text=[d.custom?"Custom cake enquiry":"Order request", "Name: "+d.name,"Phone: +91 "+d.phone,
 "Product: "+(item?.name||"Custom cake (quote required)"),"Weight: "+(item?.pricePerKg?d.weight+" kg":d.custom?d.weight+" kg (requested)":"N/A"),"Quantity: "+d.quantity,
 "Subtotal: "+(total===null?"To be quoted by bakery":money(total)),gift?"Offer: 1 "+business.offer.gift+" FREE (₹0)":"",
 "Delivery charge: To be confirmed by bakery","Final total: "+(total===null?"To be quoted":money(total)+" + delivery charge"),
 "Delivery date: "+d.date,"Preferred time: "+d.deliveryTime,"Address: "+[d.house,d.street,d.city,d.pincode,d.landmark].filter(Boolean).join(", "),"Special requirements: "+(d.requirements||"None"),
 "Please confirm availability, delivery serviceability, charge and final total."].filter(Boolean).join("\n");
 return {text,total,gift,whatsappUrl:"https://wa.me/"+business.whatsapp+"?text="+encodeURIComponent("Hello "+business.name+",\n\n"+text+"\n\nPrepared using "+business.assistantName+".")};
}
