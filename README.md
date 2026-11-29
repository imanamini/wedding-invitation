# Iman & Mobina — Wedding Invitation

Static wedding invitation built with Next.js (static export).
Live at https://mobina.wedding.imanamini.ir

## Development

```bash
npm install
npm run dev
```

All content (texts, date, photos, map links, music) lives in `lib/invitation.ts`.

## Deploy

The site is served through the ArvanCloud CDN (caching) from an origin on
Hamravesh Darkube inside Iran, so even cache misses stay inside the country.

1. Every push to `main` runs `.github/workflows/deploy.yml`, which builds the
   static export and force-pushes `out/` plus `deploy/Dockerfile` and
   `deploy/nginx.conf` to the `darkube` branch.
2. Darkube watches the `darkube` branch and rebuilds and redeploys the app
   automatically.

DNS for `imanamini.ir` is managed in ArvanCloud:

| Type  | Name                                | Target                                           | CDN |
|-------|-------------------------------------|--------------------------------------------------|-----|
| CNAME | `mobina.wedding`                    | `iman-mobina-wedding.darkube.app` (origin HTTPS) | On  |
| CNAME | `_acme-challenge.mobina.wedding`    | `qdrdhqda-mr5v-dxyx4h7z.acme-dns.onhamravesh.ir` | Off |

The second record lets Darkube issue and renew its Let's Encrypt certificate
for the origin. ArvanCloud page rules cache `/_next/static/*`, photos, decor,
music and the HTML; `version.json` is never cached.
