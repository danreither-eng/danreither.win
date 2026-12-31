# CyberPro Hub

A clean, modern static website for seasoned cybersecurity practitioners.

Curated sections:
- Renowned news sources
- Threat intel feeds & newsletters
- Expert voices
- Best podcasts (Pocket Casts friendly)
- High-signal X/Twitter accounts
- Verified Bluesky and Mastodon profiles where available
- Top Reddit communities
- Security frameworks, certifications, learning, and tools
- Government advisories, vulnerability prioritization, and risk frameworks
- Threat intelligence, IOC research, and malware-analysis sandboxes
- Incident response, SOC operations, and Windows security references
- Cloud, identity, and AI security guidance
- Cybersecurity careers, workforce data, and professional communities
- Philadelphia-area cybersecurity groups, executive peer networks, and conferences
- Advanced threat actor field guide
- Weekly rotating resource picks and searchable, collapsible resource categories

## Deploy to Cloudflare Workers (Static Assets)

This GitHub repository is the source of truth: make and commit site updates here first. When you are ready to publish, deploy the repository root—including `_headers`, `.well-known/security.txt`, all HTML pages, styles, scripts, and referenced image assets—to the existing Worker static-assets deployment. Cloudflare Workers applies the custom security headers in `_headers`.

No build step is required. Keep `_headers` in the static asset root and `.well-known/security.txt` at its exact path.

The root `favicon.ico` supplies the shield for pages without an explicit icon. If a page declares an icon, use `/favicon.svg` so it matches the site-wide shield; keep both assets when adding or deploying pages. Run `node --test test-favicon.js` to check the assets and all page icon declarations; this also runs on pushes and pull requests.

## Customize

- When a card has a related destination, link its picture to that destination as well, while preserving any separate actions and accessible labels.
- `students-start-here.html` offers a beginner pathway, linked from the homepage's Students Start Here box and the Career Launchpad. Keep introductory links and free-access claims current.
- `reserve-shelf-image-credits.html` records third-party image attribution and licenses; update it whenever a credited Reserve Shelf image changes.
- Keep all Reserve Shelf (Top Shelf) pages out of Cyber Update Radar. Add new shelf page paths to `recent-update-policy.js`; the feed builder and homepage both apply this shared policy.
- The revision date at the bottom of the homepage updates automatically after each push (`update-revision-date.js`, run by the site-maintenance workflow). It shows the Eastern-time day of the latest real update; do not edit it by hand.
- Cyber Update Radar cards are cybersecurity-only. Personal pages (listed in `offScreenPages` in `recent-update-policy.js`, or titled "| Beyond the Screen" or "| My Garden") appear in the "Off the screen" note below the cards; add new personal pages there.
- When no cybersecurity page has changed in seven days, Cyber Update Radar shows the six most recent cybersecurity updates instead (`latest` in `recent-updates.json`).
- Explore `ai-resources.html`, `security-essentials.html`, and `homelab.html` from the homepage's More field guides section. `beyond-the-screen.html` brings together the garden, Reserve Shelf, motorcycles, coffee, everyday carry, BBQ, and heritage goods guides.
- The garden's seed starting chart and each crop card's From seed row come from `seedGuide` in `garden.js`, and its printable month calendar comes from `seedMonths`. Photo sources are in `img-seed-starting/sources.json`. Its dates assume a May 5 last frost; keep them in step with each crop's planting text.
- Each garden card's Health benefits section comes from `healthNotes` in `garden.js`. Give every new crop a note, keep it to food facts rather than medical claims, and link sources in `garden.html`.
- The garden's planting timeline is generated from the same month arrays as the crop cards in `garden.js`. Custom crops have text notes but no month arrays, so their timeline shows no recorded windows.
- `philadelphia-restaurants.html` and `lehigh-valley-restaurants.html` profile local restaurants; `anniversary-restaurants.html` picks the special-occasion ones and links back to their profiles. `out-of-area-restaurants.html` covers Dan's saved places in other states and farther parts of Pennsylvania (photos in `img-restaurants-away/`). Recheck closures, owners and Michelin status at least twice a year. Photos are representative Pexels images recorded in each `img-restaurants-*/sources.json`; replace them with real, licensed restaurant photos when available and update the captions.
- `garden-drip-irrigation.html` covers drip parts, design, upkeep and spares, with a bed calculator and six printable lists. It reuses the `prep-` checklist styles. Part drawings are original SVGs in `img-drip-irrigation/`; photo sources are in its `sources.json`.
- `garden-garlic.html` is the zone 6 guide to growing large garlic bulbs; the Garlic card in `garden.js` summarizes it, so change dates, spacing and feeding in both places.
- `garden-canning.html` links to tested preservation guidance; `garden-hot-peppers.html` includes the color-printable Scoville chart. Keep food-safety and heat references current.
- `exercise.html` covers 13 kinds of exercise with 13 moves each, and every move states its benefit. Its animated figures come from keyframed poses in `exercise-moves.js`; the starting pose is also stored in the page so it shows without JavaScript. `exercise-sheets.html` holds the printable sheets (three core moves on the front of each, ten more on the back), and `exercise-sheets.pdf` is that page printed to PDF, so regenerate the PDF after changing a sheet. YouTube cards use illustrative stock photos, not pictures of the creators. Photo sources are in `img-exercise/sources.json`.
- `career-grc.html`, `career-iam.html` and `career-network-security.html` are career path guides. The IAM guide includes a passkeys deep dive; recheck its NIST, CISA and Microsoft links when guidance changes. Every card has its own photo, recorded in `img-career-paths/sources.json`. Review the BLS pay and outlook figures each year.
- `life-hacks.html` lists everyday tips by how often, area of life, work, age and gender, with a search box and printable lists and planners. It reuses the `prep-` checklist styles; `life-hacks.js` handles search and printing. Drawings are original SVGs in `img-life-hacks/`. Checks are saved per browser by list id and tip title. The `#websites` section holds 12 outside sites; recheck those links twice a year and keep the counts in step. Recheck screening ages, vaccine, Medicare and FAFSA details yearly, and update the tip count on the page and in `beyond-the-screen.html` when adding tips.
- `theft-checklists.html` covers a stolen wallet or purse, a stolen phone (with iPhone, Galaxy, Pixel and other Android steps), a stolen car and a home break-in. Links to official how-to pages use the `howto` class, which hides their addresses in print. It reuses the emergency preparedness styles and print script; photo sources are in `img-theft-checklists/sources.json`. Recheck the FTC, NHTSA and PennDOT details yearly, and the phone menus after major iOS and Android releases.
- Motorcycle card photo attributions are listed in the expandable photo credits on `motorcycles.html`; update the credits when replacing an image.
- `motorcycle-carry-list.html` is the printable carry list, with a one-page checklist and a full guide. Photos in `img-motorcycle-carry/` are credited at the bottom of the page; the four SVGs are original illustrations. Recheck the Amazon product links from time to time.
- `my-picks.html` (My Picks, linked from Beyond the Screen) is generated from `my-picks.json` by `node build-my-picks.js`; edit the JSON, never the page. Set `trackingId` to the Amazon Associates tracking ID, give each product its 10-character ASIN, and mark a pick `live` once confirmed. Suggested and retired picks stay off the public page; `node build-my-picks.js --preview <file>` writes a review copy outside the repository that shows them. Once `trackingId` is set, the build gives every amazon.com link on every page the tracking ID, a "(paid link)" label, `rel="sponsored noopener"` and, on that page, the Associates disclosure; the site-maintenance workflow runs it on every push to main, so links added later are tagged too. Every Amazon product linked elsewhere must also be in `my-picks.json`, and Amazon short links (amzn.to, a.co) are not allowed because they cannot carry the tag. Keep the Associates disclosure, the "(paid link)" labels and `rel="sponsored noopener"`, link with plain `amazon.com/dp/` addresses (no shorteners), and don't add prices or Amazon product images. Review the picks monthly and update `lastReviewed` and each pick's `lastChecked`. `node --test test-my-picks.js` checks the page matches the data.
- Edit `index.html` to add/remove links or change copy.
- Update the homepage footer's revision date in `index.html` when publishing a new revision. This static site has no build-time version stamping.
- Review the weekly picks, social profile links, and `security.txt` expiration when publishing. Update `Expires` in `security.txt` annually.
- The site's contact email is assembled in `script.js` rather than embedded in the homepage HTML. `security.txt` points to the contact section.
- Edit `threat-actors.html` to update threat-group profiles and defensive notes.
- After adding, removing, or renaming a page, run `node build-sitemap.js` and `node build-search-index.js`.
- Give each new page a canonical link and link-preview (`og:`) tags in its `<head>`; copy the pattern from an existing guide.
- `security-deadlines-2027.html` lists dated rules and end-of-support milestones. Recheck the "Not final yet" section monthly, and replace the page at year end.
- Change a page's "Last reviewed" date only after checking its content and links.
- Adjust colors and spacing in `styles.css` (CSS variables at the top).
- Theme toggle (dark/light) is built-in and remembers preference.

Built as a static resource hub and threat guide — no trackers or backend. My Picks and other Amazon product links carry an Amazon Associates tag; Amazon, not this site, may set cookies after a visitor follows one. SPF, DKIM, and DMARC are DNS records and are not configured by this website; add them only if sending email from `danreither.win`.

## Daily Intel Board Worker

`workers/intel-feed/index.js` refreshes the Daily Intel Board from public RSS feeds and the CTI Watch and CyberNetSec publication pages. A Cloudflare Cron Trigger runs the refresh daily at 12:00 UTC and stores the latest items in the `INTEL_FEED` KV namespace. The frontend falls back to its curated source links when a publisher has no usable public feed.

Deploy the feed Worker from `workers/intel-feed` with Wrangler. Keep the KV namespace binding and the daily cron trigger configured for the `intel-feed` Worker. The static site links to that Worker through the CSP `connect-src` allowlist in `_headers`.
## Career Launchpad and community

- Career Launchpad (career-resources.html) groups resources by role exploration, safe practice, frameworks, tools, labs, curated lists, and contribution opportunities.
- Signal Boost (signal-boost.html) features community practitioners Jonathan (Jon) Taylor and Brian Stephen Demeter, with profiles based on their supplied information and public professional links.
- Personal contact details from the supplied resume are not published.
