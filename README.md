# SpotiClone (Static HTML/CSS/JS)

A lightweight, multi-page Spotify-style demo built with plain HTML, CSS, and vanilla JavaScript. No build step required.

## Pages
- Home: `index.html`
- Artists: `artists.html` and `artist.html?id=...`
- Albums: `albums.html` and `album.html?id=...`
- Playlists: `playlists.html` and `playlist.html?id=...`
- Search: `search.html`

## Features
- Dark, modern UI
- Global bottom audio player (play/pause, previous/next, seek, volume)
- Dynamic detail pages rendered from a shared dataset
- Basic search across songs, artists, and albums

## Run
Open `index.html` directly in your browser. For best results (and to avoid any local file CORS quirks), run a tiny static server:

```sh
# Python 3
python3 -m http.server 5173
# then open http://localhost:5173 in your browser
```

No dependencies, no tooling. Enjoy!

## Deploy to Vercel
This is a static site, so deployment is one command.

Option A: Vercel CLI
1. Install CLI: `npm i -g vercel`
2. From project root: `vercel` and follow prompts (link or create project)
3. For production: `vercel --prod`

Option B: Git + Vercel
1. Push this folder to a Git repo (GitHub/GitLab/Bitbucket)
2. In Vercel dashboard, New Project → Import the repo
3. Framework Preset: "Other". Output/public dir: project root (`/`).
4. Deploy. Clean URLs are enabled by `vercel.json`.
