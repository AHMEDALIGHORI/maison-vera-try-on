<p align="center">
  <img src="./docs/readme/hero-editorial.svg" alt="MAISON VÉRA — One Model. Every Bag." width="100%" />
</p>

<p align="center">
  <img src="./docs/readme/feature-ticker.svg" alt="Signature Features" width="100%" />
</p>

<br />

> **A luxury leather-goods flagship where the model is the storefront.**  
> Pick any bag from the diagonal belt behind her — it lifts out of its card, arcs across the frame, and lands on the exact shoulder, hip, elbow, or hand where she carries it. The moment it touches her, a custom zero-library **WebGL cloth-ripple shader** spreads the new look outward from the impact point with an alpha-masked scanline that wraps strictly around her silhouette.

---

### I. The Six Silhouettes — *Google Flow Studio Lookbook*

All 14 studio assets (1 base model, 6 product shots, 6 consistent try-on looks via Google Flow Ingredients, and 1 Veo 3.1 campaign film) were generated in **Google Flow AI** and processed through `scripts/prepare-assets.mjs` for 9:16 alpha cutouts and automatic `(x, y)` carry-hotspot detection.

<table>
  <tr>
    <td align="center" width="33.3%">
      <img src="./public/assets/m-noir-chain.webp" alt="Le Nuage Quilted" width="210" /><br />
      <strong>01 · Le Nuage Quilted</strong><br />
      <sub>Obsidian Noir · Shoulder · ₹1,85,000</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="./public/assets/m-oxblood-tote.webp" alt="Atelier Sculptural Tote" width="210" /><br />
      <strong>02 · Atelier Sculptural Tote</strong><br />
      <sub>Deep Oxblood · Top-Handle · ₹2,24,000</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="./public/assets/m-ivory-baguette.webp" alt="Silhouette East-West" width="210" /><br />
      <strong>03 · Silhouette East-West</strong><br />
      <sub>Alabaster Ivory · Under-Arm · ₹1,62,000</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33.3%">
      <img src="./public/assets/m-cognac-saddle.webp" alt="Équestre Curve" width="210" /><br />
      <strong>04 · Équestre Curve</strong><br />
      <sub>Sienna Cognac · Crossbody · ₹1,74,000</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="./public/assets/m-silver-bucket.webp" alt="Mercure Mini Bucket" width="210" /><br />
      <strong>05 · Mercure Mini Bucket</strong><br />
      <sub>Liquid Silver · Elbow · ₹1,58,000</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="./public/assets/m-emerald-box.webp" alt="Jardin Vanity Box" width="210" /><br />
      <strong>06 · Jardin Vanity Box</strong><br />
      <sub>Forest Emerald · Top-Handle · ₹1,96,000</sub>
    </td>
  </tr>
</table>

---

### II. Architecture & WebGL Cloth-Ripple Pipeline

<p align="center">
  <img src="./docs/readme/shader-pipeline.svg" alt="WebGL Architecture Pipeline" width="100%" />
</p>

Inside [`src/components/RippleCanvas.jsx`](./src/components/RippleCanvas.jsx), the fragment shader runs with **zero WebGL libraries**:

```glsl
// Roughen the expanding circle with 4-octave fbm value noise so it reads like cloth
float e = dist + (fbm(vUv * vec2(4.5, 6.8) + uSeed) - 0.5) * 0.16 - uR;
float band = exp(-e * e / 0.0012) * uLive;

// Push the old look outward and pull the new look inward behind the ripple front
vec2 push = dir * band * 0.022;
vec4 a = texture2D(uFrom, clamp(vUv - push, 0.0, 1.0));
vec4 b = texture2D(uTo, clamp(vUv + push * 0.5, 0.0, 1.0));

// Weight scanline glow & cursor spotlight strictly by her alpha silhouette
float body = max(a.a, b.a);
col.rgb += body * (uTint * (band * 0.42 + trail * lines * 0.16) + vec3(core * 0.62));
```

---

### III. Editorial Monograph — *22 Interactive Flagship Features*

| Category | Capabilities |
| :--- | :--- |
| **WebGL & Motion** | Cloth-ripple fragment shader · `0.2×` slow-motion inspector (`?slow`) · 4 scanline color themes · Cursor-tracked editorial key-light spotlight · Day-to-night lighting grade (*Gallery White, Warm Sand, Twilight Slate, Runway Noir*) · Draggable split-screen compare curtain · Scroll-linked editorial parallax |
| **Try-On & Inspection** | 3D tilted spinning-ring preloader · 16-card diagonal belt with touch/trackpad swipe · WAAPI `mix-blend-mode: multiply` arc throw · Optical `2.7×` detail loupe magnifier · Interactive 360° studio turntable modal · Model height scale calibration (`5'2" – 6'0"`) · Hover-to-motion & Veo video collection previews |
| **Bespoke Clienteling** | Live 3-letter hot-foil monogramming (*Gold, Silver, Blind*) on stitched leather tag · Real-time hardware finish (*18k Gold, Brushed Palladium, Smoked Ruthenium*) & strap drop (`S / M / L`) customizer · Interactive *"What Fits Inside?"* 1:1 X-Ray blueprint · Personal Wardrobe Matcher stylist · Digital NFC Provenance Passport · Private Boutique Salon appointment booking · One-click `1080×1350` Look Card magazine poster PNG export |
| **Global Commerce & UX** | Live multi-currency pricing (`INR ₹`, `USD $`, `EUR €`, `GBP £`, `AED`) · Slide-over Private Client shopping bag · Live local clocks for global flagships (*Milan, Paris, Tokyo, Mumbai, New York*) · Procedural Web Audio API tactile soundscape · Full keyboard shortcut overlay (`?`) · `prefers-reduced-motion` support |

---

### IV. Keyboard Atelier Controls

| Key | Action | Key | Action |
| :---: | :--- | :---: | :--- |
| `←` `→` | Cycle previous / next bag | `Space` | Play / pause automatic rotation |
| `S` | Toggle `0.2×` slow-motion ripple | `C` | Toggle split-screen compare curtain |
| `R` | Replay WebGL cloth-ripple shader | `B` | Open Private Client shopping bag |
| `P` | Open Digital NFC Provenance Passport | `A` | Book Private Boutique Salon appointment |
| `?` | Open Keyboard Shortcuts guide | `Esc` | Close active modal or drawer |

---

### V. Local Atelier Setup

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Re-process raw Google Flow assets into 9:16 cutouts & hotspots
npm run prepare-assets

# 3. Launch the interactive storefront
npm run dev
```

<details>
<summary><strong>Project Directory Architecture</strong></summary>

```text
maison-vera-try-on/
├── docs/readme/              # Custom animated Swiss-editorial SVGs for README
├── public/assets/            # Processed 9:16 alpha WebP cutouts, product shots, Veo MP4 & manifest.json
├── scripts/
│   └── prepare-assets.mjs    # Sharp flood-fill alpha cutout, #FFFFFF normalizer & hotspot detector
└── src/
    ├── components/
    │   ├── RippleCanvas.jsx      # Zero-library WebGL cloth-ripple + spotlight + day/night shader
    │   ├── TryOnHero.jsx         # Full-screen stage, 16-card diagonal belt, WAAPI arc throw & lab
    │   ├── BottomSections.jsx    # Atelier film, X-Ray capacity, hover-motion lookbook & monogram
    │   ├── Footer.jsx            # Architectural footer with live global boutique clocks
    │   ├── Header.jsx            # Studio lighting switcher, currency, salon, stylist & audio controls
    │   ├── CartDrawer.jsx        # Slide-over shopping bag with live hot-foil monogram preview
    │   ├── Bag360Modal.jsx       # Interactive 360° drag-to-spin studio turntable
    │   ├── PassportModal.jsx     # Digital NFC Provenance Passport & cryptographic verification
    │   ├── AppointmentModal.jsx  # Private boutique salon reservation flow
    │   ├── StylistModal.jsx      # Personal outfit & occasion wardrobe matcher
    │   └── ShortcutsModal.jsx    # Keyboard controls cheat sheet
    ├── data/bags.js              # Curated 6-bag catalog, multi-currency & studio theme configs
    └── utils/
        ├── exportLookCard.js     # Offscreen Canvas 1080×1350 editorial poster PNG generator
        └── sound.js              # Procedural Web Audio API tactile studio soundscape
```

</details>

---

<p align="center">
  <sub><strong>MAISON VÉRA MILANO</strong> — Crafted with Zero-Library WebGL, React 18, Vite 6 &amp; Google Flow AI. Inspired by Avi Vashishta's <em>One Model, Every Bag</em> architecture.</sub>
</p>
