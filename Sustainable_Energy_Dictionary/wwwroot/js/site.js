document.addEventListener("DOMContentLoaded", () => {
    const LANG_KEY = "vv_lang_pref_v1";
    const NOTES_KEY = "vv_card_notes_v1";
    const GLOBAL_PERKS_KEY = "vv_global_perks_v1";
    const SEEN_BADGES_KEY = "vv_seen_badges_v1";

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

    // --- Deep Global Perks Store (Cross-History) ---
    function loadGlobalPerks() {
        try {
            const p = JSON.parse(localStorage.getItem(GLOBAL_PERKS_KEY) || "{}");
            return {
                unlockedThemes: Array.isArray(p.unlockedThemes) ? p.unlockedThemes : [],
                sovereignUnlocked: Boolean(p.sovereignUnlocked),
                all365Unlocked: Boolean(p.all365Unlocked),
                halfCatsUnlocked: Boolean(p.halfCatsUnlocked),
                maxPerfectChallenge: Number(p.maxPerfectChallenge || 0),
                ...p
            };
        } catch {
            return { unlockedThemes: [], sovereignUnlocked: false, all365Unlocked: false, halfCatsUnlocked: false, maxPerfectChallenge: 0 };
        }
    }
    function saveGlobalPerks(perks) {
        localStorage.setItem(GLOBAL_PERKS_KEY, JSON.stringify(perks));
    }
    function loadSeenBadges() {
        try { return JSON.parse(localStorage.getItem(SEEN_BADGES_KEY) || "[]"); } catch { return []; }
    }
    function saveSeenBadges(arr) {
        localStorage.setItem(SEEN_BADGES_KEY, JSON.stringify(arr));
    }

    const CATEGORY_THEMES = {
        "Solar": { id: "cat-solar", label: "Helios Gold (Solar)", className: "theme-cat-solar", bg: "radial-gradient(circle at top right, #fff3d1, #f6ead0 48%, #efe0be)" },
        "Wind": { id: "cat-wind", label: "Zephyr Sage (Wind)", className: "theme-cat-wind", bg: "radial-gradient(circle at top left, #e6f2ec, #e9efe9 50%, #dae5dc)" },
        "Grid Storage": { id: "cat-storage", label: "Voltaic Indigo (Storage)", className: "theme-cat-storage", bg: "radial-gradient(circle at top right, #e5e9f5, #eceee9 52%, #dce1ee)" },
        "Hydrogen": { id: "cat-hydrogen", label: "Electrolysis Cyan (H₂)", className: "theme-cat-hydrogen", bg: "radial-gradient(circle at top left, #e1f4f7, #ebf1f0 52%, #d5ebee)" },
        "Policy & Economics": { id: "cat-policy", label: "Charter Crimson (Policy)", className: "theme-cat-policy", bg: "radial-gradient(circle at top right, #f5e6e2, #f4ece3 52%, #ead8d2)" },
        "Geothermal": { id: "cat-geo", label: "Magma Amber (Geothermal)", className: "theme-cat-geo", bg: "radial-gradient(circle at bottom right, #f7dfd1, #f3ebe2 50%, #ead6c7)" },
        "Hydro & Marine": { id: "cat-hydro", label: "Tidal Slate (Hydro)", className: "theme-cat-hydro", bg: "radial-gradient(circle at top left, #dbeaf0, #eaeff0 52%, #cfe1e8)" },
        "Nuclear & Fusion": { id: "cat-nuclear", label: "Tokamak Violet (Nuclear)", className: "theme-cat-nuclear", bg: "radial-gradient(circle at top right, #ebe5f5, #eeece8 52%, #dfd6ee)" },
        "Grid Physics": { id: "cat-physics", label: "Ohm's Bronze (Physics)", className: "theme-cat-physics", bg: "radial-gradient(circle at bottom left, #efe3cf, #f4efe6 52%, #e5d5bc)" }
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

    // --- Inject CSS for Atlas clouds, Badges, Toasts, Stylized Popups, Mastery Seal & Themes ---
    if (!document.getElementById("vv-atlas-badge-styles")) {
        const st = document.createElement("style");
        st.id = "vv-atlas-badge-styles";
        const catThemeCss = Object.values(CATEGORY_THEMES).map(t => `
            body.${t.className} { background: ${t.bg} fixed !important; }
        `).join("\n");
        st.textContent = `
            @keyframes vvCloudDrift { 0% { transform: translateX(0px); } 50% { transform: translateX(22px); } 100% { transform: translateX(0px); } }
            .vv-atlas-cloud { animation: vvCloudDrift 18s ease-in-out infinite; }
            .vv-atlas-cloud.slow { animation-duration: 26s; }
            body.no-motion .vv-atlas-cloud { animation: none !important; }

            /* Aesthetic Mastery Seal & Card Border */
            .vv-card.vv-mastered {
                border-color: #9C7A4C !important;
                box-shadow: 0 6px 22px rgba(156, 122, 76, 0.16), inset 0 0 0 1px rgba(156, 122, 76, 0.28);
            }
            .vv-mastery-seal {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 3px 10px 3px 6px;
                border-radius: 999px;
                background: linear-gradient(135deg, #233B2E 0%, #15251C 100%);
                color: #F4E9D2;
                border: 1px solid #C5A059;
                box-shadow: 0 2px 8px rgba(21, 37, 28, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.14);
                font-size: 0.7rem;
                font-weight: 700;
                letter-spacing: 0.05em;
                text-transform: uppercase;
                line-height: 1;
            }
            .vv-mastery-seal .vv-seal-crest {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 18px;
                height: 18px;
                border-radius: 50%;
                background: radial-gradient(circle at 30% 30%, #F0D9A8, #9C7A4C);
                color: #1A241E;
                font-size: 0.68rem;
                font-weight: 800;
            }
            .vv-mastery-seal .vv-seal-score {
                padding-left: 6px;
                margin-left: 1px;
                border-left: 1px solid rgba(197, 160, 89, 0.45);
                color: #E8CFA0;
                font-variant-numeric: tabular-nums;
            }

            .vv-badge-card { background: var(--vv-surface-soft); border: 1px solid var(--vv-border); border-radius: 10px; padding: 10px 6px; text-align: center; transition: transform .18s ease, opacity .18s ease, box-shadow .18s ease; height: 100%; }
            .vv-badge-card.locked { opacity: 0.42; filter: grayscale(0.85); }
            .vv-badge-card.unlocked { border-color: #9C7A4C; box-shadow: 0 2px 8px rgba(156,122,76,0.16); }
            .vv-badge-card.unlocked:hover { transform: translateY(-2px); }
            .vv-badge-card.sovereign.unlocked { border-color: #d4af37; background: linear-gradient(145deg, #1b221e, #2b2619); color: #f7e6b5; box-shadow: 0 4px 16px rgba(212,175,55,0.35); }
            .vv-badge-perk-tag { font-size: 0.56rem; display: inline-block; margin-top: 3px; padding: 1px 5px; border-radius: 6px; background: rgba(156,122,76,0.16); color: #6B4E23; font-weight: 600; }
            .vv-badge-card.sovereign .vv-badge-perk-tag { background: rgba(212,175,55,0.25); color: #f7d97a; }

            #vv-toast-container { position: fixed; bottom: 20px; right: 20px; z-index: 1095; display: flex; flex-direction: column; gap: 10px; max-width: min(360px, calc(100vw - 32px)); pointer-events: none; }
            .vv-ach-toast { pointer-events: auto; display: flex; align-items: center; gap: 12px; background: var(--vv-surface, #FAF8F3); color: var(--vv-ink, #1C2620); border: 1.5px solid #9C7A4C; border-left: 5px solid #853A2B; border-radius: 12px; padding: 12px 14px; box-shadow: 0 10px 28px rgba(28,38,32,0.22); transform: translateY(20px); opacity: 0; transition: transform .32s cubic-bezier(.22,1,.36,1), opacity .28s ease; }
            .vv-ach-toast.show { transform: translateY(0); opacity: 1; }
            .vv-ach-toast.sovereign { background: linear-gradient(135deg, #171d19, #2c2516); color: #f9ebc3; border-color: #d4af37; border-left-color: #d4af37; }
            @media (max-width: 576px) { #vv-toast-container { bottom: 14px; right: 14px; left: 14px; max-width: none; } }

            #vvDialogBackdrop { position: fixed; inset: 0; background: rgba(20, 26, 22, 0.56); backdrop-filter: blur(3px); z-index: 1100; display: none; align-items: center; justify-content: center; padding: 16px; }
            #vvDialogBackdrop.open { display: flex; }
            .vv-dialog-box { width: 100%; max-width: 420px; background: var(--vv-surface, #FAF8F3); color: var(--vv-ink, #1C2620); border: 1.5px solid #9C7A4C; border-radius: 14px; padding: 20px; box-shadow: 0 18px 42px rgba(0,0,0,0.28); font-family: inherit; }
            .vv-dialog-title { font-family: 'Cormorant Garamond', Georgia, serif; font-weight: 700; font-size: 1.25rem; margin-bottom: 6px; color: var(--vv-accent, #1D3A2D); }
            .vv-dialog-msg { font-size: 0.92rem; line-height: 1.45; margin-bottom: 14px; }

            ${catThemeCss}

            body.theme-sovereign {
                --vv-surface: #181e1b;
                --vv-surface-soft: #222925;
                --vv-border: #8e7232;
                --vv-ink: #f4ebd0;
                --vv-accent: #e0bf62;
                background: radial-gradient(circle at 20% 10%, #2a2415 0%, #141916 48%, #0e1210 100%) fixed !important;
                color: #f4ebd0 !important;
            }
            body.theme-sovereign .vv-card,
            body.theme-sovereign .modal-content {
                background: linear-gradient(155deg, rgba(34,41,37,0.96), rgba(22,26,23,0.98)) !important;
                border-color: rgba(212,175,55,0.48) !important;
                color: #f4ebd0 !important;
                box-shadow: 0 6px 24px rgba(0,0,0,0.35), inset 0 1px 0 rgba(212,175,55,0.2) !important;
            }
            body.theme-sovereign .vv-nav-btn {
                border-color: rgba(212,175,55,0.5) !important;
                color: #f4e2a8 !important;
            }
            body.theme-sovereign .vv-nav-btn.active,
            body.theme-sovereign .vv-nav-btn:hover {
                background: rgba(212,175,55,0.18) !important;
            }
            body.theme-sovereign .text-muted { color: #b8aa83 !important; }
            .vv-sovereign-crest { display: none; font-size: 0.78rem; padding: 2px 8px; border-radius: 999px; background: linear-gradient(135deg, #d4af37, #f5df8c); color: #1b170b; font-weight: 700; letter-spacing: 0.04em; margin-left: 6px; vertical-align: middle; }
            body.has-sovereign-perk .vv-sovereign-crest { display: inline-block; }
        `;
        document.head.appendChild(st);
    }

    function ensureToastContainer() {
        let c = document.getElementById("vv-toast-container");
        if (!c) {
            c = document.createElement("div");
            c.id = "vv-toast-container";
            document.body.appendChild(c);
        }
        return c;
    }

    async function showAchievementToast(badge) {
        const container = ensureToastContainer();
        const [tUnlockedHdr, tName, tPerk] = await Promise.all([
            tr("Achievement Unlocked!"),
            tr(badge.name),
            badge.perk ? tr(badge.perk) : Promise.resolve("")
        ]);
        const toast = document.createElement("div");
        toast.className = `vv-ach-toast${badge.isSovereign ? " sovereign" : ""}`;
        toast.innerHTML = `
            <div style="flex-shrink:0;">${badge.icon}</div>
            <div style="min-width:0;flex:1;">
                <div style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.06em;opacity:0.8;font-weight:700;">${tUnlockedHdr}</div>
                <div style="font-weight:700;font-size:0.95rem;line-height:1.2;">${tName}</div>
                ${tPerk ? `<div style="font-size:0.74rem;opacity:0.88;margin-top:2px;">✦ ${tPerk}</div>` : ""}
            </div>
            <button type="button" aria-label="Close" style="background:none;border:none;color:inherit;font-size:1.1rem;cursor:pointer;padding:0 4px;">×</button>
        `;
        toast.querySelector("button").onclick = () => {
            toast.classList.remove("show");
            setTimeout(() => toast.remove(), 300);
        };
        container.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add("show"));
        setTimeout(() => {
            if (toast.isConnected) {
                toast.classList.remove("show");
                setTimeout(() => toast.remove(), 300);
            }
        }, badge.isSovereign ? 7500 : 5000);
    }

    function ensureDialogDom() {
        let el = document.getElementById("vvDialogBackdrop");
        if (!el) {
            el = document.createElement("div");
            el.id = "vvDialogBackdrop";
            el.innerHTML = `
                <div class="vv-dialog-box" role="dialog" aria-modal="true">
                    <div class="vv-dialog-title" id="vvDlgTitle"></div>
                    <div class="vv-dialog-msg" id="vvDlgMsg"></div>
                    <input type="text" class="form-control form-control-sm mb-3 d-none" id="vvDlgInput">
                    <div class="d-flex justify-content-end gap-2">
                        <button type="button" class="vv-nav-btn py-1 px-3 d-none" id="vvDlgCancel"></button>
                        <button type="button" class="vv-nav-btn active py-1 px-3" id="vvDlgOk"></button>
                    </div>
                </div>
            `;
            document.body.appendChild(el);
        }
        return el;
    }

    async function vvDialog({ title = "Volt & Verse", message = "", mode = "alert", defaultValue = "", okText = "OK", cancelText = "Cancel" }) {
        const backdrop = ensureDialogDom();
        const [tTitle, tMsg, tOk, tCancel] = await Promise.all([
            tr(title), tr(message), tr(okText), tr(cancelText)
        ]);
        return new Promise((resolve) => {
            const titleEl = document.getElementById("vvDlgTitle");
            const msgEl = document.getElementById("vvDlgMsg");
            const inpEl = document.getElementById("vvDlgInput");
            const okBtn = document.getElementById("vvDlgOk");
            const cancelBtn = document.getElementById("vvDlgCancel");

            titleEl.textContent = tTitle;
            msgEl.textContent = tMsg;
            okBtn.textContent = tOk;
            cancelBtn.textContent = tCancel;

            inpEl.classList.toggle("d-none", mode !== "prompt");
            cancelBtn.classList.toggle("d-none", mode === "alert");
            if (mode === "prompt") inpEl.value = defaultValue;

            backdrop.classList.add("open");
            if (mode === "prompt") setTimeout(() => inpEl.focus(), 50);

            const cleanup = (val) => {
                backdrop.classList.remove("open");
                okBtn.onclick = null;
                cancelBtn.onclick = null;
                inpEl.onkeydown = null;
                resolve(val);
            };
            okBtn.onclick = () => cleanup(mode === "prompt" ? inpEl.value.trim() : true);
            cancelBtn.onclick = () => cleanup(mode === "prompt" ? null : false);
            inpEl.onkeydown = (e) => { if (e.key === "Enter") cleanup(inpEl.value.trim()); if (e.key === "Escape") cleanup(null); };
        });
    }

    // --- Atlas Map Enhancer ---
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

        const bayGroup = make("g", { opacity: "0.75" });
        make("path", { d: "M 330 690 C 260 720, 260 800, 340 835 C 395 855, 455 835, 470 790", fill: "rgba(116,162,175,0.22)", stroke: "#3b5b63", "stroke-width": "2.4" }, bayGroup);
        make("path", { d: "M 340 715 C 292 738, 292 786, 350 812", fill: "none", stroke: "#4a6f78", "stroke-width": "1.2", "stroke-dasharray": "8 6" }, bayGroup);
        make("path", { d: "M 358 738 C 325 752, 325 776, 365 792", fill: "none", stroke: "#4a6f78", "stroke-width": "1.1", "stroke-dasharray": "5 5" }, bayGroup);
        make("path", { d: "M 455 790 L 420 778 M 428 776 L 424 786 M 440 780 L 436 790", stroke: "#4a3b2a", "stroke-width": "2" }, bayGroup);

        const guildGroup = make("g", { transform: "translate(780, 560)", opacity: "0.9" });
        make("rect", { x: "-26", y: "-14", width: "52", height: "28", fill: "#e9dec6", stroke: "#3a2e20", "stroke-width": "1.8" }, guildGroup);
        make("polygon", { points: "-30,-14 0,-34 30,-14", fill: "#853A2B", stroke: "#3a2e20", "stroke-width": "1.8" }, guildGroup);
        make("path", { d: "M -14 14 L -14 -2 M 0 14 L 0 -2 M 14 14 L 14 -2", stroke: "#3a2e20", "stroke-width": "1.5" }, guildGroup);
        make("rect", { x: "-46", y: "-4", width: "20", height: "18", fill: "#efe6d2", stroke: "#3a2e20", "stroke-width": "1.4" }, guildGroup);
        make("polygon", { points: "-48,-4 -36,-14 -24,-4", fill: "#6b4e23", stroke: "#3a2e20", "stroke-width": "1.4" }, guildGroup);
        make("path", { d: "M 28 14 L 28 -28 L 42 -22 L 28 -16", fill: "#9C7A4C", stroke: "#3a2e20", "stroke-width": "1.4" }, guildGroup);

        const nucGroup = make("g", { transform: "translate(1160, 310)", opacity: "0.92" });
        make("path", { d: "M -42 18 Q -30 -8 -36 -30 L -16 -30 Q -22 -8 -10 18 Z", fill: "#dcd4c3", stroke: "#2c312e", "stroke-width": "1.8" }, nucGroup);
        make("path", { d: "M 10 18 Q 22 -8 16 -30 L 36 -30 Q 30 -8 42 18 Z", fill: "#dcd4c3", stroke: "#2c312e", "stroke-width": "1.8" }, nucGroup);
        make("path", { d: "M -12 18 A 14 14 0 0 1 12 18 Z", fill: "#c8bfa9", stroke: "#2c312e", "stroke-width": "1.8" }, nucGroup);
        make("path", { d: "M -26 -35 C -30 -44, -20 -48, -24 -56", fill: "none", stroke: "#7a857e", "stroke-width": "1.6", opacity: "0.7" }, nucGroup);
        make("path", { d: "M 26 -35 C 22 -44, 32 -48, 28 -56", fill: "none", stroke: "#7a857e", "stroke-width": "1.6", opacity: "0.7" }, nucGroup);

        const drawDeciduous = (x, y, s = 1, parent) => {
            make("circle", { cx: x, cy: y - 4 * s, r: 8 * s, fill: "#6e8762", stroke: "#2f3d28", "stroke-width": "1.2" }, parent);
            make("line", { x1: x, y1: y + 3 * s, x2: x, y2: y + 9 * s, stroke: "#3e2f1e", "stroke-width": "1.6" }, parent);
        };
        const drawPine = (x, y, s = 1, parent) => {
            make("polygon", { points: `${x},${y - 16 * s} ${x - 8 * s},${y + 4 * s} ${x + 8 * s},${y + 4 * s}`, fill: "#466348", stroke: "#233324", "stroke-width": "1.1" }, parent);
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

    // --- Conceptual Physics / Chemistry Bank for Questions E & F (Q5 & Q6) ---
    const CONCEPTUAL_BANK = {
        "Solar": {
            e: {
                prompt: "What physical mechanism allows a silicon solar cell to create voltage without moving parts?",
                choices: [
                    "Photons excite electrons across the bandgap, and the p–n junction electric field separates the charges",
                    "Sunlight heats water inside the wafer to spin microscopic turbines",
                    "Magnetic fields from sunlight induce alternating current directly in glass",
                    "Nuclear fission splits silicon atoms to release heat"
                ],
                answer: 0,
                explain: "Incoming photons with energy $E \\ge E_g$ create electron–hole pairs; the built-in field at the p–n junction separates them to drive current."
            },
            f: {
                prompt: "Why does a solar panel's open-circuit voltage drop slightly on a very hot summer afternoon?",
                choices: [
                    "Higher temperature shrinks the semiconductor bandgap and increases reverse saturation current",
                    "Photons lose half their energy traveling through warm air",
                    "The glass turns opaque above 30°C",
                    "Aluminum frames absorb all electrons when heated"
                ],
                answer: 0,
                explain: "Thermal agitation boosts carrier recombination (higher $I_0$), lowering $V_{oc}$ even if irradiance stays constant."
            }
        },
        "Wind": {
            e: {
                prompt: "Why can no wind turbine ever capture 100% of the wind's kinetic energy (the Betz limit)?",
                choices: [
                    "Air must keep moving behind the blades to leave space for incoming wind",
                    "Air friction always melts the blade tips above 50% efficiency",
                    "Gravity cancels out half of horizontal wind flow",
                    "Magnets in the generator repel wind molecules"
                ],
                answer: 0,
                explain: "Stopping air completely stalls flow through the rotor disk, capping ideal extraction at $16/27 \\approx 59.3\\%$."
            },
            f: {
                prompt: "If wind speed doubles, how does the theoretical power available to a turbine change?",
                choices: [
                    "It increases by a factor of 8 ($P \\propto v^3$)",
                    "It doubles ($P \\propto v$)",
                    "It quadruples ($P \\propto v^2$)",
                    "It stays the same because blade area is fixed"
                ],
                answer: 0,
                explain: "Kinetic energy scales with $v^2$ and mass flow rate scales with $v$, so available power scales with $v^3$."
            }
        },
        "Grid Storage": {
            e: {
                prompt: "During charging in a lithium-ion battery, what happens chemically to the lithium ions?",
                choices: [
                    "They de-intercalate from the cathode and migrate through the electrolyte into the anode",
                    "They evaporate into hydrogen gas and vent out",
                    "They fuse with carbon to form permanent diamond crystals",
                    "They flow through the external wire alongside electrons"
                ],
                answer: 0,
                explain: "Ions move internally through the electrolyte while electrons travel externally through the charger circuit."
            },
            f: {
                prompt: "Why does fast-charging at freezing temperatures risk damaging lithium-ion cells?",
                choices: [
                    "Slower ion diffusion causes metallic lithium plating on the anode surface",
                    "The electrolyte boils below 0°C",
                    "Copper foils turn into insulators in the cold",
                    "Electrons stop moving inside metallic wires"
                ],
                answer: 0,
                explain: "Plated lithium reduces usable capacity and can grow dendrites that pierce the separator."
            }
        },
        "Hydrogen": {
            e: {
                prompt: "In water electrolysis, which reaction happens at the cathode (negative electrode)?",
                choices: [
                    "Reduction of water/protons to produce hydrogen gas ($H_2$)",
                    "Oxidation of water to release nitrogen gas ($N_2$)",
                    "Combustion of oxygen to form liquid methane",
                    "Splitting of water nuclei into helium"
                ],
                answer: 0,
                explain: "Electrons supplied at the cathode reduce $H^+$ ions (or $H_2O$) to $H_2$, while $O_2$ evolves at the anode."
            },
            f: {
                prompt: "What is the main thermodynamic reason green hydrogen has lower round-trip efficiency than batteries?",
                choices: [
                    "Every conversion step (electrolysis, compression, fuel cell) incurs irreversible energy losses as heat",
                    "Hydrogen molecules lose mass over time",
                    "Water molecules are heavier than electrons",
                    "Fuel cells violate conservation of energy"
                ],
                answer: 0,
                explain: "Multiplying efficiencies across electrolysis, compression/storage, and fuel cell yields roughly 30–35% round-trip."
            }
        },
        "Nuclear & Fusion": {
            e: {
                prompt: "Where does the energy released in both nuclear fission and fusion ultimately come from?",
                choices: [
                    "A tiny mass defect converted to energy according to $E = mc^2$",
                    "Breaking covalent chemical bonds between outer electrons",
                    "Friction between spinning protons and neutrons",
                    "Burning leftover uranium atoms in oxygen"
                ],
                answer: 0,
                explain: "Products have slightly less total mass than reactants; the difference becomes kinetic energy of particles."
            },
            f: {
                prompt: "Why does nuclear fusion require temperatures far hotter than the core of the Sun in terrestrial reactors?",
                choices: [
                    "To give positively charged nuclei enough kinetic energy to overcome electrostatic (Coulomb) repulsion",
                    "To melt magnetic containment coils into plasma",
                    "To boil heavy water into steam before reacting",
                    "To strip neutrons off helium atoms"
                ],
                answer: 0,
                explain: "Without solar gravitational pressure, reactors need higher thermal speeds so nuclei reach strong-force range."
            }
        },
        "Geothermal": {
            e: {
                prompt: "What drives the steady heat flux inside Earth's crust that geothermal plants tap into?",
                choices: [
                    "Primordial heat from Earth's formation and ongoing radioactive decay of isotopes like U, Th, and K",
                    "Daily sunlight absorbed by topsoil and oceans",
                    "Chemical combustion of underground coal seams",
                    "Tidal friction from the atmosphere alone"
                ],
                answer: 0,
                explain: "Both residual accretion heat and radiogenic decay sustain deep crustal temperature gradients."
            },
            f: {
                prompt: "Why do binary-cycle geothermal plants use a secondary working fluid instead of steam directly?",
                choices: [
                    "The secondary fluid has a lower boiling point, allowing power generation from cooler reservoirs",
                    "Water cannot transfer heat through metal pipes",
                    "Secondary fluids eliminate the need for a condenser",
                    "They increase the temperature of the underground rock"
                ],
                answer: 0,
                explain: "Organic Rankine cycle fluids vaporize at lower temperatures than water, unlocking moderate-temperature fields."
            }
        },
        "Hydro & Marine": {
            e: {
                prompt: "In a hydroelectric dam, what is the primary energy conversion sequence?",
                choices: [
                    "Gravitational potential energy → kinetic energy of flowing water → mechanical rotation → electrical energy",
                    "Thermal energy → chemical energy → electrical energy",
                    "Magnetic energy → gravitational potential energy → sound",
                    "Radiant energy → nuclear binding energy → electricity"
                ],
                answer: 0,
                explain: "Available power scales directly with hydraulic head ($H$) and flow rate ($Q$): $P = \\eta \\rho g Q H$."
            },
            f: {
                prompt: "Why does pumped-hydro storage remain the largest form of grid-scale energy storage worldwide?",
                choices: [
                    "High round-trip efficiency (~70–80%), very long lifespan, and massive energy capacity",
                    "Water has zero density and flows uphill naturally",
                    "It requires no land or elevation difference",
                    "It converts salt directly into lithium"
                ],
                answer: 0,
                explain: "Moving bulk water between two elevations avoids chemical degradation over decades of cycling."
            }
        },
        "Grid Physics": {
            e: {
                prompt: "In an AC power grid, what physically happens if electricity demand suddenly exceeds generation?",
                choices: [
                    "Grid frequency drops below nominal (50/60 Hz) as generators slow down under load",
                    "Grid frequency doubles instantly",
                    "All transmission lines reverse their magnetic polarity permanently",
                    "Voltage automatically jumps to infinity"
                ],
                answer: 0,
                explain: "Spinning generators trade rotational kinetic energy to supply the deficit, causing frequency to fall."
            },
            f: {
                prompt: "Why do long-distance transmission lines operate at very high voltages?",
                choices: [
                    "To minimize current for the same power, sharply reducing $I^2 R$ resistive heat losses",
                    "To make electrons travel faster than the speed of light",
                    "To eliminate the need for transformers",
                    "To prevent lightning from striking towers"
                ],
                answer: 0,
                explain: "Because $P = VI$, stepping voltage up by $10\\times$ cuts current by $10\\times$ and line losses by $100\\times$."
            }
        },
        "Policy & Economics": {
            e: {
                prompt: "What does the Levelized Cost of Energy (LCOE) represent conceptually?",
                choices: [
                    "Total lifetime costs divided by total lifetime electricity generated, allowing apples-to-apples comparisons",
                    "The peak spot price of electricity during a heatwave",
                    "Only the upfront hardware cost of a power plant",
                    "The government tax rate applied to fossil fuels"
                ],
                answer: 0,
                explain: "LCOE amortizes capital, fuel, and O&M costs across every megawatt-hour produced over a plant's life."
            },
            f: {
                prompt: "Why is the 'duck curve' a challenge for grids with high solar penetration?",
                choices: [
                    "Net demand plunges at midday and ramps steeply upward at sunset as solar output drops",
                    "Solar panels only generate power at midnight",
                    "Wind speeds always drop to zero at noon",
                    "Electricity cannot be stored in any form"
                ],
                answer: 0,
                explain: "Fast-ramping generation or storage is required during the steep evening ramp once solar drops off."
            }
        }
    };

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

    // --- Unique Question C per card (never repeats per category) ---
    function buildUniqueQuestionC(term, isPro) {
        const key = term.term;
        const rawDef = (isPro ? term.professionalDefinition : term.highSchoolDefinition) || "";
        const firstSentence = rawDef.split(/(?<=[.!?])\s+/)[0] || `It governs how energy is harnessed, converted, or stabilized in ${term.category}.`;
        const prompt = `C. Core Principle (${key}): Which statement best captures the defining concept of "${key}"?`;
        const options = [
            { label: firstSentence, correct: true },
            { label: `It deliberately stops any energy transformation inside ${term.category} systems.`, correct: false },
            { label: `It replaces conservation of energy with infinite self-sustaining output.`, correct: false },
            { label: `It functions only in the complete absence of physical inputs, gradients, or fields.`, correct: false }
        ].sort(() => Math.random() - 0.5);
        return { prompt, options, correctText: firstSentence };
    }

    function buildScenariosForCard(term, isPro) {
        const cat = term.category;
        const t = term.term;
        if (isPro) {
            return [
                { id: "grid", label: "Utility / Grid Scale", detail: `At utility scale, ${t} is governed by capacity factor, interconnection queue limits, and grid-code compliance across ${cat} portfolios. Operators monitor real-time ramp rates and degradation curves to protect dispatchability.` },
                { id: "micro", label: "Distributed / Microgrid", detail: `In localized microgrids, ${t} prioritizes modularity, voltage/frequency ride-through, and load-following agility. Capital cost per kW is balanced against resilience and avoided peak-demand charges.` },
                { id: "fault", label: "Fault / Extreme Condition", detail: `Under abnormal thermal, aerodynamic, or grid-fault events, ${t} relies on protective derating, islanding logic, or redundancy to prevent cascading trip-offs inside ${cat} infrastructure.` }
            ];
        }
        return [
            { id: "grid", label: "Big Power Grid", detail: `In large power grids, ${t} helps supply clean electricity to entire cities while keeping ${cat} power steady and dependable.` },
            { id: "micro", label: "Homes & Schools", detail: `On a smaller scale, ${t} supports local buildings and communities by turning natural energy into safe, everyday power with less waste.` },
            { id: "fault", label: "Storms & Peak Use", detail: `When weather shifts or everyone turns on appliances at once, ${t} works with safety controls so ${cat} systems stay reliable.` }
        ];
    }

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
        const quizzes = getQuizHistory();
        const finishedNames = Object.keys(mastery).filter(k => mastery[k]?.finished);
        const finishedCount = finishedNames.length;
        const perfectCount = Object.values(mastery).filter(m => m && m.score === m.total && m.total >= 6).length;
        const maxPerfectQ = quizzes.reduce((mx, q) => (q && q.total > 0 && q.score === q.total) ? Math.max(mx, q.total) : mx, 0);
        const perks = loadGlobalPerks();
        const catalog = fullCatalogTerms.length ? fullCatalogTerms : allTerms;

        let completedCats = 0;
        const catBadges = [];
        Object.entries(CATEGORY_BADGES).forEach(([cat, meta]) => {
            const catTerms = catalog.filter(t => t.category === cat);
            const doneInCat = catTerms.filter(t => mastery[t.term]?.finished).length;
            const unlocked = catTerms.length > 0 && doneInCat >= catTerms.length;
            if (unlocked) {
                completedCats++;
                const themeMeta = CATEGORY_THEMES[cat];
                if (themeMeta && !perks.unlockedThemes.includes(themeMeta.id)) {
                    perks.unlockedThemes.push(themeMeta.id);
                }
            }
            const themeMeta = CATEGORY_THEMES[cat];
            catBadges.push({
                id: `cat_${cat}`,
                name: meta.name,
                desc: `Complete ${cat} (${doneInCat}/${catTerms.length || "?"})`,
                perk: themeMeta ? `Theme: ${themeMeta.label}` : "",
                unlocked,
                icon: meta.icon
            });
        });

        const totalTarget = Math.max(365, catalog.length || 365);
        const halfCatsUnlocked = completedCats >= 5 || perks.halfCatsUnlocked;
        const all365Unlocked = finishedCount >= totalTarget || perks.all365Unlocked;
        const effectiveMaxPerfect = Math.max(maxPerfectQ, perks.maxPerfectChallenge || 0);
        const sovereignUnlocked = (all365Unlocked && effectiveMaxPerfect >= totalTarget) || perks.sovereignUnlocked;

        if (halfCatsUnlocked) perks.halfCatsUnlocked = true;
        if (all365Unlocked) perks.all365Unlocked = true;
        if (effectiveMaxPerfect > (perks.maxPerfectChallenge || 0)) perks.maxPerfectChallenge = effectiveMaxPerfect;
        if (sovereignUnlocked) perks.sovereignUnlocked = true;
        saveGlobalPerks(perks);

        const badges = [
            { id: "spark", name: "First Spark", desc: "Finish 1 folio", unlocked: finishedCount >= 1, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><polygon points="24,4 30,18 44,24 30,30 24,44 18,30 4,24 18,18" fill="#d9a441" stroke="#4a3515" stroke-width="1.8"/></svg>` },
            { id: "apprentice", name: "Apprentice", desc: "Finish 5 folios", unlocked: finishedCount >= 5, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="16" fill="#6b9484" stroke="#1D3A2D" stroke-width="2"/><text x="24" y="29" text-anchor="middle" font-size="14" font-weight="bold" fill="#fff">V</text></svg>` },
            { id: "journeyman", name: "Journeyman", desc: "Finish 15 folios", unlocked: finishedCount >= 15, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="16" fill="#853A2B" stroke="#3a1710" stroke-width="2"/><text x="24" y="29" text-anchor="middle" font-size="13" font-weight="bold" fill="#f4e6c9">XV</text></svg>` },
            { id: "perfectionist", name: "Perfectionist", desc: "Score 6/6 on 3 folios", unlocked: perfectCount >= 3, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><path d="M24 6l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#c9963b" stroke="#4a3515" stroke-width="1.8"/></svg>` },
            { id: "polyglot", name: "Polyglot Scholar", desc: "Study in another language", unlocked: currentLang !== "en" && finishedCount >= 1, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="16" fill="#dce7ec" stroke="#284d57" stroke-width="2"/><path d="M8 24h32M24 8c6 6 6 26 0 32M24 8c-6 6-6 26 0 32" fill="none" stroke="#284d57" stroke-width="1.6"/></svg>` },
            { id: "half_cats", name: "Polymath of Halls", desc: `Complete 5 of 9 Halls (${completedCats}/5)`, perk: "Cross-History Perk", unlocked: halfCatsUnlocked, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><polygon points="24,4 42,14 42,34 24,44 6,34 6,14" fill="#9C7A4C" stroke="#3a2e20" stroke-width="2"/><text x="24" y="29" text-anchor="middle" font-size="13" font-weight="bold" fill="#fff">5/9</text></svg>` },
            { id: "chal_5", name: "Sharp Mind", desc: "100% on a 5+ Q Challenge", unlocked: effectiveMaxPerfect >= 5, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="16" fill="#4f7c6b" stroke="#1D3A2D" stroke-width="2"/><text x="24" y="29" text-anchor="middle" font-size="13" font-weight="bold" fill="#fff">5✓</text></svg>` },
            { id: "chal_25", name: "Challenge Veteran", desc: "100% on a 25+ Q Challenge", unlocked: effectiveMaxPerfect >= 25, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="16" fill="#7a4f2d" stroke="#3a2110" stroke-width="2"/><text x="24" y="29" text-anchor="middle" font-size="12" font-weight="bold" fill="#fff">25✓</text></svg>` },
            { id: "chal_183", name: "Half-Lexicon Master", desc: "100% on a 183+ Q Challenge", unlocked: effectiveMaxPerfect >= 183, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="16" fill="#4f3d6e" stroke="#231936" stroke-width="2"/><text x="24" y="29" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff">183✓</text></svg>` },
            { id: "chal_365", name: "Challenge Legend", desc: `100% on ${totalTarget} Q Challenge`, unlocked: effectiveMaxPerfect >= totalTarget, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="17" fill="#853A2B" stroke="#d4af37" stroke-width="2.4"/><text x="24" y="29" text-anchor="middle" font-size="11" font-weight="bold" fill="#f7e6b5">365✓</text></svg>` },
            { id: "all_365", name: "Grandmaster of the Grid", desc: `Finish all folios (${finishedCount}/${totalTarget})`, perk: "Cross-History Status", unlocked: all365Unlocked, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="17" fill="#1D3A2D" stroke="#d4af37" stroke-width="2.4"/><text x="24" y="29" text-anchor="middle" font-size="12" font-weight="bold" fill="#f7e6b5">365</text></svg>` },
            { id: "sovereign_365", name: "Sovereign of Volt & Verse", desc: "365 cards + 365/365 Challenge", perk: "Obsidian Gold Theme & Crest", isSovereign: true, unlocked: sovereignUnlocked, icon: `<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="19" fill="#171d19" stroke="#d4af37" stroke-width="2.6"/><polygon points="24,8 29,19 41,20 32,28 35,40 24,33 13,40 16,28 7,20 19,19" fill="#d4af37"/></svg>` },
            ...catBadges
        ];

        const seen = loadSeenBadges();
        let changed = false;
        badges.forEach(b => {
            if (b.unlocked && !seen.includes(b.id)) {
                seen.push(b.id);
                changed = true;
                showAchievementToast(b);
            }
        });
        if (changed) {
            saveSeenBadges(seen);
            syncUnlockedThemeOptions();
        }
        return badges;
    }

    function syncUnlockedThemeOptions() {
        const perks = loadGlobalPerks();
        document.body.classList.toggle("has-sovereign-perk", Boolean(perks.sovereignUnlocked));

        const sel = document.getElementById("setTheme");
        if (!sel) return;

        Object.values(CATEGORY_THEMES).forEach(t => {
            const exists = sel.querySelector(`option[value="${t.id}"]`);
            if (perks.unlockedThemes.includes(t.id) && !exists) {
                const opt = document.createElement("option");
                opt.value = t.id;
                opt.textContent = `✦ ${t.label}`;
                opt.dataset.origText = opt.textContent;
                sel.appendChild(opt);
            }
        });

        if (perks.sovereignUnlocked && !sel.querySelector('option[value="sovereign"]')) {
            const opt = document.createElement("option");
            opt.value = "sovereign";
            opt.textContent = "👑 Sovereign Obsidian & Gold";
            opt.dataset.origText = opt.textContent;
            sel.appendChild(opt);
        }
    }

    // --- Multi-Profile History Store ---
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
        computeEarnedBadges();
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
        computeEarnedBadges();
    };

    const STATUS_LABELS = {
        en: { all: "All", unread: "Unread", read: "Read", finished: "Mastered" },
        id: { all: "Semua", unread: "Belum Dibaca", read: "Dibaca", finished: "Dikuasai" },
        "zh-CN": { all: "全部", unread: "未读", read: "已读", finished: "已精通" },
        "zh-TW": { all: "全部", unread: "未讀", read: "已讀", finished: "已精通" },
        de: { all: "Alle", unread: "Ungelesen", read: "Gelesen", finished: "Gemeistert" },
        fr: { all: "Tous", unread: "Non lu", read: "Lu", finished: "Maîtrisé" },
        es: { all: "Todos", unread: "Sin leer", read: "Leído", finished: "Dominado" },
        pt: { all: "Todos", unread: "Não lido", read: "Lido", finished: "Dominado" }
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
    bar.className = "d-flex flex-wrap align-items-center gap-2";
    bar.innerHTML = ["all", "unread", "read", "finished"].map(k =>
        `<button type="button" class="vv-nav-btn py-1 px-2 small vv-prog-filter${k === "all" ? " active" : ""}" data-prog="${k}">${getStatusLabel(k)}</button>`
    ).join("");

    // On desktop/laptop, place inline beside "Recommended Folios" heading if possible
    const headerRow = anchor.querySelector(":scope > .d-flex");
    if (headerRow) {
        headerRow.classList.add("vv-recs-header-row");
        const hint = document.getElementById("recsProfileHint");
        if (hint && hint.parentElement === headerRow) {
            headerRow.insertBefore(bar, hint);
        } else {
            headerRow.appendChild(bar);
        }
    } else {
        bar.classList.add("mb-3");
        anchor.insertBefore(bar, recommendationsGrid);
    }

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
                c.classList.toggle("vv-mastered", getCardStatus(term.term) === "finished");
                c.innerHTML = cardHtml(term, c.id === "dailyTopicCard");
            } catch { }
        });
        translateCardElements(document);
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

    // --- Live Translation with localStorage Cache ---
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

    function tagExtraTranslatableNodes() {
        const candidates = [
            "Est. 2026 · Library of Sustainable Energy",
            "The Illuminated Sustainable Energy Lexicon",
            "Active History Profile (switches recommendations & quizzes):",
            "Crafted by Baja",
            "+ New"
        ];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
        while (walker.nextNode()) {
            const el = walker.currentNode;
            if (["SCRIPT", "STYLE", "OPTION", "INPUT", "TEXTAREA"].includes(el.tagName)) continue;
            if (el.children.length > 0) continue;
            const txt = (el.textContent || "").trim();
            if (!txt) continue;
            if (candidates.some(c => txt.toLowerCase() === c.toLowerCase()) || /crafted by baja/i.test(txt)) {
                if (!el.hasAttribute("data-i18n")) {
                    el.setAttribute("data-i18n", "");
                    el.dataset.origText = txt;
                }
            }
        }
        const npBtn = document.getElementById("newProfileBtn");
        if (npBtn && !npBtn.dataset.origText) {
            npBtn.setAttribute("data-i18n", "");
            npBtn.dataset.origText = npBtn.textContent.trim();
        }
    }
    tagExtraTranslatableNodes();

    document.querySelectorAll("[data-i18n]").forEach(el => {
        if (!el.dataset.origText) el.dataset.origText = el.textContent.trim();
    });
    if (searchInput) searchInput.dataset.origPlaceholder = searchInput.placeholder;

    async function translateAllUI() {
        const nodes = Array.from(document.querySelectorAll("[data-i18n]"));
        if (currentLang === "en") {
            nodes.forEach(el => { if (el.dataset.origText) el.textContent = el.dataset.origText; });
            if (searchInput) searchInput.placeholder = searchInput.dataset.origPlaceholder;
        } else {
            if (searchInput) searchInput.placeholder = await translateText(searchInput.dataset.origPlaceholder, currentLang, "en");
            await Promise.all(nodes.map(async el => {
                if (el.dataset.origText) el.textContent = await translateText(el.dataset.origText, currentLang, "en");
            }));
        }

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
            const catEl = card.querySelector(".vv-cat-pill");
            const statusEl = card.querySelector(".vv-status-badge");
            const sealLabelEl = card.querySelector(".vv-seal-label");

            if (badgeEl) badgeEl.textContent = getTierLabel(getTier(term));
            if (statusEl && statusEl.dataset.status === "read") {
                statusEl.textContent = `✓ ${getStatusLabel("read")}`;
            }
            if (sealLabelEl) {
                sealLabelEl.textContent = getStatusLabel("finished");
            }

            if (currentLang === "en") {
                if (titleEl) titleEl.innerHTML = formatMathText(term.term);
                if (bodyEl) bodyEl.innerHTML = formatMathText(rawBody);
                if (catEl) catEl.textContent = term.category;
                return;
            }
            const [tTitle, tBody, tCat] = await Promise.all([
                translateText(term.term, currentLang, "en"),
                translateText(rawBody, currentLang, "en"),
                translateText(term.category, currentLang, "en")
            ]);
            if (titleEl) titleEl.innerHTML = formatMathText(tTitle);
            if (bodyEl) bodyEl.innerHTML = formatMathText(tBody);
            if (catEl) catEl.textContent = tCat;
        }));
    }

    on("vv-lang", "change", async (e) => {
        currentLang = e.target.value;
        localStorage.setItem(LANG_KEY, currentLang);
        await translateAllUI();
        await translateCardElements(document);
        if (currentTerm && document.getElementById("termModal")?.classList.contains("show")) openTerm(currentTerm);
        if (document.getElementById("flashcardModal")?.classList.contains("show")) renderFc();
        if (document.getElementById("historyModal")?.classList.contains("show")) renderHistoryModal();
    });

    // --- Settings ---
    let settings = { fontSize: 17, lineHeight: 1.55, theme: "vellum", quizSeconds: 90, particles: true, motion: true, ornaments: true, highContrast: false, cleanFont: false };
    try { settings = { ...settings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") }; } catch { }

    function applySettings() {
        syncUnlockedThemeOptions();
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

        const allCatClasses = Object.values(CATEGORY_THEMES).map(t => t.className);
        document.body.classList.remove("theme-linen", "theme-archive", "theme-sovereign", "no-motion", "no-ornaments", "high-contrast", "clean-font", ...allCatClasses);
        if (settings.theme === "linen") document.body.classList.add("theme-linen");
        if (settings.theme === "archive") document.body.classList.add("theme-archive");
        if (settings.theme === "sovereign" && loadGlobalPerks().sovereignUnlocked) document.body.classList.add("theme-sovereign");
        const matchedCat = Object.values(CATEGORY_THEMES).find(t => t.id === settings.theme);
        if (matchedCat && loadGlobalPerks().unlockedThemes.includes(matchedCat.id)) {
            document.body.classList.add(matchedCat.className);
        }

        if (!settings.motion) document.body.classList.add("no-motion");
        if (!settings.ornaments) document.body.classList.add("no-ornaments");
        if (settings.highContrast) document.body.classList.add("high-contrast");
        if (settings.cleanFont) document.body.classList.add("clean-font");
        const pCanvas = document.getElementById("vv-particles");
        if (pCanvas) pCanvas.style.display = settings.particles ? "block" : "none";
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    }
    applySettings();

    on("vv-open-settings", "click", () => { syncUnlockedThemeOptions(); settingsModal.show(); });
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

    // --- Floating Da Vinci Mechanical Canvas ---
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
            const isDark = document.body.classList.contains("theme-archive") || document.body.classList.contains("theme-sovereign");
            return isDark ? `rgba(212, 175, 55, ${a})` : `rgba(46, 39, 29, ${a})`;
        };
        const sageInk = (a) => {
            const isDark = document.body.classList.contains("theme-archive") || document.body.classList.contains("theme-sovereign");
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

    // --- Atlas Drag + Wheel Zoom + Pinch-to-Zoom ---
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
            if (hdr) hdr.textContent = `${pin.dataset.atlasHall} (${data.length} folios)`;
            const grid = document.getElementById("atlasResultsGrid");
            if (grid) { renderGrid(grid, data, true, true); await translateCardElements(grid); }
        });
    });

    // --- History Modal & Profile Switching ---
    async function renderHistoryModal() {
        const profiles = loadProfiles();
        const activeId = getActiveProfileId();
        const selectEl = document.getElementById("historyProfileSelect");
        const [tFoliosWord, tQuizzesWord, tNewBtnTxt] = await Promise.all([
            tr("folios"), tr("quizzes"), tr("+ New")
        ]);
        const newBtn = document.getElementById("newProfileBtn");
        if (newBtn) newBtn.textContent = tNewBtnTxt;

        if (selectEl) {
            const optHtmls = await Promise.all(profiles.map(async p => {
                const tName = await tr(p.name);
                return `<option value="${p.id}"${p.id === activeId ? " selected" : ""}>${tName} (${(p.history || []).length} ${tFoliosWord}, ${(p.quizzes || []).length} ${tQuizzesWord})</option>`;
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
                tDesc: await tr(b.desc),
                tPerk: b.perk ? await tr(b.perk) : ""
            })))
        ]);

        const badgeGridHtml = `<div class="mb-3">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="fw-bold mb-0">🏅 ${tBadgesTitle}</h6>
                <span class="small text-muted">${unlockedCount}/${badges.length} ${tUnlockedLbl}</span>
            </div>
            <div class="row g-2">
                ${tBadgesTranslated.map(b => `<div class="col-6 col-sm-4 col-md-3 col-lg-2">
                    <div class="vv-badge-card ${b.unlocked ? "unlocked" : "locked"}${b.isSovereign ? " sovereign" : ""}" title="${b.tDesc}">
                        <div class="mb-1">${b.icon}</div>
                        <div class="fw-bold" style="font-size:0.68rem;line-height:1.15;">${b.tName}</div>
                        <div class="text-muted" style="font-size:0.58rem;margin-top:2px;">${b.tDesc}</div>
                        ${b.tPerk ? `<div class="vv-badge-perk-tag">✦ ${b.tPerk}</div>` : ""}
                    </div>
                </div>`).join("")}
            </div>
        </div><hr>`;

        const readingHtml = list.length
            ? (await Promise.all(list.map(async (h, i) => {
                const m = getCardMastery(h.query);
                const mBadge = m ? `<span class="badge ms-1" style="background:rgba(29,58,45,0.12);color:#1D3A2D;border:1px solid rgba(29,58,45,0.3);font-size:0.7rem;">${m.score}/${m.total}</span>` : "";
                const [tQuery, tCat] = await Promise.all([tr(h.query), tr(h.category)]);
                return `<div class="d-flex justify-content-between align-items-center p-2 mb-2 rounded" style="background:var(--vv-surface-soft);border:1px solid var(--vv-border);">
                <div><strong>${formatMathText(tQuery)}</strong>${mBadge}<div class="small text-muted">${tCat} · ${new Date(h.timestamp).toLocaleString()}</div></div>
                <div class="d-flex gap-1">
                    <button class="vv-nav-btn py-1 px-2" onclick="document.getElementById('searchInput').value='${h.query.replace(/'/g, "\\'")}';document.getElementById('searchBtn').click();bootstrap.Modal.getInstance(document.getElementById('historyModal'))?.hide();">${tOpenLbl}</button>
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
                    ${tItems.map((it, k) => `<div class="border-top pt-1 mt-1"><strong>Q${k + 1} (${it.correct ? "✓" : "✗"}):</strong> ${formatMathText(it.tPrompt)} <span class="text-muted">— ${tYoursLbl}: ${it.tChosen} · ${tKeyLbl}: ${it.tAnswer}</span></div>`).join("")}
                </div>
              </div>`;
            }))).join("")
            : `<p class="text-muted small py-2 mb-0">${tNoChal}</p>`;

        container.innerHTML = `${badgeGridHtml}<h6 class="fw-bold mb-2">📖 ${tTrailTitle}</h6>${readingHtml}<hr><h6 class="fw-bold mb-2">⚡ ${tChalTitle}</h6>${challengeHtml}`;

        container.querySelectorAll(".del-hist-btn").forEach(btn => btn.onclick = async () => {
            const ok = await vvDialog({ title: "Remove Entry", message: "Remove this entry from this profile?", mode: "confirm", okText: "Remove", cancelText: "Cancel" });
            if (!ok) return;
            const profs = loadProfiles(); const p = profs.find(x => x.id === getActiveProfileId());
            if (p) {
                const removed = p.history.splice(+btn.dataset.idx, 1)[0];
                if (removed && p.mastery) delete p.mastery[removed.query];
                saveProfiles(profs); loadRecs(); refreshVisibleCardBadges(); renderHistoryModal();
            }
        });
        container.querySelectorAll(".del-qhist-btn").forEach(btn => btn.onclick = async () => {
            const ok = await vvDialog({ title: "Delete Challenge", message: "Delete this challenge record and its review?", mode: "confirm", okText: "Delete", cancelText: "Cancel" });
            if (!ok) return;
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
        const name = await vvDialog({
            title: "New History Profile",
            message: "Name this new history profile:",
            mode: "prompt",
            defaultValue: `History ${profiles.length + 1} (${new Date().toLocaleDateString()})`,
            okText: "Create",
            cancelText: "Cancel"
        });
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
        if (profiles.length <= 1) {
            await vvDialog({ title: "Notice", message: "You must keep at least one history profile.", mode: "alert", okText: "OK" });
            return;
        }
        const activeId = getActiveProfileId();
        const p = profiles.find(x => x.id === activeId);
        const ok = await vvDialog({
            title: "Delete Profile",
            message: `Permanently delete "${p?.name}" and all its history & quizzes?`,
            mode: "confirm",
            okText: "Delete",
            cancelText: "Cancel"
        });
        if (!ok) return;
        const next = profiles.filter(x => x.id !== activeId);
        saveProfiles(next);
        localStorage.setItem(ACTIVE_PROFILE_KEY, next[0].id);
        renderHistoryModal();
        loadRecs();
        refreshVisibleCardBadges();
    });

    on("clearHistoryBtn", "click", async () => {
        const ok = await vvDialog({
            title: "Clear All History",
            message: "Clear all reading trail entries, quizzes, and mastery scores in this profile? (Global unlocked themes & Sovereign perks stay saved.)",
            mode: "confirm",
            okText: "Clear All",
            cancelText: "Cancel"
        });
        if (!ok) return;
        const profs = loadProfiles(); const p = profs.find(x => x.id === getActiveProfileId());
        if (p) { p.history = []; p.quizzes = []; p.mastery = {}; saveProfiles(profs); }
        loadRecs();
        refreshVisibleCardBadges();
        renderHistoryModal();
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

    // --- Cards, Daily & Recommendations ---
    const statusSortRank = (termName) => { const st = getCardStatus(termName); return st === "unread" ? 0 : st === "read" ? 1 : 2; };

    const cardHtml = (term) => {
        const emblem = EMBLEMS[term.category] || "✦", tier = getTier(term);
        const body = currentLevel === "HighSchool" ? term.highSchoolDefinition : term.professionalDefinition;
        const status = getCardStatus(term.term);
        const mastery = getCardMastery(term.term);

        let statusHtml = "";
        if (status === "finished" && mastery) {
            statusHtml = `<span class="vv-mastery-seal" data-status="finished">
                <span class="vv-seal-crest">✦</span>
                <span class="vv-seal-label">${getStatusLabel("finished")}</span>
                <span class="vv-seal-score">${mastery.score}/${mastery.total}</span>
            </span>`;
        } else if (status === "read") {
            statusHtml = `<span class="badge vv-status-badge" data-status="read" style="background:rgba(156,122,76,0.14);color:#6B4E23;border:1px solid rgba(156,122,76,0.38);font-weight:600;letter-spacing:0.02em;">✓ ${getStatusLabel("read")}</span>`;
        }

        return `<span class="vv-watermark" aria-hidden="true">${emblem}</span>
            <div class="vv-card-body">
                <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h5 class="vv-card-title mb-0">${formatMathText(term.term)}</h5>
                    <span class="tier-badge tier-${tier.toLowerCase()}">${getTierLabel(tier)}</span>
                </div>
                <p class="small mb-2">${formatMathText(body)}</p>
                <div class="d-flex flex-wrap align-items-center gap-2">
                    <span class="badge bg-light border vv-cat-pill">${term.category}</span>
                    ${statusHtml}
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
            const card = document.createElement("div");
            card.className = `vv-card h-100${getCardStatus(t.term) === "finished" ? " vv-mastered" : ""}`;
            card.dataset.termJson = JSON.stringify(t);
            card.innerHTML = cardHtml(t);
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
            dailyTopicCard.classList.toggle("vv-mastered", getCardStatus(term.term) === "finished");
            dailyTopicCard.innerHTML = cardHtml(term);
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
            const term = JSON.parse(c.dataset.termJson);
            c.classList.toggle("vv-mastered", getCardStatus(term.term) === "finished");
            c.innerHTML = cardHtml(term);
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
            return `<button type="button" class="vv-map-pill" data-tr onclick="document.getElementById('searchInput').value='${label}';document.getElementById('searchBtn').click();bootstrap.Modal.getInstance(document.getElementById('termModal'))?.hide();">${label}</button>`;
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
        const mcqChoices = [{ label: term.category, correct: true }, ...wrongHalls.map(h => ({ label: h, correct: false }))].sort(() => Math.random() - 0.5);

        const conceptQ = buildConceptualMCQ(term, isPro);
        const uniqueCQ = buildUniqueQuestionC(term, isPro);
        const scenarios = buildScenariosForCard(term, isPro);
        const physChem = CONCEPTUAL_BANK[term.category] || CONCEPTUAL_BANK["Solar"];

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
                const givenDesc = inputs.filter((_, idx) => idx !== missingIdx).map(inp => `${formatMathText(inp.label)} = ${customVals[inp.id]} ${inp.unit}`).join(", ");
                calcChallenge = {
                    mode: "inverse", expected: customVals[missingInp.id], unit: missingInp.unit, label: formatMathText(missingInp.label),
                    promptHtml: `D. Calculation Check (Missing Variable): Given ${targetLabelHtml} = ${computedTarget.toFixed(2)} ${term.sim.targetUnit}${givenDesc ? ` and ${givenDesc}` : ""}, solve for ${formatMathText(missingInp.label)} (${missingInp.unit}).`
                };
            } else {
                const givenDesc = inputs.map(inp => `${formatMathText(inp.label)} = ${customVals[inp.id]} ${inp.unit}`).join(", ");
                calcChallenge = {
                    mode: "forward", expected: computedTarget, unit: term.sim.targetUnit, label: targetLabelHtml,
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

        const eChoices = physChem.e.choices.map((c, idx) => ({ label: c, correct: idx === physChem.e.answer })).sort(() => Math.random() - 0.5);
        const fChoices = physChem.f.choices.map((c, idx) => ({ label: c, correct: idx === physChem.f.answer })).sort(() => Math.random() - 0.5);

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
                <p class="mb-2"><strong data-tr>Historical Evolution:</strong> <span data-tr>${isPro ? `${term.term} progressed from lab prototypes to utility-grade deployment across ${term.category}.` : `${term.term} started as a small experimental idea and grew rapidly as clean energy became cheaper worldwide.`}</span></p>
                <p class="mb-2"><strong data-tr>Step-by-Step Mechanism:</strong> <span data-tr>${isPro ? `Primary energy capture feeds conditioning and control layers; thermal, aerodynamic, or electrochemical losses are minimized to preserve capacity factor.` : `First it captures natural energy, then converts it into usable electricity or heat, and finally delivers it safely to homes and businesses.`}</span></p>
                <p class="mb-0"><strong data-tr>Key Trade-offs:</strong> <span data-tr>${isPro ? `CAPEX, siting bottlenecks, intermittency compensation, and lifecycle degradation must be weighed against LCOE and avoided carbon intensity.` : `It balances upfront building costs, weather or location limits, and maintenance—while keeping pollution near zero.`}</span></p>
            </div>
            <div id="sec-scenarios" class="vv-section-block">
                <h5 class="vv-serif fw-bold mb-2" data-tr>IV. Interactive Field Scenarios & Operating Modes</h5>
                <p class="small text-muted mb-2" data-tr>Switch contexts to explore how ${term.term} behaves in different real-world environments:</p>
                <div class="d-flex flex-wrap gap-2 mb-2">
                    ${scenarios.map((sc, i) => `<button type="button" class="vv-nav-btn vv-scen-btn${i === 0 ? " active" : ""}" data-detail="${sc.detail}" data-tr>${sc.label}</button>`).join("")}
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
                        ${mcqChoices.map(ch => `<button type="button" class="vv-nav-btn vv-mcq-opt" data-correct="${ch.correct}" data-tr>${ch.label}</button>`).join("")}
                    </div>
                    <div class="small mt-1 quiz-res" id="mcqFeedback"></div>
                </div>
                <div class="mb-3">
                    <p class="small fw-semibold mb-1" data-tr>${conceptQ.prompt}</p>
                    <div class="d-flex flex-column gap-2">
                        ${conceptQ.options.map(opt => `<button type="button" class="vv-nav-btn text-start vv-concept-opt" data-correct="${opt.correct}" data-tr>${opt.label}</button>`).join("")}
                    </div>
                    <div class="small mt-1 quiz-res" id="conceptFeedback"></div>
                </div>
                <div class="mb-3">
                    <p class="small fw-semibold mb-1" data-tr>${uniqueCQ.prompt}</p>
                    <div class="d-flex flex-column gap-2">
                        ${uniqueCQ.options.map(opt => `<button type="button" class="vv-nav-btn text-start vv-c-opt" data-correct="${opt.correct}" data-tr>${formatMathText(opt.label)}</button>`).join("")}
                    </div>
                    <div class="small mt-1 quiz-res" id="cFeedback"></div>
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
                    <p class="small fw-semibold mb-1" data-tr>E. Physics & Chemistry Principle: ${physChem.e.prompt}</p>
                    <div class="d-flex flex-column gap-2">
                        ${eChoices.map(opt => `<button type="button" class="vv-nav-btn text-start vv-e-opt" data-correct="${opt.correct}" data-tr>${formatMathText(opt.label)}</button>`).join("")}
                    </div>
                    <div class="small mt-1 quiz-res" id="eFeedback"></div>
                </div>
                <div class="mt-3 pt-2 border-top">
                    <p class="small fw-semibold mb-1" data-tr>F. Conceptual Insight: ${physChem.f.prompt}</p>
                    <div class="d-flex flex-column gap-2">
                        ${fChoices.map(opt => `<button type="button" class="vv-nav-btn text-start vv-f-opt" data-correct="${opt.correct}" data-tr>${formatMathText(opt.label)}</button>`).join("")}
                    </div>
                    <div class="small mt-1 quiz-res" id="fFeedback"></div>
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
                panel.querySelector("#mcqFeedback").innerHTML = isOk
                    ? `<span class="text-success">${await tr(`✓ Correct — ${term.category}.`)}</span>`
                    : `<span class="text-danger">${await tr("Not quite — check the folio header hall.")}</span>`;
            });
        });

        panel.querySelectorAll(".vv-concept-opt").forEach(btn => {
            btn.addEventListener("click", async () => {
                const isOk = btn.dataset.correct === "true";
                recordQuestionAttempt("b", isOk);
                panel.querySelector("#conceptFeedback").innerHTML = isOk
                    ? `<span class="text-success">${await tr("✓ Spot on! That captures its core role.")}</span>`
                    : `<span class="text-danger">${await tr(`Not quite — consider how ${term.term} improves ${term.category} efficiency or reliability.`)}</span>`;
            });
        });

        panel.querySelectorAll(".vv-c-opt").forEach(btn => {
            btn.addEventListener("click", async () => {
                const isOk = btn.dataset.correct === "true";
                recordQuestionAttempt("c", isOk);
                panel.querySelector("#cFeedback").innerHTML = isOk
                    ? `<span class="text-success">${await tr("✓ Correct! That matches this folio's core principle.")}</span>`
                    : `<span class="text-danger">${await tr("Not quite — review Section I above for the exact principle.")}</span>`;
            });
        });

        on("tfTrueBtn", "click", async () => {
            recordQuestionAttempt("d", true);
            panel.querySelector("#tfFeedback").innerHTML = `<span class="text-success">${await tr(`✓ Correct — ${term.term} belongs to ${term.category}.`)}</span>`;
        });
        on("tfFalseBtn", "click", async () => {
            recordQuestionAttempt("d", false);
            panel.querySelector("#tfFeedback").innerHTML = `<span class="text-danger">${await tr(`Not quite — ${term.term} is classified under ${term.category}.`)}</span>`;
        });

        panel.querySelectorAll(".vv-e-opt").forEach(btn => {
            btn.addEventListener("click", async () => {
                const isOk = btn.dataset.correct === "true";
                recordQuestionAttempt("e", isOk);
                panel.querySelector("#eFeedback").innerHTML = isOk
                    ? `<span class="text-success">${await tr(`✓ Correct! ${physChem.e.explain}`)}</span>`
                    : `<span class="text-danger">${await tr("Not quite — think about the underlying physics or chemistry.")}</span>`;
                if (typeof renderMathInElement === "function") {
                    renderMathInElement(panel.querySelector("#eFeedback"), { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }] });
                }
            });
        });

        panel.querySelectorAll(".vv-f-opt").forEach(btn => {
            btn.addEventListener("click", async () => {
                const isOk = btn.dataset.correct === "true";
                recordQuestionAttempt("f", isOk);
                panel.querySelector("#fFeedback").innerHTML = isOk
                    ? `<span class="text-success">${await tr(`✓ Correct! ${physChem.f.explain}`)}</span>`
                    : `<span class="text-danger">${await tr("Not quite — review the core cause-and-effect relationship.")}</span>`;
                if (typeof renderMathInElement === "function") {
                    renderMathInElement(panel.querySelector("#fFeedback"), { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }] });
                }
            });
        });

        on("retryCardQuiz", "click", () => {
            Object.keys(cardAttempt).forEach(k => cardAttempt[k] = null);
            panel.querySelectorAll(".quiz-res").forEach(el => el.innerHTML = "");
            const c = panel.querySelector("#calcAns");
            if (c) c.value = "";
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
                    panel.querySelector("#calcFeedback").innerHTML = isOk
                        ? `<span class="text-success">${formatMathText(await tr(`✓ Exact! ${calcChallenge.label} ≈ ${expected.toFixed(2)} ${calcChallenge.unit}.`))}</span>`
                        : `<span class="text-danger">${formatMathText(await tr(`Not quite — try using the simulator's "Solve for" dropdown above (expected ≈ ${expected.toFixed(2)} ${calcChallenge.unit}).`))}</span>`;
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
            tr(item.category), tr(item.query), tr(rawDef), tr("Definition"), tr("Formula"), tr("Card"), tr("of"), tr(getActiveProfile().name)
        ]);
        if (counter) counter.textContent = `${tCardWord} ${fcIdx + 1} ${tOfWord} ${fcDeck.length} (${tProfileName})`;
        if (front) front.innerHTML = `<span class="small text-muted mb-1">${tCat}</span><h4 class="vv-serif fw-bold mb-0">${formatMathText(tTerm)}</h4>`;
        if (back) {
            back.innerHTML = `<p class="small mb-2"><strong>${tDefLbl}:</strong> ${formatMathText(tDef)}</p>${t.technicalFormula ? `<div class="small mb-0 w-100"><strong>${tFormLbl}:</strong> <div class="vv-math-scroll">$$${t.technicalFormula}$$</div></div>` : ""}`;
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
        fcDeck = [...getHistory()]; fcIdx = 0; renderFc(); flashcardModal.show();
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
            { topic: term.term, type: "Definition Match", prompt: `Which energy concept matches this definition? "${def}"`, answer: term.term, choices: [term.term, ...distractors].sort(() => Math.random() - 0.5) },
            { topic: term.term, type: "Hall Classification", prompt: `Which sustainable energy hall houses "${formatMathText(term.term)}"?`, answer: term.category, choices: [term.category, wrongCat].sort(() => Math.random() - 0.5) },
            { topic: term.term, type: "Tier & Scope", prompt: `What complexity tier is "${formatMathText(term.term)}" classified under?`, answer: getTier(term), choices: ["Beginner", "Intermediate", "Hard", "Geek"].sort(() => Math.random() - 0.5) },
            { topic: term.term, type: "Application Check", prompt: `True or False: Reducing parasitic losses in a ${term.category} system increases net usable output.`, answer: "True", choices: ["True", "False"] },
            { topic: term.term, type: "Acronym Check", prompt: `In ${term.category}, "${term.acronym || term.term.split(' ').map(w => w[0]).join('')}" refers to which folio?`, answer: term.term, choices: [term.term, ...distractors].sort(() => Math.random() - 0.5) }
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
            bodyEl.innerHTML = `<div class="text-center py-4"><p class="fw-bold mb-1">${emptyTitle}</p><p class="text-muted small mb-0">${emptySub}</p></div>`;
            primaryBtn.disabled = true; quizModal.show(); return;
        }

        const [lbl1, lbl2, lblMax, lbl3, tHistoryRows] = await Promise.all([
            tr("Select Read Topics"), tr("Questions"), tr("max"), tr("Timer (seconds, auto-scales)"),
            Promise.all(history.map(async h => ({ ...h, tQuery: await tr(h.query), tCat: await tr(h.category) })))
        ]);

        bodyEl.innerHTML = `
            <div class="mb-3"><label class="fw-bold mb-1 d-block">1. ${lbl1} (${tProfileName}):</label>
                <div style="max-height:200px;overflow-y:auto;">${tHistoryRows.map((h, i) => `<label class="d-flex align-items-center gap-2 p-2 rounded border mb-1" style="background:var(--vv-surface-soft);border-color:var(--vv-border)!important;cursor:pointer;"><input type="checkbox" class="form-check-input mt-0 quiz-topic-cb" value="${h.query}"${i < 3 ? " checked" : ""}><span><strong>${formatMathText(h.tQuery)}</strong> <span class="small text-muted">(${h.tCat})</span></span></label>`).join("")}</div>
            </div>
            <div class="row g-3">
                <div class="col-sm-6"><label class="fw-bold small mb-1" for="quizCountInput">2. ${lbl2} (${lblMax} <span id="quizMaxQ">5</span>):</label><input type="number" id="quizCountInput" class="form-control" min="1" max="5" value="3"></div>
                <div class="col-sm-6"><label class="fw-bold small mb-1" for="quizMinutesInput">3. ${lbl3}:</label><input type="number" id="quizMinutesInput" class="form-control" min="30" max="1800" step="15" value="90"></div>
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
            tr("Submit & Review Answers"), tr("New Setup"), tr("Select answer..."), tr("Answer all questions before the timer runs out."),
            Promise.all(quizCurrentQuestions.map(async q => ({
                ...q, tType: await tr(q.type), tTopic: await tr(q.topic), tPrompt: await tr(q.prompt), tChoices: await Promise.all(q.choices.map(c => tr(c)))
            })))
        ]);

        if (primaryBtn) { primaryBtn.textContent = tSubmit; primaryBtn.onclick = submitConfiguredQuiz; }
        if (backBtn) backBtn.textContent = `← ${tBack}`;
        const statusNote = document.getElementById("quizStatusNote");
        if (statusNote) statusNote.textContent = tStatus;

        const bodyEl = document.getElementById("quizBody");
        if (bodyEl) {
            bodyEl.innerHTML = translatedQs.map((q, i) => `<div class="mb-3 p-3 rounded border" style="background:var(--vv-surface-soft);border-color:var(--vv-border)!important;"><div class="small text-muted mb-1">${q.tType} · ${q.tTopic}</div><p class="fw-semibold mb-2">${i + 1}. ${formatMathText(q.tPrompt)}</p><select class="form-select form-select-sm quiz-ans" data-idx="${i}"><option value="">${tSelectAns}</option>${q.choices.map((c, ci) => `<option value="${c.replace(/"/g, "&quot;")}">${formatMathText(q.tChoices[ci])}</option>`).join("")}</select><div class="quiz-feedback small mt-2"></div></div>`).join("");
            if (typeof renderMathInElement === "function") {
                renderMathInElement(bodyEl, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }] });
            }
        }
        clearInterval(quizTimerInt);
        quizTimerInt = setInterval(() => {
            secs--;
            if (timerEl) timerEl.textContent = `${Math.floor(Math.max(0, secs) / 60)}:${String(Math.max(0, secs) % 60).padStart(2, "0")}`;
            if (secs <= 0) submitConfiguredQuiz();
        }, 1000);
    }

    async function submitConfiguredQuiz() {
        clearInterval(quizTimerInt); quizActive = false; quizSubmitted = true;
        let score = 0; lastQuizLog = [];
        const [tCorrect, tIncorrect, tKey, tScoreWord, tSaved] = await Promise.all([
            tr("Correct"), tr("Incorrect"), tr("Key"), tr("Score"), tr(`Saved to ${getActiveProfile().name}.`)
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
        if (quizActive && !quizSubmitted && !(await vvDialog({ title: "Leave Challenge?", message: "Leave this timed challenge? Current progress will NOT be saved.", mode: "confirm", okText: "Leave", cancelText: "Stay" }))) return;
        clearInterval(quizTimerInt); quizActive = false; quizModal.hide();
    });
    on("quizBackToSetupBtn", "click", async () => {
        if (quizActive && !quizSubmitted && !(await vvDialog({ title: "Return to Setup?", message: "Return to setup? Current progress will NOT be saved.", mode: "confirm", okText: "Return", cancelText: "Stay" }))) return;
        openQuizSetup();
    });
    on("launchQuizBtn", "click", openQuizSetup);
    on("vv-open-quiz", "click", openQuizSetup);

    // --- Localized & Stylized Exports ---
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
                term: await tr(x.query), category: await tr(x.category), tier,
                hs: await tr(t.highSchoolDefinition || ""), pro: await tr(t.professionalDefinition || ""),
                formula: t.technicalFormula || ""
            };
        }));
        const quizzes = await Promise.all(q.map(async (entry) => ({
            ...entry,
            items: await Promise.all((entry.items || []).map(async (it) => ({
                ...it, topic: await tr(it.topic), prompt: await tr(it.prompt), chosen: await tr(it.chosen), answer: await tr(it.answer)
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
            metadata: { profile: profileName, language: currentLang, exportedAt: new Date().toLocaleString(), totalFoliosStudied: terms.length, totalChallenges: quizzes.length, accuracy: totalQ ? `${Math.round((totalScore / totalQ) * 100)}%` : "N/A" },
            studiedFolios: terms.map((t, i) => ({ no: i + 1, term: t.term, hall: t.category, tier: t.tier, highSchool: t.hs || "—", professional: t.pro || "—", formula: t.formula || "—" })),
            challengeReviews: quizzes
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `volt-and-verse-study-pack-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
    });

    on("vv-export-csv", "click", async () => {
        const esc = v => `"${String(v ?? "").replace(/\r?\n/g, " ").replace(/"/g, '""')}"`;
        const { profileName, terms } = await getTranslatedExportData();
        const title = await tr("VOLT & VERSE — SUSTAINABLE ENERGY ARCHIVE");
        const headers = await Promise.all(["#", "Term", "Hall", "Tier", "High School", "Professional", "Formula"].map(tr));
        const rows = [
            [`⚡ ${title}`].map(esc),
            [`${await tr("Profile")}: ${profileName} | ${await tr("Language")}: ${currentLang} | ${await tr("Exported")}: ${new Date().toLocaleString()} | ${await tr("Folios")}: ${terms.length}`].map(esc),
            [], headers.map(esc)
        ];
        terms.forEach((t, i) => rows.push([i + 1, t.term, t.category, t.tier, t.hs || "—", t.pro || "—", t.formula || "—"].map(esc)));
        rows.push([]);
        rows.push([`✦ Volt & Verse (${profileName}) · Ω ☉`].map(esc));
        const csv = "\uFEFF" + rows.map(r => r.join(",")).join("\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
        a.download = `volt-and-verse-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
    });

    on("vv-export-xlsx", "click", async () => {
        if (typeof XLSX === "undefined") {
            await vvDialog({ title: "Notice", message: "Excel library is still loading. Try again shortly.", mode: "alert", okText: "OK" });
            return;
        }
        const { profileName, terms, quizzes } = await getTranslatedExportData();
        const totalQ = quizzes.reduce((s, x) => s + x.total, 0), totalScore = quizzes.reduce((s, x) => s + x.score, 0);
        const wb = XLSX.utils.book_new();
        const sumSheet = XLSX.utils.aoa_to_sheet([
            [`⚡ ${await tr("Volt & Verse — Offline Workbook")}`], [`✦ ${await tr("Sustainable Energy Archive")}`], [],
            [await tr("Profile"), profileName], [await tr("Language"), currentLang], [await tr("Exported"), new Date().toLocaleString()],
            [await tr("Folios"), terms.length], [await tr("Challenges"), quizzes.length],
            [await tr("Accuracy"), totalQ ? `${Math.round((totalScore / totalQ) * 100)}%` : "N/A"], [], ["", "Volt & Verse · V&V ✦ Ω ☉"]
        ]);
        sumSheet["!cols"] = [{ wch: 24 }, { wch: 42 }];
        XLSX.utils.book_append_sheet(wb, sumSheet, "Summary");

        const fHdr = await Promise.all(["#", "Term", "Hall", "Tier", "High School", "Professional", "Formula"].map(tr));
        const fs = XLSX.utils.aoa_to_sheet([
            [`⚡ Volt & Verse — ${profileName}`], [], fHdr,
            ...terms.map((t, i) => [i + 1, t.term, t.category, t.tier, t.hs || "—", t.pro || "—", t.formula || "—"]),
            [], ["", "✦ Volt & Verse · V&V ✦ Ω ☉"]
        ]);
        fs["!cols"] = [{ wch: 5 }, { wch: 26 }, { wch: 18 }, { wch: 13 }, { wch: 46 }, { wch: 46 }, { wch: 24 }];
        XLSX.utils.book_append_sheet(wb, fs, "Studied Folios");

        const qHdr = await Promise.all(["Date", "Score", "Q#", "Topic", "Result", "Prompt", "Your Answer", "Correct Key"].map(tr));
        const okTxt = await tr("CORRECT"), badTxt = await tr("INCORRECT");
        const qs = XLSX.utils.aoa_to_sheet([
            [`⚡ Volt & Verse — ${profileName}`], [], qHdr,
            ...quizzes.flatMap(x => x.items.map((it, idx) => [new Date(x.date).toLocaleString(), `${x.score}/${x.total}`, idx + 1, it.topic, it.correct ? okTxt : badTxt, it.prompt, it.chosen, it.answer]))
        ]);
        qs["!cols"] = [{ wch: 20 }, { wch: 10 }, { wch: 5 }, { wch: 22 }, { wch: 12 }, { wch: 44 }, { wch: 22 }, { wch: 22 }];
        XLSX.utils.book_append_sheet(wb, qs, "Challenge Reviews");
        XLSX.writeFile(wb, `volt-and-verse-workbook-${new Date().toISOString().slice(0, 10)}.xlsx`);
    });

    function loadHtml2Pdf() {
        return new Promise((resolve, reject) => {
            if (typeof window.html2pdf === "function") return resolve(window.html2pdf);
            const s = document.createElement("script");
            s.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
            s.onload = () => resolve(window.html2pdf);
            s.onerror = () => reject(new Error("Could not load html2pdf.js"));
            document.head.appendChild(s);
        });
    }

    on("vv-export-pdf", "click", async () => {
        const btn = document.getElementById("vv-export-pdf");
        const prevTxt = btn ? btn.textContent : "";
        if (btn) { btn.disabled = true; btn.textContent = await tr("Generating PDF..."); }
        try {
            const { profileName, terms, quizzes } = await getTranslatedExportData();
            const [hsLbl, proLbl, yoursLbl, keyLbl, s1, s2, exportedLbl, chalWord, noFolios, noChal] = await Promise.all([
                tr("HS"), tr("Pro"), tr("Yours"), tr("Key"),
                tr("I. Studied Folios"), tr("II. Challenge Reviews"),
                tr("Exported"), tr("Challenge"),
                tr("No folios yet."), tr("No challenges yet.")
            ]);

            const foliosHtml = terms.map((t, i) => `
                <div style="border:0.8pt solid #C8BFA9;border-left:3pt solid #853A2B;border-radius:3px;padding:6px 9px;margin-bottom:6px;background:#FFFFFF;page-break-inside:avoid;">
                    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:3px;">
                        <strong>${i + 1}. ${formatMathText(t.term)}</strong>
                        <span style="font-size:7.2pt;color:#853A2B;background:rgba(133,58,43,0.08);border:0.6pt solid rgba(133,58,43,0.25);padding:1px 6px;border-radius:10px;white-space:nowrap;">${t.category}${t.tier ? ` · ${t.tier}` : ""}</span>
                    </div>
                    <p style="margin:2px 0;"><strong>${hsLbl}:</strong> ${formatMathText(t.hs || "—")}</p>
                    <p style="margin:2px 0;"><strong>${proLbl}:</strong> ${formatMathText(t.pro || "—")}</p>
                    ${t.formula ? `<p style="margin:2px 0;font-family:'Courier New',monospace;font-size:8pt;color:#1D3A2D;"><strong>ƒ:</strong> ${formatMathText(t.formula)}</p>` : ""}
                </div>`).join("") || `<p>${noFolios}</p>`;

            const quizHtml = quizzes.map(x => `
                <div style="border:0.8pt solid #C8BFA9;border-left:3pt solid #853A2B;border-radius:3px;padding:6px 9px;margin-bottom:6px;background:#FFFFFF;page-break-inside:avoid;">
                    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:3px;">
                        <strong>${chalWord} (${new Date(x.date).toLocaleString()})</strong>
                        <span style="font-size:7.4pt;font-weight:bold;color:#1D3A2D;background:rgba(29,58,45,0.1);padding:1px 7px;border-radius:10px;">${x.score}/${x.total}</span>
                    </div>
                    <ul style="margin:3px 0;padding-left:16px;">${x.items.map((it, i) => `<li><strong>Q${i + 1} (${it.correct ? "✓" : "✗"}):</strong> ${it.prompt} <em>[${yoursLbl}: ${it.chosen} | ${keyLbl}: ${it.answer}]</em></li>`).join("")}</ul>
                </div>`).join("") || `<p>${noChal}</p>`;

            const container = document.createElement("div");
            container.style.cssText = "padding:12mm;font-family:Georgia,'Times New Roman',serif;font-size:8.8pt;line-height:1.38;color:#1C2620;background:#FAF8F3;position:relative;";
            container.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2.2px solid #1D3A2D;padding-bottom:6px;margin-bottom:10px;">
                    <h1 style="font-size:14.5pt;margin:0;color:#1D3A2D;">⚡ Volt & Verse — ${profileName}</h1>
                    <div style="font-size:7.4pt;color:#6B4E23;text-align:right;">${exportedLbl}: ${new Date().toLocaleString()}<br>Lang: ${currentLang.toUpperCase()}</div>
                </div>
                <h2 style="font-size:10pt;color:#1D3A2D;margin:12px 0 6px;border-bottom:1px solid #9C7A4C;padding-bottom:2px;">${s1}</h2>
                ${foliosHtml}
                <h2 style="font-size:10pt;color:#1D3A2D;margin:12px 0 6px;border-bottom:1px solid #9C7A4C;padding-bottom:2px;">${s2}</h2>
                ${quizHtml}
                <div style="margin-top:14px;padding-top:6px;border-top:0.6pt solid #d8cfb8;display:flex;justify-content:space-between;font-size:7.2pt;color:#7a6f5d;">
                    <span>⚡ Volt & Verse — ${profileName}</span>
                    <span>${exportedLbl}: ${new Date().toLocaleDateString()} · V&V ✦ Ω ☉</span>
                </div>
            `;
            document.body.appendChild(container);

            const html2pdfFn = await loadHtml2Pdf();
            await html2pdfFn().set({
                margin: [8, 8, 8, 8],
                filename: `volt-and-verse-${new Date().toISOString().slice(0, 10)}.pdf`,
                image: { type: "jpeg", quality: 0.96 },
                html2canvas: { scale: 2, useCORS: true, backgroundColor: "#FAF8F3" },
                jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
            }).from(container).save();

            container.remove();
        } catch (err) {
            console.error("Direct PDF export failed:", err);
            await vvDialog({ title: "PDF Export Error", message: "Could not automatically download the PDF. Please check your internet connection and try again.", mode: "alert", okText: "OK" });
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = prevTxt; }
        }
    });

    const langSelect = document.getElementById("vv-lang");
    if (langSelect && currentLang !== "en") {
        langSelect.value = currentLang;
        translateAllUI();
    }

    syncUnlockedThemeOptions();
    loadDaily();
    loadRecs();
});
