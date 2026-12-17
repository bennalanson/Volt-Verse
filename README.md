# ⚡ Volt & Verse — The Illuminated Sustainable Energy Lexicon

**Volt & Verse** is an interactive, Renaissance-inspired sustainable energy dictionary and study platform built with **ASP.NET Core MVC**. Inspired by Leonardo da Vinci's engineering notebooks and medieval cartography, it bridges accessible learning and engineering rigor—allowing students, educators, and professionals to explore concepts from first principles of sunlight to grid-scale physics.

---

## ✨ Key Features

### 📚 Dual-Mode Illuminated Lexicon
* **High School Clarity vs. Professional Rigor:** Instantly toggle every card, definition, and mastery check between intuitive everyday analogies and quantitative engineering scope.
* **Difficulty Tiers:** Filter concepts across **Beginner**, **Intermediate**, **Hard**, and **Geek's Level**.
* **Manuscript Reader Modal:** Deep-dive reading view featuring aged parchment styling, ruled ledger lines, drop caps, section minimap navigation, KaTeX-rendered mathematical formulas, variable legends, everyday analogies, historical evolution, trade-offs, and connected folios.
* **Read-Aloud Narration:** Built-in Web Speech API synthesis that reads entries aloud in the active language.

### 🗺️ Cartographia Energiae (Interactive Realm Atlas)
* **Clamped Pan & Zoom Map:** Drag to pan and scroll/button-zoom across a hand-inked medieval cartography SVG featuring:
  * The separated **Solar Isles** archipelago with palm trees
  * Cross-hatched **Wind Highlands** mountain ranges
  * A sloped volcanic **Geothermal Caldera** with fumarole steam
  * **Nuclear Citadel** watchtowers, arched caves, galleon ship, sea serpent, conifer forests, ocean waves, and a compass rose with North (`N`) indicator
* **Click-to-Explore Pins:** Select any of the 9 Energy Halls (*Solar, Wind, Grid Storage, Hydrogen, Policy & Economics, Geothermal, Hydro & Marine, Nuclear & Fusion, Grid Physics*) to browse its folios directly.

### 📜 Switchable Multi-Profile History & Adaptive Recommendations
* **Isolated Learning Profiles:** Create, rename, switch between, and delete multiple reading profiles (e.g., *History 1*, *History 2*, *Exam Prep*) stored locally in `localStorage`.
* **Profile-Aware Recommendation Engine:** Switching profiles immediately swaps the active reading trail, challenge reviews, and flashcard deck—and recalculates the **Recommended Folios** algorithm for that specific route.
* **Granular History Management:** Remove individual reading entries or challenge records with confirmation prompts, or clear an entire profile at once.

### ⚔️ Custom Timed Mastery Challenges
* **History-Only Question Bank:** Challenges strictly pull from topics you have actually read in your active profile.
* **Auto-Scaling Realistic Timer:** Automatically scales to `30 seconds × question count` (60s minimum), with manual override support.
* **Unsaved Exit Guard:** Prevents accidental tab/modal closure mid-challenge.
* **Permanent Answer-Key Reviews:** Completed challenges save full score breakdowns and answer keys inside the active profile's History modal.

### 🗂️ Interactive 3D Flashcards
* **Auto-Generated Decks:** Builds 3D flip flashcards straight from your active reading history with definitions, halls, and formulas.
* **Study Controls:** Supports click-to-flip, **Prev / Next**, and **Shuffle**.

### 🌍 Live Multilingual Translation
* Supports **English (`en`)**, **Indonesian (`id`)**, **Simplified Chinese (`zh-CN`)**, **Traditional Chinese (`zh-TW`)**, **German (`de`)**, **French (`fr`)**, **Spanish (`es`)**, and **Portuguese (`pt`)**.
* Translates UI controls, search queries (with auto-translation to English for backend matching), Atlas pins, difficulty tier labels, card previews, and full manuscript entries.

### 🎨 Customizable Atmosphere & Da Vinci Canvas
* **Three Reading Themes:** *Soft Vellum*, *Bright Linen*, and *Dark Archive* (with full Bootstrap contrast fixes).
* **Typography & Accessibility:** Adjust base font size, line spacing, high-contrast reading text, manuscript ornaments toggle, card reveal animations toggle, and a clean modern sans-serif option (**Plus Jakarta Sans**).
* **Animated Mechanical Background:** Responsive HTML5 `<canvas>` rendering a rotating compass rose, Archimedes water screw, interlocking gears, wooden paddle waterwheel, spinning windmill, and floating mathematical/drafting motes across both margins.

### 📦 Standalone Offline Study Exports
Export your active profile or entire study progress into four formats:
* **JSON (`.json`):** Full structured backup of all profiles, folios, and challenge history.
* **CSV (`.csv`):** UTF-8 BOM-encoded spreadsheet ready for Excel with clean Unicode math symbols.
* **Excel Workbook (`.xlsx`):** Multi-sheet workbook (*Summary*, *Studied Folios*, *Challenge Reviews*) generated client-side via **SheetJS**.
* **Compact PDF (Print View):** High-density, reference-book styled printable layout with `break-inside: avoid` pagination.

---

## 🛠️ Tech Stack

* **Backend:** ASP.NET Core MVC (C#)
* **Frontend:** HTML5, CSS3 (Custom Properties & Responsive Grid), Vanilla JavaScript (ES6+), Bootstrap 5
* **Typography:** [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) (serif) & [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (sans-serif)
* **Math Rendering:** [KaTeX](https://katex.org/)
* **Spreadsheet Export:** [SheetJS (`xlsx`)](https://sheetjs.com/)
* **Graphics & Motion:** Hand-inked inline SVG Cartography + HTML5 Canvas 2D API
* **Persistence:** Browser `localStorage` (profiles, settings, reading trail, and challenge history)

---

## 🚀 Getting Started

### Prerequisites
* [.NET SDK](https://dotnet.microsoft.com/download) (8.0 or later recommended)
* A modern web browser (Chrome, Edge, Firefox, or Safari)

### Installation & Running Locally

1. **Clone the repository**
   ```bash
   git clone [https://github.com/](https://github.com/)<your-username>/<your-repo-name>.git
   cd <your-repo-name>
