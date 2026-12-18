document.addEventListener("DOMContentLoaded", () => {
    const LANG_KEY = "vv_lang_pref_v1";
    const NOTES_KEY = "vv_card_notes_v1";
    let currentLevel = "HighSchool";
    let currentTier = "all";
    let currentProgressFilter = "all"; // all | unread | read | finished
    let currentLang = localStorage.getItem(LANG_KEY) || "en";
    let currentTerm = null;
    let allTerms = [];
    let fullCatalogTerms = [];
    let quizTimerInt = null;
    let quizActive = false;
    let quizSubmitted = false;
    let quizCurrentQuestions = [];
    let lastQuizLog = [];
    let savedTermCache = new Map();
    let atlasPan = { x: -120, y: -60, zoom: 1 };

    const PROFILES_KEY = "vv_history_profiles_v1";
    const ACTIVE_PROFILE_KEY = "vv_active_profile_id_v1";
    const SETTINGS_KEY = "vv_settings_v3";
    const TR_CACHE_KEY = "vv_tr_cache_v1";

    const on = (id, evt, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener(evt, fn);
    };

    const loadCardNotes = () => {
        try { return JSON.parse(localStorage.getItem(NOTES_KEY) || "{}"); } catch { return {}; }
    };
    const saveCardNote = (key, text) => {
        const all = loadCardNotes();
        all[key] = text;
        localStorage.setItem(NOTES_KEY, JSON.stringify(all));
    };

    const formatMathText = (str) => (str || "")
        .replace(/([A-Za-zηρΔβΩΦΣλμωαθγσετφπ\)])_\{([^}]+)\}/g, "$1<sub>$2</sub>")
        .replace(/([A-Za-zηρΔβΩΦΣλμωαθγσετφπ\)])_([A-Za-z0-9]+)/g, "$1<sub>$2</sub>")
        .replace(/([A-Za-z0-9ηρΔβΩΦΣλμωαθγσετφπ\)])\^\{([^}]+)\}/g, "$1<sup>$2</sup>")
        .replace(/([A-Za-z0-9ηρΔβΩΦΣλμωαθγσετφπ\)])\^([A-Za-z0-9+\-]+)/g, "$1<sup>$2</sup>");

    // --- Inject subtle CSS for drifting Atlas clouds & badge seals ---
    if (!document.getElementById("vv-atlas-badge-styles")) {
        const st = document.createElement("style");
        st.id = "vv-atlas-badge-styles";
        st.textContent = `
            @keyframes vvCloudDrift { 0% { transform: translateX(0px); } 50% { transform: translateX(22px); } 100% { transform: translateX(0px); } }
            .vv-atlas-cloud { animation: vvCloudDrift 18s ease-in-out infinite; }
            .vv-atlas-cloud.slow { animation-duration: 26s; }
            body.no-motion .vv-atlas-cloud { animation: none !important; }
            .vv-badge-card { background: var(--vv-surface-soft); border: 1px solid var(--vv-border); border-radius: 10px; padding: 10px 6px; text-align: center; transition: transform .18s ease, opacity .18s ease; height: 100%; }
            .vv-badge-card.locked { opacity: 0.42; filter: grayscale(0.85); }
            .vv-badge-card.unlocked { border-color: #9C7A4C; box-shadow: 0 2px 8px rgba(156,122,76,0.16); }
            .vv-badge-card.unlocked:hover { transform: translateY(-2px); }
        `;
        document.head.appendChild(st);
    }

    // --- Atlas Map Enhancer (Carved Bay, Guildhall, Nuclear Citadel, 3 Tree Types, Extra Ships, Drifting Clouds) ---
    function enhanceAtlasMap() {
        const world = document.getElementById("atlasWorld");
        if (!world || document.getElementById("vv-atlas-enhancements")) return;

        const svgNS = "http://www.w3.org/2000/svg";
        const overlay = document.createElementNS(svgNS, "svg");
        overlay.id = "vv-atlas-enhancements";
        overlay.setAttribute("viewBox", "0 0 1700 1020");
        overlay.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;";

        const make = (tag, attrs = {}, parent = overlay) => {
            const el = document.createElementNS(svgNS, tag);
            Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
            parent.appendChild(el);
            return el;
        };

        // 1. Carved C-shaped Bay shoreline arcs & wave hatching (Hydro & Marine cove)
        const bayGroup = make("g", { opacity: "0.75" });
        make("path", { d: "M 330 690 C 260 720, 260 800, 340 835 C 395 855, 455 835, 470 790", fill: "rgba(116,162,175,0.22)", stroke: "#3b5b63", "stroke-width": "2.4" }, bayGroup);
        make("path", { d: "M 340 715 C 292 738, 292 786, 350 812", fill: "none", stroke: "#4a6f78", "stroke-width": "1.2", "stroke-dasharray": "8 6" }, bayGroup);
        make("path", { d: "M 358 738 C 325 752, 325 776, 365 792", fill: "none", stroke: "#4a6f78", "stroke-width": "1.1", "stroke-dasharray": "5 5" }, bayGroup);
        make("path", { d: "M 455 790 L 420 778 M 428 776 L 424 786 M 440 780 L 436 790", stroke: "#4a3b2a", "stroke-width": "2" }, bayGroup);

        // 2. Policy & Economics Guildhall Buildings Cluster
        const guildGroup = make("g", { transform: "translate(780, 560)", opacity: "0.9" });
        make("rect", { x: "-26", y: "-14", width: "52", height: "28", fill: "#e9dec6", stroke: "#3a2e20", "stroke-width": "1.8" }, guildGroup);
        make("polygon", { points: "-30,-14 0,-34 30,-14", fill: "#853A2B", stroke: "#3a2e20", "stroke-width": "1.8" }, guildGroup);
        make("path", { d: "M -14 14 L -14 -2 M 0 14 L 0 -2 M 14 14 L 14 -2", stroke: "#3a2e20", "stroke-width": "1.5" }, guildGroup);
        make("rect", { x: "-46", y: "-4", width: "20", height: "18", fill: "#efe6d2", stroke: "#3a2e20", "stroke-width": "1.4" }, guildGroup);
        make("polygon", { points: "-48,-4 -36,-14 -24,-4", fill: "#6b4e23", stroke: "#3a2e20", "stroke-width": "1.4" }, guildGroup);
        make("path", { d: "M 28 14 L 28 -28 L 42 -22 L 28 -16", fill: "#9C7A4C", stroke: "#3a2e20", "stroke-width": "1.4" }, guildGroup);

        // 3. Nuclear & Fusion Citadel (Twin Cooling Towers + Containment Dome)
        const nucGroup = make("g", { transform: "translate(1160, 310)", opacity: "0.92" });
        make("path", { d: "M -42 18 Q -30 -8 -36 -30 L -16 -30 Q -22 -8 -10 18 Z", fill: "#dcd4c3", stroke: "#2c312e", "stroke-width": "1.8" }, nucGroup);
        make("path", { d: "M 10 18 Q 22 -8 16 -30 L 36 -30 Q 30 -8 42 18 Z", fill: "#dcd4c3", stroke: "#2c312e", "stroke-width": "1.8" }, nucGroup);
        make("path", { d: "M -12 18 A 14 14 0 0 1 12 18 Z", fill: "#c8bfa9", stroke: "#2c312e", "stroke-width": "1.8" }, nucGroup);
        make("path", { d: "M -26 -35 C -30 -44, -20 -48, -24 -56", fill: "none", stroke: "#7a857e", "stroke-width": "1.6", opacity: "0.7" }, nucGroup);
        make("path", { d: "M 26 -35 C 22 -44, 32 -48, 28 -56", fill: "none", stroke: "#7a857e", "stroke-width": "1.6", opacity: "0.7" }, nucGroup);

        // 4. Three Tree Styles & Dense Forests (Deciduous, Northern Pine, Coastal Windswept)
        const drawDeciduous = (x, y, s = 1, parent) => {
            make("circle", { cx: x, cy: y - 4 * s, r: 8 * s, fill: "#6e8762", stroke: "#2f3d28", "stroke-width": "1.2" }, parent);
            make("line", { x1: x, y1: y + 3 * s, x2: x, y2: y + 9 * s, stroke: "#3e2f1e", "stroke-width": "1.6" }, parent);
        };
        const drawPine = (x, y, s = 1, parent) => {
            make("polygon", { points: `${x},${y - 16 * s} ${x - 7 * s},${y + 4 * s} ${x + 7 * s},${y + 4 * s}`, fill: "#466348", stroke: "#233324", "stroke-width": "1.1" }, parent);
            make("line", { x1: x, y1: y + 4 * s, x2: x, y2: y + 9 * s, stroke: "#3e2f1e", "stroke-width": "1.4" }, parent);
        };
        const drawCoastalTree = (x, y, s = 1, parent) => {
            make("path", { d: `M ${x} ${y + 8 * s} Q ${x + 4 * s} ${y} ${x + 8 * s} ${y - 6 * s}`, fill: "none", stroke: "#3e2f1e", "stroke-width": "1.5" }, parent);
            make("ellipse", { cx: x + 10 * s, cy: y - 7 * s, rx: 7 * s, ry: 4 * s, fill: "#7d9468", stroke: "#2f3d28", "stroke-width": "1.1" }, parent);
        };
        const forestGroup = make("g", { opacity: "0.78" });
        const pineGroves = [[520, 210], [545, 222], [568, 206], [600, 225], [625, 212], [940, 185], [968, 198], [992, 180], [1020, 194], [1045, 178]];
        const deciduousGroves = [[620, 420], [648, 435], [672, 418], [696, 442], [910, 460], [935, 476], [962, 455], [985, 478], [1012, 462], [1280, 620], [1308, 636], [1335, 618]];
        const coastalGroves = [[240, 560], [268, 578], [490, 825], [1420, 740], [1455, 760]];
        pineGroves.forEach(([x, y]) => drawPine(x, y, 1.05, forestGroup));
        deciduousGroves.forEach(([x, y]) => drawDeciduous(x, y, 1.1, forestGroup));
        coastalGroves.forEach(([x, y]) => drawCoastalTree(x, y, 1.0, forestGroup));

        // 5. Extra Ships along Sea Lanes with Wake Dashes
        const drawShip = (x, y, s = 1, parent) => {
            const g = make("g", { transform: `translate(${x}, ${y}) scale(${s})` }, parent);
            make("path", { d: "M -18 6 Q 0 14 18 6 L 12 0 L -12 0 Z", fill: "#7a5b38", stroke: "#2c2217", "stroke-width": "1.3" }, g);
            make("line", { x1: "0", y1: "0", x2: "0", y2: "-22", stroke: "#2c2217", "stroke-width": "1.5" }, g);
            make("path", { d: "M 0 -20 Q 12 -10 0 -2 Z", fill: "#f5efe0", stroke: "#2c2217", "stroke-width": "1.1" }, g);
            make("path", { d: "M -24 10 L -38 10 M -22 14 L -32 14", stroke: "#4a6f78", "stroke-width": "1.1", "stroke-dasharray": "4 3" }, g);
        };
        const shipGroup = make("g", { opacity: "0.86" });
        drawShip(185, 740, 1.0, shipGroup);
        drawShip(145, 360, 0.85, shipGroup);
        drawShip(1520, 490, 0.95, shipGroup);
        drawShip(1440, 860, 0.8, shipGroup);

        // 6. Drifting Parchment Clouds
        const drawCloud = (x, y, s = 1, slow = false) => {
            const g = make("g", { class: `vv-atlas-cloud${slow ? " slow" : ""}`, transform: `translate(${x}, ${y}) scale(${s})`, opacity: "0.55" });
            make("path", { d: "M -36 10 C -46 10, -48 -6, -32 -8 C -28 -24, -4 -26, 6 -12 C 20 -20, 42 -10, 38 10 Z", fill: "#faf6ec", stroke: "#b8ac92", "stroke-width": "1.2" }, g);
        };
        drawCloud(260, 120, 1.25, false);
        drawCloud(1360, 145, 1.4, true);
        drawCloud(150, 890, 1.1, true);
        drawCloud(1510, 830, 1.2, false);

        world.appendChild(overlay);
    }

    // Numerical inverse solver (secant method) so ANY formula can solve for a missing input variable
    function solveForInput(sim, knownVals, solveId, targetGoal) {
        const baseInp = sim.inputs.find(i => i.id === solveId);
        const def = baseInp && Number.isFinite(baseInp.def) && baseInp.def !== 0 ? Math.abs(baseInp.def) : 10;
        const evalDiff = (x) => {
            const v = { ...knownVals, [solveId]: x };
            const y = sim.compute(v);
            return Number.isFinite(y) ? (y - targetGoal) : NaN;
        };
        let x0 = def * 0.2, x1 = def * 1.4;
        let f0 = evalDiff(x0), f1 = evalDiff(x1);
        for (let iter = 0; iter < 45; iter++) {
            if (!Number.isFinite(f0) || !Number.isFinite(f1)) break;
            if (Math.abs(f1) < 1e-6) return x1;
            const denom = f1 - f0;
            if (Math.abs(denom) < 1e-12) break;
            const x2 = x1 - f1 * (x1 - x0) / denom;
            if (!Number.isFinite(x2) || Math.abs(x2) > def * 1e6) break;
            x0 = x1; f0 = f1;
            x1 = x2; f1 = evalDiff(x1);
        }
        return Number.isFinite(f1) && Math.abs(f1) < Math.max(1e-2, Math.abs(targetGoal) * 0.05) ? x1 : NaN;
    }

    // --- Helper: Build a weighty conceptual cause-effect MCQ unique to each card ---
    function buildConceptualMCQ(term, isPro) {
        const h = term.term.length;
        const cat = term.category;
        const correctPool = isPro
            ? [
                `Optimizes ${cat} net efficiency by mitigating parasitic losses, degradation, or dispatch constraints.`,
                `Improves grid-integration reliability and reduces levelized cost of energy (LCOE) for ${cat} assets.`,
                `Addresses a critical physical or economic bottleneck limiting scalable ${cat} deployment.`
            ]
            : [
                `Helps ${cat} systems deliver cleaner, safer, and more reliable energy to users.`,
                `Reduces wasted energy or environmental impact inside modern ${cat} setups.`,
                `Makes ${cat} technology more practical and dependable for everyday electricity or heat.`
            ];
        const wrongPool = isPro
            ? [
                `Increases carbon intensity by shifting baseload generation to unabated coal peaking.`,
                `Eliminates all thermodynamic and transmission losses, enabling 100% perpetual efficiency.`,
                `Replaces grid-forming protection systems with unregulated open-circuit thermal dumping.`,
                `Requires exclusively fossil-derived feedstock to maintain nominal operating voltage.`
            ]
            : [
                `Burns fossil fuels faster to raise air pollution during peak hours.`,
                `Prevents any electricity from ever flowing into homes or buildings.`,
                `Only works underground in complete darkness with no natural energy source.`,
                `Guarantees zero equipment maintenance and infinite free energy forever.`
            ];
        const correctText = correctPool[h % correctPool.length];
        const distractors = wrongPool.sort(() => Math.random() - 0.5).slice(0, 3);
        const options = [
            { label: correctText, correct: true },
            ...distractors.map(d => ({ label: d, correct: false }))
        ].sort(() => Math.random() - 0.5);

        const prompt = isPro
            ? `B. Engineering Impact: Which statement best characterizes the primary role of ${term.term} in a utility-scale ${cat} architecture?`
            : `B. Concept Application: Why is ${term.term} important in a ${cat} system?`;

        return { prompt, options, correctText };
    }

    // --- Helper: Build Interactive Scenario Switcher data unique to each card ---
    function buildScenariosForCard(term, isPro) {
        const cat = term.category;
        const t = term.term;
        if (isPro) {
            return [
                {
                    id: "grid",
                    label: "Utility / Grid Scale",
                    detail: `At utility scale, ${t} is governed by capacity factor, interconnection queue limits, and grid-code compliance across ${cat} portfolios. Operators monitor real-time ramp rates and degradation curves to protect dispatchability.`
                },
                {
                    id: "micro",
                    label: "Distributed / Microgrid",
                    detail: `In localized microgrids, ${t} prioritizes modularity, voltage/frequency ride-through, and load-following agility. Capital cost per kW is balanced against resilience and avoided peak-demand charges.`
                },
                {
                    id: "fault",
                    label: "Fault / Extreme Condition",
                    detail: `Under abnormal thermal, aerodynamic, or grid-fault events, ${t} relies on protective derating, islanding logic, or redundancy to prevent cascading trip-offs inside ${cat} infrastructure.`
                }
            ];
        }
        return [
            {
                id: "grid",
                label: "Big Power Grid",
                detail: `In large power grids, ${t} helps supply clean electricity to entire cities while keeping ${cat} power steady and dependable.`
            },
            {
                id: "micro",
                label: "Homes & Schools",
                detail: `On a smaller scale, ${t} supports local buildings and communities by turning natural energy into safe, everyday power with less waste.`
            },
            {
                id: "fault",
                label: "Storms & Peak Use",
                detail: `When weather shifts or everyone turns on appliances at once, ${t} works with safety controls so ${cat} systems stay reliable.`
            }
        ];
    }

    // --- Helper: Build Odd-One-Out Elimination Question (Q5, unique per card) ---
    function buildOddOneOut(term, allHalls, isPro) {
        const wrongHall = allHalls.filter(h => h !== term.category)[(term.term.length + 1) % (allHalls.length - 1)];
        const sameHallTerms = (allTerms || []).filter(t => t.category === term.category && t.term !== term.term).map(t => t.term);
        const otherHallTerms = (allTerms || []).filter(t => t.category !== term.category).map(t => t.term);
        const outlier = otherHallTerms[term.term.length % Math.max(1, otherHallTerms.length)] || `${wrongHall} Regulation`;
        const inGroup = [
            term.term,
            sameHallTerms[0] || `${term.category} Efficiency`,
            sameHallTerms[1] || `${term.category} Output`
        ];
        const options = [
            { label: outlier, correct: true },
            ...inGroup.map(x => ({ label: x, correct: false }))
        ].sort(() => Math.random() - 0.5);
        const prompt = isPro
            ? `E. Odd One Out (Domain Classification): Which item does NOT belong in the ${term.category} subsystem group alongside ${term.term}?`
            : `E. Odd One Out: Which of these does NOT fit with ${term.term} in ${term.category}?`;
        return { prompt, options, outlier };
    }

    // --- Intricate Badge Vault Definitions (Per-Profile) ---
    const CATEGORY_BADGES = {
        "Solar": { name: "Helios Warden", icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="10" fill="#d9a441" stroke="#4a3515" stroke-width="2"/><path d="M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5" stroke="#855b1e" stroke-width="2.4" stroke-linecap="round"/></svg>` },
        "Wind": { name: "Zephyr Architect", icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="4" fill="#1D3A2D"/><path d="M24 20 L20 6 L28 10 Z M27 26 L41 32 L34 38 Z M21 26 L7 32 L14 38 Z" fill="#6b9484" stroke="#1D3A2D" stroke-width="1.6"/></svg>` },
        "Grid Storage": { name: "Voltaic Archivist", icon: `<svg viewBox="0 0 48 48" width="40" height="40"><rect x="12" y="10" width="24" height="30" rx="4" fill="#e6dcc6" stroke="#1D3A2D" stroke-width="2"/><rect x="19" y="5" width="10" height="5" fill="#1D3A2D"/><polygon points="26,15 17,27 24,27 21,36 31,23 24,23" fill="#c9963b" stroke="#4a3515" stroke-width="1.2"/></svg>` },
        "Hydrogen": { name: "Electrolysis Alchemist", icon: `<svg viewBox="0 0 48 48" width="40" height="40"><polygon points="24,5 40,14 40,34 24,43 8,34 8,14" fill="#dbe9eb" stroke="#2c5359" stroke-width="2"/><text x="24" y="29" text-anchor="middle" font-size="14" font-weight="bold" fill="#1f3b40">H₂</text></svg>` },
        "Policy & Economics": { name: "Charter of the Grid", icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="17" fill="#853A2B" stroke="#3a1710" stroke-width="2"/><path d="M15 28h18M24 14v18M16 19l8-3 8 3" stroke="#f4e6c9" stroke-width="2" fill="none"/></svg>` },
        "Geothermal": { name: "Magma Cartographer", icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="17" fill="#f0d9c8" stroke="#6e2e1d" stroke-width="2"/><path d="M10 30 Q24 18 38 30 M14 22 Q24 10 34 22" fill="none" stroke="#853A2B" stroke-width="2.2"/></svg>` },
        "Hydro & Marine": { name: "Tidal Navigator", icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="17" fill="#d3e6ea" stroke="#284d57" stroke-width="2"/><path d="M10 26 Q17 18 24 26 T38 26 M10 33 Q17 25 24 33 T38 33" fill="none" stroke="#284d57" stroke-width="2.2"/></svg>` },
        "Nuclear & Fusion": { name: "Tokamak Sovereign", icon: `<svg viewBox="0 0 48 48" width="40" height="40"><ellipse cx="24" cy="24" rx="18" ry="8" fill="none" stroke="#1D3A2D" stroke-width="1.8" transform="rotate(0 24 24)"/><ellipse cx="24" cy="24" rx="18" ry="8" fill="none" stroke="#1D3A2D" stroke-width="1.8" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="18" ry="8" fill="none" stroke="#1D3A2D" stroke-width="1.8" transform="rotate(-60 24 24)"/><circle cx="24" cy="24" r="4" fill="#c9963b"/></svg>` },
        "Grid Physics": { name: "Ohm’s Keeper", icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="17" fill="#efe9da" stroke="#3a2e20" stroke-width="2"/><text x="24" y="31" text-anchor="middle" font-size="22" font-family="Georgia,serif" fill="#1D3A2D">Ω</text></svg>` }
    };

    function computeEarnedBadges() {
        const mastery = getMasteryMap();
        const finishedNames = Object.keys(mastery).filter(k => mastery[k]?.finished);
        const finishedCount = finishedNames.length;
        const perfectCount = Object.values(mastery).filter(m => m && m.score === m.total && m.total >= 6).length;
        const badges = [];

        badges.push({ id: "spark", name: "First Spark", desc: "Finish 1 folio", unlocked: finishedCount >= 1, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><polygon points="24,4 30,18 44,24 30,30 24,44 18,30 4,24 18,18" fill="#d9a441" stroke="#4a3515" stroke-width="1.8"/></svg>` });
        badges.push({ id: "apprentice", name: "Apprentice", desc: "Finish 5 folios", unlocked: finishedCount >= 5, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="16" fill="#6b9484" stroke="#1D3A2D" stroke-width="2"/><text x="24" y="29" text-anchor="middle" font-size="14" font-weight="bold" fill="#fff">V</text></svg>` });
        badges.push({ id: "journeyman", name: "Journeyman", desc: "Finish 15 folios", unlocked: finishedCount >= 15, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="16" fill="#853A2B" stroke="#3a1710" stroke-width="2"/><text x="24" y="29" text-anchor="middle" font-size="13" font-weight="bold" fill="#f4e6c9">XV</text></svg>` });
        badges.push({ id: "perfectionist", name: "Perfectionist", desc: "Score 6/6 on 3 folios", unlocked: perfectCount >= 3, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><path d="M24 6l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#c9963b" stroke="#4a3515" stroke-width="1.8"/></svg>` });
        badges.push({ id: "polyglot", name: "Polyglot Scholar", desc: "Study in another language", unlocked: currentLang !== "en" && finishedCount >= 1, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="16" fill="#dce7ec" stroke="#284d57" stroke-width="2"/><path d="M8 24h32M24 8c6 6 6 26 0 32M24 8c-6 6-6 26 0 32" fill="none" stroke="#284d57" stroke-width="1.6"/></svg>` });

        const catalog = fullCatalogTerms.length ? fullCatalogTerms : allTerms;
        Object.entries(CATEGORY_BADGES).forEach(([cat, meta]) => {
            const catTerms = catalog.filter(t => t.category === cat);
            const doneInCat = catTerms.filter(t => mastery[t.term]?.finished).length;
            const unlocked = catTerms.length > 0 && doneInCat >= catTerms.length;
            badges.push({ id: `cat_${cat}`, name: meta.name, desc: `${cat} (${doneInCat}/${catTerms.length || "?"})`, unlocked, icon: meta.icon });
        });
        return badges;
    }

    // --- Multi-Profile History Store (Switchable Histories + Algorithm + Badges/Mastery) ---
    function loadProfiles() {
        try {
            const p = JSON.parse(localStorage.getItem(PROFILES_KEY));
            if (Array.isArray(p) && p.length) return p;
        } catch { }
        return [{ id: "default", name: `History 1 (${new Date().toLocaleDateString()})`, createdAt: new Date().toISOString(), history: [], quizzes: [], mastery: {} }];
    }
    function saveProfiles(profiles) {
        localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    }
    function getActiveProfileId() {
        const profiles = loadProfiles();
        const stored = localStorage.getItem(ACTIVE_PROFILE_KEY);
        if (stored && profiles.some(p => p.id === stored)) return stored;
        localStorage.setItem(ACTIVE_PROFILE_KEY, profiles[0].id);
        return profiles[0].id;
    }
    function getActiveProfile() {
        const profiles = loadProfiles();
        const id = getActiveProfileId();
        return profiles.find(p => p.id === id) || profiles[0];
    }
    const getHistory = () => getActiveProfile().history || [];
    const getQuizHistory = () => getActiveProfile().quizzes || [];
    const getMasteryMap = () => getActiveProfile().mastery || {};
    const isCardRead = (termName) => getHistory().some(h => h.query === termName);
    const getCardMastery = (termName) => (getMasteryMap()[termName] || null);
    const getCardStatus = (termName) => {
        const m = getCardMastery(termName);
        if (m && m.finished) return "finished";
        if (isCardRead(termName)) return "read";
        return "unread";
    };
    const saveCardMastery = (termName, score, total, finished) => {
        const profiles = loadProfiles();
        const id = getActiveProfileId();
        const p = profiles.find(x => x.id === id) || profiles[0];
        if (!p.mastery) p.mastery = {};
        const prev = p.mastery[termName];
        const bestScore = prev ? Math.max(prev.score || 0, score) : score;
        p.mastery[termName] = {
            score: bestScore,
            total: total || 6,
            finished: Boolean(finished || (prev && prev.finished)),
            updatedAt: new Date().toISOString()
        };
        saveProfiles(profiles);
        refreshVisibleCardBadges();
    };
    const saveHistory = (term, category) => {
        const profiles = loadProfiles();
        const id = getActiveProfileId();
        const p = profiles.find(x => x.id === id) || profiles[0];
        p.history = (p.history || []).filter(x => x.query !== term);
        p.history.unshift({ query: term, category: category || "General", timestamp: new Date().toISOString() });
        p.history = p.history.slice(0, 60);
        saveProfiles(profiles);
    };
    const saveQuizHistory = (entry) => {
        const profiles = loadProfiles();
        const id = getActiveProfileId();
        const p = profiles.find(x => x.id === id) || profiles[0];
        p.quizzes = [entry, ...(p.quizzes || [])].slice(0, 30);
        saveProfiles(profiles);
    };

    const STATUS_LABELS = {
        en: { all: "All", unread: "Unread", read: "Read", finished: "Finished" },
        id: { all: "Semua", unread: "Belum Dibaca", read: "Dibaca", finished: "Selesai" },
        "zh-CN": { all: "全部", unread: "未读", read: "已读", finished: "已完成" },
        "zh-TW": { all: "全部", unread: "未讀", read: "已讀", finished: "已完成" },
        de: { all: "Alle", unread: "Ungelesen", read: "Gelesen", finished: "Abgeschlossen" },
        fr: { all: "Tous", unread: "Non lu", read: "Lu", finished: "Terminé" },
        es: { all: "Todos", unread: "Sin leer", read: "Leído", finished: "Completado" },
        pt: { all: "Todos", unread: "Não lido", read: "Lido", finished: "Concluído" }
    };
    const getStatusLabel = (key) => (STATUS_LABELS[currentLang] || STATUS_LABELS.en)[key] || key;

    const EMBLEMS = {
        "Solar": "☉", "Wind": "𖣘", "Grid Storage": "⚡", "Hydrogen": "H<sub>2</sub>",
        "Policy & Economics": "§", "Geothermal": "♨", "Hydro & Marine": "≈",
        "Nuclear & Fusion": "⚛", "Grid Physics": "Ω"
    };
    const TIERS = ["Beginner", "Intermediate", "Hard", "Geek"];
    const getTier = (term) => term.tier || TIERS[((term.term || "").length + (term.category || "").length) % TIERS.length];

    const TIER_LABELS = {
        en: { Beginner: "Beginner", Intermediate: "Intermediate", Hard: "Hard", Geek: "Geek's Level" },
        id: { Beginner: "Pemula", Intermediate: "Menengah", Hard: "Sulit", Geek: "Level Pakar" },
        "zh-CN": { Beginner: "初级", Intermediate: "中级", Hard: "高级", Geek: "极客级" },
        "zh-TW": { Beginner: "初級", Intermediate: "中級", Hard: "高級", Geek: "極客級" },
        de: { Beginner: "Anfänger", Intermediate: "Fortgeschritten", Hard: "Schwer", Geek: "Experten-Stufe" },
        fr: { Beginner: "Débutant", Intermediate: "Intermédiaire", Hard: "Difficile", Geek: "Niveau Expert" },
        es: { Beginner: "Principiante", Intermediate: "Intermedio", Hard: "Difícil", Geek: "Nivel Experto" },
        pt: { Beginner: "Iniciante", Intermediate: "Intermediário", Hard: "Difícil", Geek: "Nível Especialista" }
    };
    const getTierLabel = (tier) => (TIER_LABELS[currentLang] || TIER_LABELS.en)[tier] || tier;

    const searchInput = document.getElementById("searchInput");
    const searchWrap = document.getElementById("searchWrap");
    const categoryFilter = document.getElementById("categoryFilter");
    const searchStatus = document.getElementById("searchStatus");
    const searchResultsSection = document.getElementById("searchResultsSection");
    const searchResultsGrid = document.getElementById("searchResultsGrid");
    const dailyTopicCard = document.getElementById("dailyTopicCard");
    const recommendationsGrid = document.getElementById("recommendationsGrid");
    const header = document.getElementById("vv-header");
    const footer = document.getElementById("vv-footer");
    const scrollFill = document.getElementById("vv-scroll-fill");
    const atlasViewport = document.getElementById("atlasViewport");
    const atlasWorld = document.getElementById("atlasWorld");

    const todayKey = new Date().toISOString().slice(0, 10);
    const dateBadge = document.getElementById("dailyChallengeDateBadge");
    if (dateBadge) dateBadge.textContent = `Daily Trial · ${todayKey}`;

    function ensureProgressFilterBar() {
        if (document.getElementById("vvProgressFilterBar")) return;
        const anchor = recommendationsGrid?.parentElement;
        if (!anchor) return;
        const bar = document.createElement("div");
        bar.id = "vvProgressFilterBar";
        bar.className = "d-flex flex-wrap align-items-center gap-2 mb-3";
        bar.innerHTML = ["all", "unread", "read", "finished"].map(k =>
            `<button type="button" class="vv-nav-btn py-1 px-2 small vv-prog-filter ${k === "all" ? "active" : ""}" data-prog="${k}">${getStatusLabel(k)}</button>`
        ).join("");
        anchor.insertBefore(bar, recommendationsGrid);
        bar.querySelectorAll(".vv-prog-filter").forEach(btn => {
            btn.addEventListener("click", () => {
                bar.querySelectorAll(".vv-prog-filter").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                currentProgressFilter = btn.dataset.prog;
                if ((searchInput?.value || "").trim() || categoryFilter?.value) performSearch();
                else renderGrid(recommendationsGrid, allTerms);
            });
        });
    }
    ensureProgressFilterBar();

    function updateProgressFilterLabels() {
        document.querySelectorAll(".vv-prog-filter").forEach(btn => {
            btn.textContent = getStatusLabel(btn.dataset.prog);
        });
    }

    function refreshVisibleCardBadges() {
        document.querySelectorAll(".vv-card[data-term-json]").forEach(c => {
            try {
                const term = JSON.parse(c.dataset.termJson);
                c.innerHTML = cardHtml(term, c.id === "dailyTopicCard");
            } catch { }
        });
        if (currentLang !== "en") translateCardElements(document);
    }

    ["termModal", "historyModal", "quizModal", "settingsModal", "atlasModal", "flashcardModal"].forEach(id => {
        const el = document.getElementById(id);
        if (el && el.parentElement !== document.body) document.body.appendChild(el);
    });
    const mkModal = (id) => {
        const el = document.getElementById(id);
        return el && window.bootstrap ? new bootstrap.Modal(el) : { show() { }, hide() { } };
    };
    const termModal = mkModal("termModal");
    const historyModal = mkModal("historyModal");
    const quizModal = mkModal("quizModal");
    const settingsModal = mkModal("settingsModal");
    const atlasModal = mkModal("atlasModal");
    const flashcardModal = mkModal("flashcardModal");

    // --- Live Translation with localStorage Cache (Static GitHub Pages Mode) ---
    let trCache = {};
    try { trCache = JSON.parse(localStorage.getItem(TR_CACHE_KEY) || "{}"); } catch { }
    let trSaveTimer = null;
    const persistTrCache = () => {
        clearTimeout(trSaveTimer);
        trSaveTimer = setTimeout(() => {
            try { localStorage.setItem(TR_CACHE_KEY, JSON.stringify(trCache)); } catch { }
        }, 400);
    };

    async function translateText(text, targetLang = currentLang, sourceLang = "en") {
        const raw = (text || "").trim();
        if (!raw || targetLang === sourceLang || (targetLang === "en" && sourceLang === "en")) return text;
        const key = `${sourceLang}|${targetLang}|${raw}`;
        if (trCache[key]) return trCache[key];

        try {
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sourceLang)}&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(raw)}`;
            const res = await fetch(url);
            if (!res.ok) return text;
            const data = await res.json();
            const translated = Array.isArray(data?.[0]) ? data[0].map(part => part[0]).join("") : text;
            if (translated) {
                trCache[key] = translated;
                persistTrCache();
                return translated;
            }
        } catch (err) {
            console.warn("Translation fallback to original text:", err);
        }
        return text;
    }

    const tr = async (text) => currentLang === "en" ? text : await translateText(text, currentLang, "en");

    document.querySelectorAll("[data-i18n]").forEach(el => { el.dataset.origText = el.textContent.trim(); });
    if (searchInput) searchInput.dataset.origPlaceholder = searchInput.placeholder;

    async function translateAllUI() {
        const nodes = Array.from(document.querySelectorAll("[data-i18n]"));
        if (currentLang === "en") {
            nodes.forEach(el => el.textContent = el.dataset.origText);
            if (searchInput) searchInput.placeholder = searchInput.dataset.origPlaceholder;
        } else {
            if (searchInput) searchInput.placeholder = await translateText(searchInput.dataset.origPlaceholder, currentLang, "en");
            await Promise.all(nodes.map(async el => {
                el.textContent = await translateText(el.dataset.origText, currentLang, "en");
            }));
        }

        // Translate Settings Theme & Timer <select> options
        const selectIds = ["setTheme", "setQuizSeconds"];
        for (const id of selectIds) {
            const sel = document.getElementById(id);
            if (!sel) continue;
            await Promise.all(Array.from(sel.options).map(async opt => {
                if (!opt.dataset.origText) opt.dataset.origText = opt.textContent.trim();
                opt.textContent = currentLang === "en"
                    ? opt.dataset.origText
                    : await translateText(opt.dataset.origText, currentLang, "en");
            }));
        }

        // Translate Export buttons (JSON / Excel / CSV / PDF)
        const exportIds = ["vv-export-json", "vv-export-csv", "vv-export-xlsx", "vv-export-pdf"];
        await Promise.all(exportIds.map(async id => {
            const btn = document.getElementById(id);
            if (!btn) return;
            if (!btn.dataset.origText) btn.dataset.origText = btn.textContent.trim();
            btn.textContent = currentLang === "en"
                ? btn.dataset.origText
                : await translateText(btn.dataset.origText, currentLang, "en");
        }));

        const atlasPins = Array.from(document.querySelectorAll(".vv-map-pin"));
        await Promise.all(atlasPins.map(async pin => {
            if (!pin.dataset.origHtml) pin.dataset.origHtml = pin.innerHTML;
            if (currentLang === "en") pin.innerHTML = pin.dataset.origHtml;
            else pin.textContent = await translateText(pin.dataset.origHtml.replace(/<[^>]+>/g, ""), currentLang, "en");
        }));
        document.querySelectorAll(".tier-filter").forEach(btn => {
            const t = btn.dataset.tier;
            if (t !== "all") btn.textContent = getTierLabel(t);
        });
        updateProgressFilterLabels();
    }

    async function translateCardElements(container) {
        if (!container) return;
        const cards = Array.from(container.querySelectorAll(".vv-card[data-term-json]"));
        await Promise.all(cards.map(async (card) => {
            const term = JSON.parse(card.dataset.termJson);
            const rawBody = currentLevel === "HighSchool" ? term.highSchoolDefinition : term.professionalDefinition;
            const titleEl = card.querySelector(".vv-card-title");
            const bodyEl = card.querySelector("p");
            const badgeEl = card.querySelector(".tier-badge");
            const statusEl = card.querySelector(".vv-status-badge");
            if (badgeEl) badgeEl.textContent = getTierLabel(getTier(term));
            if (statusEl) {
                const st = statusEl.dataset.status;
                if (st === "read") statusEl.textContent = `✓ ${getStatusLabel("read")}`;
                if (st === "finished") statusEl.textContent = `★ ${getStatusLabel("finished")}`;
            }
            if (currentLang === "en") {
                if (titleEl) titleEl.innerHTML = formatMathText(term.term);
                if (bodyEl) bodyEl.innerHTML = formatMathText(rawBody);
                return;
            }
            const [tTitle, tBody] = await Promise.all([
                translateText(term.term, currentLang, "en"),
                translateText(rawBody, currentLang, "en")
            ]);
            if (titleEl) titleEl.innerHTML = formatMathText(tTitle);
            if (bodyEl) bodyEl.innerHTML = formatMathText(tBody);
        }));
    }

    on("vv-lang", "change", async (e) => {
        currentLang = e.target.value;
        localStorage.setItem(LANG_KEY, currentLang);
        await translateAllUI();
        await translateCardElements(document);
        if (currentTerm && document.getElementById("termModal")?.classList.contains("show")) openTerm(currentTerm);
        if (document.getElementById("flashcardModal")?.classList.contains("show")) renderFc();
    });

    // --- Settings ---
    let settings = { fontSize: 17, lineHeight: 1.55, theme: "vellum", quizSeconds: 90, particles: true, motion: true, ornaments: true, highContrast: false, cleanFont: false };
    try { settings = { ...settings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") }; } catch { }

    function applySettings() {
        document.documentElement.style.setProperty("--vv-base-size", `${settings.fontSize}px`);
        document.documentElement.style.setProperty("--vv-line-height", settings.lineHeight);
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
        const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val; };
        const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        setTxt("fontSizeVal", `${settings.fontSize}px`); setTxt("lineHeightVal", settings.lineHeight);
        setVal("setFontSize", settings.fontSize); setVal("setLineHeight", settings.lineHeight);
        setVal("setTheme", settings.theme); setVal("setQuizSeconds", settings.quizSeconds);
        setChk("setParticles", settings.particles); setChk("setMotion", settings.motion);
        setChk("setOrnaments", settings.ornaments); setChk("setHighContrast", settings.highContrast); setChk("setCleanFont", settings.cleanFont);
        document.body.classList.remove("theme-linen", "theme-archive", "no-motion", "no-ornaments", "high-contrast", "clean-font");
        if (settings.theme === "linen") document.body.classList.add("theme-linen");
        if (settings.theme === "archive") document.body.classList.add("theme-archive");
        if (!settings.motion) document.body.classList.add("no-motion");
        if (!settings.ornaments) document.body.classList.add("no-ornaments");
        if (settings.highContrast) document.body.classList.add("high-contrast");
        if (settings.cleanFont) document.body.classList.add("clean-font");
        const pCanvas = document.getElementById("vv-particles");
        if (pCanvas) pCanvas.style.display = settings.particles ? "block" : "none";
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    }
    applySettings();

    on("vv-open-settings", "click", () => settingsModal.show());
    on("setFontSize", "input", e => { settings.fontSize = +e.target.value; applySettings(); });
    on("setLineHeight", "input", e => { settings.lineHeight = +e.target.value; applySettings(); });
    on("setTheme", "change", e => { settings.theme = e.target.value; applySettings(); });
    on("setQuizSeconds", "change", e => { settings.quizSeconds = +e.target.value; applySettings(); });
    on("setParticles", "change", e => { settings.particles = e.target.checked; applySettings(); });
    on("setMotion", "change", e => { settings.motion = e.target.checked; applySettings(); });
    on("setOrnaments", "change", e => { settings.ornaments = e.target.checked; applySettings(); });
    on("setHighContrast", "change", e => { settings.highContrast = e.target.checked; applySettings(); });
    on("setCleanFont", "change", e => { settings.cleanFont = e.target.checked; applySettings(); });
    on("vv-reset-settings", "click", () => {
        settings = { fontSize: 17, lineHeight: 1.55, theme: "vellum", quizSeconds: 90, particles: true, motion: true, ornaments: true, highContrast: false, cleanFont: false };
        applySettings();
    });

    // --- Scroll Chrome ---
    window.addEventListener("scroll", () => {
        const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollFill) scrollFill.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
        header?.classList.toggle("visible", y > 20);
        footer?.classList.toggle("visible", max > 40 && y >= max - 30);
    });

    const observer = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("in-view"); });
    }, { threshold: 0.05 });

    // --- Floating Da Vinci Mechanical Canvas (Left + Right Margins) ---
    const canvas = document.getElementById("vv-particles");
    if (canvas) {
        const ctx = canvas.getContext("2d");
        let w, h, t = 0;
        const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
        resize(); window.addEventListener("resize", resize);

        const SYMBOLS = ["Σ", "Ω", "η", "λ", "Δ", "Φ", "π", "H₂", "☉", "≈", "∫", "∇", "⚙", "✦", "°"];
        const motes = Array.from({ length: 58 }, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vy: Math.random() * 0.55 + 0.18,
            drift: Math.random() * 0.7 - 0.35,
            sym: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
            size: Math.random() * 11 + 13,
            alpha: Math.random() * 0.22 + 0.12,
            kind: Math.random() > 0.28 ? "sym" : "dot"
        }));

        const ink = (a) => {
            const isDark = document.body.classList.contains("theme-archive");
            return isDark ? `rgba(201, 164, 107, ${a})` : `rgba(46, 39, 29, ${a})`;
        };
        const sageInk = (a) => {
            const isDark = document.body.classList.contains("theme-archive");
            return isDark ? `rgba(157, 196, 169, ${a})` : `rgba(29, 58, 45, ${a})`;
        };

        const drawCompassRose = (cx, cy, r, angle) => {
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
            ctx.strokeStyle = sageInk(0.22); ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2); ctx.stroke();
            for (let i = 0; i < 8; i++) {
                const a = (i / 8) * Math.PI * 2, len = i % 2 === 0 ? r * 1.18 : r * 0.82;
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke();
            }
            ctx.restore();
        };

        const drawArchimedesScrew = (cx, cy, len, tilt, phase) => {
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt);
            ctx.strokeStyle = ink(0.2); ctx.lineWidth = 1.3;
            ctx.strokeRect(-len / 2, -13, len, 26);
            ctx.beginPath();
            for (let x = -len / 2; x <= len / 2; x += 2) {
                const y = Math.sin((x * 0.14) - phase) * 12;
                if (x === -len / 2) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.beginPath(); ctx.moveTo(len / 2, 0); ctx.lineTo(len / 2 + 16, 0); ctx.lineTo(len / 2 + 16, -14); ctx.stroke();
            ctx.restore();
        };

        const drawGear = (cx, cy, r, teeth, angle, colorFn = ink) => {
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
            ctx.strokeStyle = colorFn(0.21); ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2); ctx.stroke();
            for (let i = 0; i < teeth; i++) {
                const a = (i / teeth) * Math.PI * 2;
                ctx.beginPath();
                ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
                ctx.lineTo(Math.cos(a) * (r + 9), Math.sin(a) * (r + 9));
                ctx.stroke();
            }
            for (let s = 0; s < 4; s++) {
                const a = (s / 4) * Math.PI * 2;
                ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42);
                ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
            }
            ctx.restore();
        };

        const drawWaterwheel = (cx, cy, r, angle) => {
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
            ctx.strokeStyle = sageInk(0.21); ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); ctx.stroke();
            for (let i = 0; i < 12; i++) {
                const a = (i / 12) * Math.PI * 2;
                ctx.beginPath();
                ctx.moveTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82);
                ctx.lineTo(Math.cos(a) * (r + 12), Math.sin(a) * (r + 12));
                ctx.stroke();
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82); ctx.stroke();
            }
            ctx.restore();
        };

        const drawWindmill = (cx, cy, scale, angle) => {
            ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
            ctx.strokeStyle = ink(0.2); ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.moveTo(-14, 58); ctx.lineTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(14, 58); ctx.stroke();
            ctx.rotate(angle);
            for (let i = 0; i < 4; i++) {
                ctx.rotate(Math.PI / 2);
                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -48); ctx.lineTo(10, -40); ctx.lineTo(0, -8); ctx.stroke();
            }
            ctx.restore();
        };

        (function animate() {
            if (settings.particles) {
                t += 0.008;
                ctx.clearRect(0, 0, w, h);
                const s = w < 768 ? 0.62 : 1;

                drawCompassRose(w * 0.09, h * 0.28 + Math.sin(t) * 14, 62 * s, t * 0.08);
                drawArchimedesScrew(w * 0.1, h * 0.72 + Math.cos(t * 0.9) * 12, 118 * s, -0.58, t * 2.4);

                drawGear(w * 0.9, h * 0.24 + Math.cos(t * 0.85) * 12, 46 * s, 14, -t * 0.28, ink);
                drawGear(w * 0.9 - 68 * s, h * 0.24 + 48 * s + Math.cos(t * 0.85) * 12, 26 * s, 9, t * 0.44, sageInk);
                drawWaterwheel(w * 0.91, h * 0.54 + Math.sin(t * 0.75) * 13, 44 * s, t * 0.22);
                drawWindmill(w * 0.89, h * 0.8 + Math.sin(t * 1.1) * 10, 0.95 * s, t * 0.36);

                ctx.textAlign = "center";
                motes.forEach(m => {
                    m.y -= m.vy;
                    m.x += Math.sin(t + m.y * 0.01) * 0.32 + m.drift * 0.12;
                    if (m.y < -30) { m.y = h + 25; m.x = Math.random() * w; }
                    if (m.kind === "dot") {
                        ctx.fillStyle = ink(m.alpha * 0.75);
                        ctx.beginPath(); ctx.arc(m.x, m.y, 1.8, 0, Math.PI * 2); ctx.fill();
                    } else {
                        ctx.fillStyle = ink(m.alpha);
                        ctx.font = `${m.size}px 'Cormorant Garamond', serif`;
                        ctx.fillText(m.sym, m.x, m.y);
                    }
                });
            }
            requestAnimationFrame(animate);
        })();
    }

    // --- Clamped Atlas Drag + Wheel Zoom + Mobile Pinch-to-Zoom ---
    function applyAtlasTransform() {
        if (!atlasViewport || !atlasWorld) return;
        const vw = atlasViewport.clientWidth || 800, vh = atlasViewport.clientHeight || 460;
        const minZoom = Math.max(vw / 1700, vh / 1020);
        atlasPan.zoom = Math.max(minZoom, Math.min(1.85, atlasPan.zoom));
        atlasPan.x = Math.max(Math.min(0, vw - 1700 * atlasPan.zoom), Math.min(0, atlasPan.x));
        atlasPan.y = Math.max(Math.min(0, vh - 1020 * atlasPan.zoom), Math.min(0, atlasPan.y));
        atlasWorld.style.transform = `translate3d(${atlasPan.x}px, ${atlasPan.y}px, 0) scale(${atlasPan.zoom})`;
        const rBtn = document.getElementById("atlasZoomReset");
        if (rBtn) rBtn.textContent = `${Math.round(atlasPan.zoom * 100)}%`;
    }
    const setZoom = (delta) => { atlasPan.zoom += delta; applyAtlasTransform(); };
    on("atlasZoomIn", "click", () => setZoom(0.18));
    on("atlasZoomOut", "click", () => setZoom(-0.18));
    on("atlasZoomReset", "click", () => {
        if (!atlasViewport) return;
        const vw = atlasViewport.clientWidth || 800, vh = atlasViewport.clientHeight || 460;
        atlasPan.zoom = Math.max(vw / 1700, vh / 1020);
        atlasPan.x = (vw - 1700 * atlasPan.zoom) / 2;
        atlasPan.y = (vh - 1020 * atlasPan.zoom) / 2;
        applyAtlasTransform();
    });
    if (atlasViewport) {
        atlasViewport.addEventListener("wheel", e => { e.preventDefault(); setZoom(e.deltaY < 0 ? 0.1 : -0.1); }, { passive: false });
        let isDragging = false, startX = 0, startY = 0;
        let pinchStartDist = null, pinchStartZoom = 1;
        const getTouchDist = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

        const startDrag = (cx, cy) => { isDragging = true; startX = cx - atlasPan.x; startY = cy - atlasPan.y; };
        const moveDrag = (cx, cy) => { if (!isDragging) return; atlasPan.x = cx - startX; atlasPan.y = cy - startY; applyAtlasTransform(); };

        atlasViewport.addEventListener("mousedown", e => { if (!e.target.closest(".vv-map-pin")) startDrag(e.clientX, e.clientY); });
        window.addEventListener("mousemove", e => moveDrag(e.clientX, e.clientY));
        window.addEventListener("mouseup", () => isDragging = false);

        atlasViewport.addEventListener("touchstart", e => {
            if (e.touches.length === 2) {
                e.preventDefault();
                isDragging = false;
                pinchStartDist = getTouchDist(e.touches[0], e.touches[1]);
                pinchStartZoom = atlasPan.zoom;
            } else if (e.touches.length === 1 && !e.target.closest(".vv-map-pin")) {
                pinchStartDist = null;
                startDrag(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: false });

        atlasViewport.addEventListener("touchmove", e => {
            if (e.touches.length === 2 && pinchStartDist) {
                e.preventDefault();
                const currentDist = getTouchDist(e.touches[0], e.touches[1]);
                atlasPan.zoom = pinchStartZoom * (currentDist / pinchStartDist);
                applyAtlasTransform();
            } else if (e.touches.length === 1 && isDragging) {
                e.preventDefault();
                moveDrag(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: false });

        atlasViewport.addEventListener("touchend", e => {
            if (e.touches.length < 2) pinchStartDist = null;
            if (e.touches.length === 0) isDragging = false;
        });
    }
    on("atlasModal", "shown.bs.modal", () => { enhanceAtlasMap(); applyAtlasTransform(); });
    on("vv-open-atlas", "click", () => { enhanceAtlasMap(); atlasModal.show(); });
    on("heroAtlasBtn", "click", () => { enhanceAtlasMap(); atlasModal.show(); });

    document.querySelectorAll(".vv-map-pin").forEach(pin => {
        pin.addEventListener("click", async () => {
            document.querySelectorAll(".vv-map-pin").forEach(p => p.classList.remove("active"));
            pin.classList.add("active");
            const data = await VVEngine.search("", pin.dataset.atlasHall);
            const hdr = document.getElementById("atlasResultsHeader");
            if (hdr) hdr.textContent = `${pin.textContent} (${data.length} folios)`;
            const grid = document.getElementById("atlasResultsGrid");
            if (grid) { renderGrid(grid, data, true, true); await translateCardElements(grid); }
        });
    });

    // --- History Modal & Profile Switching (with Full Live Translation & Per-Profile Badge Vault) ---
    async function renderHistoryModal() {
        const profiles = loadProfiles();
        const activeId = getActiveProfileId();
        const selectEl = document.getElementById("historyProfileSelect");
        const [tFoliosWord, tQuizzesWord] = await Promise.all([tr("folios"), tr("quizzes")]);
        if (selectEl) {
            const optHtmls = await Promise.all(profiles.map(async p => {
                const tName = await tr(p.name);
                return `<option value="${p.id}" ${p.id === activeId ? "selected" : ""}>${tName} (${(p.history || []).length} ${tFoliosWord}, ${(p.quizzes || []).length} ${tQuizzesWord})</option>`;
            }));
            selectEl.innerHTML = optHtmls.join("");
        }

        const list = getHistory();
        const qList = getQuizHistory();
        const container = document.getElementById("historyList");
        if (!container) return;

        const badges = computeEarnedBadges();
        const unlockedCount = badges.filter(b => b.unlocked).length;
        const [
            tBadgesTitle, tTrailTitle, tChalTitle, tUnlockedLbl,
            tOpenLbl, tReviewLbl, tScoreLbl, tYoursLbl, tKeyLbl,
            tNoTrail, tNoChal, tBadgesTranslated
        ] = await Promise.all([
            tr("Earned Badges & Seals"),
            tr("Reading Trail"),
            tr("Challenges & Reviews"),
            tr("unlocked"),
            tr("Open"),
            tr("Review"),
            tr("Score"),
            tr("Yours"),
            tr("Key"),
            tr("No reading trail in this profile yet."),
            tr("No completed challenges in this profile yet."),
            Promise.all(badges.map(async b => ({
                ...b,
                tName: await tr(b.name),
                tDesc: await tr(b.desc)
            })))
        ]);

        const badgeGridHtml = `<div class="mb-3">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="fw-bold mb-0">🏅 ${tBadgesTitle}</h6>
                <span class="small text-muted">${unlockedCount}/${badges.length} ${tUnlockedLbl}</span>
            </div>
            <div class="row g-2">
                ${tBadgesTranslated.map(b => `<div class="col-4 col-sm-3 col-md-2">
                    <div class="vv-badge-card ${b.unlocked ? "unlocked" : "locked"}" title="${b.tDesc}">
                        <div class="mb-1">${b.icon}</div>
                        <div class="fw-bold" style="font-size:0.68rem;line-height:1.15;">${b.tName}</div>
                        <div class="text-muted" style="font-size:0.6rem;">${b.tDesc}</div>
                    </div>
                </div>`).join("")}
            </div>
        </div><hr>`;

        const readingHtml = list.length
            ? (await Promise.all(list.map(async (h, i) => {
                const m = getCardMastery(h.query);
                const mBadge = m ? `<span class="badge ms-1" style="background:rgba(29,58,45,0.12);color:#1D3A2D;border:1px solid rgba(29,58,45,0.3);font-size:0.7rem;">${m.finished ? "★ " : ""}${m.score}/${m.total}</span>` : "";
                const [tQuery, tCat] = await Promise.all([tr(h.query), tr(h.category)]);
                return `<div class="d-flex justify-content-between align-items-center p-2 mb-2 rounded" style="background:var(--vv-surface-soft);border:1px solid var(--vv-border);">
                <div><strong>${formatMathText(tQuery)}</strong>${mBadge}<div class="small text-muted">${tCat} · ${new Date(h.timestamp).toLocaleString()}</div></div>
                <div class="d-flex gap-1">
                    <button class="vv-nav-btn py-1 px-2" onclick="document.getElementById('searchInput').value='${h.query.replace(/'/g, "")}';document.getElementById('searchBtn').click();bootstrap.Modal.getInstance(document.getElementById('historyModal')).hide();">${tOpenLbl}</button>
                    <button class="btn btn-sm btn-outline-danger py-1 px-2 del-hist-btn" data-idx="${i}" title="Remove item">×</button>
                </div>
              </div>`;
            }))).join("")
            : `<p class="text-muted small py-2 mb-0">${tNoTrail}</p>`;

        const challengeHtml = qList.length
            ? (await Promise.all(qList.map(async (q, i) => {
                const tItems = await Promise.all(q.items.map(async it => ({
                    ...it,
                    tPrompt: await tr(it.prompt),
                    tChosen: await tr(it.chosen),
                    tAnswer: await tr(it.answer)
                })));
                return `<div class="p-2 mb-2 rounded" style="background:var(--vv-surface-soft);border:1px solid var(--vv-border);">
                <div class="d-flex justify-content-between align-items-center">
                    <div><strong>${tScoreLbl}: ${q.score}/${q.total}</strong><div class="small text-muted">${new Date(q.date).toLocaleString()}</div></div>
                    <div class="d-flex gap-1">
                        <button class="vv-nav-btn py-1 px-2 toggle-qrev-btn" data-idx="${i}">${tReviewLbl}</button>
                        <button class="btn btn-sm btn-outline-danger py-1 px-2 del-qhist-btn" data-idx="${i}" title="Delete challenge">×</button>
                    </div>
                </div>
                <div class="small mt-2 d-none qrev-panel" id="qrev-${i}">
                    ${tItems.map((it, k) => `<div class="border-top pt-1 mt-1"><strong>Q${k + 1} (${it.correct ? "✓" : "✗"}):</strong> ${it.tPrompt}<br><span class="text-muted">${tYoursLbl}: ${it.tChosen} · ${tKeyLbl}: ${it.tAnswer}</span></div>`).join("")}
                </div>
              </div>`;
            }))).join("")
            : `<p class="text-muted small py-2 mb-0">${tNoChal}</p>`;

        container.innerHTML = `${badgeGridHtml}<h6 class="fw-bold mb-2">${tTrailTitle}</h6>${readingHtml}<hr><h6 class="fw-bold mb-2">${tChalTitle}</h6>${challengeHtml}`;

        container.querySelectorAll(".del-hist-btn").forEach(btn => btn.onclick = async () => {
            if (!confirm(await tr("Remove this entry from this profile?"))) return;
            const profs = loadProfiles(); const p = profs.find(x => x.id === getActiveProfileId());
            if (p) {
                const removed = p.history.splice(+btn.dataset.idx, 1)[0];
                if (removed && p.mastery) delete p.mastery[removed.query];
                saveProfiles(profs); loadRecs(); refreshVisibleCardBadges(); renderHistoryModal();
            }
        });
        container.querySelectorAll(".del-qhist-btn").forEach(btn => btn.onclick = async () => {
            if (!confirm(await tr("Delete this challenge record and its review?"))) return;
            const profs = loadProfiles(); const p = profs.find(x => x.id === getActiveProfileId());
            if (p) { p.quizzes.splice(+btn.dataset.idx, 1); saveProfiles(profs); renderHistoryModal(); }
        });
        container.querySelectorAll(".toggle-qrev-btn").forEach(btn => btn.onclick = () => {
            document.getElementById(`qrev-${btn.dataset.idx}`)?.classList.toggle("d-none");
        });
    }

    on("vv-open-history", "click", () => {
        document.getElementById("clearConfirmBar")?.classList.add("d-none");
        document.getElementById("clearHistoryBtn")?.classList.remove("d-none");
        renderHistoryModal();
        historyModal.show();
    });
    on("historyProfileSelect", "change", (e) => {
        localStorage.setItem(ACTIVE_PROFILE_KEY, e.target.value);
        renderHistoryModal();
        loadRecs();
        refreshVisibleCardBadges();
    });
    on("newProfileBtn", "click", async () => {
        const profiles = loadProfiles();
        const name = prompt(await tr("Name this new history profile:"), `History ${profiles.length + 1} (${new Date().toLocaleDateString()})`);
        if (!name) return;
        const id = `p_${Date.now()}`;
        profiles.push({ id, name: name.trim(), createdAt: new Date().toISOString(), history: [], quizzes: [], mastery: {} });
        saveProfiles(profiles);
        localStorage.setItem(ACTIVE_PROFILE_KEY, id);
        renderHistoryModal();
        loadRecs();
        refreshVisibleCardBadges();
    });
    on("deleteProfileBtn", "click", async () => {
        const profiles = loadProfiles();
        if (profiles.length <= 1) { alert(await tr("You must keep at least one history profile.")); return; }
        const activeId = getActiveProfileId();
        const p = profiles.find(x => x.id === activeId);
        if (!confirm(await tr(`Permanently delete "${p?.name}" and all its history & quizzes?`))) return;
        const next = profiles.filter(x => x.id !== activeId);
        saveProfiles(next);
        localStorage.setItem(ACTIVE_PROFILE_KEY, next[0].id);
        renderHistoryModal();
        loadRecs();
        refreshVisibleCardBadges();
    });

    const clearConfirmBar = document.getElementById("clearConfirmBar");
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");
    on("clearHistoryBtn", "click", () => { clearHistoryBtn?.classList.add("d-none"); clearConfirmBar?.classList.remove("d-none"); clearConfirmBar?.classList.add("d-flex"); });
    on("confirmClearNo", "click", () => { clearConfirmBar?.classList.add("d-none"); clearHistoryBtn?.classList.remove("d-none"); });
    on("confirmClearYes", "click", () => {
        const profs = loadProfiles(); const p = profs.find(x => x.id === getActiveProfileId());
        if (p) { p.history = []; p.quizzes = []; p.mastery = {}; saveProfiles(profs); }
        loadRecs();
        refreshVisibleCardBadges();
        historyModal.hide();
    });

    // --- Custom Hall Dropdown ---
    const hallBtn = document.getElementById("hallDropdownBtn");
    const hallMenu = document.getElementById("hallDropdownMenu");
    hallBtn?.addEventListener("click", e => { e.stopPropagation(); hallMenu?.classList.toggle("open"); });
    document.addEventListener("click", () => hallMenu?.classList.remove("open"));
    document.querySelectorAll(".vv-dropdown-item").forEach(item => {
        item.addEventListener("click", () => {
            document.querySelectorAll(".vv-dropdown-item").forEach(i => i.classList.remove("active"));
            item.classList.add("active");
            if (categoryFilter) categoryFilter.value = item.dataset.hall;
            const lbl = document.getElementById("hallSelectedLabel");
            if (lbl) lbl.textContent = item.dataset.hall || "All Halls";
            hallMenu?.classList.remove("open");
            performSearch();
        });
    });

    // --- Cards, Daily & Recommendations (Static VVEngine) ---
    const statusSortRank = (termName) => { const st = getCardStatus(termName); return st === "unread" ? 0 : st === "read" ? 1 : 2; };

    const cardHtml = (term, featured = false) => {
        const emblem = EMBLEMS[term.category] || "✦", tier = getTier(term);
        const body = currentLevel === "HighSchool" ? term.highSchoolDefinition : term.professionalDefinition;
        const status = getCardStatus(term.term);
        const mastery = getCardMastery(term.term);
        let statusBadgeHtml = "";
        if (status === "finished") statusBadgeHtml = `<span class="badge vv-status-badge" data-status="finished" style="background:rgba(29,58,45,0.14);color:#1D3A2D;border:1px solid rgba(29,58,45,0.38);font-weight:600;letter-spacing:0.02em;">★ ${getStatusLabel("finished")}</span>`;
        else if (status === "read") statusBadgeHtml = `<span class="badge vv-status-badge" data-status="read" style="background:rgba(156,122,76,0.14);color:#6B4E23;border:1px solid rgba(156,122,76,0.38);font-weight:600;letter-spacing:0.02em;">✓ ${getStatusLabel("read")}</span>`;
        const scoreBadgeHtml = mastery ? `<span class="badge vv-score-badge" style="background:rgba(29,58,45,0.08);color:#1D3A2D;border:1px solid rgba(29,58,45,0.28);font-weight:700;">${mastery.score}/${mastery.total}</span>` : "";

        return `<span class="vv-watermark" aria-hidden="true">${emblem}</span>
            <div class="vv-card-body">
                <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h5 class="vv-card-title mb-0">${formatMathText(term.term)}</h5>
                    <span class="tier-badge tier-${tier.toLowerCase()} flex-shrink-0">${getTierLabel(tier)}</span>
                </div>
                <p class="small mb-2">${formatMathText(body)}</p>
                <div class="d-flex flex-wrap align-items-center gap-2">
                    <span class="badge bg-light border">${term.category}</span>
                    ${featured && term.realWorldMetric ? `<span class="badge bg-dark">${formatMathText(term.realWorldMetric)}</span>` : ""}
                    ${statusBadgeHtml}${scoreBadgeHtml}
                </div>
            </div>`;
    };

    function renderGrid(container, terms, skipTierFilter = false, fromAtlas = false) {
        if (!container) return;
        container.innerHTML = "";
        let filtered = (skipTierFilter || currentTier === "all") ? [...terms] : terms.filter(t => getTier(t) === currentTier);
        if (!skipTierFilter && currentProgressFilter !== "all") filtered = filtered.filter(t => getCardStatus(t.term) === currentProgressFilter);
        filtered.sort((a, b) => statusSortRank(a.term) - statusSortRank(b.term));
        if (!filtered.length) { container.innerHTML = `<div class="col-12"><p class="text-muted">No folios match this filter.</p></div>`; return; }
        filtered.forEach((t, i) => {
            const col = document.createElement("div"); col.className = "col-md-6 col-lg-4";
            const card = document.createElement("div"); card.className = "vv-card h-100";
            card.dataset.termJson = JSON.stringify(t); card.innerHTML = cardHtml(t);
            card.onclick = () => { if (fromAtlas) { atlasModal.hide(); setTimeout(() => openTerm(t), 180); } else openTerm(t); };
            col.appendChild(card); container.appendChild(col);
            setTimeout(() => observer.observe(card), settings.motion ? i * 35 : 0);
        });
    }

    async function loadDaily() {
        if (!dailyTopicCard) return;
        try {
            const term = await VVEngine.getDaily();
            savedTermCache.set(term.term, term);
            dailyTopicCard.innerHTML = cardHtml(term, true);
            dailyTopicCard.dataset.termJson = JSON.stringify(term);
            dailyTopicCard.onclick = () => openTerm(term);
            await translateCardElements(dailyTopicCard.parentElement);
        } catch (err) {
            dailyTopicCard.innerHTML = `<p class="text-danger mb-0">Could not load today's folio. Please refresh.</p>`;
            console.error("loadDaily failed:", err);
        }
    }

    async function loadRecs() {
        if (!recommendationsGrid) return;
        const hint = document.getElementById("recsProfileHint");
        if (hint) hint.textContent = `Algorithm active for: ${getActiveProfile().name}`;
        try {
            const [recs, pool] = await Promise.all([
                VVEngine.getRecommendations(getHistory()),
                VVEngine.search("")
            ]);
            fullCatalogTerms = pool;
            const picked = [];
            const addUnique = (item) => { if (item && !picked.some(p => p.id === item.id) && picked.length < 6) picked.push(item); };
            const unreadRecs = [...recs, ...pool].filter(t => getCardStatus(t.term) === "unread");
            addUnique(unreadRecs.find(t => getTier(t) === "Hard") || recs.find(t => getTier(t) === "Hard") || pool.find(t => getTier(t) === "Hard"));
            addUnique(unreadRecs.find(t => getTier(t) === "Geek") || recs.find(t => getTier(t) === "Geek") || pool.find(t => getTier(t) === "Geek"));
            unreadRecs.forEach(addUnique); recs.forEach(addUnique); pool.forEach(addUnique);
            allTerms = picked;
            picked.forEach(t => savedTermCache.set(t.term, t));
            renderGrid(recommendationsGrid, allTerms);
            await translateCardElements(recommendationsGrid);
        } catch (err) {
            recommendationsGrid.innerHTML = `<div class="col-12"><p class="text-danger">Could not load recommended folios.</p></div>`;
            console.error("loadRecs failed:", err);
        }
    }

    async function performSearch() {
        if (!searchInput) return;
        const raw = searchInput.value.trim(), category = categoryFilter?.value || "";
        if (!raw && !category) { searchResultsSection?.classList.add("d-none"); if (searchStatus) searchStatus.textContent = ""; return; }
        if (searchStatus) searchStatus.textContent = "Searching...";
        let englishQuery = raw;
        if (raw) { const d = await translateText(raw, "en", "auto"); if (d) englishQuery = d; }
        const data = await VVEngine.search(englishQuery, category);
        data.forEach(t => savedTermCache.set(t.term, t));
        searchResultsSection?.classList.remove("d-none");
        if (searchStatus) searchStatus.textContent = `Found ${data.length} folio(s).`;
        renderGrid(searchResultsGrid, data);
        await translateCardElements(searchResultsGrid);
        if (data.length && raw) { saveHistory(raw, data[0].category); loadRecs(); }
    }

    searchInput?.addEventListener("input", () => {
        searchWrap?.classList.add("glow");
        clearTimeout(searchInput._glowT); searchInput._glowT = setTimeout(() => searchWrap?.classList.remove("glow"), 650);
        clearTimeout(searchInput._deb); searchInput._deb = setTimeout(performSearch, 300);
    });
    on("searchBtn", "click", performSearch);
    on("clearSearchBtn", "click", () => {
        if (searchInput) searchInput.value = "";
        if (categoryFilter) categoryFilter.value = "";
        const lbl = document.getElementById("hallSelectedLabel");
        if (lbl) lbl.textContent = "All Halls";
        performSearch();
    });
    document.querySelectorAll(".tier-filter").forEach(btn => btn.addEventListener("click", () => {
        document.querySelectorAll(".tier-filter").forEach(b => b.classList.remove("active"));
        btn.classList.add("active"); currentTier = btn.dataset.tier;
        if ((searchInput?.value || "").trim() || categoryFilter?.value) performSearch();
        else renderGrid(recommendationsGrid, allTerms);
    }));

    document.querySelectorAll('input[name="levelToggle"]').forEach(r => r.addEventListener("change", async e => {
        currentLevel = e.target.value;
        document.querySelectorAll(".vv-card[data-term-json]").forEach(c => {
            c.innerHTML = cardHtml(JSON.parse(c.dataset.termJson), c.id === "dailyTopicCard");
        });
        await translateCardElements(document);
        if (currentTerm && document.getElementById("termModal")?.classList.contains("show")) openTerm(currentTerm);
        if (document.getElementById("flashcardModal")?.classList.contains("show")) renderFc();
    }));

    // --- Term Reader Modal ---
    async function openTerm(term) {
        currentTerm = term;
        savedTermCache.set(term.term, term);
        saveHistory(term.term, term.category);
        refreshVisibleCardBadges();
        loadRecs();
        const title = currentLang === "en" ? term.term : await translateText(term.term, currentLang, "en");
        const mTitle = document.getElementById("modalTermTitle");
        const mMeta = document.getElementById("modalTermMeta");
        if (mTitle) mTitle.innerHTML = formatMathText(title) + (term.acronym ? ` (${term.acronym})` : "");
        if (mMeta) mMeta.textContent = `${term.category} · ${getTierLabel(getTier(term))} · ${(term.tags || []).join(", ")}`;
        renderModalBody(term);
        termModal.show();

        if (currentLang !== "en") {
            const nodes = document.querySelectorAll("#modalDefinitionPanel [data-tr]");
            const placeholders = document.querySelectorAll("#modalDefinitionPanel [data-tr-placeholder]");
            const diagNodes = document.querySelectorAll("#modalDefinitionPanel .vv-diag-node[data-note]");
            const scenNodes = document.querySelectorAll("#modalDefinitionPanel .vv-scen-btn[data-detail]");
            await Promise.all([
                ...Array.from(nodes).map(async el => {
                    el.innerHTML = formatMathText(await translateText(el.textContent, currentLang, "en"));
                }),
                ...Array.from(placeholders).map(async el => {
                    el.placeholder = await translateText(el.getAttribute("placeholder"), currentLang, "en");
                }),
                ...Array.from(diagNodes).map(async btn => {
                    btn.dataset.note = await translateText(btn.dataset.note, currentLang, "en");
                }),
                ...Array.from(scenNodes).map(async btn => {
                    btn.dataset.detail = await translateText(btn.dataset.detail, currentLang, "en");
                })
            ]);
            const scenOut = document.querySelector("#modalDefinitionPanel #scenarioDetailOut");
            const activeScen = document.querySelector("#modalDefinitionPanel .vv-scen-btn.active");
            if (scenOut && activeScen) scenOut.textContent = activeScen.dataset.detail;
        }

        if (typeof renderMathInElement === "function") {
            const p = document.getElementById("modalDefinitionPanel");
            if (p) renderMathInElement(p, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }] });
        }
    }

    function renderModalBody(term) {
        const panel = document.getElementById("modalDefinitionPanel");
        if (!panel) return;
        const symbols = (term.formulaSymbols || []).map(s => `<div class="vv-var-chip" data-tr>${formatMathText(s)}</div>`).join("");
        const relLinks = (term.relatedTermIds || []).map(id => {
            const label = id.replace(/-/g, " ");
            return `<button type="button" class="vv-map-pill" data-tr onclick="document.getElementById('searchInput').value='${label}';document.getElementById('searchBtn').click();bootstrap.Modal.getInstance(document.getElementById('termModal')).hide();">${label}</button>`;
        }).join("");
        const isPro = currentLevel === "Professional";
        const noteKey = `${term.term}__${currentLevel}`;
        const savedNote = loadCardNotes()[noteKey] || "";

        const cardAttempt = { a: null, b: null, c: null, d: null, e: null, f: null };
        const recordQuestionAttempt = (qKey, isCorrect) => {
            cardAttempt[qKey] = Boolean(isCorrect);
            const answeredKeys = Object.keys(cardAttempt).filter(k => cardAttempt[k] !== null);
            const score = answeredKeys.reduce((acc, k) => acc + (cardAttempt[k] ? 1 : 0), 0);
            saveCardMastery(term.term, score, 6, answeredKeys.length === 6);
        };

        const allHalls = ["Solar", "Wind", "Grid Storage", "Hydrogen", "Policy & Economics", "Geothermal", "Hydro & Marine", "Nuclear & Fusion", "Grid Physics"];
        const wrongHalls = allHalls.filter(h => h !== term.category).sort(() => Math.random() - 0.5).slice(0, 3);
        const mcqChoices = [
            { label: term.category, correct: true },
            ...wrongHalls.map(h => ({ label: h, correct: false }))
        ].sort(() => Math.random() - 0.5);

        const conceptQ = buildConceptualMCQ(term, isPro);
        const scenarios = buildScenariosForCard(term, isPro);
        const oddOneQ = buildOddOneOut(term, allHalls, isPro);

        const q3Prompt = isPro
            ? (term.realWorldMetric
                ? `Cite or interpret the engineering benchmark or constraint relevant to ${term.term} (e.g., efficiency, limit, or cost metric).`
                : `Identify a specific engineering trade-off or deployment constraint for ${term.term} in ${term.category}.`)
            : (term.realLifeApplication
                ? `Give one real-world place or device where ${term.term} is used today.`
                : `How does ${term.term} help make ${term.category} cleaner or more reliable?`);

        const matchHallChoices = [term.category, ...wrongHalls.slice(0, 2)].sort(() => Math.random() - 0.5);
        const matchTierChoices = ["Beginner", "Intermediate", "Hard", "Geek"];

        const hasFormula = Boolean(term.technicalFormula);
        const targetLabelHtml = term.sim ? formatMathText(term.sim.targetLabel) : "";

        const simHtml = (term.sim && term.sim.inputs) ? `
            <div class="mt-3 p-3 rounded border" style="background:var(--vv-surface);border-color:var(--vv-bronze)!important;">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <div class="small fw-bold" data-tr>⚗ Interactive Formula Simulator (Live)</div>
                    <div class="d-flex align-items-center gap-2">
                        <label class="small text-muted mb-0" for="simSolveFor" data-tr>Solve for:</label>
                        <select id="simSolveFor" class="form-select form-select-sm" style="width:auto;">
                            <option value="__target__">${targetLabelHtml} (${term.sim.targetUnit})</option>
                            ${term.sim.inputs.map(inp => `<option value="${inp.id}">${formatMathText(inp.label)} (${inp.unit})</option>`).join("")}
                        </select>
                    </div>
                </div>
                <div class="row g-2 align-items-end">
                    ${term.sim.inputs.map(inp => `
                        <div class="col-6 col-md-4 vv-sim-field" data-field-id="${inp.id}">
                            <label class="small text-muted d-block mb-1" data-tr>${formatMathText(inp.label)} (${inp.unit})</label>
                            <input type="number" step="any" class="form-control form-control-sm vv-sim-in" data-sim-id="${inp.id}" value="${inp.def}">
                        </div>
                    `).join("")}
                    <div class="col-6 col-md-4 vv-sim-target-wrap d-none" id="simTargetInputWrap">
                        <label class="small text-muted d-block mb-1"><span data-tr>Known</span> ${targetLabelHtml} (${term.sim.targetUnit})</label>
                        <input type="number" step="any" class="form-control form-control-sm" id="simTargetInput" value="">
                    </div>
                </div>
                <div class="mt-2 small"><span data-tr>Result:</span> <strong id="simResultOut" class="text-success">—</strong> <span class="text-muted" id="simResultUnit">${term.sim.targetUnit}</span></div>
            </div>` : "";

        let calcChallenge = null;
        if (term.sim && term.sim.inputs && term.sim.inputs.length) {
            const inputs = term.sim.inputs;
            const scaleFactors = [0.75, 1.25, 1.5, 0.8, 1.2];
            const customVals = {};
            inputs.forEach((inp, idx) => {
                const factor = scaleFactors[(term.term.length + idx) % scaleFactors.length];
                const raw = (inp.def || 10) * factor;
                customVals[inp.id] = Number(raw.toFixed(2));
            });
            const computedTarget = term.sim.compute(customVals);
            if (isPro && Number.isFinite(computedTarget)) {
                const missingIdx = term.term.length % inputs.length;
                const missingInp = inputs[missingIdx];
                const givenDesc = inputs
                    .filter((_, idx) => idx !== missingIdx)
                    .map(inp => `${formatMathText(inp.label)} = ${customVals[inp.id]} ${inp.unit}`)
                    .join(", ");
                calcChallenge = {
                    mode: "inverse",
                    expected: customVals[missingInp.id],
                    unit: missingInp.unit,
                    label: formatMathText(missingInp.label),
                    promptHtml: `D. Calculation Check (Missing Variable): Given ${targetLabelHtml} = ${computedTarget.toFixed(2)} ${term.sim.targetUnit}${givenDesc ? ` and ${givenDesc}` : ""}, solve for ${formatMathText(missingInp.label)} (${missingInp.unit}).`
                };
            } else {
                const givenDesc = inputs
                    .map(inp => `${formatMathText(inp.label)} = ${customVals[inp.id]} ${inp.unit}`)
                    .join(", ");
                calcChallenge = {
                    mode: "forward",
                    expected: computedTarget,
                    unit: term.sim.targetUnit,
                    label: targetLabelHtml,
                    promptHtml: `D. Calculation Check: Plug in ${givenDesc}. What is ${targetLabelHtml} (${term.sim.targetUnit})?`
                };
            }
        }

        const q4NonFormulaHtml = !calcChallenge ? `
            <div class="mt-3 pt-2 border-top mb-3">
                <p class="small fw-semibold mb-1" data-tr>D. Concept Check (${isPro ? "Engineering Scope" : "Quick Check"}): True or False — ${term.term} is primarily classified under ${term.category} rather than ${wrongHalls[0]}.</p>
                <div class="d-flex flex-wrap gap-2">
                    <button type="button" class="vv-nav-btn" id="tfTrueBtn" data-tr>True</button>
                    <button type="button" class="vv-nav-btn" id="tfFalseBtn" data-tr>False</button>
                </div>
                <div class="small mt-1 quiz-res" id="tfFeedback"></div>
            </div>` : "";

        const sec2Html = hasFormula ? `
            <div id="sec-formula" class="vv-section-block">
                <h5 class="vv-serif fw-bold mb-2" data-tr>II. Quantitative Relation & When to Use It</h5>
                <div class="vv-math-scroll fs-4 my-2">$$${term.technicalFormula}$$</div>
                <p class="small mb-2" data-tr>${formatMathText(term.formulaPurpose || "")}</p>
                <div class="vv-formula-legend">${symbols}</div>
                ${simHtml}
            </div>` : `
            <div id="sec-formula" class="vv-section-block">
                <h5 class="vv-serif fw-bold mb-2" data-tr>II. Interactive System Diagram (Conceptual)</h5>
                <p class="small text-muted mb-2" data-tr>This folio is conceptual rather than equation-based. Click each stage to inspect its role in ${term.category}:</p>
                <div class="d-flex flex-wrap align-items-center justify-content-center gap-2 my-2">
                    <button type="button" class="vv-nav-btn vv-diag-node" data-tr data-note="Input stage: Primary resource or policy signal enters the ${term.category} system.">1. Input</button>
                    <span>→</span>
                    <button type="button" class="vv-nav-btn vv-diag-node" data-tr data-note="Core mechanism: ${term.term} shapes conversion, governance, or reliability.">2. ${formatMathText(term.term)}</button>
                    <span>→</span>
                    <button type="button" class="vv-nav-btn vv-diag-node" data-tr data-note="Outcome: Delivers cleaner, lower-risk energy value to the grid and end users.">3. Grid Output</button>
                </div>
                <div id="diagNoteOut" class="small text-center mt-2 p-2 rounded" data-tr style="background:var(--vv-surface);border:1px dashed var(--vv-border);">Click any stage above to inspect it.</div>
            </div>`;

        panel.innerHTML = `
            <nav class="vv-minimap" aria-label="Section Minimap">
                <a class="vv-map-pill" href="#sec-overview" data-tr>I. Overview</a>
                <a class="vv-map-pill" href="#sec-formula" data-tr>II. ${hasFormula ? "Formula & Sim" : "Diagram"}</a>
                <a class="vv-map-pill" href="#sec-deepdive" data-tr>III. Deep Dive</a>
                <a class="vv-map-pill" href="#sec-scenarios" data-tr>IV. Field Scenarios</a>
                <a class="vv-map-pill" href="#sec-scratchpad" data-tr>V. Notes & Checklist</a>
                <a class="vv-map-pill" href="#sec-challenge" data-tr>VI. 6-Stage Quiz</a>
                <a class="vv-map-pill" href="#sec-related" data-tr>VII. Related</a>
            </nav>
            <div id="sec-overview" class="vv-section-block">
                <h5 class="vv-serif fw-bold mb-2" data-tr>I. Deep Guided Explanation (${isPro ? "Engineering Scope" : "Clear Intuition"})</h5>
                <p class="vv-drop-cap mb-2" data-tr>${formatMathText(isPro ? term.professionalDefinition : term.highSchoolDefinition)}</p>
                <p class="mb-2"><strong data-tr>Everyday Analogy:</strong> <span data-tr>${formatMathText(term.highSchoolAnalogy || "")}</span></p>
                <p class="mb-2"><strong data-tr>Real-Life Application Today:</strong> <span data-tr>${formatMathText(term.realLifeApplication || "")}</span></p>
                <p class="mb-0 text-muted small"><strong data-tr>Field Benchmark:</strong> <span data-tr>${formatMathText(term.realWorldMetric || "")}</span></p>
            </div>
            ${sec2Html}
            <div id="sec-deepdive" class="vv-section-block">
                <h5 class="vv-serif fw-bold mb-2" data-tr>III. In-Depth Analysis & Engineering Context</h5>
                <p class="mb-2"><strong data-tr>Historical Evolution:</strong> <span data-tr>${isPro ? `${term.term} progressed from lab prototypes to utility-grade ${term.category} architectures via materials optimization and grid-code standardization.` : `${term.term} started as a small experimental idea and grew rapidly as clean energy became cheaper worldwide.`}</span></p>
                <p class="mb-2"><strong data-tr>Step-by-Step Mechanism:</strong> <span data-tr>${isPro ? `Primary energy capture feeds conditioning and control layers; thermal, aerodynamic, or electrochemical losses are minimized to preserve capacity factor.` : `First it captures natural energy, then converts it into usable electricity or heat, and finally delivers it safely to homes and businesses.`}</span></p>
                <p class="mb-0"><strong data-tr>Key Trade-offs:</strong> <span data-tr>${isPro ? `CAPEX, siting bottlenecks, intermittency compensation, and lifecycle degradation must be weighed against LCOE and avoided carbon intensity.` : `It balances upfront building costs, weather or location limits, and maintenance—while keeping pollution near zero.`}</span></p>
            </div>
            <div id="sec-scenarios" class="vv-section-block">
                <h5 class="vv-serif fw-bold mb-2" data-tr>IV. Interactive Field Scenarios & Operating Modes</h5>
                <p class="small text-muted mb-2" data-tr>Switch contexts to explore how ${term.term} behaves in different real-world environments:</p>
                <div class="d-flex flex-wrap gap-2 mb-2">
                    ${scenarios.map((sc, i) => `<button type="button" class="vv-nav-btn vv-scen-btn ${i === 0 ? "active" : ""}" data-detail="${sc.detail}" data-tr>${sc.label}</button>`).join("")}
                </div>
                <div id="scenarioDetailOut" class="small p-3 rounded border" style="background:var(--vv-surface-soft);border-color:var(--vv-border)!important;" data-tr>${scenarios[0].detail}</div>
            </div>
            <div id="sec-scratchpad" class="vv-section-block">
                <h5 class="vv-serif fw-bold mb-2" data-tr>V. Study Scratchpad & Mastery Checklist</h5>
                <div class="d-flex flex-wrap gap-3 small mb-2">
                    <label class="d-flex align-items-center gap-1"><input type="checkbox" class="form-check-input mt-0"> <span data-tr>I understand the core intuition</span></label>
                    <label class="d-flex align-items-center gap-1"><input type="checkbox" class="form-check-input mt-0"> <span data-tr>I can trace the ${hasFormula ? "formula / units" : "system diagram"}</span></label>
                    <label class="d-flex align-items-center gap-1"><input type="checkbox" class="form-check-input mt-0"> <span data-tr>I know one real-world trade-off</span></label>
                </div>
                <textarea id="cardScratchpad" class="form-control form-control-sm" rows="2" data-tr-placeholder placeholder="Write your own summary, formula reminder, or question for this folio (auto-saved locally)...">${savedNote}</textarea>
                <div class="small text-muted mt-1" id="scratchpadStatus" data-tr>Notes auto-save on this device.</div>
            </div>
            <div id="sec-challenge" class="vv-section-block">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <h5 class="vv-serif fw-bold mb-0" data-tr>VI. Six-Stage Mastery Check</h5>
                    <button type="button" class="vv-nav-btn py-0 px-2" id="retryCardQuiz" data-tr>↻ Retry</button>
                </div>
                <div class="mb-3">
                    <p class="small fw-semibold mb-1" data-tr>A. Multiple Choice (${isPro ? "4-Option Domain Check" : "4-Option Hall Match"}): Which energy hall houses ${term.term}?</p>
                    <div class="d-flex flex-wrap gap-2">
                        ${mcqChoices.map((ch, idx) => `<button type="button" class="vv-nav-btn vv-mcq-opt" data-correct="${ch.correct}" data-idx="${idx}" data-tr>${ch.label}</button>`).join("")}
                    </div>
                    <div class="small mt-1 quiz-res" id="mcqFeedback"></div>
                </div>
                <div class="mb-3">
                    <p class="small fw-semibold mb-1" data-tr>${conceptQ.prompt}</p>
                    <div class="d-flex flex-column gap-2">
                        ${conceptQ.options.map((opt, idx) => `<button type="button" class="vv-nav-btn text-start vv-concept-opt" data-correct="${opt.correct}" data-idx="${idx}" data-tr>${opt.label}</button>`).join("")}
                    </div>
                    <div class="small mt-1 quiz-res" id="conceptFeedback"></div>
                </div>
                <div class="mb-3">
                    <p class="small fw-semibold mb-1" data-tr>C. Short Answer (Any Language Accepted): ${q3Prompt}</p>
                    <div class="d-flex gap-2"><input type="text" class="form-control form-control-sm" id="shortAns" data-tr-placeholder placeholder="${isPro ? 'e.g., thermal derating, Betz limit, LCOE...' : 'e.g., rooftops, dams, grids...'}"><button type="button" class="vv-nav-btn" id="checkShortBtn" data-tr>Evaluate</button></div>
                    <div class="small mt-1 quiz-res" id="shortFeedback"></div>
                </div>
                ${calcChallenge ? `
                <div class="mt-3 pt-2 border-top mb-3">
                    <p class="small fw-semibold mb-1" data-tr>${calcChallenge.promptHtml}</p>
                    <div class="d-flex gap-2">
                        <input type="number" step="any" class="form-control form-control-sm" id="calcAns" data-tr-placeholder placeholder="Enter value in ${calcChallenge.unit}">
                        <button type="button" class="vv-nav-btn" id="checkCalcBtn" data-tr>Check</button>
                    </div>
                    <div class="small mt-1 quiz-res" id="calcFeedback"></div>
                </div>` : q4NonFormulaHtml}
                <div class="mt-3 pt-2 border-top mb-3">
                    <p class="small fw-semibold mb-1" data-tr>${oddOneQ.prompt}</p>
                    <div class="d-flex flex-wrap gap-2">
                        ${oddOneQ.options.map(opt => `<button type="button" class="vv-nav-btn vv-odd-opt" data-correct="${opt.correct}" data-tr>${formatMathText(opt.label)}</button>`).join("")}
                    </div>
                    <div class="small mt-1 quiz-res" id="oddFeedback"></div>
                </div>
                <div class="mt-3 pt-2 border-top">
                    <p class="small fw-semibold mb-2" data-tr>F. Quick Pairing Match: Pair ${term.term} with its correct Hall and Complexity Tier.</p>
                    <div class="row g-2 align-items-end">
                        <div class="col-6 col-sm-5">
                            <label class="small text-muted d-block mb-1" data-tr>Energy Hall</label>
                            <select class="form-select form-select-sm" id="matchHallSel">
                                <option value="">—</option>
                                ${matchHallChoices.map(h => `<option value="${h}">${h}</option>`).join("")}
                            </select>
                        </div>
                        <div class="col-6 col-sm-5">
                            <label class="small text-muted d-block mb-1" data-tr>Complexity Tier</label>
                            <select class="form-select form-select-sm" id="matchTierSel">
                                <option value="">—</option>
                                ${matchTierChoices.map(trv => `<option value="${trv}">${getTierLabel(trv)}</option>`).join("")}
                            </select>
                        </div>
                        <div class="col-12 col-sm-2">
                            <button type="button" class="vv-nav-btn w-100" id="checkMatchBtn" data-tr>Check</button>
                        </div>
                    </div>
                    <div class="small mt-1 quiz-res" id="matchFeedback"></div>
                </div>
            </div>
            <div id="sec-related" class="vv-section-block mb-0">
                <h5 class="vv-serif fw-bold mb-2" data-tr>VII. Connected Folios</h5>
                <div class="d-flex flex-wrap gap-2">${relLinks || '<span class="small text-muted" data-tr>Explore via Search.</span>'}</div>
            </div>`;

        panel.querySelectorAll(".vv-scen-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                panel.querySelectorAll(".vv-scen-btn").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                const out = panel.querySelector("#scenarioDetailOut");
                if (out) out.textContent = btn.dataset.detail;
            });
        });

        const pad = panel.querySelector("#cardScratchpad");
        const padStatus = panel.querySelector("#scratchpadStatus");
        pad?.addEventListener("input", () => {
            saveCardNote(noteKey, pad.value);
            if (padStatus) padStatus.textContent = "Saved locally.";
        });

        panel.querySelectorAll(".vv-mcq-opt").forEach(btn => {
            btn.addEventListener("click", async () => {
                const isOk = btn.dataset.correct === "true";
                recordQuestionAttempt("a", isOk);
                if (isOk) {
                    const msg = await tr(`✓ Correct — ${term.category}.`);
                    panel.querySelector("#mcqFeedback").innerHTML = `<span class="text-success">${msg}</span>`;
                } else {
                    const msg = await tr("Not quite — check the folio header hall.");
                    panel.querySelector("#mcqFeedback").innerHTML = `<span class="text-danger">${msg}</span>`;
                }
            });
        });

        panel.querySelectorAll(".vv-concept-opt").forEach(btn => {
            btn.addEventListener("click", async () => {
                const isOk = btn.dataset.correct === "true";
                recordQuestionAttempt("b", isOk);
                if (isOk) {
                    const msg = await tr("✓ Spot on! That captures its core role.");
                    panel.querySelector("#conceptFeedback").innerHTML = `<span class="text-success">${msg}</span>`;
                } else {
                    const msg = await tr(`Not quite — consider how ${term.term} improves ${term.category} efficiency or reliability.`);
                    panel.querySelector("#conceptFeedback").innerHTML = `<span class="text-danger">${msg}</span>`;
                }
            });
        });

        on("checkShortBtn", "click", async () => {
            const rawVal = (panel.querySelector("#shortAns")?.value || "").trim();
            if (!rawVal) {
                panel.querySelector("#shortFeedback").innerHTML = `<span class="text-muted">${await tr("Please type an answer first.")}</span>`;
                return;
            }
            const normalizedEn = (await translateText(rawVal, "en", "auto")).toLowerCase();
            const rawLower = rawVal.toLowerCase();
            const combined = `${rawLower} ${normalizedEn}`;
            const termHits = (term.term || "").toLowerCase().split(/\W+/).filter(w => w.length >= 4);
            const matchedTerm = termHits.some(w => combined.includes(w));
            const isOk = matchedTerm || /(solar|wind|farm|roof|grid|battery|home|city|plant|clean|power|energy|dam|river|offshore|betz|wacc|derat|loss|efficien|thermal|voltage|cost|lcoe|capex|limit|store|heat|hydro|nuclear|carbon|panel|turbine|cell|storage|renewable|output|reliability|safe|electricity|watt|volt)/.test(combined);
            recordQuestionAttempt("c", isOk);
            if (isOk) {
                panel.querySelector("#shortFeedback").innerHTML = `<span class="text-success">${await tr("✓ Solid connection!")}</span>`;
            } else {
                panel.querySelector("#shortFeedback").innerHTML = `<span class="text-muted">${await tr("Close — try naming a relevant system, application, or constraint.")}</span>`;
            }
        });

        on("tfTrueBtn", "click", async () => {
            recordQuestionAttempt("d", true);
            const msg = await tr(`✓ Correct — ${term.term} belongs to ${term.category}.`);
            panel.querySelector("#tfFeedback").innerHTML = `<span class="text-success">${msg}</span>`;
        });
        on("tfFalseBtn", "click", async () => {
            recordQuestionAttempt("d", false);
            const msg = await tr(`Not quite — ${term.term} is classified under ${term.category}.`);
            panel.querySelector("#tfFeedback").innerHTML = `<span class="text-danger">${msg}</span>`;
        });

        panel.querySelectorAll(".vv-odd-opt").forEach(btn => {
            btn.addEventListener("click", async () => {
                const isOk = btn.dataset.correct === "true";
                recordQuestionAttempt("e", isOk);
                if (isOk) {
                    const msg = await tr(`✓ Correct! "${oddOneQ.outlier}" belongs outside this ${term.category} group.`);
                    panel.querySelector("#oddFeedback").innerHTML = `<span class="text-success">${msg}</span>`;
                } else {
                    const msg = await tr("Not quite — that option belongs with this hall.");
                    panel.querySelector("#oddFeedback").innerHTML = `<span class="text-danger">${msg}</span>`;
                }
            });
        });

        on("checkMatchBtn", "click", async () => {
            const h = panel.querySelector("#matchHallSel")?.value;
            const ti = panel.querySelector("#matchTierSel")?.value;
            const okHall = h === term.category;
            const okTier = ti === getTier(term);
            const isOk = okHall && okTier;
            recordQuestionAttempt("f", isOk);
            if (isOk) {
                panel.querySelector("#matchFeedback").innerHTML = `<span class="text-success">${await tr("✓ Perfect pair! Both Hall and Tier match.")}</span>`;
            } else {
                panel.querySelector("#matchFeedback").innerHTML = `<span class="text-danger">${await tr(`Not quite — expected ${term.category} · ${getTierLabel(getTier(term))}.`)}</span>`;
            }
        });

        on("retryCardQuiz", "click", () => {
            Object.keys(cardAttempt).forEach(k => cardAttempt[k] = null);
            panel.querySelectorAll(".quiz-res").forEach(el => el.innerHTML = "");
            const s = panel.querySelector("#shortAns"), c = panel.querySelector("#calcAns");
            const mh = panel.querySelector("#matchHallSel"), mt = panel.querySelector("#matchTierSel");
            if (s) s.value = ""; if (c) c.value = ""; if (mh) mh.value = ""; if (mt) mt.value = "";
        });
        if (typeof renderMathInElement === "function") {
            renderMathInElement(panel, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }] });
        }

        if (term.sim) {
            const solveSelect = panel.querySelector("#simSolveFor");
            const targetWrap = panel.querySelector("#simTargetInputWrap");
            const targetInp = panel.querySelector("#simTargetInput");
            const resOut = panel.querySelector("#simResultOut");
            const resUnit = panel.querySelector("#simResultUnit");

            const getKnownInputVals = () => {
                const vals = {};
                panel.querySelectorAll(".vv-sim-in").forEach(el => vals[el.dataset.simId] = parseFloat(el.value) || 0);
                return vals;
            };

            if (targetInp) {
                const initVal = term.sim.compute(getKnownInputVals());
                if (Number.isFinite(initVal)) targetInp.value = initVal.toFixed(2);
            }

            const updateSimUI = () => {
                const mode = solveSelect ? solveSelect.value : "__target__";
                panel.querySelectorAll(".vv-sim-field").forEach(wrap => {
                    wrap.classList.toggle("d-none", wrap.dataset.fieldId === mode);
                });
                if (targetWrap) targetWrap.classList.toggle("d-none", mode === "__target__");

                const vals = getKnownInputVals();
                if (mode === "__target__") {
                    const res = term.sim.compute(vals);
                    if (resOut) resOut.textContent = Number.isFinite(res) ? res.toFixed(2) : "—";
                    if (resUnit) resUnit.textContent = term.sim.targetUnit;
                } else {
                    const goal = parseFloat(targetInp?.value);
                    const solvedInp = term.sim.inputs.find(i => i.id === mode);
                    const solved = Number.isFinite(goal) ? solveForInput(term.sim, vals, mode, goal) : NaN;
                    if (resOut) resOut.textContent = Number.isFinite(solved) ? solved.toFixed(2) : "—";
                    if (resUnit) resUnit.textContent = solvedInp ? solvedInp.unit : "";
                }
            };

            solveSelect?.addEventListener("change", updateSimUI);
            panel.querySelectorAll(".vv-sim-in").forEach(el => el.addEventListener("input", updateSimUI));
            targetInp?.addEventListener("input", updateSimUI);
            updateSimUI();

            if (calcChallenge) {
                on("checkCalcBtn", "click", async () => {
                    const userVal = parseFloat(panel.querySelector("#calcAns")?.value);
                    const expected = calcChallenge.expected;
                    const tol = Math.max(0.5, Math.abs(expected) * 0.04);
                    const isOk = Number.isFinite(userVal) && Math.abs(userVal - expected) <= tol;
                    recordQuestionAttempt("d", isOk);
                    if (isOk) {
                        const msg = await tr(`✓ Exact! ${calcChallenge.label} ≈ ${expected.toFixed(2)} ${calcChallenge.unit}.`);
                        panel.querySelector("#calcFeedback").innerHTML = `<span class="text-success">${formatMathText(msg)}</span>`;
                    } else {
                        const msg = await tr(`Not quite — try using the simulator's "Solve for" dropdown above (expected ≈ ${expected.toFixed(2)} ${calcChallenge.unit}).`);
                        panel.querySelector("#calcFeedback").innerHTML = `<span class="text-danger">${formatMathText(msg)}</span>`;
                    }
                });
            }
        }

        panel.querySelectorAll(".vv-diag-node").forEach(btn => {
            btn.addEventListener("click", () => {
                const out = panel.querySelector("#diagNoteOut");
                if (out) out.textContent = btn.dataset.note;
            });
        });
    }

    on("speakBtn", "click", () => {
        if (!currentTerm || !("speechSynthesis" in window)) return;
        window.speechSynthesis.cancel();
        const text = (document.getElementById("modalTermTitle")?.textContent || "") + ". " + (document.querySelector("#sec-overview p")?.textContent || "");
        const u = new SpeechSynthesisUtterance(text);
        u.lang = { en: "en-US", id: "id-ID", "zh-CN": "zh-CN", "zh-TW": "zh-TW", de: "de-DE", fr: "fr-FR", es: "es-ES", pt: "pt-BR" }[currentLang] || "en-US";
        u.rate = 0.94; window.speechSynthesis.speak(u);
    });

    // --- Flashcards ---
    let fcDeck = [], fcIdx = 0;
    const renderFc = async () => {
        const card = document.getElementById("fcCard"),
              front = document.getElementById("fcFront"),
              back = document.getElementById("fcBack"),
              counter = document.getElementById("fcCounter"),
              modalTitle = document.querySelector("#flashcardModal .modal-title"),
              hintEl = document.querySelector("#flashcardModal .small.text-muted.mt-2.mb-3"),
              prevBtn = document.getElementById("fcPrevBtn"),
              shuffleBtn = document.getElementById("fcShuffleBtn"),
              nextBtn = document.getElementById("fcNextBtn");

        card?.classList.remove("flipped");

        if (modalTitle) modalTitle.textContent = `🗂 ${await tr("Study Flashcards")}`;
        if (hintEl) hintEl.textContent = await tr("Click card to flip");
        if (prevBtn) prevBtn.textContent = `← ${await tr("Prev")}`;
        if (shuffleBtn) shuffleBtn.textContent = `⇄ ${await tr("Shuffle")}`;
        if (nextBtn) nextBtn.textContent = `${await tr("Next")} →`;

        if (!fcDeck.length) {
            if (counter) counter.textContent = await tr("0 cards");
            if (front) front.innerHTML = await tr("Open at least one folio in this profile to build flashcards.");
            if (back) back.innerHTML = "";
            return;
        }
        const item = fcDeck[fcIdx], t = savedTermCache.get(item.query) || {};
        const rawDef = (currentLevel === "Professional" ? t.professionalDefinition : t.highSchoolDefinition) || "Opened in your reading trail.";
        const [tCat, tTerm, tDef, tDefLbl, tFormLbl, tCardWord, tOfWord, tProfileName] = await Promise.all([
            tr(item.category),
            tr(item.query),
            tr(rawDef),
            tr("Definition"),
            tr("Formula"),
            tr("Card"),
            tr("of"),
            tr(getActiveProfile().name)
        ]);
        if (counter) counter.textContent = `${tCardWord} ${fcIdx + 1} ${tOfWord} ${fcDeck.length} (${tProfileName})`;
        if (front) front.innerHTML = `<span class="small text-muted mb-1">${tCat}</span><h4 class="fw-bold mb-0">${formatMathText(tTerm)}</h4>`;
        if (back) {
            back.innerHTML = `<p class="small mb-2"><strong>${tDefLbl}:</strong> ${formatMathText(tDef)}</p>${t.technicalFormula ? `<div class="small mb-0 w-100"><strong>${tFormLbl}:</strong> <div class="vv-math-scroll mt-1">$$${t.technicalFormula}$$</div></div>` : ""}`;
            if (typeof renderMathInElement === "function") {
                renderMathInElement(back, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }] });
            }
        }
    };
    on("vv-open-flashcards", "click", async () => {
        try {
            const fullPool = await VVEngine.search("");
            fullPool.forEach(t => { if (t && t.term) savedTermCache.set(t.term, t); });
        } catch { }
        fcDeck = [...getHistory()];
        fcIdx = 0;
        renderFc();
        flashcardModal.show();
    });
    on("fcStage", "click", () => document.getElementById("fcCard")?.classList.toggle("flipped"));
    on("fcPrevBtn", "click", () => { if (fcDeck.length) { fcIdx = (fcIdx - 1 + fcDeck.length) % fcDeck.length; renderFc(); } });
    on("fcNextBtn", "click", () => { if (fcDeck.length) { fcIdx = (fcIdx + 1) % fcDeck.length; renderFc(); } });
    on("fcShuffleBtn", "click", () => { fcDeck.sort(() => Math.random() - 0.5); fcIdx = 0; renderFc(); });

    // --- Challenge Builder ---
    function buildQuestionBankForTerm(term) {
        const isPro = currentLevel === "Professional";
        const def = formatMathText(isPro ? term.professionalDefinition : term.highSchoolDefinition);
        const otherCats = ["Solar", "Wind", "Grid Storage", "Hydrogen", "Policy & Economics", "Geothermal", "Hydro & Marine", "Nuclear & Fusion", "Grid Physics"].filter(c => c !== term.category);
        const wrongCat = otherCats[term.term.length % otherCats.length];
        const distractors = allTerms.filter(t => t.term !== term.term).slice(0, 2).map(t => t.term);
        return [
            { topic: term.term, type: "Definition Match", prompt: `Which energy concept matches this ${isPro ? "engineering" : "core"} description: "${def}"`, answer: term.term, choices: [term.term, ...distractors].sort(() => Math.random() - 0.5) },
            { topic: term.term, type: "Hall Classification", prompt: `Which sustainable energy hall houses "${formatMathText(term.term)}"?`, answer: term.category, choices: [term.category, wrongCat].sort(() => Math.random() - 0.5) },
            { topic: term.term, type: "Tier & Scope", prompt: `What complexity tier is "${formatMathText(term.term)}" classified under?`, answer: getTier(term), choices: ["Beginner", "Intermediate", "Hard", "Geek"].sort(() => Math.random() - 0.5) },
            { topic: term.term, type: "Application Check", prompt: `True or False: Reducing parasitic losses in a ${term.category} system increases net usable output.`, answer: "True", choices: ["True", "False"] },
            { topic: term.term, type: "Acronym Check", prompt: `In ${term.category} studies, "${term.acronym || term.term.split(' ').map(w => w[0]).join('')}" refers to which folio?`, answer: term.term, choices: [term.term, ...distractors].sort(() => Math.random() - 0.5) }
        ];
    }

    async function openQuizSetup() {
        clearInterval(quizTimerInt); quizActive = false; quizSubmitted = false;
        const timerEl = document.getElementById("quizTimer"),
              backBtn = document.getElementById("quizBackToSetupBtn"),
              primaryBtn = document.getElementById("quizPrimaryBtn"),
              bodyEl = document.getElementById("quizBody"),
              statusNote = document.getElementById("quizStatusNote");
        if (!primaryBtn || !bodyEl) return;

        timerEl?.classList.add("d-none"); backBtn?.classList.add("d-none");
        primaryBtn.textContent = await tr("Start Challenge");
        primaryBtn.disabled = false;
        if (backBtn) backBtn.textContent = `← ${await tr("New Setup")}`;
        if (statusNote) statusNote.textContent = await tr("Select read topics to begin.");

        const history = getHistory();
        const tProfileName = await tr(getActiveProfile().name);
        if (!history.length) {
            const emptyTitle = await tr(`Your active profile (${getActiveProfile().name}) has no reading trail yet.`);
            const emptySub = await tr("Open at least one folio first—Challenges only test topics you have read in this profile.");
            bodyEl.innerHTML = `<div class="text-center py-4"><p class="fw-bold mb-1">${emptyTitle}</p><p class="small text-muted mb-0">${emptySub}</p></div>`;
            primaryBtn.disabled = true; quizModal.show(); return;
        }

        const [lbl1, lbl2, lblMax, lbl3, tHistoryRows] = await Promise.all([
            tr("Select Read Topics"),
            tr("Questions"),
            tr("max"),
            tr("Timer (seconds, auto-scales)"),
            Promise.all(history.map(async h => ({ ...h, tQuery: await tr(h.query), tCat: await tr(h.category) })))
        ]);

        bodyEl.innerHTML = `
            <div class="mb-3"><label class="fw-bold mb-1 d-block">1. ${lbl1} (${tProfileName}):</label>
                <div style="max-height:200px;overflow-y:auto;">${tHistoryRows.map((h, i) => `<label class="d-flex align-items-center gap-2 p-2 rounded border mb-1" style="background:var(--vv-surface-soft);border-color:var(--vv-border)!important;cursor:pointer;"><input type="checkbox" class="form-check-input mt-0 quiz-topic-cb" value="${h.query}" ${i < 5 ? "checked" : ""}><span><strong>${formatMathText(h.tQuery)}</strong> <span class="small text-muted">(${h.tCat})</span></span></label>`).join("")}</div>
            </div>
            <div class="row g-3">
                <div class="col-sm-6"><label class="fw-bold small mb-1" for="quizCountInput">2. ${lbl2} (${lblMax} <span id="quizMaxQ">5</span>):</label><input type="number" id="quizCountInput" class="form-control" min="1" max="5" value="3"></div>
                <div class="col-sm-6"><label class="fw-bold small mb-1" for="quizMinutesInput">3. ${lbl3}:</label><input type="number" id="quizMinutesInput" class="form-control" min="30" max="900" step="15" value="90"></div>
            </div>`;
        const countInp = document.getElementById("quizCountInput"), timerInp = document.getElementById("quizMinutesInput");
        const updateMax = () => {
            const checked = document.querySelectorAll(".quiz-topic-cb:checked").length;
            const maxQ = Math.max(1, checked * 5);
            const maxEl = document.getElementById("quizMaxQ"); if (maxEl) maxEl.textContent = maxQ;
            if (countInp) { countInp.max = maxQ; if (+countInp.value > maxQ) countInp.value = maxQ; }
            if (countInp && timerInp) timerInp.value = Math.max(60, (+countInp.value || 1) * 30);
            primaryBtn.disabled = checked === 0;
        };
        if (countInp && timerInp) countInp.oninput = () => { timerInp.value = Math.max(60, (+countInp.value || 1) * 30); };
        document.querySelectorAll(".quiz-topic-cb").forEach(cb => cb.onchange = updateMax);
        updateMax(); primaryBtn.onclick = startConfiguredQuiz; quizModal.show();
    }

    async function startConfiguredQuiz() {
        const selectedNames = Array.from(document.querySelectorAll(".quiz-topic-cb:checked")).map(cb => cb.value);
        const count = Math.max(1, +(document.getElementById("quizCountInput")?.value) || 3);
        let secs = Math.max(30, +(document.getElementById("quizMinutesInput")?.value) || 90);
        try {
            const fullPool = await VVEngine.search("");
            fullPool.forEach(t => { if (t && t.term) savedTermCache.set(t.term, t); });
        } catch { }
        let bank = [];
        selectedNames.forEach(name => {
            const term = savedTermCache.get(name) || allTerms.find(t => t.term === name) || { term: name, category: "Solar", highSchoolDefinition: name, professionalDefinition: name };
            bank = bank.concat(buildQuestionBankForTerm(term));
        });
        quizCurrentQuestions = bank.sort(() => Math.random() - 0.5).slice(0, count);
        quizActive = true; quizSubmitted = false;

        const timerEl = document.getElementById("quizTimer"); timerEl?.classList.remove("d-none");
        const backBtn = document.getElementById("quizBackToSetupBtn"); backBtn?.classList.remove("d-none");
        const primaryBtn = document.getElementById("quizPrimaryBtn");
        const [tSubmit, tBack, tSelectAns, tStatus, translatedQs] = await Promise.all([
            tr("Submit & Review Answers"),
            tr("New Setup"),
            tr("Select answer..."),
            tr("Answer all questions before the timer runs out."),
            Promise.all(quizCurrentQuestions.map(async q => ({
                ...q,
                tType: await tr(q.type),
                tTopic: await tr(q.topic),
                tPrompt: await tr(q.prompt),
                tChoices: await Promise.all(q.choices.map(c => tr(c)))
            })))
        ]);

        if (primaryBtn) { primaryBtn.textContent = tSubmit; primaryBtn.onclick = submitConfiguredQuiz; }
        if (backBtn) backBtn.textContent = `← ${tBack}`;
        const statusNote = document.getElementById("quizStatusNote");
        if (statusNote) statusNote.textContent = tStatus;

        const bodyEl = document.getElementById("quizBody");
        if (bodyEl) {
            bodyEl.innerHTML = translatedQs.map((q, i) => `<div class="mb-3 p-3 rounded border" style="background:var(--vv-surface-soft);border-color:var(--vv-border)!important;"><div class="small text-muted mb-1">${q.tType} · ${formatMathText(q.tTopic)}</div><p class="fw-bold mb-2">${i + 1}. ${q.tPrompt}</p><select class="form-select w-100 quiz-ans" data-idx="${i}"><option value="">${tSelectAns}</option>${q.choices.map((c, ci) => `<option value="${c}">${formatMathText(q.tChoices[ci])}</option>`).join("")}</select><div class="quiz-feedback small mt-2"></div></div>`).join("");
            if (typeof renderMathInElement === "function") {
                renderMathInElement(bodyEl, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }] });
            }
        }
        clearInterval(quizTimerInt);
        quizTimerInt = setInterval(() => {
            secs--;
            if (timerEl) timerEl.textContent = `${String(Math.floor(Math.max(0, secs) / 60)).padStart(2, "0")}:${String(Math.max(0, secs) % 60).padStart(2, "0")}`;
            if (secs <= 0) submitConfiguredQuiz();
        }, 1000);
    }

    async function submitConfiguredQuiz() {
        clearInterval(quizTimerInt); quizActive = false; quizSubmitted = true;
        let score = 0; lastQuizLog = [];
        const [tCorrect, tIncorrect, tKey, tScoreWord, tSaved] = await Promise.all([
            tr("Correct"),
            tr("Incorrect"),
            tr("Key"),
            tr("Score"),
            tr(`Saved to ${getActiveProfile().name}.`)
        ]);
        const sels = Array.from(document.querySelectorAll(".quiz-ans"));
        await Promise.all(sels.map(async sel => {
            const q = quizCurrentQuestions[+sel.dataset.idx];
            const ok = sel.value === q.answer; if (ok) score++; sel.disabled = true;
            lastQuizLog.push({ topic: q.topic, prompt: q.prompt, chosen: sel.value || "Blank", answer: q.answer, correct: ok });
            const tAns = await tr(q.answer);
            sel.nextElementSibling.innerHTML = ok
                ? `<span class="text-success fw-bold">✓ ${tCorrect} — ${formatMathText(tAns)}</span>`
                : `<span class="text-danger fw-bold">✗ ${tIncorrect} · ${tKey}: ${formatMathText(tAns)}</span>`;
        }));
        saveQuizHistory({ id: Date.now(), date: new Date().toISOString(), score, total: quizCurrentQuestions.length, items: lastQuizLog });
        const timerEl = document.getElementById("quizTimer"); if (timerEl) timerEl.textContent = `${tScoreWord}: ${score}/${quizCurrentQuestions.length}`;
        const primaryBtn = document.getElementById("quizPrimaryBtn"); if (primaryBtn) primaryBtn.disabled = true;
        const note = document.getElementById("quizStatusNote"); if (note) note.textContent = tSaved;
    }

    on("quizCloseGuardBtn", "click", async () => {
        if (quizActive && !quizSubmitted && !confirm(await tr("Leave this timed challenge? Current progress will NOT be saved."))) return;
        clearInterval(quizTimerInt); quizActive = false; quizModal.hide();
    });
    on("quizBackToSetupBtn", "click", async () => {
        if (quizActive && !quizSubmitted && !confirm(await tr("Return to setup? Current progress will NOT be saved."))) return;
        openQuizSetup();
    });
    on("launchQuizBtn", "click", openQuizSetup);
    on("vv-open-quiz", "click", openQuizSetup);

    // --- Localized & Stylized Exports (JSON / CSV / Excel / PDF with Watermark) ---
    async function ensureCatalogCached() {
        try {
            const fullPool = await VVEngine.search("");
            fullPool.forEach(t => { if (t && t.term) savedTermCache.set(t.term, t); });
        } catch { }
    }

    async function getTranslatedExportData() {
        await ensureCatalogCached();
        const h = getHistory(), q = getQuizHistory();
        const profileName = await tr(getActiveProfile().name);
        const terms = await Promise.all(h.map(async (x) => {
            const t = savedTermCache.get(x.query) || {};
            const tier = t.term ? getTierLabel(getTier(t)) : "";
            return {
                term: await tr(x.query),
                category: await tr(x.category),
                tier,
                hs: await tr(t.highSchoolDefinition || ""),
                pro: await tr(t.professionalDefinition || ""),
                formula: t.technicalFormula || ""
            };
        }));
        const quizzes = await Promise.all(q.map(async (entry) => ({
            ...entry,
            items: await Promise.all((entry.items || []).map(async (it) => ({
                ...it,
                topic: await tr(it.topic),
                prompt: await tr(it.prompt),
                chosen: await tr(it.chosen),
                answer: await tr(it.answer)
            })))
        })));
        return { profileName, terms, quizzes };
    }

    on("vv-export-json", "click", async () => {
        const { profileName, terms, quizzes } = await getTranslatedExportData();
        const totalQ = quizzes.reduce((s, x) => s + x.total, 0);
        const totalScore = quizzes.reduce((s, x) => s + x.score, 0);
        const payload = {
            "⚡ Volt & Verse": "Sustainable Energy Archive — Stylized Study Pack",
            signature: "V&V ✦ Ω ☉",
            metadata: {
                profile: profileName,
                language: currentLang,
                exportedAt: new Date().toLocaleString(),
                totalFoliosStudied: terms.length,
                totalChallenges: quizzes.length,
                accuracy: totalQ ? `${Math.round((totalScore / totalQ) * 100)}%` : "N/A"
            },
            studiedFolios: terms.map((t, i) => ({
                no: i + 1,
                term: t.term,
                hall: t.category,
                tier: t.tier,
                highSchool: t.hs || "—",
                professional: t.pro || "—",
                formula: t.formula || "—"
            })),
            challengeReviews: quizzes
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `volt-and-verse-study-pack-${currentLang}-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
    });

    on("vv-export-csv", "click", async () => {
        const esc = v => `"${String(v ?? "").replace(/\r?\n/g, " ").replace(/"/g, '""')}"`;
        const { profileName, terms } = await getTranslatedExportData();
        const title = await tr("VOLT & VERSE — SUSTAINABLE ENERGY ARCHIVE");
        const headers = await Promise.all(["#", "Term", "Hall", "Tier", "High School", "Professional", "Formula"].map(tr));
        const rows = [
            [`⚡ ${title}`].map(esc),
            [`${await tr("Profile")}: ${profileName}`, `${await tr("Language")}: ${currentLang}`, `${await tr("Exported")}: ${new Date().toLocaleString()}`, `${await tr("Folios")}: ${terms.length}`].map(esc),
            [],
            headers.map(esc)
        ];
        terms.forEach((t, i) => {
            rows.push([i + 1, t.term, t.category, t.tier, t.hs || "—", t.pro || "—", t.formula || "—"].map(esc));
        });
        rows.push([]);
        rows.push([`✦ Volt & Verse (${profileName}) · Ω ☉`].map(esc));
        const csv = "\uFEFF" + rows.map(r => r.join(",")).join("\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
        a.download = `volt-and-verse-${currentLang}-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
    });

    on("vv-export-xlsx", "click", async () => {
        if (typeof XLSX === "undefined") { alert("Excel library is still loading. Try again shortly."); return; }
        const { profileName, terms, quizzes } = await getTranslatedExportData();
        const totalQ = quizzes.reduce((s, x) => s + x.total, 0), totalScore = quizzes.reduce((s, x) => s + x.score, 0);
        const wb = XLSX.utils.book_new();

        const sumSheet = XLSX.utils.aoa_to_sheet([
            [`⚡ ${await tr("Volt & Verse — Offline Workbook")}`],
            [`✦ ${await tr("Sustainable Energy Archive")}`],
            [],
            [await tr("Profile"), profileName],
            [await tr("Language"), currentLang],
            [await tr("Exported"), new Date().toLocaleString()],
            [await tr("Folios"), terms.length],
            [await tr("Challenges"), quizzes.length],
            [await tr("Accuracy"), totalQ ? `${Math.round((totalScore / totalQ) * 100)}%` : "N/A"],
            [],
            ["", "Volt & Verse · V&V ✦ Ω ☉"]
        ]);
        sumSheet["!cols"] = [{ wch: 24 }, { wch: 42 }];
        XLSX.utils.book_append_sheet(wb, sumSheet, "Summary");

        const fHdr = await Promise.all(["#", "Term", "Hall", "Tier", "High School", "Professional", "Formula"].map(tr));
        const fs = XLSX.utils.aoa_to_sheet([
            [`⚡ Volt & Verse — ${profileName}`],
            [],
            fHdr,
            ...terms.map((t, i) => [i + 1, t.term, t.category, t.tier, t.hs || "—", t.pro || "—", t.formula || "—"]),
            [],
            ["", `✦ Volt & Verse · V&V ✦ Ω ☉`]
        ]);
        fs["!cols"] = [{ wch: 5 }, { wch: 26 }, { wch: 18 }, { wch: 13 }, { wch: 46 }, { wch: 46 }, { wch: 24 }];
        XLSX.utils.book_append_sheet(wb, fs, "Studied Folios");

        const qHdr = await Promise.all(["Date", "Score", "Q#", "Topic", "Result", "Prompt", "Your Answer", "Correct Key"].map(tr));
        const okTxt = await tr("CORRECT"), badTxt = await tr("INCORRECT");
        const qs = XLSX.utils.aoa_to_sheet([
            [`⚡ Volt & Verse — ${profileName}`],
            [],
            qHdr,
            ...quizzes.flatMap(x => x.items.map((it, idx) => [new Date(x.date).toLocaleString(), `${x.score}/${x.total}`, idx + 1, it.topic, it.correct ? okTxt : badTxt, it.prompt, it.chosen, it.answer]))
        ]);
        qs["!cols"] = [{ wch: 20 }, { wch: 10 }, { wch: 5 }, { wch: 22 }, { wch: 12 }, { wch: 44 }, { wch: 22 }, { wch: 22 }];
        XLSX.utils.book_append_sheet(wb, qs, "Challenge Reviews");

        XLSX.writeFile(wb, `volt-and-verse-workbook-${currentLang}-${new Date().toISOString().slice(0, 10)}.xlsx`);
    });

    on("vv-export-pdf", "click", async () => {
        const win = window.open("", "_blank"); if (!win) return;
        const { profileName, terms, quizzes } = await getTranslatedExportData();
        const hsLbl = await tr("HS"), proLbl = await tr("Pro"), yoursLbl = await tr("Yours"), keyLbl = await tr("Key");
        const s1 = await tr("I. Studied Folios"), s2 = await tr("II. Challenge Reviews");
        const exportedLbl = await tr("Exported");
        const chalWord = await tr("Challenge");

        const foliosHtml = terms.map((t, i) => `
            <div class="folio">
                <div class="folio-head">
                    <strong>${i + 1}. ${formatMathText(t.term)}</strong>
                    <span class="tag">${t.category}${t.tier ? ` · ${t.tier}` : ""}</span>
                </div>
                <p><strong>${hsLbl}:</strong> ${formatMathText(t.hs || "—")}</p>
                <p><strong>${proLbl}:</strong> ${formatMathText(t.pro || "—")}</p>
                ${t.formula ? `<p class="formula"><strong>ƒ:</strong> ${formatMathText(t.formula)}</p>` : ""}
            </div>`).join("") || `<p>${await tr("No folios yet.")}</p>`;

        const quizHtml = quizzes.map(x => `
            <div class="folio">
                <div class="folio-head">
                    <strong>${chalWord} (${new Date(x.date).toLocaleString()})</strong>
                    <span class="score-pill">${x.score}/${x.total}</span>
                </div>
                <ul>${x.items.map((it, i) => `<li><strong>Q${i + 1} (${it.correct ? "✓" : "✗"}):</strong> ${it.prompt} <em>[${yoursLbl}: ${it.chosen} | ${keyLbl}: ${it.answer}]</em></li>`).join("")}</ul>
            </div>`).join("") || `<p>${await tr("No challenges yet.")}</p>`;

        // Volt & Verse characteristic bottom-right emblem watermark (repeats on every printed page)
        const watermarkSvg = `
            <svg class="vv-watermark-seal" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="60" cy="60" r="54" fill="none" stroke="#1D3A2D" stroke-width="2.5"/>
                <circle cx="60" cy="60" r="46" fill="none" stroke="#9C7A4C" stroke-width="1.2" stroke-dasharray="4 3"/>
                <polygon points="66,22 40,66 58,66 52,98 80,54 62,54" fill="#1D3A2D"/>
                <text x="60" y="109" text-anchor="middle" font-family="Georgia,serif" font-size="9" font-weight="bold" letter-spacing="2" fill="#853A2B">V & V</text>
            </svg>`;

        win.document.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Volt & Verse — ${profileName}</title>
<style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body {
        margin: 0;
        padding: 16mm 14mm 18mm 14mm;
        font-family: Georgia, "Times New Roman", serif;
        font-size: 8.8pt;
        line-height: 1.38;
        color: #1C2620;
        background: #FAF8F3;
    }
    .doc-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        border-bottom: 2.2px solid #1D3A2D;
        padding-bottom: 6px;
        margin-bottom: 10px;
    }
    .doc-header h1 {
        font-size: 14.5pt;
        margin: 0;
        color: #1D3A2D;
        letter-spacing: 0.3px;
    }
    .doc-meta {
        font-size: 7.4pt;
        color: #6B4E23;
        text-align: right;
    }
    h2 {
        font-size: 10pt;
        color: #1D3A2D;
        margin: 12px 0 6px;
        border-bottom: 1px solid #9C7A4C;
        padding-bottom: 2px;
        letter-spacing: 0.3px;
    }
    .folio {
        border: 0.8pt solid #C8BFA9;
        border-left: 3pt solid #853A2B;
        border-radius: 3px;
        padding: 6px 9px;
        margin-bottom: 6px;
        background: #FFFFFF;
        break-inside: avoid;
        page-break-inside: avoid;
    }
    .folio-head {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 8px;
        margin-bottom: 3px;
    }
    .tag {
        font-size: 7.2pt;
        color: #853A2B;
        background: rgba(133, 58, 43, 0.08);
        border: 0.6pt solid rgba(133, 58, 43, 0.25);
        padding: 1px 6px;
        border-radius: 10px;
        white-space: nowrap;
    }
    .score-pill {
        font-size: 7.4pt;
        font-weight: bold;
        color: #1D3A2D;
        background: rgba(29, 58, 45, 0.1);
        padding: 1px 7px;
        border-radius: 10px;
    }
    p { margin: 2px 0; }
    .formula { font-family: "Courier New", monospace; font-size: 8pt; color: #1D3A2D; }
    ul { margin: 3px 0; padding-left: 16px; }
    .vv-watermark-seal {
        position: fixed;
        right: 12mm;
        bottom: 10mm;
        width: 24mm;
        height: 24mm;
        opacity: 0.14;
        pointer-events: none;
        z-index: 999;
    }
    .vv-running-footer {
        position: fixed;
        left: 14mm;
        right: 40mm;
        bottom: 7mm;
        font-size: 7pt;
        color: #7a6f5d;
        border-top: 0.6pt solid #d8cfb8;
        padding-top: 3px;
        display: flex;
        justify-content: space-between;
    }
</style>
</head>
<body>
    ${watermarkSvg}
    <div class="vv-running-footer">
        <span>⚡ Volt & Verse — ${profileName}</span>
        <span>${exportedLbl}: ${new Date().toLocaleDateString()} · V&V ✦ Ω ☉</span>
    </div>
    <div class="doc-header">
        <h1>⚡ Volt & Verse — ${profileName}</h1>
        <div class="doc-meta">${exportedLbl}: ${new Date().toLocaleString()}<br>Lang: ${currentLang.toUpperCase()}</div>
    </div>
    <h2>${s1}</h2>
    ${foliosHtml}
    <h2>${s2}</h2>
    ${quizHtml}
    <script>window.onload = () => setTimeout(() => window.print(), 250);<\/script>
</body>
</html>`);
        win.document.close();
    });

    const langSelect = document.getElementById("vv-lang");
    if (langSelect && currentLang !== "en") {
        langSelect.value = currentLang;
        translateAllUI();
    }

    loadDaily();
    loadRecs();
});
