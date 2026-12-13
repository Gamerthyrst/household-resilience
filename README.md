# Household Resilience (offline PWA)

Files: index.html (the app), sw.js (offline cache), manifest.webmanifest + icons (installable).

## Host once (GitHub Pages)
1. Create a repo, add these files at the top level, push.
2. Settings > Pages > deploy from the main branch (root).
3. On each device, open the https address once while online, let it finish loading.
4. Android Chrome: menu > Install app. Desktop Chrome/Edge: install icon in the address bar.
5. Turn on airplane mode and open the installed app to prove it works offline.

## Without hosting
index.html also runs on its own from a file on a laptop/PC (Chrome, Edge, Firefox). On phones it is less reliable, so prefer the hosted install.

## Updating
Edit index.html, bump VERSION in sw.js, push. Devices pick up the new version on their next online visit.
