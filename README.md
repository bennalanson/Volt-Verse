# ⚡ Volt & Verse

An interactive sustainable energy dictionary and study platform built with **ASP.NET Core MVC** and packaged for static hosting on **GitHub Pages**. Volt & Verse covers 365 energy topics across 9 domains, pairing plain language intuition for students with engineering formulas and real world metrics for deeper study.

## ✨ Features

* **📚 Dual Reading Modes**
  Toggle any entry between a **High School** view (everyday analogies and core concepts) and a **Professional** view (quantitative scope, constraints, and engineering trade offs). Entries are organized into four tiers: Beginner, Intermediate, Hard, and Geek's Level.

* **📖 Reader View & Audio Narration**
  Open any topic for a structured reading modal with KaTeX math formulas, variable legends, real world applications, historical context, related topics, quick mastery checks, and built in read aloud narration via the Web Speech API.

* **🗺️ Interactive Energy Atlas**
  Explore the 9 energy halls (*Solar, Wind, Grid Storage, Hydrogen, Geothermal, Hydro & Marine, Nuclear & Fusion, Policy & Economics, Grid Physics*) through a pan and zoom SVG map. Select any pin to filter and open its entries directly.

* **🗂️ Multi Profile History & Recommendations**
  Create, rename, switch between, and delete separate reading profiles stored in `localStorage`. Each profile keeps its own reading trail, quiz log, and flashcard deck, and the recommendation engine recalculates dynamically whenever you switch profiles.

* **⏱️ Timed Mastery Quizzes**
  Generate custom quizzes drawn strictly from topics you have opened in your active profile. The timer scales automatically with the number of questions, prevents accidental exits mid session, and saves full answer key reviews inside your history.

* **🃏 3D Flashcards**
  Automatically builds flip flashcards from your active profile's reading history, complete with definitions, formulas, and shuffle controls.

* **🌍 Multilingual Support**
  When running the ASP.NET Core backend, UI labels and dictionary entries can be translated across English, Indonesian, Simplified Chinese, Traditional Chinese, German, French, Spanish, and Portuguese.

* **🎨 Themes, Accessibility & Exports**
  Choose between three themes (*Soft Vellum*, *Bright Linen*, and *Dark Archive*), adjust font size, line spacing, high contrast mode, optional sans serif typography (`Plus Jakarta Sans`), and toggle background canvas animations. Export your study progress as **JSON**, **CSV**, multi sheet **Excel (`.xlsx`)**, or a compact printable **PDF**.

## 🛠️ Tech Stack

* **Backend:** ASP.NET Core MVC (C#), FuzzySharp
* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+), Bootstrap 5
* **Libraries:** KaTeX (math rendering), SheetJS (`.xlsx` export)
* **Graphics:** Inline SVG and HTML5 Canvas 2D
* **Persistence:** Browser `localStorage`

## 🚀 Running Locally

Requires the [.NET SDK](https://dotnet.microsoft.com/download) (8.0 or later).

```bash
git clone [https://github.com/](https://github.com/)<your-username>/<your-repo-name>.git
cd <your-repo-name>
dotnet restore
dotnet run
