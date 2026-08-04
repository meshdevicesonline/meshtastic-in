# Meshtastic India — Static Site

A static, multi-page marketing site for Meshtastic India. Built as plain HTML / CSS / JS — no build step, no framework, no dependencies. Designed to host on **Cloudflare Pages**, **Netlify**, **GitHub Pages**, or even **Wix Velo / static-export**.

## Pages

| File              | Purpose                                                    |
|-------------------|------------------------------------------------------------|
| `index.html`      | Homepage — hero, features, defence focus, products, use cases |
| `about.html`      | Story, principles, what we do                              |
| `products.html`   | Full catalogue — bare PCB, rugged, trooper, deployment kit |
| `defense.html`    | Armed-forces solutions — five tactical kits, ATAK, procurement |
| `applications.html` | Civilian use cases — SAR, disaster, expedition, marine, RWA |
| `projects.html`   | Anonymised case studies / deployments                      |
| `contact.html`    | Contact info + enquiry form (mailto fallback)              |
| `404.html`        | Friendly not-found page                                    |

## Assets

- `assets/css/styles.css` — single global stylesheet (~25 KB, all design tokens)
- `assets/js/main.js`     — mobile nav, scroll reveal, year stamp, contact form (~1.5 KB)
- `assets/img/`           — drop product photos here (replace SVG placeholders later)

## Cloudflare Pages config

- `_headers`   — security headers, long-cache for CSS/JS/images, short-cache for HTML
- `_redirects` — friendly short URLs (`/military` → `/defense.html`) + Wix legacy paths
- `sitemap.xml`
- `robots.txt`

## Deploying to Cloudflare Pages

1. Create a new GitHub repository and push these files to it.
2. In Cloudflare dashboard → **Pages** → **Create a project** → **Connect to Git**.
3. Select the repo. **Build command:** *(leave empty)*. **Output directory:** `/` (or the folder containing `index.html`).
4. Set the custom domain `www.meshtastic.in` in the **Custom domains** tab.
5. Add a CNAME at your DNS provider pointing `www` to the `*.pages.dev` URL Cloudflare gives you.
6. Cloudflare auto-issues a TLS certificate.

## Deploying to Wix (alternative)

Wix doesn't support multi-file static hosting cleanly — but you can paste the full HTML of each page into a Wix **HTML iframe** widget per page, with assets hosted separately. Cloudflare Pages is the recommended path.

## Customising

- **Colours**: edit the `:root` CSS variables at the top of `assets/css/styles.css` — `--signal` (mesh green) and `--amber` (defence accent) drive the whole palette.
- **Phone / email / address**: search & replace in HTML files (email and phone are assembled at runtime in `assets/js/main.js` — edit `buildContacts()`; currently `sales@meshtastic.in`, `+91 96675 59379`, Greater Noida address).
- **Product prices**: edit the `<div class="product-price">` blocks in `index.html` and `products.html`.
- **Replace placeholder SVG visuals** in `products.html` with real product photographs in `assets/img/`.

## Trademarks

"Meshtastic" is a trademark of the Meshtastic project (https://meshtastic.org/). This site uses the name in the "compatible products" sense — read the [Meshtastic trademark policy](https://meshtastic.org/) before scaling commercial use.
