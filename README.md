# GitHub Portfolio

A React (Vite + Tailwind) site that lists [iniix-sys](https://github.com/iniix-sys)'s GitHub repositories. It fetches the GitHub REST API directly in the browser on load, on window focus, and every 5 minutes — so new or updated repos show up without a rebuild or redeploy.

## Develop

```
npm install
npm run dev
```

## Build

```
npm run build
npm run preview
```

## Configure

- `src/config.js` — GitHub username and poll interval.
- `src/languageColors.js` — color dots per language.

## Deploy

Push to GitHub and import the repo at [vercel.com/new](https://vercel.com/new), or run `npx vercel`. Vercel auto-detects Vite; no environment variables are required since repo data is fetched client-side from the public GitHub API.

Note: unauthenticated GitHub API requests are capped at 60/hour per visitor IP.
