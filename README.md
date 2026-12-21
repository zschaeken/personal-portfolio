# personal-portfolio

Source of https://zschaeken.com (Cloudflare Worker `portfolio`, static assets only).

- `public/` holds the site: one page (`index.html`, `style.css`, `script.js`), images and the CV.
- `public/_redirects` sends the addresses of the old multi-page site to the right section.
- Deploy: `npx wrangler@4 deploy` in this folder.
