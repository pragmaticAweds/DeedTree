# DeedTree — A Living Sanctuary of Good Deeds

> *“A good word is like a good tree, whose root is firmly fixed and its branches reach into the sky—yielding its fruit in every season by permission of its Lord.”* — **Surah Ibrahim 14:24–25**

Built for the **LaunchGood BuildGood** hackathon, **DeedTree** is a gamified, spiritually anchored web sanctuary where everyday good deeds—charity, Solat, Morning & Evening Adhkar, Quran reflection, and quiet kindness—visibly nourish one living **Blessed Olive Tree** from a tender Stage I seedling into a radiant Stage V sanctuary.

---

## Key Features

### 1. Living 5-Stage Blessed Olive Tree
- **True Seedling Start**: Every new user begins at **Stage I (Rooted Seed · `0 pts`)**. Every confirmed prayer, gratitude check-in, Adhkar set, or logged deed visibly grows the tree through 5 illustrated stages (*Rooted Seed → Young Sapling → Sheltering Bough → Blossoming Canopy → Fruitful Sanctuary*).
- **Twilight-to-Light Awakening**: Before your first good act of the day, the sanctuary rests in soft twilight mist and illuminates into warm lantern gold the moment you water it.
- **Interactive Memory Orbs**: Every logged deed anchors a clickable glowing orb in your canopy or roots so your tree doubles as a living spiritual time capsule.

### 2. Time-Correlated Daily Rhythm (Solat, Waking Gratitude & Complete Adhkar)
- **Live Location-Based Solat Times**: Fetches real local prayer times and Hijri date via the **AlAdhan API** (GPS auto-detection, quick city presets, or custom city search, with offline fallback), plus optional automatic sky lighting sync (*Fajr Dawn → Sunlit Day → Asr Gold → Isha Night*).
- **Time-Aware Sanctuary Check-Ins**: Gently asks the right check-in for the exact time of day—*Waking Up Gratitude (`Alhamdulillahil-ladhi ahyana…`)*, entered Solat confirmations (*Fajr · Dhuhr · Asr · Maghrib · Isha*), *Morning / Evening Adhkar*, and *Before-Sleep Gratitude*.
- **Complete *Hisn al-Muslim* Adhkar**: Dedicated `Adhkar` tab with unabridged Arabic (`Amiri`), transliteration, English translation, Hadith sources, and tap-to-count progress across **22 Morning Adhkar**, **20 Evening Adhkar**, and **6 After-Solat Adhkar**.

### 3. Purposeful Gamification Without Guilt
- **Custom Deed Logging & *Sadaqah Sirr* (Secret Deeds)**: Choose impact size (*Small +5 pts · leaves*, *Medium +15 pts · branches*, *Big Impact +30 pts · golden fruit*), category (*Kindness, Charity, Family, Community, Worship*), and a **Secret Deed** toggle (default ON for Charity) that hides deed text from friends while illuminating the tree with a soft golden glow.
- **Dewdrop Wisdom & Mercy Dewdrop Shields**: Logging deeds awards collectible **Dewdrop Wisdom** cards (Hadith & reflections). Every 3 Dewdrops can be forged into a **Mercy Dewdrop Shield** in the **Live Hijri Lunar Meadow** (automatically adapting to the current Islamic month—*Rajab*, *Sha’ban*, *Ramadan*, *Dhul Hijjah*, etc.) to protect your *Istiqamah* streak with grace rather than guilt.
- **Live LaunchGood Giving (UmmahAPI)**: Discover real LaunchGood campaigns directly inside the Sanctuary Folio (`Water the Roots`) and anchor charitable giving into your tree's roots.
- **Quran Tadabbur & Astrolabe Tasbih**: Turn Quranic verse reflections into concrete living actions (`+15 pts`) and count daily Dhikr on a tactile Tasbih stone.

### 4. Viral Sharing & Multiplayer Community Forest
- **Tree Dedication (*Sadaqah Jariyah* Tribute)**: Dedicate your tree in honor of parents, elders, or loved ones—displayed across your Sanctuary, Seed Card, and public share page.
- **Zero-Signup `"Send Rain & Secret Dua"` Viral Page (`/water/:handle`)**: Share your link or scannable QR Seed Card (`1080×1350` PNG download). Anyone you text can open your live tree without signing up, send rainfall and a secret Dua (persisted to the database), and plant their own tree in 1 tap.
- **Multi-User Community Forest & Co-Op Orchard Goal**: Create or join a circle with a 6-character invite code (pre-seeded with `TREE-786`), water friends' trees with Duas, respect private deeds (*“Nurture in secret ✨”*), and contribute toward a shared **Collective Orchard Goal**.
- **Solat-Synced Gentle Reminders**: Interactive Celestial Horizon Arc with 1-click sync to local Solat times, Browser Notification API support, and an instant **Test Reminder Now** button.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, Lucide Icons, `qrcode`
- **Backend**: Zero-framework Node.js HTTP API (`server/index.mjs`) serving both `/api/*` and the production SPA (`dist/`)
- **Persistent Database (`server/db.mjs`)**: Auto-selects **PostgreSQL** (`pg`) whenever `DATABASE_URL` is configured (Replit Postgres, Render, Neon, Supabase), with zero-config built-in **Node SQLite (`node:sqlite`)** fallback for local development.
- **External APIs**: AlAdhan Prayer Times API (`api.aladhan.com`) & LaunchGood UmmahAPI (`ummahapi.com`) with graceful offline fallbacks.

---

## Running Locally

**Prerequisites**: Node.js `>= 22` (recommended for built-in `node:sqlite`) or Node `>= 20` with `DATABASE_URL` set to PostgreSQL.

```bash
# 1. Install dependencies
npm install

# 2. Build the frontend
npm run build

# 3. Start the full-stack server (serves UI + persistent API)
npm start
```

Open **http://127.0.0.1:3001** (or run `npm run dev` alongside `npm run server` for Vite HMR during development).

### Environment Variables
| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `3001` | HTTP server port |
| `HOST` | `0.0.0.0` (when `PORT` is set) / `127.0.0.1` | Bind host |
| `DATABASE_URL` | *(optional)* | PostgreSQL connection string; falls back to `server/data/deedtree.sqlite` when unset |

---

## Deploying

### Replit (Recommended)
1. Import `https://github.com/pragmaticAweds/DeedTree` into Replit (pre-configured via `.replit` for Node 22 + port `3001`).
2. Add **Replit PostgreSQL** from the sidebar (`DATABASE_URL` is injected automatically).
3. Click **Run**, verify `/api/health`, and click **Deploy**.

### Render / Docker
- **Render**: Connect this repository as a Blueprint using `render.yaml` (provisions both the Node Web Service and managed PostgreSQL automatically).
- **Docker**: `docker build -t deedtree . && docker run -p 3001:3001 deedtree`

---

## Quick Demo Walkthrough (Judges)
1. **Onboarding**: Enter a Tree Dedication (*e.g., “In honor of my grandmother”*) and click **Continue as Guest (Instant Demo)** — 1-click entry at **Stage I (Rooted Seed)**.
2. **Watch It Grow**: Tap **Yes, Alhamdulillah (+5)** on the Waking Gratitude whisper, then **Yes, Prayed (+10)** — watch the seedling visibly evolve into a **Stage II Young Sapling**.
3. **Explore Sanctuary Folio**: Open **Solat** (live city prayer times), **Adhkar** (complete 22 Morning / 20 Evening / 6 After-Solat), **LaunchGood** (live campaigns), **Dhikr**, and **Quran**.
4. **Secret Deeds & Dewdrops**: Click **Plant a Deed**, toggle **Secret Deed (Sadaqah Sirr)**, collect your **Dewdrop Wisdom**, and inspect **II Journal** (30-Day Ramadan Meadow, Mercy Shields, & Friend View toggle).
5. **Social & Viral Loop**: Water a friend in **III Forest** (`TREE-786`), trigger **Test Reminder Now** in **IV Reminders**, then click **Share Tree → Open Live “Send Rain & Dua” Page** to test the zero-signup `/water/:handle` page.
