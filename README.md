# ⚡ Volt & Verse: The Illuminated Sustainable Energy Lexicon

**Volt & Verse** is an interactive sustainable energy dictionary and study platform built with **ASP.NET Core MVC** and packaged for static hosting on **GitHub Pages**. Drawing from Leonardo da Vinci's engineering notebooks and old-world cartography, it bridges approachable learning and engineering rigor across 365 energy topics in 9 domains.

## ✨ Key Features

- **📚 Dual-Mode Illuminated Lexicon**
  Toggle any card, definition, or mastery check between **High School** clarity (everyday analogies and core intuition) and **Professional** rigor (quantitative scope, constraints, and engineering trade-offs). Entries are grouped into four tiers (**Beginner, Intermediate, Hard, Geek's Level**) and filterable by reading status (**All, Unread, Read, Mastered**) with inline header pills on desktop and a compact 2×2 grid on mobile.

- **📜 Manuscript Reader, Live Formula Simulator & Audio Narration**
  Open any topic to view a parchment-styled reading sheet featuring aged ledger lines, drop caps, section minimap navigation, KaTeX math formulas, variable legends, field scenarios, a local auto-saving **Study Scratchpad & Mastery Checklist**, connected folios, and built-in read-aloud narration via the Web Speech API. Formula-based folios include a **live Interactive Formula Simulator** with a **"Solve for"** dropdown that lets you solve for the target output or any individual input variable.

- **🎯 Six-Stage Mastery Check & Aesthetic Mastery Seals**
  Every folio includes a built-in 6-part check covering hall classification, concept application, core principle, calculation/true-false verification, and underlying physics & chemistry insights. Completing all six stages awards an embossed **Mastery Seal** with your best score directly on the card.

- **🏅 Achievements, Badges & Cross-History Unlockable Themes**
  Earn milestone badges, challenge perfection seals, and all 9 **Energy Hall Wardens**—complete with live toast notifications. Completing a Hall permanently unlocks its custom theme (*Helios Gold, Zephyr Sage, Voltaic Indigo, Electrolysis Cyan, Charter Crimson, Magma Amber, Tidal Slate, Tokamak Violet, Ohm's Bronze*). Achieving 365/365 mastery unlocks the cross-history **Sovereign of Volt & Verse** crest and **Obsidian & Gold** theme.

- **🗺️ Cartographia Energiae (Interactive Realm Atlas)**
  Pan, wheel-zoom, and **pinch-to-zoom** across a hand-inked medieval cartography SVG enriched with animated drifting clouds, pine/deciduous/coastal forests, ships, watchtowers, a compass rose, and themed landmarks. Click any of the 9 Energy Halls (*Solar, Wind, Grid Storage, Hydrogen, Policy & Economics, Geothermal, Hydro & Marine, Nuclear & Fusion, Grid Physics*) to browse its folios directly.

- **🗂️ Switchable Multi-Profile History & Recommendations**
  Create, switch between, and delete separate reading profiles stored in `localStorage`. Each profile maintains its own reading trail, mastery scores, challenge log, and flashcard deck. Switching profiles immediately recalculates the **Recommended Folios** algorithm for that route while preserving global unlocked themes and perks.

- **⚔️ Timed Mastery Challenges**
  Generate custom quizzes drawn strictly from topics you have read in your active profile. The timer scales automatically with question count (30 seconds per question, 60s minimum), guards against accidental exits mid-session, and saves permanent answer-key reviews inside your history.

- **🃏 3D Flashcards**
  Automatically builds flip flashcards from your active profile's reading trail, complete with definitions, halls, KaTeX formulas, and shuffle controls.

- **🌍 Live Multilingual Translation**
  UI labels, modals, search queries, Atlas pins, flashcards, quizzes, exports, and full manuscript entries translate dynamically across **English, Indonesian, Simplified Chinese, Traditional Chinese, German, French, Spanish, and Portuguese** with local `localStorage` caching for fast repeat lookups.

- **🎨 Da Vinci Atmosphere, Mobile Polish & Offline Exports**
  Choose between three base themes (*Soft Vellum, Bright Linen, Dark Archive*) plus unlockable Hall and Sovereign themes; adjust font size and line spacing; toggle high-contrast mode or clean sans-serif typography (`Plus Jakarta Sans`); and enjoy a responsive HTML5 canvas rendering a rotating compass rose, Archimedes water screw, interlocking gears, wooden paddle waterwheel, spinning windmill, and floating mathematical motes. Export your active profile as **JSON**, **CSV**, multi-sheet **Excel (`.xlsx` via SheetJS)**, or a direct-download stylized **PDF (`html2pdf.js`)**.

## 🛠️ Tech Stack

- **Backend:** ASP.NET Core MVC (C#), FuzzySharp
- **Frontend:** HTML5, CSS3 (Custom Properties, Responsive Portrait/Landscape Mobile & Desktop Grid), Vanilla JavaScript (ES6+), Bootstrap 5
- **Typography:** [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) & [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans)
- **Libraries:** KaTeX (math rendering), SheetJS (`.xlsx` export), `html2pdf.js` (direct PDF export)
- **Graphics:** Hand-inked inline SVG Cartography & HTML5 Canvas 2D
- **Persistence:** Browser `localStorage` (profiles, mastery, notes, global perks, translation cache)

## 🚀 Running Locally

Requires the [.NET SDK](https://dotnet.microsoft.com/download) (8.0 or later).

```bash
git clone [https://github.com/](https://github.com/)<your-username>/<your-repo-name>.git
cd <your-repo-name>
dotnet restore
dotnet run
