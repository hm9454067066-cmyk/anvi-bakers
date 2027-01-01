# Anvi Bakers — local SEO upgrade (PRUDOTECH)

This package combines the earlier Anvi AI integration with the SEO improvements. It was created against GitHub main 17f3ac0 and the prior delivered AI package. The Git repository was not pushed and the live domain was not modified.

## Install on your current Windows project
Extract the ZIP (top-level folder Anvi-Bakers-SEO). Open your original Anvi Bakers folder in VS Code Terminal.
```powershell
node "$env:USERPROFILE\Downloads\Anvi-Bakers-SEO\Apply-Anvi-AI.cjs"
npm ci
npm run build
npm run test:seo
npm run test:assistant
```
The installer accepts either the original inspected project or the earlier AI update, backs up changed files and refuses unexpected conflicts. Change the path to the script if you extracted elsewhere. If an unexpected-file message appears, stop and share it. Do not overwrite independently changed catalogue data. You can also run npm ci and npm run build directly in the extracted full project.

## Preview the SEO production build
```powershell
npm run preview
```
Visit the printed localhost URL, then /menu/cakes/ and /menu/pastries/. These pages are generated during the production build, not in the Vite dev server. Use the cake page's Choose product link, verify the correct cake is selected in the existing order form, and check mobile and desktop widths. The chatbot continues using the previous module.

## Deploy
Use your existing commercially eligible hosting deployment workflow for the frontend (build command npm run build and output directory dist), or deploy the complete Cloudflare Workers Free website using:
```powershell
npx wrangler login
npm run deploy:cloudflare
```
If your current hosting provider is Vercel, check that your plan permits commercial use; its Hobby plan is non-commercial. Cloudflare is the recommended free full-site/AI route. See README-ANVI-AI.md for instructions about actual AI deployment and safe domain migration. No DNS settings or accounts are changed by the installer. Do not redirect the production domain until the deployment is verified.

## SEO changes
- Real React homepage rendered as HTML during Vite production build, with the same catalogue and order form users see. React mounts its interactive app normally, keeping the existing date/form state dynamic.
- Seven useful, separately crawlable category pages, containing all 37 genuine products from the shared catalogue, pictures, prices, direct ordering links, business contact and navigation.
- Accurate local title/description, canonical links, bakery & site identity structured data, breadcrumb markup, social image, original Anvi Bakers AB favicon.
- Sitemap with homepage, menu categories and actual product image URLs; no hash-only URLs in XML.
- Robots.txt permits public content and excludes AI API crawl; 404 page and Cloudflare static 404 handling.
- Local directions and click-to-call links; no fabricated reviews, ratings or stock claims.
- Catalogue pages regenerate on every npm run build; update src/anvi-ai/business.mjs and actual product images when the bakery changes its menu.

The listed shop opening hours are treated as daily from the supplied 10 AM–9 PM business hours; verify the days with the owner and edit scripts/build-seo.mjs if different. The address is kept as supplied (Khanpur Masodha, Jyoti Sadan, Ayodhya, Uttar Pradesh); no unverified postal code or geographic coordinates were inserted in structured data. The replacement favicon is an original AB monogram, not a client-supplied official logo.

## After production deployment
1. Visit https://anvibakers.com/ and https://anvibakers.com/menu/cakes/ in mobile and desktop.
2. Open https://anvibakers.com/sitemap.xml and verify the category URLs.
3. In Google Search Console (https://search.google.com/search-console), select anvibakers.com, open Sitemaps and submit the full sitemap URL. If already submitted, it can be left in place; Google reprocesses it.
4. URL Inspection: inspect the homepage and cake category page, run Test Live URL, and request indexing once for each if available.
5. Use https://search.google.com/test/rich-results for the business markup and https://pagespeed.web.dev/ for actual production performance.
6. Confirm the Google Business Profile has real shop name, primary category Bakery, accurate address/directions, phone, current hours, active website link, original product photos and real customer reviews. Publish the active New Year offer with the owner's actual valid period; disable it on the website when ended. Ask real customers for honest reviews, never buy reviews.
7. Monitor Search Console impressions and clicks, and Business Profile calls/directions/website visits. Search ranking can take time and depends on relevance, distance and prominence, not just website code.

Suggested local search phrases (natural content, not keyword stuffing): cake shop in Masodha, bakery in Khanpur Masodha, birthday cakes in Ayodhya, customised cakes in Ayodhya, pastries in Ayodhya, cake delivery enquiry in Masodha. No invented search-volume claims or guaranteed #1 ranking.

Verification: Vite production build, 3 automated SEO tests and 11 existing AI tests passed; Cloudflare dry-run passed. Live ranking, Google re-indexing, real AI inference and actual mobile browser behaviour could not be certified from this local build. No changes to production were made.

Official guidance:
- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://developers.google.com/search/docs/appearance/structured-data/local-business
- https://developers.google.com/search/docs/appearance/favicon-in-search
- https://support.google.com/business/answer/7091
