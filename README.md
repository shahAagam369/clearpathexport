# Clearpath Export — website + CMS

Next.js 15 (App Router, TypeScript, Tailwind 4) · React Three Fiber · GSAP ScrollTrigger + Lenis · SQLite (Drizzle ORM)

## Run it

```bash
npm install
cp .env.example .env.local      # then edit the values
npm run dev                     # http://localhost:3000
```

On first start the database (`storage/clearpath.db`) is created and filled with starter content.
The first admin is created from `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Log in at `/account`, then open `/admin`.

Production: `npm run build && npm start` (Node 20+). Keep the `storage/` folder on persistent disk and back it up:
it holds the database and every uploaded photo and PDF.

## Pages

| Route | What it is |
|---|---|
| `/` | Truck loader → 3D container hero (scroll: rotates, turns navy, statement panel, callouts) → categories → scrolling text → featured varieties → warehouse reveal with stacked cards → facts → private label teaser → credentials strip → FAQ → CTA |
| `/products` | Category hub (live + coming soon) |
| `/products/[category]` | Variety grid with type filters |
| `/products/[category]/[slug]` | Product page: gallery, specs table, trade facts, spec PDF, quote/sample buttons, Product schema |
| `/private-label` | Pack types, 4 steps, **Brand Studio** (free instant preview; one AI video per logged-in account) |
| `/our-story` | Heritage timeline that draws on scroll, founder |
| `/quality` | Pinned process sequence, documents, licences with verify links |
| `/quote` | 4-step quote form (pre-filled from product pages) |
| `/contact` | Export desk, map, payment-safety notice |
| `/account` | Log in / sign up / Google / forgot password with OTP; customer dashboard |
| `/admin` | CMS |

## Design system (v2, inspired by Transiq, Ciketo and Movora)

- **Type:** Inter with optical sizing ("Inter Display" cuts at large sizes). Hero and page titles are heavy uppercase (800, tight tracking); section headings are 600 sentence case.
- **Labels:** `[ WHAT WE EXPORT ]` bracket labels above every section (`.eyebrow`).
- **Grid lines:** four thin vertical lines fixed behind the site (`GridLines`), two on phones.
- **Scroll motion (all reverse when you scroll back up):** section headings fill in letter by letter (`Split`), content fades up (`.reveal`), stacking sticky cards (`StackCards`), numbered accordion with a swapping photo panel (`CategoryAccordion`), wide photo that opens to full width (`WideReveal`), warehouse reveal with fanned cards, sliding outline text, pinned quality process with crossfading photos.
- **Header:** white pill navigation, live India time, arrow-style quote button.

## Starter photos

`seed/stock/` holds free Pexels photos (Pexels licence: free for commercial use, no attribution required). On first start they are copied into the CMS as the category, product, home and quality-process images. **Replace them with the client's own photos before launch** (CMS → Products / Categories / Site settings). Do not present stock photos as the client's own facilities.

## CMS (`/admin`)

- **Products**: name, slug, category, type (filters), status (live / coming soon / draft), summary, description, specification rows, packing, MOQ, ports, Incoterms, origin, main photo, gallery, spec-sheet PDF, featured on home.
- **Categories**: add new commodities (spices, pulses…) as live, coming soon or hidden.
- **Certifications**: footer logos, numbers, certificate PDFs, verify links, show/hide.
- **FAQs**, **Site settings** (brand, years, hero text, real facts, contact, founder, photos, sample lab report PDF).
- **Quote requests** with status, **Customers & logins** (sign-ups, logins, failed attempts, block/unblock, make admin, grant another Brand Studio video), **Brand Studio** requests.

Every save publishes immediately: cached pages are revalidated and open browsers refresh through `/api/live` (Server-Sent Events).

## Security

- Security headers on every response (CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy).
- Every input validated with Zod (length limits, formats, control characters and `<>` stripped). Database access only through Drizzle's parameterised queries — no string-built SQL.
- CSRF: all state-changing requests must come from the site's own origin. Session cookie is `httpOnly`, `secure` in production, `SameSite=Lax`; only the SHA-256 of the token is stored.
- Passwords hashed with bcrypt (cost 12); same response time for unknown emails.
- **Login lockout**: 3 wrong passwords → 30 s wait, then 40 s, then 50 s. Plus 20 login attempts per IP per 10 minutes.
- **OTP**: 6 digits, hashed, 10-minute expiry, 5 tries, **60-second resend wait**; reset signs the user out everywhere.
- Rate limits on sign-up, quote, reset, Google and Brand Studio; honeypot field on the quote form.
- Uploads checked by real file signature (PNG/JPG/WEBP/PDF only, never SVG/HTML), random names, served with `nosniff` and a sandbox CSP; file names whitelisted (no path traversal).
- Google sign-in uses state + PKCE.

Rate-limit counters live in memory (right for one Node process). If you run several instances, move them to Redis.

## Environment

See `.env.example`. Notes:
- **Google sign-in**: create an OAuth client in Google Cloud Console; redirect URI `SITE_URL/api/auth/google/callback`.
- **SMTP**: needed for OTP codes and lead alerts. Without it, emails print to the server console (development only).
- **AI video**: set `VIDEO_API_URL` / `VIDEO_API_KEY` and connect your provider (Veo / Runway image-to-video) in `src/app/api/studio/route.ts` where marked. Without it, requests arrive in CMS → Brand Studio for your team.

## Hosting on MilesWeb (Node.js app)

1. Push this folder to GitHub (the `.gitignore` already excludes the database, uploads and `.env*`).
2. In cPanel → *Setup Node.js App*: Node 20+, application root = repo folder, startup file: `node_modules/next/dist/bin/next` with argument `start`, or run `npm start`.
3. Add the environment variables from `.env.example` in the app settings.
4. Run `npm install && npm run build`, then restart the app.
5. Make sure `storage/` is writable and included in backups.

## Add a new commodity

CMS → Categories → *Add new* (e.g. `spices`, status *Coming soon*) → CMS → Products → add products in it. Switch the category to *Live* when ready. No code changes.

## Update — December 2026
- **Payment methods** (CMS → Payment methods): LC, SWIFT/TT, CAD, Visa, Mastercard and UPI are seeded as text tiles. Upload each official logo from the brand's own media kit (Visa, Mastercard and NPCI/UPI publish these) and hide any method you don't actually accept.
- **Pack photos** (CMS → Site settings → Private label pack photos): empty slots show the drawn bag; uploading a photo of your real bag replaces it.
- **Leadership** (CMS → Site settings → Leadership): founder name, title, quote, message, highlights and photo, plus three team members. A role with no name shows as a role card.
- **Product specs**: specs are grouped automatically (Grain, Quality limits, Processing, Trade) from the label text. Seeded values are typical figures; confirm each with the client's lab reports.

## Before launch checklist
- Set `SITE_URL` to the real `https://` address (login cookies depend on it).
- CMS → Site settings → Contact: real phone, WhatsApp, email, office address, map search text.
- CMS → Site settings → Brand & hero: legal company name (shown in the footer copyright).
- CMS → Certifications: registration numbers, logos (APEDA and FSSAI are pre-loaded), hide any not held.
- CMS → Payment methods: upload official logos, hide methods you don't accept.
- CMS → Site settings → Leadership: founder name, photo and team.
- Replace the stock photos in Products, Categories and Site settings with the client's own.
- Change the admin password after first login (Account → Forgot password).

## Automated checks used during development
The site was tested with 150+ automated checks: security headers, CSRF, SQL-injection input,
signup/login/lockout/OTP reset, every CMS create/update/delete, uploads (fake files rejected),
live updates, and every page on desktop and mobile for console errors, broken images and sideways scrolling.

### Vercel runtime note

The SQLite database and user uploads use `/tmp/clearpath` on Vercel so the app can run in serverless functions. This storage is temporary and may reset between function instances or deployments; connect durable database and file storage before relying on persistent admin edits or customer uploads.
