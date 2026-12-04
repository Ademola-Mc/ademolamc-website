# Ademola McOyett website

React, Vite and Supabase portfolio. Use Node 22.12 or newer.

## Local development

1. Run `npm ci`.
2. Copy `apps/web/.env.example` to `apps/web/.env.local` and supply the Supabase project URL and public anon key. Never place a service-role key in browser configuration.
3. Run `npm run dev` and visit http://127.0.0.1:3000.

Run `npm test`, `npm run lint`, and `npm run build` before release. Each build empties `dist/apps/web` first, so the folder holds only the current release. `npm run preview` serves the production build on port 3001 with the same security headers as the published site. Deploy `dist/apps/web` with SPA fallback to index.html.

## Hosting headers and sitemap

`apps/web/public/.htaccess` sets the security headers (Content-Security-Policy, HSTS, nosniff, Referrer-Policy, frame and permissions policies) and caching. The policy allows no inline scripts, so the Horizons editor helpers are added only by the dev server. If you add a third-party script, font or embed, allow its host in the Content-Security-Policy line and check it with `npm run preview` first.

The build writes `sitemap.xml` with every project and article it can read from Supabase. If Supabase can't be reached it lists the main pages only and prints a warning.

## Authentication configuration

In Supabase Auth URL Configuration, allow the actual deployed origin and local callback URL `http://127.0.0.1:3000/auth/callback`, including the recovery variant with `?mode=recovery`. The application checks both the returned session and user before displaying success. Verify signup delivery, recovery email, and password update using a dedicated test account before production release. These email flows have not been exercised by the local UI audit.

## Content and maintenance

Projects retain the existing Supabase tables. Category queries load independently and cache for five minutes; failed loads offer retry. Four existing cybersecurity certificates are separated from the lab work. Detail URLs can be shared directly. Rich HTML is never executed from content fields; articles support paragraphs, level-two/three Markdown headings, and bullet lists.

The resume action is intentionally omitted at the owner's request. GitHub and email use supplied destinations; add other profiles only when their actual URLs are supplied.

The legacy PocketBase export remains in the repository for reference but is no longer a workspace or runtime dependency. The npm lockfile is authoritative.

## Next improvements

- Add verified problem, contribution, and outcome summaries to each applied project.
- Validate authentication emails and redirect allowlists against a test account.
- Generate appropriately sized local image variants and measure production Core Web Vitals.
