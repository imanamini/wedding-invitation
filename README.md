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

The site is hosted on Hamravesh Darkube (inside Iran) as a small nginx image.

1. Every push to `main` runs `.github/workflows/deploy.yml`, which builds the
   static export and force-pushes `out/` plus `deploy/Dockerfile` and
   `deploy/nginx.conf` to the `darkube` branch.
2. Darkube watches the `darkube` branch and rebuilds and redeploys the app
   automatically.

DNS for `imanamini.ir` is managed in ArvanCloud (CDN proxy off for this host):

| Type  | Name                                | Target                                          |
|-------|-------------------------------------|-------------------------------------------------|
| CNAME | `mobina.wedding`                    | `iman-mobina-wedding.darkube.app`               |
| CNAME | `_acme-challenge.mobina.wedding`    | `qdrdhqda-mr5v-dxyx4h7z.acme-dns.onhamravesh.ir` |

The second record lets Darkube issue and renew the Let's Encrypt certificate.
