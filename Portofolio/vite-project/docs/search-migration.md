# Portfolio search migration

Canonical origin: `https://jeremyjoseph.vercel.app`.
Previous origin: `https://jeremy-joseph.vercel.app`.

## Application and hosting

- `src/lib/seo.js` defines metadata, structured data, and the public route list.
- `npm run build` generates the social image, builds the unchanged React UI,
  then emits route-specific HTML and the sitemap through `scripts/build-seo.js`.
- `vercel.json` rewrites public application routes to their generated HTML,
  allowing reloads and direct links to load before React starts.
- Existing assets keep their original URLs. The preview route is noindex.
- The sitemap contains the four main routes and nine project routes. It omits
  preview routes and unsupported last-modified timestamps.
- The old hostname has a permanent, path-preserving redirect in project config.
  If Vercel redirects that hostname at the domain level, set that redirect to
  permanent too; domain-level redirects can run before deployment rules.

## Google Search Console and Bing Webmaster Tools

Keep both old and new properties. Do not delete the old property or use a
URL-removal request as a migration mechanism. Keep the old hostname under
control so existing links can continue redirecting.

1. Verify the new URL-prefix property in each console. Preserve existing
   verification tags; add any new verification proof supplied by the console.
2. Confirm a direct request to `/about`, `/contact`, `/work`, and a project
   returns 200 with its own canonical URL on the new domain.
3. Confirm old URLs permanently redirect to equivalent new URLs.
4. Submit `https://jeremyjoseph.vercel.app/sitemap.xml` on the new properties.
   The consoles receive the hosted sitemap URL, not a local XML file upload.
5. Use Google's Change of Address tool from the old verified property once
   both properties and redirects pass its checks. Check available Bing
   migration controls; verified properties, redirects, and the new sitemap
   remain the primary migration signals.
6. Inspect the new homepage and key routes; request indexing where available.
   Monitor indexing and migration reports on both properties.

The name variants are expressed naturally in the homepage title/description,
Person alternate names, and WebSite identity. There is no keyword-stuffed
hidden text or promise of ranking for broad terms such as "Jeremy".
