import { useEffect, useRef, useState } from "react";
import { basePrice, unit, money, todayIndia, unavailableReply, validateDraft, makeOrderSummary, privateText, redact, language, orderSubtotal, giftEligible } from "./logic.mjs";
import "./assistant.css";

const WELCOME = "Hey! 👋 I'm Anvi AI, your personal cake assistant. Looking for something delicious today? 🎂";
const initial = business => [{role:"assistant",text: business.assistantName==="Anvi AI"?WELCOME:"Hey! I'm "+business.assistantName+", your personal business assistant.",source:"welcome",ids:[]}];
const emptyDraft = () => ({productId:"",custom:false,weight:"1",quantity:"1",name:"",phone:"",house:"",street:"",city:"",pincode:"",landmark:"",date:todayIndia(),deliveryTime:"",requirements:""});
const examples = [
 "Birthday cake under ₹500", "Show me the New Year offer", "I want a custom cake", "Delivery details"
];
const ENDPOINT = import.meta.env.VITE_ANVI_AI_URL || "/api/anvi-ai/chat";
const SpeechRecognition = typeof window!=="undefined"&&(window.SpeechRecognition||window.webkitSpeechRecognition);

function Avatar({small=false}) {
 return <span className={"anvai-avatar"+(small?" anvai-avatar-small":"")} aria-hidden="true"><span>🎂</span><i/></span>;
}
function ProductCard({product,onChoose,quoteWeight}){
 return <button type="button" className="anvai-product" onClick={()=>onChoose(product,quoteWeight)}>
   <div className="anvai-product-image">{product.image?<img src={product.image} alt={product.name} loading="lazy" />:<span>{product.name}</span>}</div>
   <span className="anvai-product-name">{product.name}</span>
   <strong>{money(basePrice(product))} <small>/ {unit(product)}</small></strong>
   {product.pricePerKg&&Number(quoteWeight)>0&&Number(quoteWeight)!==0.5&&<strong className="anvai-quote">{money(product.pricePerKg*Number(quoteWeight))} / {quoteWeight} kg</strong>}
   <span className="anvai-product-action">Choose product <span aria-hidden="true">→</span></span>
 </button>;
}
function DraftForm({business,products,draft,setDraft,onReview,onUseForm,error}){
 const selected=products.find(p=>p.id===draft.productId);
 const set=(key,val)=>setDraft(prev=>({...prev,[key]:val}));
 const field=(key,label,props={})=><label className="anvai-field">{label}<input value={draft[key]} onChange={e=>set(key,e.target.value)} {...props}/></label>;
 const subtotal=orderSubtotal(selected,draft);
 return <form className="anvai-order" onSubmit={onReview}>
   <h3>{draft.custom?"Custom cake enquiry":"Build your order"}</h3>
   <p className="anvai-note">Your contact and address stay in this browser until you choose WhatsApp or the website form. The bakery confirms the order.</p>
   <label className="anvai-field">Product
     <select value={draft.custom?"__custom":draft.productId} required onChange={e=>setDraft(prev=>({...prev,custom:e.target.value==="__custom",productId:e.target.value==="__custom"?"":e.target.value}))}>
       <option value="">Select product</option><option value="__custom">Custom cake — request a quote</option>
       {products.map(p=><option key={p.id} value={p.id}>{p.name} · {money(basePrice(p))}/{unit(p)}</option>)}
     </select>
   </label>
   {selected&&<div className="anvai-selected">{selected.image&&<img src={selected.image} alt="" />}<div><strong>{selected.name}</strong><p>{money(basePrice(selected))} / {unit(selected)}</p></div></div>}
   <div className="anvai-fields">
    {(selected?.pricePerKg||draft.custom)&&<label className="anvai-field">Cake weight<select value={draft.weight} required onChange={e=>set("weight",e.target.value)}>{business.weights.map(w=><option key={w} value={w}>{w} kg</option>)}</select></label>}
    <label className="anvai-field">Quantity<select value={draft.quantity} required onChange={e=>set("quantity",e.target.value)}>{business.quantities.map(q=><option key={q} value={q}>{q}</option>)}</select></label>
   </div>
   <label className="anvai-field">{draft.custom?"Flavour, design and cake message (required)":"Flavour changes, cake message or special instructions"}<textarea rows="2" maxLength={500} required={draft.custom} value={draft.requirements} placeholder="E.g. Happy Birthday, chocolate, design…" onChange={e=>set("requirements",e.target.value)}/></label>
   <div className="anvai-fields">
    {field("name","Name",{required:true,minLength:2,maxLength:80,autoComplete:"name",placeholder:"Your name"})}
    <label className="anvai-field">Mobile number<input required type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} pattern="[6-9][0-9]{9}" placeholder="10 digits" value={draft.phone} onChange={e=>set("phone",e.target.value.replace(/\D/g,"").slice(0,10))}/></label>
   </div>
   {field("house","House / building",{required:true,maxLength:100,autoComplete:"address-line1"})}
   {field("street","Street / locality",{required:true,maxLength:150,autoComplete:"address-line2"})}
   <div className="anvai-fields">
     {field("city","City",{required:true,maxLength:80,autoComplete:"address-level2"})}
     <label className="anvai-field">PIN code<input required type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="postal-code" value={draft.pincode} onChange={e=>set("pincode",e.target.value.replace(/\D/g,"").slice(0,6))}/></label>
   </div>
   {field("landmark","Landmark (optional)",{maxLength:100})}
   <div className="anvai-fields">
     {field("date","Delivery date",{required:true,type:"date",min:todayIndia()})}
     <label className="anvai-field">Preferred delivery time<select required value={draft.deliveryTime} onChange={e=>set("deliveryTime",e.target.value)}><option value="">Choose time</option>{business.deliveryTimes.map(t=><option key={t} value={t}>{t}</option>)}</select></label>
   </div>
   <div className="anvai-total"><span>Product subtotal</span><strong>{subtotal===null?"Quote required":money(subtotal)}</strong></div>
   {giftEligible(business,selected,draft)&&<div className="anvai-gift">🎁 1 {business.offer.gift} FREE — ₹0</div>}
   <p className="anvai-note">Delivery charge, stock and requested time must be confirmed by the bakery.</p>
   {error&&<p className="anvai-error" role="alert">{error}</p>}
   <button className="anvai-primary" type="submit">Review order</button>
   {selected&&<button type="button" className="anvai-secondary" onClick={()=>onUseForm(selected)}>Continue in website form</button>}
 </form>;
}
export default function BusinessAssistant({business,products,onUseForm}){
 const [open,setOpen]=useState(false);
 const [welcome,setWelcome]=useState(true);
 const [closing,setClosing]=useState(false);
 const closeTimer=useRef(null);
 const [messages,setMessages]=useState(()=>initial(business));
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [mode,setMode]=useState("chat");
 const [draft,setDraft]=useState(emptyDraft);
 const [error,setError]=useState("");
 const [hidden,setHidden]=useState(false);
 const [voiceLang,setVoiceLang]=useState("en-IN");
 const [listening,setListening]=useState(false);
 const [voiceStatus,setVoiceStatus]=useState("");
 const requestRef=useRef(null), seq=useRef(0), busyRef=useRef(false), recognition=useRef(null);
 const scrollRef=useRef(null), launchRef=useRef(null), panelRef=useRef(null), closeRef=useRef(null);
 const selected=products.find(p=>p.id===draft.productId);
 const summary=mode==="review"?makeOrderSummary(business,selected,draft):null;
 useEffect(()=>{
   const t=setTimeout(()=>setWelcome(false),7500);
   return ()=>{clearTimeout(t);clearTimeout(closeTimer.current);requestRef.current?.abort();recognition.current?.abort?.();};
 },[]);
 useEffect(()=>{
   if(open&&scrollRef.current)scrollRef.current.scrollTop=mode==="chat"?scrollRef.current.scrollHeight:0;
 },[messages,busy,open,mode]);
 useEffect(()=>{
   if(open){closeRef.current?.focus({preventScroll:true});}
 },[open]);
 useEffect(()=>{
   if(!open)return;
   const handler=e=>{if(e.key==="Escape"){e.stopPropagation();close();}};
   window.addEventListener("keydown",handler);
   return ()=>window.removeEventListener("keydown",handler);
 },[open]);
 useEffect(()=>{
   // Avoid covering existing + / order / submission controls. Hide launcher while actual order form is in view or its rectangle intersects a visible important button.
   let raf=null;
   const check=()=>{
    raf=null;
    const r=launchRef.current?.getBoundingClientRect();
    if(!r)return;
    const form=document.getElementById("order-form")?.getBoundingClientRect();
    const formVisible=!!form&&form.bottom>120&&form.top<window.innerHeight-100;
    const overlap=[...document.querySelectorAll("main button, main a[href], .mobile-menu-btn")].some(node=>{
      if(node.closest(".anvai-root"))return false;
      const b=node.getBoundingClientRect();
      return b.width>0&&b.height>0&&b.left<r.right+4&&b.right>r.left-4&&b.top<r.bottom+4&&b.bottom>r.top-4;
    });
    setHidden(formVisible||overlap);
    if(window.scrollY>140)setWelcome(false);
   };
   const queue=()=>{if(raf===null)raf=requestAnimationFrame(check);};
   window.addEventListener("scroll",queue,{passive:true});window.addEventListener("resize",queue);
   const resize=typeof ResizeObserver!=="undefined"?new ResizeObserver(queue):null;resize?.observe(document.body);
   queue();
   return()=>{window.removeEventListener("scroll",queue);window.removeEventListener("resize",queue);resize?.disconnect();if(raf!==null)cancelAnimationFrame(raf);};
 },[open]);
 function clearChat(){
  seq.current++;requestRef.current?.abort();busyRef.current=false;setBusy(false);setMessages(initial(business));setDraft(emptyDraft());setMode("chat");setMessage("");setError("");window.speechSynthesis?.cancel();recognition.current?.abort?.();setListening(false);
 }
 function close(){setWelcome(false);setClosing(true);window.speechSynthesis?.cancel();recognition.current?.abort?.();setListening(false);clearTimeout(closeTimer.current);closeTimer.current=setTimeout(()=>{setOpen(false);setClosing(false);requestAnimationFrame(()=>{if(!hidden)launchRef.current?.focus({preventScroll:true});});},window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:170);}
 function show(){clearTimeout(closeTimer.current);setClosing(false);setWelcome(false);setOpen(true);}
 function choose(product,quoteWeight){
  setDraft(prev=>({...prev,custom:false,productId:product?.id||prev.productId,weight:product?.pricePerKg?(business.weights.includes(Number(quoteWeight))?String(quoteWeight):"1"):prev.weight,quantity:"1"}));
  setMode("order");setError("");setOpen(true);
 }
 function custom(){setDraft(prev=>({...prev,custom:true,productId:"",weight:"1",quantity:"1"}));setMode("order");setError("");}
 function continueForm(product){ if(!product)return;close();onUseForm?.(product,draft); }
 function review(e){
  e.preventDefault();const problem=validateDraft(business,selected,draft);
  if(problem){setError(problem);return;}setError("");setMode("review");
 }
 async function send(value=message){
  const q=String(value).trim().slice(0,800);
  if(!q||busyRef.current)return;
  setMessage("");setMode("chat");
  if(privateText(q)){
   setMessages(prev=>[...prev,{role:"user",text:"[Personal details not shared with AI]"},{role:"assistant",text:"Please enter your personal details in the private order form below. I won't send them to the AI model.",ids:[],action:"order",source:"catalogue"}]);return;
  }
  const id=++seq.current;
  const history=messages.filter(m=>m.source!=="welcome"&&!privateText(m.text)).slice(-6).map(m=>({role:m.role,content:redact(m.text+(m.ids?.length?"\nProducts shown: "+m.ids.map(id=>products.find(p=>p.id===id)?.name).filter(Boolean).join(", "):""))}));
  setMessages(prev=>[...prev,{role:"user",text:q}].slice(-60));
  busyRef.current=true;setBusy(true);
  let response=null;
  const controller=new AbortController();requestRef.current=controller;
  const timer=setTimeout(()=>controller.abort(),22000);
  try{
   const res=await fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:redact(q),history}),signal:controller.signal});
   if(!res.ok)throw Error("unavailable");
   const data=await res.json();
   if(typeof data.text!=="string"||!["ai","ai-catalogue","catalogue"].includes(data.source))throw Error("invalid response");
   response={...data,text:data.text.slice(0,3000),ids:Array.isArray(data.ids)?data.ids.filter(id=>products.some(p=>p.id===id)).slice(0,6):[]};
  }catch{
   response=unavailableReply(q,business,products);
  }finally{
   clearTimeout(timer);
   if(seq.current===id){
    setMessages(prev=>[...prev,{role:"assistant",...response}].slice(-60));busyRef.current=false;setBusy(false);
   }
  }
 }
 function speak(text){
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){setVoiceStatus("Speech playback is not supported on this browser.");return;}
   window.speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(text.replace(/\n/g," "));utter.lang=language(text)==="hi"?"hi-IN":voiceLang;utter.rate=.95;window.speechSynthesis.speak(utter);
 }
 function listen(){
  if(!SpeechRecognition){setVoiceStatus("Voice input is not supported on this browser.");return;}
  if(listening){recognition.current?.stop();return;}
  try{
   const recognizer=new SpeechRecognition();recognition.current=recognizer;recognizer.lang=voiceLang;recognizer.interimResults=false;recognizer.maxAlternatives=1;
   recognizer.onresult=e=>{setMessage(e.results[0][0].transcript.slice(0,800));setVoiceStatus("Review your transcript, then send.");};
   recognizer.onerror=()=>{setVoiceStatus("Voice input unavailable. Check microphone permission.");setListening(false);};
   recognizer.onend=()=>setListening(false);setVoiceStatus("Listening… Please don't dictate personal details.");setListening(true);recognizer.start();
  }catch{setListening(false);setVoiceStatus("Voice input unavailable.");}
 }
 function action(a){
  if(a==="custom")custom();
  else if(a==="order")choose(null);
  else if(a==="contact")window.open("https://wa.me/"+business.whatsapp,"_blank","noopener,noreferrer");
 }
 return <div className="anvai-root" data-business={business.id}>
  {!open&&welcome&&!hidden&&<div className="anvai-welcome"><button type="button" aria-label="Dismiss welcome" onClick={()=>setWelcome(false)}>×</button><Avatar small/><div><strong>Meet {business.assistantName}</strong><p>Need help finding the perfect cake?</p></div><button className="anvai-welcome-link" type="button" onClick={show}>Chat now</button></div>}
  <button ref={launchRef} className={"anvai-launch"+(open||hidden?" anvai-launch-hidden":"")} type="button" aria-label={"Open "+business.assistantName} aria-expanded={open} tabIndex={open||hidden?-1:0} onClick={show}><Avatar/><span><strong>{business.assistantName}</strong><small>Ask me anything</small></span><i className="anvai-launch-spark">✦</i></button>
  {open&&<section ref={panelRef} className={"anvai-panel"+(closing?" anvai-panel-closing":"")} role="dialog" aria-label={business.assistantName+" assistant"} aria-modal="false">
   <header className="anvai-header">
    <Avatar/><div className="anvai-header-text"><h2>{business.assistantName}</h2><span>Personal cake assistant</span></div>
    <div className="anvai-header-actions"><button type="button" aria-label="Clear chat" title="Clear chat" onClick={clearChat}>↺</button><button type="button" aria-label="Minimise chat" title="Minimise chat" onClick={close}>−</button><button ref={closeRef} type="button" aria-label="Close chat" title="Close chat" onClick={close}>×</button></div>
   </header>
   <nav className="anvai-tabs" aria-label="Assistant views">
    <button type="button" aria-pressed={mode==="chat"} onClick={()=>setMode("chat")}>Chat</button>
    <button type="button" aria-pressed={mode!=="chat"} onClick={()=>{setMode("order");setError("");}}>Order / enquiry</button>
   </nav>
   {mode==="chat"?<>
    <div className="anvai-scroll" ref={scrollRef} role="log" aria-live="polite" aria-relevant="additions text">
     {messages.map((m,i)=><div key={i} className={"anvai-message anvai-"+m.role}>
      {m.role==="assistant"&&<div className="anvai-message-meta"><Avatar small/><span>{m.source==="ai"?"AI response":m.source==="ai-catalogue"?"AI + live menu":m.source==="offline"?"AI temporarily unavailable":"Menu assistant"}</span></div>}
      <div className="anvai-bubble">{m.text}</div>
      {m.role==="assistant"&&<>
       {!!m.ids?.length&&<div className="anvai-products">{m.ids.map(id=>products.find(p=>p.id===id)).filter(Boolean).map(p=><ProductCard key={p.id} product={p} onChoose={choose} quoteWeight={m.quoteWeight}/>)}</div>}
       {m.action&&<button type="button" className="anvai-action" onClick={()=>action(m.action)}>{m.action==="custom"?"Request customised cake":m.action==="contact"?"Contact bakery on WhatsApp":"Start order"}</button>}
       {typeof window!=="undefined"&&window.speechSynthesis&&<button type="button" className="anvai-read" onClick={()=>speak(m.text)} aria-label="Read response aloud">🔊 Listen</button>}
      </>}
     </div>)}
     {busy&&<div className="anvai-typing" role="status" aria-label="Anvi AI is responding"><i/><i/><i/></div>}
     <div className="anvai-suggestions">{examples.map(q=><button type="button" key={q} disabled={busy} onClick={()=>send(q)}>{q}</button>)}</div>
    </div>
    <div className="anvai-composer-wrap">
     <p className="anvai-privacy">Use Order / enquiry for private details. AI can make mistakes; bakery gives final confirmation.</p>
     <form className="anvai-composer" onSubmit={e=>{e.preventDefault();send();}}>
      <input aria-label="Ask Anvi AI" value={message} maxLength={800} placeholder="Ask in Hindi, English or Hinglish…" onChange={e=>setMessage(e.target.value)}/>
      {SpeechRecognition&&<button type="button" className={"anvai-voice"+(listening?" listening":"")} aria-label={listening?"Stop voice input":"Start voice input"} onClick={listen}>🎙</button>}
      <button className="anvai-send" aria-label="Send message" type="submit" disabled={busy||!message.trim()}>↑</button>
     </form>
     {SpeechRecognition&&<div className="anvai-voice-settings"><label>Voice language <select aria-label="Voice input language" value={voiceLang} onChange={e=>setVoiceLang(e.target.value)}><option value="en-IN">English / Hinglish</option><option value="hi-IN">Hindi</option></select></label><span>{voiceStatus}</span></div>}
     <small className="anvai-credit">Developed by <a href="https://prudotech.com" target="_blank" rel="noreferrer">PRUDOTECH</a></small>
    </div>
   </>:<div className="anvai-scroll anvai-order-scroll" ref={scrollRef}>
     {mode==="order"?<DraftForm business={business} products={products} draft={draft} setDraft={setDraft} onReview={review} onUseForm={continueForm} error={error}/>:<div className="anvai-review">
       <h3>Review your order request</h3>
       <p className="anvai-note">Only press the WhatsApp button when you're happy to share these details with Anvi Bakers. Nothing is sent automatically.</p>
       <pre>{summary.text}</pre>
       <button type="button" className="anvai-primary" onClick={()=>window.open(summary.whatsappUrl,"_blank","noopener,noreferrer")}>Confirm &amp; open WhatsApp</button>
       <button type="button" className="anvai-secondary" onClick={()=>setMode("order")}>Edit details</button>
       {selected&&<button type="button" className="anvai-secondary" onClick={()=>continueForm(selected)}>Use existing website form instead</button>}
     </div>}
    </div>}
  </section>}
 </div>;
}
