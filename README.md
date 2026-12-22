# DoctorLawn – Website

Static website for **DoctorLawn**, a professional fertilization and lawn restoration service serving Downriver Michigan. Live at https://doctorlawn.com (Netlify deploys the `main` branch automatically).

## Structure

Single-page scrolling site with anchor navigation.

```
website/
├── index.html          # Single-page site — all sections
├── 404.html            # Shown for any address that does not exist
├── _redirects, _headers  # Netlify: one address, notes kept private, basic security headers
├── css/
│   └── style.css       # All styles — responsive, black/green brand palette
├── js/
│   ├── main.js         # Menu, scroll-spy, header state, service stripes, gallery toggle
│   ├── motion.js       # Entrances, page wipe, phone number; loads the files below
│   ├── lawn.js         # The living lawn (WebGL2)
│   ├── spreader.js     # The fertilizer spreader in How It Works
│   ├── gallery.js      # Filmstrip and lightbox
│   └── mow.js          # The mowing-stripe shape used by wipes and photo reveals
├── fonts/              # Archivo variable woff2 (self-hosted) + OFL license
├── images/             # Original photos and brand assets (sources in images/CREDITS.md)
│   └── opt/            # Generated AVIF/WebP/JPEG sizes used by the page
├── robots.txt, sitemap.xml, llms.txt   # Search and AI discoverability
├── favicon.svg, favicon.ico, apple-touch-icon.png
├── PRODUCT.md          # Who the site is for and the facts it may state
└── DESIGN.md           # The design system as shipped
```

### Adding a gallery photo

Copy the commented `<figure>` block in the Gallery section of `index.html`, point it at your photo in `images/`, set its real width/height and alt text, and add `is-extra` if it should sit under "See More Results". Use `is-wide` for a 16:9 photo. A plain `<img>` works; the AVIF/WebP `<picture>` sets are an optional speed-up.

### Adding a video

Uncomment the `video-grid` block in the `#videos` section and replace `VIDEO_ID` with the YouTube video's ID.

## Sections

| Anchor | Content |
|--------|---------|
| `#home` | Hero — tagline, phone CTA, brand graphic |
| `#about` | Owner bio (Jeff Musial) + owner photo, Why Choose section |
| `#services` | Five services as expanding photo stripes, one text/call button |
| `#gallery` | Real lawn photos: filmstrip on desktop, "See More Results" grid on phones, lightbox |
| `#videos` | Social channel links (video embed template ready) |
| `#testimonials` | Six customer reviews |
| `#contact` | Phone, email, service area |

## Running Locally

No build step required. Use any static file server (opening `index.html` directly works too, but browsers block the animations that way):

```bash
npx serve .
# or
python3 -m http.server 8080
```

## Hosting (Beginner Guide)

Plain HTML — extremely easy and free to host. Recommended for a beginner: **Netlify Drop**.

---

### Option 1 — Netlify Drop (Easiest, Free, 5 Minutes)

1. Go to **[netlify.com/drop](https://app.netlify.com/drop)**.
2. Find the `website` folder (the one with `index.html`) in File Explorer.
3. Drag the entire folder into the Netlify drop zone.
4. Done — you get a live link like `https://random-name-123.netlify.app` in ~10 seconds.

**To use a custom domain** (e.g. `www.doclawn.com`): create a free Netlify account, claim the site, go to **Site settings → Domain management**, and follow the prompts. You'll need a domain from a registrar like Namecheap (~$10–$15/year) and point its DNS to Netlify.

---

### Option 2 — GitHub Pages (Free, Auto-deploys)

1. Create a free account at [github.com](https://github.com).
2. Create a new repository named `drlawn-website`.
3. Upload all files from the `website` folder.
4. Go to **Settings → Pages**, set source to `main` branch, click Save.
5. Site goes live at `https://yourusername.github.io/drlawn-website`.

---

### Option 3 — Shared Hosting (Best for Custom Domain + Email)

Best option if you want a professional email like `jeff@doclawn.com`.

Popular providers (~$3–$10/month): **Bluehost**, **SiteGround**, **HostGator**

1. Sign up and register your domain during checkout.
2. Log into **cPanel** → **File Manager**.
3. Upload all files from `website/` into the `public_html` folder.
4. Site is live at your domain.

---

### Which Should I Pick?

| Situation | Recommendation |
|-----------|---------------|
| Just want something live fast, free | Netlify Drop |
| Comfortable with GitHub, want free auto-deploys | GitHub Pages |
| Need custom domain + professional email | Shared hosting |

---

## Tech Stack

- Plain HTML5, CSS3, vanilla JavaScript — no frameworks or build tools
- Single-page with smooth scroll anchor navigation
- Responsive layout with mobile hamburger nav
- CSS custom properties for the brand color palette
- Inline SVG icons (Lucide + Simple Icons), self-hosted Archivo font, no JavaScript libraries

## Contact

- **Phone:** 313-487-4949
- **Email:** jeff@doctorlawn.com
- **Service Area:** Downriver Michigan
