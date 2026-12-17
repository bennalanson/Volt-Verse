# ⚡ Volt & Verse: The Illuminated Sustainable Energy Lexicon

**Volt & Verse** is an interactive sustainable energy dictionary and study platform built with **ASP.NET Core MVC** and packaged for static hosting on **GitHub Pages**. Drawing from Leonardo da Vinci's engineering notebooks and old world cartography, it bridges approachable learning and engineering rigor across 365 energy topics in 9 domains.

## ✨ Key Features

* **📚 Dual Mode Illuminated Lexicon**
  Toggle any card, definition, or mastery check between **High School** clarity (everyday analogies and core intuition) and **Professional** rigor (quantitative scope, constraints, and engineering trade offs). Entries are grouped into four tiers: Beginner, Intermediate, Hard, and Geek's Level.

* **📜 Manuscript Reader & Audio Narration**
  Click any topic to open a parchment styled reading view with aged ledger lines, drop caps, section minimap navigation, KaTeX math formulas, variable legends, historical evolution, real world applications, connected folios, and built in read aloud narration via the Web Speech API.

* **🗺️ Cartographia Energiae (Interactive Realm Atlas)**
  Pan and zoom across a hand inked medieval cartography SVG featuring the Solar Isles archipelago, cross hatched Wind Highlands, the volcanic Geothermal Caldera, Nuclear Citadel watchtowers, a galleon, sea serpent, conifer forests, and a compass rose. Click any of the 9 Energy Halls (*Solar, Wind, Grid Storage, Hydrogen, Policy & Economics, Geothermal, Hydro & Marine, Nuclear & Fusion, Grid Physics*) to browse its folios directly.

* **🗂️ Switchable Multi Profile History & Recommendations**
  Create, rename, switch between, and delete separate reading profiles stored in `localStorage`. Each profile maintains its own reading trail, challenge log, and flashcard deck. Switching profiles immediately recalculates the **Recommended Folios** algorithm for that route.

* **⚔️ Timed Mastery Challenges**
  Generate custom quizzes drawn strictly from topics you have actually read in your active profile. The timer scales automatically with the number of questions (30 seconds per question, 60s minimum), guards against accidental exits mid session, and saves permanent answer key reviews inside your history.

* **🃏 3D Flashcards**
  Automatically builds flip flashcards from your active profile's reading trail, complete with definitions, halls, formulas, and shuffle controls.

* **🌍 Live Multilingual Translation**
  When running the ASP.NET Core backend, UI labels, search queries, Atlas pins, and full manuscript entries can be translated across English, Indonesian, Simplified Chinese, Traditional Chinese, German, French, Spanish, and Portuguese.

* **🎨 Da Vinci Atmosphere, Themes & Offline Exports**
  Choose between three themes (*Soft Vellum*, *Bright Linen*, and *Dark Archive*), adjust base font size and line spacing, toggle high contrast mode or clean sans serif typography (`Plus Jakarta Sans`), and enjoy a responsive HTML5 canvas rendering a rotating compass rose, Archimedes water screw, interlocking gears, wooden paddle waterwheel, spinning windmill, and floating mathematical motes. Export your active profile or full progress as **JSON**, **CSV**, multi sheet **Excel (`.xlsx` via SheetJS)**, or a compact printable **PDF**.

## 🛠️ Tech Stack

* **Backend:** ASP.NET Core MVC (C#), FuzzySharp
* **Frontend:** HTML5, CSS3 (Custom Properties & Responsive Grid), Vanilla JavaScript (ES6+), Bootstrap 5
* **Typography:** [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) & [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans)
* **Libraries:** KaTeX (math rendering), SheetJS (`.xlsx` export)
* **Graphics:** Hand inked inline SVG Cartography & HTML5 Canvas 2D
* **Persistence:** Browser `localStorage`

## 🚀 Running Locally

Requires the [.NET SDK](https://dotnet.microsoft.com/download) (8.0 or later).

```bash
git clone [https://github.com/](https://github.com/)<your-username>/<your-repo-name>.git
cd <your-repo-name>
dotnet restore
dotnet run
