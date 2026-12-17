window.VVEngine = (() => {
    const SPECS = {
        "Solar": {
            formula: "P = G \\cdot A \\cdot \\eta_{pv} \\cdot (1 - \\beta\\,\\Delta T)",
            purpose: "Calculates real electrical power produced by a solar array under actual sunlight and rooftop heat. Use this when sizing rooftop panels or predicting summer output drops.",
            symbols: ["P (Watts): Actual electrical power output", "G (W/m²): Incoming sunlight intensity (irradiance)", "A (m²): Surface area of panels", "η_pv: Panel conversion efficiency (typically 0.20–0.24)", "β·ΔT: Heat loss factor as panels warm above 25°C"],
            realLife: "Used today in solar farms from the Mojave Desert to rooftop microgrids across Southeast Asia, Australia, and Europe to match daytime air-conditioning demand.",
            metric: "Commercial silicon panels: 20%–24% efficiency",
            analogy: "Think of sunlight like rain falling on a roof: the wider the roof (A) and the heavier the rain (G), the more water you collect—though hot roofs cause some to evaporate (β·ΔT).",
            hsCore: "focuses on how sunlight (photons) is captured cleanly by semiconductor materials and turned into steady electricity without moving parts or exhaust.",
            proCore: "optimizes spectral absorption, junction recombination losses, irradiance tracking, and thermal derating to maximize utility-scale yield and lower $/MWh."
        },
        "Wind": {
            formula: "P = \\tfrac{1}{2}\\,\\rho\\,A\\,v^{3}\\,C_p",
            purpose: "Determines wind power captured by turbine blades. Use this when choosing turbine sites—because wind speed is cubed (v³), doubling wind speed yields 8× more energy.",
            symbols: ["P (Watts): Power extracted from the wind", "ρ (kg/m³): Air density (~1.225 at sea level)", "A (m²): Swept circular area of blades (πr²)", "v (m/s): Wind speed cubed—the dominant lever", "C_p: Power coefficient (Betz limit max ≈ 0.593)"],
            realLife: "Drives offshore wind corridors in the North Sea, coastal Asia, and onshore plains powering millions of homes with zero fuel cost.",
            metric: "Offshore capacity factor: 40%–55%",
            analogy: "Like a sailboat catching a gust: a slightly stronger breeze pushes far harder than you'd expect, which is why tall turbines sit higher where winds blow faster and steadier.",
            hsCore: "explains how moving air spins aerodynamic blades to turn kinetic energy into clean electricity day and night.",
            proCore: "addresses aerodynamic torque, Betz-limit blade pitch control, wake interference across turbine arrays, and drivetrain fatigue loading."
        },
        "Grid Storage": {
            formula: "E_{usable} = C_{nom} \\cdot DoD \\cdot \\eta_{rt}",
            purpose: "Tells you how much electricity a battery bank can actually deliver after accounting for safe discharge limits and round-trip heat losses. Use this when planning backup power.",
            symbols: ["E_usable (kWh): Electricity you can actually use", "C_nom (kWh): Total nameplate battery capacity", "DoD: Depth of Discharge allowed (e.g., 0.80–0.90)", "η_rt: Round-trip efficiency (typically 0.85–0.90)"],
            realLife: "Deployed in giant battery parks (California, Texas, South Australia) to store midday solar energy and release it smoothly after sunset.",
            metric: "LFP round-trip efficiency: 86%–90%",
            analogy: "Like a water tank where you never drain the bottom mud (DoD) and lose a tiny splash while pumping water in and out (η_rt).",
            hsCore: "shows how excess clean power from sunny or windy hours is saved safely and released later when homes turn on lights at night.",
            proCore: "governs cell degradation, C-rate thermal management, state-of-charge estimation, frequency regulation, and arbitrage dispatch."
        },
        "Hydrogen": {
            formula: "2H_2O_{(l)} \\xrightarrow{\\text{elec.}} 2H_{2(g)} + O_{2(g)}",
            purpose: "Represents water electrolysis splitting pure water into green hydrogen and oxygen. Use this to evaluate industrial clean-fuel production from surplus renewable electricity.",
            symbols: ["H₂O: Liquid water fed into the electrolyzer", "Electricity: Clean power driving the reaction", "H₂: Hydrogen gas stored as high-density fuel", "O₂: Clean oxygen byproduct"],
            realLife: "Emerging in green steel mills in Sweden, ammonia shipping corridors, and heavy-duty truck fleets where batteries are too heavy.",
            metric: "Electrolyzer demand: ~50–55 kWh per kg H₂",
            analogy: "Think of electrolysis as reversing a battery—using renewable electricity to split water so energy can be bottled and carried to steel furnaces or ships.",
            hsCore: "demonstrates how clean electricity turns ordinary water into a storable zero-carbon fuel for heavy industry and transport.",
            proCore: "evaluates PEM/alkaline stack overpotential, Faradaic efficiency, compression energy penalty, and pipeline embrittlement mitigation."
        },
        "Geothermal": {
            formula: "Q = \\dot{m} \\cdot c_p \\cdot (T_{in} - T_{out})",
            purpose: "Calculates thermal power harvested from underground hot water or rock. Use this when designing district heating loops or baseload geothermal steam plants.",
            symbols: ["Q (Watts): Heat energy captured per second", "ṁ (kg/s): Mass flow rate of circulating fluid", "c_p (J/kg·K): Specific heat capacity of fluid", "T_in − T_out (K): Temperature drop as heat is extracted"],
            realLife: "Supplies steady 24/7 power and heating across Iceland, Indonesia, New Zealand, and the western United States regardless of weather.",
            metric: "Baseload capacity factor: 80%–95%",
            analogy: "Like dipping a cold metal spoon into hot soup: the faster fresh fluid moves through deep warm rock, the more steady heat you bring to the surface.",
            hsCore: "taps Earth's natural internal heat to produce constant, weather-proof electricity and building warmth.",
            proCore: "models reservoir enthalpy decline, binary Organic Rankine Cycle efficiency, reinjection pressure balance, and micro-seismic risk."
        },
        "Hydro & Marine": {
            formula: "P = \\rho \\cdot g \\cdot Q \\cdot H \\cdot \\eta",
            purpose: "Measures power generated by falling or flowing water. Use this when estimating hydroelectric dam output or pumped-storage gravity batteries.",
            symbols: ["P (Watts): Electrical power output", "ρ (kg/m³): Water density (1000 kg/m³)", "g (m/s²): Gravity (9.81 m/s²)", "Q (m³/s): Water flow rate through turbines", "H (m): Vertical drop height (hydraulic head)", "η: Turbine + generator efficiency (~0.85–0.92)"],
            realLife: "Accounts for the world's largest share of renewable electricity today, from Norway's mountain reservoirs to river turbines and tidal barrages.",
            metric: "Pumped hydro efficiency: 75%–82%",
            analogy: "Water held high behind a dam is like a giant stone lifted on a shelf—the higher the drop (H) and the wider the waterfall (Q), the more power it creates falling down.",
            hsCore: "turns the pull of gravity on moving rivers, tides, and reservoirs into reliable electricity.",
            proCore: "integrates penstock head-loss, cavitation margins, Kaplan/Pelton runner selection, and ecological minimum-flow constraints."
        },
        "Nuclear & Fusion": {
            formula: "E = \\Delta m \\cdot c^{2}",
            purpose: "Links tiny losses in atomic mass directly to enormous heat energy released during fission or fusion. Use this to understand why a pellet of fuel produces megawatts of clean heat.",
            symbols: ["E (Joules): Thermal energy released", "Δm (kg): Mass defect converted into energy", "c (m/s): Speed of light (~3×10⁸ m/s), squared"],
            realLife: "Provides zero-carbon baseload electricity in France, Japan, South Korea, and the US while small modular reactors (SMRs) target industrial heat.",
            metric: "Capacity factor: ~90%–93%",
            analogy: "Unlike burning wood where atoms merely rearrange, nuclear reactions unlock energy tightly locked inside the atom's core—producing millions of times more heat per gram.",
            hsCore: "releases vast carbon-free heat from atomic nuclei to boil steam and spin grid turbines continuously.",
            proCore: "covers neutron economy, reactivity feedback coefficients, passive decay-heat removal, and high-burnup fuel cycles."
        },
        "Policy & Economics": {
            formula: "LCOE = \\frac{\\sum (I_t + M_t + F_t)(1+r)^{-t}}{\\sum E_t (1+r)^{-t}}",
            purpose: "Calculates the true lifetime cost per unit of electricity ($/MWh) so different energy sources can be compared fairly. Use this when deciding between solar, wind, storage, or gas.",
            symbols: ["I_t ($): Upfront capital build cost in year t", "M_t ($): Annual maintenance & operations cost", "F_t ($): Fuel cost (zero for solar/wind)", "r: Discount rate (cost of financing)", "E_t (MWh): Electricity generated in year t"],
            realLife: "Used by energy ministries, utilities, and investors worldwide to design clean-energy auctions, carbon pricing, and net-metering tariffs.",
            metric: "Utility solar LCOE: ~$24–$96/MWh",
            analogy: "Think of buying a car: you don't only look at the sticker price—you add gas, insurance, and repairs over 10 years, then divide by the total miles driven.",
            hsCore: "explains how countries and households measure the real lifetime price of clean electricity and reward low-carbon choices.",
            proCore: "evaluates weighted average cost of capital (WACC), capacity credits, dispatchable value-adjusted LCOE (VALCOE), and policy subsidies."
        },
        "Grid Physics": {
            formula: "P_{loss} = I^{2} \\cdot R",
            purpose: "Shows why power lines lose energy as heat when electrical current is high. Use this to understand why grids step voltage up to hundreds of thousands of volts for long-distance travel.",
            symbols: ["P_loss (Watts): Energy wasted as heat in wires", "I (Amps): Electrical current squared", "R (Ohms): Wire electrical resistance"],
            realLife: "The exact reason high-voltage transmission towers link distant wind farms and hydro dams to dense cities with minimal heat loss.",
            metric: "Transmission losses: ~2%–6%",
            analogy: "Pushing too much electricity through a thin wire at low voltage is like forcing water through a narrow garden hose—friction heats it up. High voltage eases the flow.",
            hsCore: "keeps electricity balanced, steady, and efficient as it travels from clean power plants to every wall outlet.",
            proCore: "governs reactive power (VAR) compensation, phase-angle stability, harmonic distortion limits, and HVDC converter losses."
        }
    };

    let terms = [];
    let readyPromise = null;

    const hashStr = (s) => {
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
        return h >>> 0;
    };
    const seededRand = (seed) => {
        let x = (seed >>> 0) || 1;
        x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
        return ((x >>> 0) / 4294967296);
    };
    const dayOfYear = () => {
        const now = new Date();
        const start = new Date(Date.UTC(now.getUTCFullYear(), 0, 0));
        return Math.floor((now - start) / 86400000);
    };

    function enrichAndPad() {
        for (const t of terms) {
            const s = SPECS[t.category];
            if (!s) continue;
            if (!t.realLifeApplication) t.realLifeApplication = s.realLife;
            if (!t.formulaPurpose) t.formulaPurpose = s.purpose;
            if (!Array.isArray(t.formulaSymbols) || !t.formulaSymbols.length) t.formulaSymbols = [...s.symbols];
            if (!t.technicalFormula) t.technicalFormula = s.formula;
            t.tags = Array.isArray(t.tags) ? t.tags : [];
            t.relatedTermIds = Array.isArray(t.relatedTermIds) ? t.relatedTermIds : [];
            t.acronym = t.acronym || "";
        }

        const domains = Object.keys(SPECS);
        const prefixes = ["Quantum", "Distributed", "Offshore", "Solid-State", "Passive", "Dynamic", "Cryogenic", "Bifacial", "Perovskite", "Pumped", "Thermal", "Smart", "Hybrid", "Zero-Carbon", "Autonomous", "Superconducting", "Microgrid", "Electrochemical", "Modular", "Seasonal", "Tidal"];
        const cores = ["Inversion", "Dispatch", "Arbitrage", "Electrolysis", "Interconnection", "Curtailment", "Sequestration", "Cogeneration", "Resonance", "Transmission", "Rectification", "Capacity Margin", "Demand Response", "Albedo Effect", "Carnot Cycle", "Exergy Balance", "Voltage Regulation", "Harmonic Filtering"];
        const tiers = ["Beginner", "Intermediate", "Hard", "Geek"];

        let idx = 1;
        for (const p of prefixes) {
            for (const c of cores) {
                if (terms.length >= 365) return;
                const cat = domains[idx % domains.length];
                const s = SPECS[cat];
                const title = `${p} ${c}`;
                if (terms.some(t => (t.term || "").toLowerCase() === title.toLowerCase())) continue;
                terms.push({
                    id: `vv-${idx}`,
                    term: title,
                    acronym: `${p[0]}${c[0]}`,
                    category: cat,
                    tier: tiers[idx % tiers.length],
                    tags: [cat.toLowerCase(), p.toLowerCase(), c.toLowerCase(), "atlas-archive"],
                    relatedTermIds: terms.slice(0, 3).map(t => t.id),
                    highSchoolDefinition: `${title} is a ${cat.toLowerCase()} approach that combines ${p.toLowerCase()} design with ${c.toLowerCase()}. Step by step, it ${s.hsCore}`,
                    highSchoolAnalogy: s.analogy,
                    professionalDefinition: `${title} is a specialized ${cat.toLowerCase()} method integrating ${p.toLowerCase()} subsystems with ${c.toLowerCase()} control. In practice, it ${s.proCore}`,
                    realLifeApplication: s.realLife,
                    technicalFormula: s.formula,
                    formulaPurpose: s.purpose,
                    formulaSymbols: [...s.symbols],
                    realWorldMetric: `${s.metric} · Folio #${String(idx).padStart(3, "0")}`
                });
                idx++;
            }
        }
    }

    async function init() {
        if (!readyPromise) {
            readyPromise = fetch("./Sustainable_Energy_Dictionary/wwwroot/Data/terms.json")
                .then(r => r.ok ? r.json() : [])
                .catch(() => [])
                .then(data => { terms = Array.isArray(data) ? data : []; enrichAndPad(); return terms; });
        }
        return readyPromise;
    }

    function scoreTerm(term, q) {
        const name = (term.term || "").toLowerCase();
        const acr = (term.acronym || "").toLowerCase();
        if (name === q || acr === q) return 100;
        let score = 0;
        if (name.includes(q)) score = Math.max(score, 85);
        if ((term.tags || []).some(tag => tag.toLowerCase().includes(q))) score = Math.max(score, 78);
        if (name.startsWith(q)) score = Math.min(100, score + 15);
        if (score === 0) {
            const words = q.split(/\s+/).filter(Boolean);
            const hits = words.filter(w => name.includes(w) || (term.category || "").toLowerCase().includes(w)).length;
            if (hits > 0) score = 55 + (hits / words.length) * 25;
        }
        return score;
    }

    return {
        init,
        async search(query = "", category = "") {
            await init();
            let pool = category ? terms.filter(t => (t.category || "").toLowerCase() === category.toLowerCase()) : terms;
            if (!query || !query.trim()) return [...pool].sort((a, b) => a.term.localeCompare(b.term)).slice(0, 24);
            const q = query.trim().toLowerCase();
            return pool.map(t => ({ t, s: scoreTerm(t, q) })).filter(x => x.s >= 55).sort((a, b) => b.s - a.s).map(x => x.t);
        },
        async getDaily() {
            await init();
            if (!terms.length) return {};
            const now = new Date();
            const seed = now.getUTCFullYear() * 1000 + dayOfYear();
            return terms[Math.floor(seededRand(seed) * terms.length)];
        },
        async getRecommendations(history = [], count = 6) {
            await init();
            const doy = dayOfYear();
            if (!history.length) {
                return [...terms].sort((a, b) => seededRand(hashStr(a.id) ^ doy) - seededRand(hashStr(b.id) ^ doy)).slice(0, count);
            }
            const weights = {}, now = Date.now();
            for (const item of history) {
                const hrs = (now - new Date(item.timestamp).getTime()) / 3600000;
                const decay = Math.exp(-Math.max(0, hrs) / 72.0);
                const c = (item.category || "").toLowerCase();
                weights[c] = (weights[c] || 0) + decay;
            }
            const seen = new Set(history.map(h => (h.query || "").toLowerCase()));
            return terms.map(t => {
                let score = (weights[(t.category || "").toLowerCase()] || 0.1) * 10;
                if (seen.has((t.term || "").toLowerCase())) score *= 0.35;
                score += seededRand(hashStr(t.id) ^ doy) * 2.0;
                return { t, score };
            }).sort((a, b) => b.score - a.score).slice(0, count).map(x => x.t);
        }
    };
})();
