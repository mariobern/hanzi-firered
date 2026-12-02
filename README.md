# Hanzi FireRed — HSK 1–5 Mandarin RPG

An offline-ready GBA FireRed–style RPG for mastering **2,491 HSK 1–5 Mandarin words** with **5,377 pre-baked ElevenLabs studio audio clips** across **36 Kanto & Sevii outdoor zones + 13 enterable interiors** (**8 Gyms + Indigo Plateau + Sevii Islands**).

---

## 1. Instant Mac + Phone Wi-Fi Play

Play on your Mac and iPhone/Android simultaneously over local Wi-Fi — no installs or cloud setup required:

1. Double-click **`Play Hanzi FireRed.command`** in Finder (or run `python3 scripts/serve_lan.py` in Terminal).
   - If `dist/` has not been built yet, the launcher builds it automatically.
2. Your Mac browser opens at **`http://127.0.0.1:4173`**.
3. Look at the Terminal banner for your **Phone URL** (e.g. `http://192.168.x.x:4173`) and open it in Safari (iPhone) or Chrome (Android) while connected to the **same Wi-Fi network**.
4. Keep the Terminal window open while playing; press `Ctrl+C` or close the window when done.

> **macOS Firewall tip:** If your phone cannot reach the Phone URL, open **System Settings → Network → Firewall**, allow incoming connections for Python, and confirm both devices are on the same Wi-Fi (not a guest/isolated network).

---

## 2. Permanent 100% Offline / Airplane-Mode Phone Install

Plain HTTP over local Wi-Fi works whenever your Mac is running, but iOS Safari and Android Chrome require **HTTPS** to enable Service Worker offline caching and Home Screen PWA installation.

The built **`dist/`** folder is a self-contained static site with **zero API keys or `.env` files inside**. Deploy it once to any free static HTTPS host:

1. **Ensure `dist/` is built:**
   ```bash
   npm run build
   ```
2. **Deploy the `dist/` folder over HTTPS** using any static host:
   - **Cloudflare Pages:** Create a project → **Direct Upload** → upload `dist/`.
   - **Netlify Drop:** Drag and drop `dist/` onto [app.netlify.com/drop](https://app.netlify.com/drop).
   - **GitHub Pages:** Publish the contents of `dist/` to a Pages branch.
3. **Install on your phone:**
   - **iPhone (Safari):** Open your HTTPS URL → tap **Share** → **Add to Home Screen**.
   - **Android (Chrome):** Open your HTTPS URL → tap **⋮ Menu** → **Install app** (or **Add to Home screen**).
4. **Pre-cache all assets for Airplane Mode:**
   - Open the installed app from your Home Screen → tap **⚙ Settings** → tap **"Download All Offline Assets"**.
   - Once complete, the entire game (code bundle, sprites, GBA OST, and all 5,377 Mandarin voice clips) works 100% offline in Airplane Mode.

---

## 3. Controls & Key Features

### Features
- **2,491 HSK 1–5 Words** organized into 36 progressive Kanto & Sevii outdoor routes/towns + 13 enterable interiors with spaced-repetition (SRS) mastery tracking.
- **5,377 ElevenLabs Studio Audio Clips** covering all vocabulary words, example sentences, 24 audio-first 3-turn quests, 80 Sentence Order Dojo drills, and NPC dialogues — pre-baked locally with zero runtime API calls.
- **8 Gyms + Indigo Plateau + Sevii Islands (HSK 5)** progression, 4-tab Dex (`HanziDex`, `151 CreatureDex`, `Sentence Dojo`, `Speak & Listen Lab`), interactive Town Map fast travel (`🗺`), Party + PC Storage Box (`🎒`), and automatic local save (IndexedDB + synchronous localStorage mirror).
- **Mobile-first GBA Shell** with responsive touch D-Pad and `A` / `B` / `P` buttons.

### Controls

| Action | Desktop Keyboard | Mobile / Touch |
|---|---|---|
| Move | `WASD` or `Arrow Keys` | On-screen D-Pad |
| Talk / Confirm | `Space`, `Enter`, or `Z` | `A` button |
| Back / Close Overlay | `Esc` | `B` button |
| Peek Pinyin | `P` | `P` button |
| HanziDex | `H` | `📖 Dex` |
| Town Map & Fast Travel | `M` | `🗺 Map` |
| Badge Case | `B` | `🏅 Badges` |
| Battle Answer Choices | `1`–`4` | Tap choice |

---

## 4. Useful Commands

| Command | Purpose |
|---|---|
| `npm run build` | Type-check and build production static bundle into `dist/` |
| `npm test` | Run automated zero-trust regression suite (saves, SW, audio coverage, maps, speech) |
| `python3 scripts/serve_lan.py` | Serve `dist/` on `0.0.0.0:4173` (use `--port <N>` to change port) |
| `python3 scripts/serve_lan.py --check` | Validate `dist/`, detect LAN IP, and verify zero `.env`/secret files exist in `dist/` |

> **Security:** `.env` holds local build-time credentials only and is never copied into `dist/` or committed.
