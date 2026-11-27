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

Every push to `main` builds the site and publishes it to GitHub Pages
(`.github/workflows/deploy.yml`). The custom domain is configured in the
repository's Pages settings and needs this DNS record:

| Type  | Name             | Target                |
|-------|------------------|-----------------------|
| CNAME | `mobina.wedding` | `imanamini.github.io` |
