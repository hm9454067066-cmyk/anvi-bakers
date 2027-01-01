# Anvi AI — PRUDOTECH
Updated against the existing Anvi Bakers repository main commit 17f3ac0 (Fix direct scroll to order form). All original product photos, pages, CSS and the original WhatsApp form are included. The assistant uses shared catalogue data rather than a separately maintained price list.

## 1. Run locally (Windows PowerShell)
Use Node.js 22.12+ or Node.js 24 LTS and npm. Extract the ZIP into a new folder. Open the extracted Anvi-Bakers-AI folder in VS Code, then run:
```powershell
npm ci
npm run test:assistant
npm run build
npm run dev
```
Open the URL printed by Vite. The catalogue fallback and order preparation work locally without an AI account. Vite alone does not run the cloud AI endpoint. Do not enter real customer details in test orders.

### Optional: update the existing Git working folder instead of replacing it
Extract the ZIP to Downloads. In your original project terminal, run (adjust the extracted folder path if necessary):
```powershell
node "$env:USERPROFILE\Downloads\Anvi-Bakers-AI\Apply-Anvi-AI.cjs"
npm ci
npm run test:assistant
npm run build
```
The installer checks the original inspected files before copying, backs up changed files, and refuses to overwrite conflicting changes. It never pushes or deploys. If it reports a conflict, stop and merge the local edits rather than replacing them blindly.

## 2. Enable the real AI online with no mandatory API fee
Recommended: deploy the entire site and backend together to Cloudflare Workers Free. The website is commercial; Vercel Hobby is a personal/non-commercial tier, so do not rely on Hobby for this business deployment. A paid Vercel plan is not required for the Cloudflare deployment.

1. Create or sign in to the bakery's Cloudflare account at https://dash.cloudflare.com/. Keep the Workers Free plan; don't enable a paid subscription.
2. From the extracted project folder run:
```powershell
npx wrangler login
npm run deploy:cloudflare
```
3. Approve the CLI login in the browser. If asked to select an account, choose the bakery's own account. If asked to set a workers.dev subdomain, choose an available name. If the account requires acceptance of model/provider terms, review and accept only if appropriate.
4. Open the workers.dev URL printed by Wrangler. Visit /api/anvi-ai/health (it reports configured bindings, not a live inference test). Open chat and ask "Explain photosynthesis in Hinglish". Confirm the reply is labelled AI response, not AI temporarily unavailable. Test menu cards, ₹500 budget, a 2 kg order, and the WhatsApp preview. Do not press Send in WhatsApp for a test order.
5. Only after the preview passes, connect the existing domain via the Cloudflare dashboard: add the domain to the account if needed, follow the account's nameserver/DNS verification, preserve existing email, Search Console and other DNS records, then use Workers & Pages > anvi-bakers-assistant > Settings > Domains & Routes > Add custom domain. The dashboard may require moving authoritative DNS from the former provider. Do not delete the old deployment or redirect the domain before verification. The supplied ZIP does not change DNS or the live site.
6. For future changes, use the same folder and run npm run deploy:cloudflare. The whole site and catalogue are deployed together.

The backend uses the native AI binding, so no API key is needed in frontend code, .env, or a credit card for Workers Free. The model configured is @cf/zai-org/glm-4.7-flash. The current Workers AI free allocation is 10,000 neurons/day, shared across the account. Token/compute cost varies by question; free quota may change and does not mean unlimited questions. On free quota exhaustion, inference fails rather than billing if the account remains on Free. A public bot's quota can be consumed by abuse. The Worker enforces an 8/minute per-IP limiter and a 45/minute shared limiter (Cloudflare rate-limit counters are per location, not globally exact), strict origin allowlist, body/history limits, and bounded output. No absolute uptime or availability guarantee.
Official documentation:
- https://developers.cloudflare.com/workers-ai/platform/pricing/
- https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/
- https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
- https://developers.cloudflare.com/workers/static-assets/
- https://www.cloudflare.com/terms/
- https://vercel.com/docs/plans/hobby

## 3. Optional: keep an existing commercially eligible paid frontend host
Only use this approach if your hosting plan permits business use. Deploy the updated frontend first so https://anvibakers.com/anvi-ai-catalogue.json returns the new JSON. Deploy the independent Worker:
```powershell
npx wrangler login
npm run deploy:ai-only
```
Copy the printed worker URL with /api/anvi-ai/chat appended. Add VITE_ANVI_AI_URL as a frontend build environment variable; see .env.example. This value is a public endpoint, not a secret. Redeploy the frontend. The Worker checks the request origin and retrieves the catalogue from the configured trusted URL. It rejects missing/mismatched business data and doesn't invent stale facts. For local tests of the separate worker, explicitly add the local origin to ALLOWED_ORIGINS in a separate development configuration. Avoid publicly allowing every origin.
 
## 4. Update the catalogue
Edit src/anvi-ai/business.mjs for all products, pricePerKg (cakes), price (other items), group, imageFile and business settings. Images are the original src/assets/products files; adding a product requires adding the matching image and a unique ID. The build exports a machine-readable snapshot as well. Rebuild and deploy after editing; no separate chatbot price updates. Availability defaults to not live-tracked; owner confirms inventory. Mark a product availability: "out_of_stock" to exclude it from suggestions; the storefront must also be updated if an item is removed/hidden. Offers are controlled by BUSINESS.offer.enabled and minimumKg; disable when the bakery ends the promotion. Delivery fees, custom design price and delivery availability are confirmed by the owner, as in the existing website. This code does not add a stock database, paid maps API, payment gateway, or live order tracking.

## 5. Architecture and reusable client module
- src/anvi-ai/business.mjs: isolated business identity, contact, catalogue, terms, quote rules and current offer.
- src/anvi-ai/logic.mjs: grounded recommendations, weight and price calculations, validation, offer, order summary, WhatsApp link, offline mode.
- src/anvi-ai/BusinessAssistant.jsx / assistant.css: isolated widget, conversational history for the current session, product cards, structured private order form, voice controls where supported, accessible controls and reduced-motion support.
- worker/index.mjs: real Workers AI integration; model-generated general answers and business intent classification, deterministic catalogue responses, basic abuse protection.
- src/App.jsx: supplies catalogue photos and handoff to the existing form.
- tests/assistant.test.mjs: automated business and server tests; provider is injected for deterministic test assertions only.
For a different website create a separate business config, unique business ID, separate assets, allowed origins, independent Worker name and rate-limit namespaces. Deploy each customer's own Worker/account to isolate data and quota; don't share a global mixed catalogue or customer history. Replace the onUseForm adapter, product images and branding as required. Current design is bakery-specific and retains the PRUDOTECH credit.

## 6. Privacy and limitations
Order details collected in structured form stay in browser memory until the customer confirms WhatsApp or moves them into the existing form. They are not sent to the AI endpoint. General chat text is transmitted to the AI provider for inference; basic PII pattern detection is best effort, not a guarantee. Do not type sensitive data in AI chat. Voice input is browser-dependent and may use the browser vendor's speech service. Clearing chat or refreshing clears the session memory; no customer chat database is created. Model answers can be inaccurate; no live news/historical retrieval. General questions require available AI quota and network. No auto-sending WhatsApp, and no order is guaranteed until bakery confirmation.

## 7. Verification
Production Vite build and automated recommendation, price, offer, order validation, WhatsApp URL, custom quote, fallback, server routing, privacy and rate-limit tests passed. Wrangler dry-run validates Worker bundles/bindings. Actual live inference requires connecting your Cloudflare account. Browser-based layout/interaction testing could not be completed because Chromium was unavailable in the execution environment. Before publishing to the custom domain, perform manual tests at 320/390px and desktop widths and verify actual chat, card images, voice permissions, order handoff and WhatsApp preview. The deployment is not already live.

Developed by PRUDOTECH.
