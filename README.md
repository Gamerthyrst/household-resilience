# Household Resilience (offline PWA)

Files: `index.html` (the app), `sw.js` (offline cache), `manifest.webmanifest` + icons (installable).
Support only, not loaded by the app: `tools/bump-version.mjs` and `.githooks/pre-commit`.

No build step, no dependencies, no network requests. Data stays in the browser (localStorage, mirrored to IndexedDB).

## Host once (GitHub Pages)
1. Push these files to the top level of a repo.
2. Settings > Pages > deploy from the main branch (root).
3. On each device, open the https address once while online, let it finish loading.
4. Android Chrome: menu > Install app. Desktop Chrome/Edge: install icon in the address bar.
5. Turn on airplane mode and open the installed app to prove it works offline.

## Without hosting
index.html also runs on its own from a file on a laptop/PC (Chrome, Edge, Firefox). On phones it is less reliable, so prefer the hosted install.

## Versions and updating
The version lives in one place: `const APP_VERSION='x.y.z'` near the top of the script in `index.html`. It is shown on the Data tab.
The service worker cache name in `sw.js` is always `hr-v` + that version, so a new version means a new offline cache and devices download the update.

Do not edit either by hand. Use the script (needs Node, nothing to install):

```
node tools/bump-version.mjs          # patch: 1.2.3 -> 1.2.4
node tools/bump-version.mjs minor    # 1.2.3 -> 1.3.0
node tools/bump-version.mjs --check  # confirm sw.js matches index.html
```

Optional automatic bump: run `git config core.hooksPath .githooks` once in your clone. After that, every commit that touches the app files bumps the patch version (or, if you changed `APP_VERSION` yourself, copies it into `sw.js`). The hook re-stages the whole of `index.html` and `sw.js`, so commit those files whole rather than in parts.

### How devices get updates (1.6.0 and later)
- The service worker loads the page **network first**: opening the app while online always shows the latest version. If the connection is slow (over 3 seconds) or down, the saved copy opens instead.
- The app checks for a new version when it opens, when you switch back to it, and when the connection returns. A new version takes over at once and the app reloads itself, unless you are typing or editing, in which case a "A new version is ready. Reload" banner appears.
- Data tab > **Check for updates** checks now and reloads into the new version.

Devices still on 1.5.0 or older (their old worker loads the saved copy first) need **two** opens once: the first open downloads 1.6.0 in the background, the second shows it. In the installed app, "open" means fully closing it (swipe it away in recent apps) and starting it again. After that, one open is enough.

## Template updates without a reset
Data tab > Starter template > "Merge new starter items". It lists starter items you do not have yet and adds the ones you tick with quantity 0. Your own items, edits and quantities are kept. Starter items are matched by a stable id (`sid`), or by name for data made before ids existed.

If you change the starter list in `index.html` (`SEED`): add new rows at the end, and do not change an existing row's sid (transfer codes rely on both). To rename an item, give it its old sid as the 8th field so existing data still matches it.

## Quick add (Stock tab)
One box at the top of the Stock tab for everyday changes, typed the way you would say them. A preview shows what will happen before you press Add (or Enter), and Undo reverses the last change.
- **Add:** `6 tins beans`, `2 x 500g rice`, `1.5kg flour`, `2 bags pasta @ loft`
- **Different expiry:** `4 tins soup exp 11/2027` (also `bb 30/11/27`, `exp nov 2027`). If the item already has stock with another date, a separate batch line is added.
- **Use up:** `-250g rice`, `used 2 tins soup`. Takes from the soonest-expiring line first and removes emptied extra batch lines.
- **Set the total:** `= 3 jars honey`
- Pack sizes are converted to the item's unit: 500 g of a kg item is 0.5, and 500 g of "Peanut butter (340g jar)" is 1.47 jars.
- It finds items by their words and common names (Smash, paracetamol, Weetabix, loo roll). Tap a chip to pick a different match, or "+ New item".
- Anything new becomes an item with a guessed category (changeable before adding). Food gets estimated calories only where a fair guess is possible, and its note says so.

## Typing numbers
Every quantity and setting is a plain text box with the phone's number keypad. Decimals work with a dot or a comma (`2.5` or `2,5`); `2,250` is read as two thousand two hundred and fifty. Anything that is not a number is refused with a message, never saved as 0. In the Stock list you can type straight into the quantity box, or use − and + to step by 1.

## Device power (generators and solar)
- **Stored power** counts towards days of supply: power banks, power stations and batteries (set "Counts towards" to Device power and enter the Wh each one stores), and generator fuel (litres, with the Wh of charging you get per litre).
- **A generator** adds nothing by itself; it counts through the fuel line.
- **Solar** is daily income: set "Counts towards" to Solar charging with the Wh per day it really makes (use a cloudy winter figure). It is taken off the daily use on the Data tab.
- Days of device power = stored Wh ÷ (daily use − solar Wh per day). The Dashboard power card shows the solar share and lists power items that are not counted yet.

## Moving data between devices
- **Backup file:** Data tab > Export backup file, then import it on the other device. Old backup files from earlier versions still import.
- **With no internet:** Data tab > Move data with no internet. The sending device shows a transfer code as QR codes (large backups are split across several; scan them in any order) and as text to copy. The receiving device scans with its camera where the browser supports QR scanning (Chrome on Android, Safari on recent iOS), or you paste the text. The code is the data compressed (built-in CompressionStream), base64 encoded, with a CRC-32 checksum so a damaged or incomplete code is rejected rather than half imported. Starter items and info rows you have not changed are not sent, which keeps the code short. The paste box also accepts plain backup text.

Importing replaces what is on the receiving device.

Never store passwords or account numbers in this app.
