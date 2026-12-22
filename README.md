# Shanghai Fantasy – LNReader plugin repository

A plugin repository for [LNReader](https://github.com/LNReader/lnreader) that contains **only** the
Shanghai Fantasy plugin (source based on `ilonachan/lnreader-plugins`).

## Add to LNReader
1. Push this folder to your own GitHub repo (branch `main`).
2. In LNReader: **More → Settings → Browse → Repositories → Add repository**.
3. Paste:

   `https://raw.githubusercontent.com/Joa-Mi/lnreader-shanghaifantasy/main/.dist/plugins.min.json`
4. Go to **Browse**, find *Shanghai Fantasy* under English, and install it.

## Layout
- `src/shanghaifantasy.ts` – plugin source (edit this)
- `plugins/shanghaifantasy.js` – compiled plugin served to the app
- `.dist/plugins.json` / `.dist/plugins.min.json` – the repository index LNReader reads
- `public/static/src/en/shanghaifantasy/icon.png` – icon

## Rebuilding
```
npm install
USER_CONTENT_BASE=https://raw.githubusercontent.com/<user>/<repo>/main npm run build
```
(If `USER_CONTENT_BASE` is unset, it is derived from your git `origin` remote.)
The included GitHub Action does this automatically on every push. Bump `version` in the plugin
whenever you change it so the app offers an update.
