# Gatekeeper of Ironkeep

**Live Site:** [https://egekadirdemirci.github.io/Gatekeeper-of-Ironkeep/](https://egekadirdemirci.github.io/Gatekeeper-of-Ironkeep/)

An original medieval border-inspection & 3D horror escape browser game inspired by *Papers, Please* — built with **HTML5, CSS3, Vanilla JavaScript, Three.js 0.160.0, Swiper 11.1.14, GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.14, and Web Audio API**.

---

## 1. Project Concept & Gameplay

Set in **1347 AD**, **Gatekeeper of Ironkeep** puts you inside the drawbridge guardhouse across a **3-day royal watch** with **18 unique medieval visitors** (6 per day, shuffled randomly on every run under strict shift timers of `65s` / `72s` / `78s`).

- **Day 1 — Basic Check:** Enforce pass expiration (`1347` or later → `DENY`), inspect wax seals with **`[L]`** to expose **FAKE** seals (`DUNGEON`), and arrest smugglers carrying illegal items (Dragon Eggs, Poison, Dark Book, Cursed Dagger → `DUNGEON`).
- **Day 2 — Shadowmire Ban & Disguises:** Travelers from **Shadowmire** are banned (`DENY`), and each visitor's visual appearance must match their listed Job (`DUNGEON` for disguised imposters).
- **Day 3 — No Green Seals:** **Green Merchant Seals** are banned (`DENY`); only **Gold Crown** and **Red Lion** seals are accepted.
- **Throne Hall Ruler (`Muhammet Emre Özkan`):** Issues daily rules from the Throne Hall, reacts to your day-end and final performance, and signs your downloadable **`1200×720` PNG Gate Guard Certificate**.
- **PUNISHMENT (Three.js 3D Horror Mode):** If Castle Safety drops to **0%** (or via the menu preview notice), you are thrown into a sprawling **`17×17` 3D first-person horror labyrinth** with **no minimap**. Find **3 Golden Keys** and unlock the **Gothic Arched Exit Portal** while hunted by an animated 4-layer Executioner. After **40 seconds**, he becomes **ENRAGED** — blood-red fog rolls in, his speed surges, and 165 BPM horror chase music begins!
- **Swiper 3D Coverflow Visitor Dossier:** Below the game (and on the Victory screen), swipe through all 18 visitors in 3D with Day filters (`ALL`, `DAY 1`, `DAY 2`, `DAY 3`) and live `APPROVED` / `DENIED` / `CAPTURED` stamps synced directly from your run.

---

## 2. Visual Language & Original Assets

### Art Direction & Color Palette
16-bit dark medieval aesthetic pairing deep obsidian stone with warm aged parchment, royal crimson, and crown gold:

| Role | Hex | Usage |
| :--- | :--- | :--- |
| Deep Obsidian | `#140d1d` | Main backdrop & guardhouse framing |
| Aged Parchment | `#f4e4bc` | Entry pass & downloadable PNG certificate |
| Royal Crimson | `#8b1e2d` | Primary buttons, wax seals & danger accents |
| Crown Gold | `#f5b82e` | Borders, HUD highlights, card frames & keys |
| Emerald Verdict | `#22c55e` | Approve stamp, safety gauge & unlocked portal |
| Arcane Dungeon | `#7e22ce` | Dungeon arrest stamp & badges |

### Typography
- **Display & Pixel UI:** `Pixelify Sans` (Google Fonts — SIL OFL 1.1)
- **Readable Body & Pass Fields:** `Chakra Petch` (Google Fonts — SIL OFL 1.1)

### Original Visuals & Permissions
- **Backgrounds & Gothic Executioner Armor (`assets/bg-castle-gate.jpg`, `assets/bg-village.png`, `assets/bg-throne-hall.jpg`, `assets/executioner-body.png`):** 100% original 16-bit medieval pixel art created with AI generation specifically for this project (no downloaded web images, no stock photos, no brands/logos).
- **18 Unique Visitor Portraits (`js/portraits.js`):** Procedurally generated crisp inline pixel-art SVGs (`farmer`, `merchant`, `alchemist`, `warlock`, `knight`, `baker`, `goblin`, `noble`, `jester`, `plague_doctor`, `blacksmith`, `paladin`, `bard`, `healer`, `dark_knight`, `goblin_noble`, `queen_envoy`, `bandit`) — zero repeated faces.
- **Throne Hall Ruler & 3D Punishment Warden (`assets/boss-meo-head.png`, composited into `assets/executioner-horror.png` & `assets/executioner-jumpscare.png`):** Custom pixel-art portrait of **Muhammet Emre Özkan**, used with explicit permission from the course instructor.
- **UI Icons, Procedural Stone Textures, Wax Seals & PNG Certificate:** 100% custom inline SVG and Canvas 2D geometry.

---

## 3. Technologies & Open-Licensed Libraries

| Technology / Library | Version | License | Purpose |
| :--- | :--- | :--- | :--- |
| HTML5 / CSS3 / Vanilla ES6 JS | Standard | Open Standard | 3-column guardhouse UI, game engine & pure Canvas 2D PNG certificate export |
| [Three.js](https://threejs.org/) (jsDelivr) | 0.160.0 | MIT License | 3D first-person **PUNISHMENT** labyrinth (`InstancedMesh` single-batch walls, 3 PointLights, 9 draw calls/frame) |
| [Swiper](https://swiperjs.com/) (jsDelivr) | 11.1.14 | MIT License | Interactive 3D Coverflow Visitor Dossier & Victory card deck |
| [GSAP + ScrollTrigger](https://gsap.com/) (jsDelivr) | 3.12.5 | GSAP Standard License | Stamp slams, parchment choreography, iron portcullis, badge toasts & scroll reveals |
| [Lenis](https://lenis.darkroom.engineering/) (jsDelivr) | 1.1.14 | MIT License | Smooth wheel scrolling synced with `gsap.ticker` & `ScrollTrigger` |
| Web Audio API | Browser Native | W3C Standard | Calm filtered 46s medieval harp/lute BGM, tactile SFX, horror drone, 165 BPM enraged chase & jumpscare audio |
| [Google Fonts](https://fonts.google.com/) | Latest | SIL OFL 1.1 | `Pixelify Sans` & `Chakra Petch` |

---

## 4. Technical Architecture

All modules share the `window.Gatekeeper` namespace for zero-build static hosting:

- **`index.html` & `css/style.css`** — 16:9 `#game-shell`, 3-column guardhouse booth, overlays (including `#screen-punishment-warn` and 2-phase RGB-glitch jumpscare), `#visitor-dossier`, and `#royal-codex`.
- **`js/scenarios.js`** — 3 days, strict timers (`65s`/`72s`/`78s`), daily rules, and all 18 visitors.
- **`js/portraits.js`** — 18 unique inline SVG pixel-art portrait generators.
- **`js/dossier.js`** — Swiper 3D Coverflow deck (`#dossier-swiper` & `#victory-swiper`) with live verdict stamping.
- **`js/audio.js`** — Independent Music/SFX mixer (`localStorage`), warm low-pass filtered harp BGM, guardhouse SFX, horror drone, enraged chase music, and jumpscare synthesis.
- **`js/horror-sprites.js`** — Embedded base64 articulated gothic Executioner layers (`legs`, `torso`, `axeArm`, `head`, `jumpscare`).
- **`js/dungeon3d.js`** — Optimized 60 FPS Three.js **PUNISHMENT** engine (`17×17` `InstancedMesh` walls, `MeshLambertMaterial`, zero-GC throttled BFS pathfinding, Gothic Arched Exit Gate, 40s Enraged Mode, 2-phase jumpscare).
- **`js/game.js`** — Main state machine, Fisher-Yates visitor shuffling, GSAP/Lenis setup, badge toast queue, and Canvas 2D PNG certificate generator.

---

## 5. Controls

| Key / Action | Effect |
| :--- | :--- |
| **`A`** / **`D`** / **`S`** | **APPROVE** (`+20g`) / **DENY** (`+20g`) / **DUNGEON** (`+35g`) |
| **`L`** / **`I`** | **CHECK SEAL** / **ASK** visitor a question |
| **`W` `S`** / **`A` `D`** / **Mouse Drag** / **`SHIFT`** | Move, turn & sprint in 3D **PUNISHMENT** |
| **`P` (`ESC`)** / **`M`** / **`F`** | Pause & Audio Mixer / Mute / Fullscreen |

---

## 6. Project Structure

```text
gatekeeper-of-ironkeep/
├── .nojekyll
├── index.html
├── README.md
├── css/style.css
├── js/
│   ├── audio.js
│   ├── portraits.js
│   ├── scenarios.js
│   ├── dossier.js
│   ├── horror-sprites.js
│   ├── dungeon3d.js
│   └── game.js
└── assets/
    ├── bg-castle-gate.jpg
    ├── bg-throne-hall.jpg
    ├── bg-village.png
    ├── boss-meo-head.png
    ├── executioner-body.png
    ├── executioner-horror.png
    └── executioner-jumpscare.png
```
