# Madame Fish: a musical birthday letter

## Files
The song goes at `assets/song.mp3` (already included). The name is case-sensitive.

## Run locally
Open `index.html`, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Deploy with GitHub Pages
1. Create a repository on GitHub (e.g. `madame-fish`).
2. Upload the **contents** of this folder, so `index.html` is at the repository root.
3. Go to Settings → Pages → Build and deployment → Source: "Deploy from a branch".
4. Choose `main` and `/ (root)`, then Save.
5. After a few minutes the site is at `https://YOUR-USERNAME.github.io/madame-fish/`.
6. Make the QR code from that exact address.

Privacy: the published page and song are reachable by anyone with the link, and a public repository can be found on GitHub. `noindex` only asks search engines not to list the page.

## Lyric sync (optional)
In `index.html`, set `data-time="42.5"` (seconds) on a `.stanza`.

## Phone test checklist (iPhone Safari and Android Chrome)
- [ ] QR code opens the site
- [ ] No sound before "Open your letter"; song starts on tap
- [ ] Play, pause and seek work; times are correct
- [ ] Volume works on Android (hidden on iPhone: use the side buttons)
- [ ] English / فارسی / Both toggle; Persian reads right to left
- [ ] Music continues while scrolling
- [ ] Ending appears when the song finishes; replay works
- [ ] Try on mobile data, and with Reduce Motion on
