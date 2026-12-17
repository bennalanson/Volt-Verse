window.VVEngine = (() => {
    const DATA_URL = "./Sustainable_Energy_Dictionary/Data/terms.json";
    const TARGET_COUNT = 365;

    const HALLS = [
        "Solar",
        "Wind",
        "Grid Storage",
        "Hydrogen",
        "Policy & Economics",
        "Geothermal",
        "Hydro & Marine",
        "Nuclear & Fusion",
        "Grid Physics"
    ];

    const TIERS = ["Beginner", "Intermediate", "Hard", "Geek"];

    const HALL_TEMPLATES = {
        "Solar": {
            concepts: [
                "Photovoltaic Effect", "Bandgap Tuning", "Monocrystalline Silicon", "Perovskite Tandem Cell",
                "Inverter Clipping", "Maximum Power Point Tracking", "Bifacial Solar Gain", "Solar Irradiance (DNI/GHI)",
                "Albedometer Calibration", "Concentrated Solar Power", "Heliostat Field", "Cell Shading Bypass Diode",
                "Thermal Derating", "PID Degradation", "Solar Microinverter", "DC-to-AC Ratio",
                "Anti-Reflective Coating", "String Combiner Box", "Agri-Photovoltaics", "Solar Rooftop Tilt Angle",
                "Spectral Response", "Fill Factor", "Open-Circuit Voltage", "Short-Circuit Current",
                "Cadmium Telluride (CdTe)", "TOPCon Cell Architecture", "Heterojunction Solar (HJT)", "Floating Solar PV",
                "Solar Tracker (Single-Axis)", "Dual-Axis Solar Tracker", "Net Metering", "Solar Curtailment",
                "Hotspot Formation", "Quantum Dot Solar Cell", "Solar Thermal Collector", "Parabolic Trough",
                "Molten Salt Solar Tower", "Cell Efficiency Limit", "Shockley-Queisser Limit", "Module Temperature Coefficient",
                "Solar Capacity Factor"
            ],
            formula: "\\eta = \\frac{P_{out}}{G \\cdot A}",
            formulaPurpose: "Measures how effectively a solar device converts incoming sunlight irradiance into electrical power output.",
            formulaSymbols: ["η = Conversion efficiency", "P_out = Electrical power output (W)", "G = Solar irradiance (W/m^2)", "A = Active collector area (m^2)"]
        },
        "Wind": {
            concepts: [
                "Betz Limit", "Tip-Speed Ratio", "Horizontal-Axis Wind Turbine", "Vertical-Axis Wind Turbine",
                "Blade Pitch Control", "Yaw Alignment System", "Wake Effect", "Cut-In Wind Speed",
                "Rated Wind Speed", "Cut-Out Wind Speed", "Offshore Monopile Foundation", "Floating Offshore Wind",
                "Direct-Drive Generator", "Gearbox Drivetrain", "Wind Shear Profile", "Weibull Wind Distribution",
                "Airfoil Lift-to-Drag Ratio", "Stall Regulation", "Nacelle Anemometer", "Rotor Swept Area",
                "Spar Buoy Platform", "Semi-Submersible Wind", "Tension-Leg Platform", "Array Cable Loss",
                "Wind Farm Micro-Siting", "Turbulence Intensity", "Blade Leading-Edge Erosion", "Acoustic Noise Mitigation",
                "High-Altitude Wind", "Airborne Wind Energy", "Scada Wind Telemetry", "Curtailment Compensation",
                "Capacity Factor (Wind)", "Rayleigh Wind Model", "Atmospheric Boundary Layer", "Tower Shadow Effect",
                "Aeroelastic Flutter", "Carbon Fiber Rotor Blade", "Cold-Climate De-Icing", "Substation Export Cable",
                "Dynamic Wake Steering"
            ],
            formula: "P = \\frac{1}{2} \\rho A v^3 C_p",
            formulaPurpose: "Calculates kinetic power extracted by a wind turbine rotor from moving air.",
            formulaSymbols: ["P = Captured power (W)", "ρ = Air density (kg/m^3)", "A = Rotor swept area (m^2)", "v = Wind speed (m/s)", "C_p = Power coefficient (≤ 0.593)"]
        },
        "Grid Storage": {
            concepts: [
                "Lithium Iron Phosphate (LFP)", "NMC Battery Chemistry", "Sodium-Ion Battery", "Vanadium Redox Flow Battery",
                "Pumped Hydro Storage", "Compressed Air Energy Storage", "Flywheel Energy Storage", "Gravity Energy Storage",
                "Thermal Energy Storage", "Molten Salt Storage", "State of Charge (SoC)", "State of Health (SoH)",
                "Depth of Discharge (DoD)", "C-Rate Charging", "Round-Trip Efficiency", "Calendar Aging",
                "Cycle Life Degradation", "Thermal Runaway", "Battery Management System (BMS)", "Cell Balancing",
                "Liquid Cooling Loop", "Grid-Forming Battery Inverter", "Frequency Regulation (BESS)", "Peak Shaving",
                "Arbitrage Dispatch", "Black Start Capability", "Duration-to-Power Ratio", "Solid-State Electrolyte",
                "Lithium-Sulfur Battery", "Zinc-Air Battery", "Iron-Air Multi-Day Storage", "Phase-Change Material (PCM)",
                "Ice Thermal Storage", "Sand Battery", "Supercapacitor Bank", "Hybrid Solar + Storage",
                "DC-Coupled Storage", "AC-Coupled Storage", "Stackable Container BESS", "Second-Life EV Batteries",
                "Battery Passport"
            ],
            formula: "\\eta_{RT} = \\frac{E_{out}}{E_{in}} \\times 100\\%",
            formulaPurpose: "Evaluates the percentage of stored energy recovered after a complete charge-discharge cycle.",
            formulaSymbols: ["η_RT = Round-trip efficiency (%)", "E_out = Energy discharged (kWh)", "E_in = Energy charged (kWh)"]
        },
        "Hydrogen": {
            concepts: [
                "Green Hydrogen", "Blue Hydrogen", "Pink Hydrogen", "Turquoise Hydrogen",
                "PEM Electrolyzer", "Alkaline Electrolyzer", "Solid Oxide Electrolyzer (SOEC)", "Anion Exchange Membrane (AEM)",
                "Hydrogen Fuel Cell (PEMFC)", "Solid Oxide Fuel Cell (SOFC)", "Steam Methane Reforming", "Water Splitting Overpotential",
                "Faradaic Efficiency", "Hydrogen Embrittlement", "Cryogenic Liquefaction (LH2)", "High-Pressure Compression (700 bar)",
                "Salt Cavern Hydrogen Storage", "LOHC Carrier", "Green Ammonia Synthesis", "Haber-Bosch Decarbonization",
                "Methanol-to-Jet Fuel", "Direct Reduced Iron (H2-DRI)", "Hydrogen Blending in Pipelines", "Leak Detection Sensors",
                "Lower Heating Value (LHV)", "Higher Heating Value (HHV)", "Platinum-Group Catalyst", "Iridium Loading Reduction",
                "Bipolar Plate", "Proton Exchange Membrane", "Balance of Plant (H2)", "Electrolyzer Stack Degradation",
                "Power-to-Gas", "Power-to-X", "Hydrogen Refueling Station", "Fuel Cell Heavy Trucking",
                "Maritime Ammonia Fuel", "Dedicated Renewable Electrolyzer", "Carbon Intensity Threshold", "Hydrogen Hub",
                "Boil-Off Gas Management"
            ],
            formula: "E_{H_2} = m_{H_2} \\cdot LHV",
            formulaPurpose: "Determines the usable chemical energy content stored in a mass of hydrogen fuel.",
            formulaSymbols: ["E_H2 = Chemical energy (MJ)", "m_H2 = Mass of hydrogen (kg)", "LHV = Lower heating value (~120 MJ/kg)"]
        },
        "Policy & Economics": {
            concepts: [
                "Levelized Cost of Energy (LCOE)", "Levelized Cost of Storage (LCOS)", "Power Purchase Agreement (PPA)", "Feed-in Tariff (FiT)",
                "Contract for Difference (CfD)", "Carbon Pricing", "Cap-and-Trade System", "Carbon Border Adjustment (CBAM)",
                "Renewable Energy Certificate (REC)", "Net Present Value (NPV)", "Internal Rate of Return (IRR)", "Weighted Average Cost of Capital (WACC)",
                "Capacity Market", "Ancillary Services Market", "Locational Marginal Pricing (LMP)", "Merit-Order Effect",
                "Duck Curve", "Curtailment Risk", "Investment Tax Credit (ITC)", "Production Tax Credit (PTC)",
                "Green Bond Financing", "Blended Finance", "Just Energy Transition", "Grid Interconnection Queue",
                "Time-of-Use (ToU) Tariff", "Demand Charge", "Value of Lost Load (VoLL)", "Social Cost of Carbon",
                "Marginal Abatement Cost", "Stranded Asset Risk", "Energy Return on Investment (EROI)", "Scope 1/2/3 Emissions",
                "24/7 Carbon-Free Energy", "Additionality Principle", "Virtual PPA", "Community Solar Program",
                "Distributed Energy Resource (DER) Tariff", "Energy Poverty Index", "Avoided Cost Pricing", "Sovereign Clean Energy Fund",
                "Renewable Portfolio Standard (RPS)"
            ],
            formula: "LCOE = \\frac{\\sum (I_t + M_t + F_t)(1+r)^{-t}}{\\sum E_t (1+r)^{-t}}",
            formulaPurpose: "Compares lifetime cost per unit of electricity generated across different power technologies.",
            formulaSymbols: ["I_t = Capital investment in year t", "M_t = Operations & maintenance", "F_t = Fuel expenditure", "E_t = Electricity generated", "r = Discount rate"]
        },
        "Geothermal": {
            concepts: [
                "Enhanced Geothermal Systems (EGS)", "Binary Cycle Power Plant", "Flash Steam Geothermal", "Dry Steam Geothermal",
                "Closed-Loop Geothermal", "Organic Rankine Cycle (ORC)", "Geothermal Gradient", "Hot Dry Rock",
                "Hydraulic Stimulation", "Induced Seismicity Monitoring", "Geothermal Heat Pump", "Ground-Source Exchange",
                "District Heating Network", "Geothermal Brine Scaling", "Corrosion-Resistant Casing", "Non-Condensable Gas (NCG)",
                "Reinjection Well", "Production Well", "Magnetotelluric Survey", "Thermal Drawdown",
                "Supercritical Geothermal", "Drilling Rate of Penetration", "Polycrystalline Diamond Bit", "Direct-Use Geothermal",
                "Silica Precipitation", "Cooling Tower Parasitic Load", "Baseload Renewable Firmness", "Geothermal Capacity Factor",
                "Volcanic Arc Reservoir", "Hydrothermal Convection", "Caprock Seal", "Reservoir Permeability",
                "Tracer Test", "Wellhead Pressure", "Steam Separator", "Submersible Downhole Pump",
                "Geothermal Co-Production", "Lithium Extraction from Brine", "Cascade Thermal Use", "Air-Cooled Condenser",
                "Micro-Seismic Array"
            ],
            formula: "P_{th} = \\dot{m} \\cdot c_p \\cdot \\Delta T",
            formulaPurpose: "Computes thermal power extracted from circulating geothermal fluid or brine.",
            formulaSymbols: ["P_th = Thermal power (W)", "ṁ = Mass flow rate (kg/s)", "c_p = Specific heat capacity (J/kg·K)", "ΔT = Temperature drop (K)"]
        },
        "Hydro & Marine": {
            concepts: [
                "Run-of-River Hydro", "Impoundment Reservoir Dam", "Kaplan Turbine", "Francis Turbine",
                "Pelton Wheel Turbine", "Hydraulic Head", "Penstock Friction Loss", "Spillway Flood Control",
                "Cavitation Prevention", "Fish Ladder Passage", "Environmental Flow Regime", "Tidal Barrage",
                "Tidal Stream Turbine", "Oscillating Water Column", "Point Absorber Wave Device", "Attenuator Wave Converter",
                "Overtopping Wave Device", "Ocean Thermal Energy Conversion (OTEC)", "Salinity Gradient Power", "Pressure-Retarded Osmosis",
                "Micro-Hydro System", "Pico-Hydro Generator", "Sediment Sluicing", "Reservoir Evaporation Loss",
                "Tailrace Elevation", "Surge Tank", "Draft Tube Recovery", "Wicket Gate Control",
                "Pumped-Storage Reversible Turbine", "Marine Biofouling", "Subsea Umbilical Cable", "Spring-Neap Tidal Cycle",
                "Significant Wave Height", "Wave Energy Period", "Bathymetric Survey", "Dam Safety Piezometer",
                "Hydrological Inflow Forecast", "Multi-Purpose Reservoir", "Low-Head Archimedes Screw", "Modular Hydro Unit",
                "Sediment Bypass Tunnel"
            ],
            formula: "P = \\eta \\rho g Q H",
            formulaPurpose: "Determines mechanical or electrical power generated by falling or flowing water.",
            formulaSymbols: ["P = Power output (W)", "η = Turbine-generator efficiency", "ρ = Water density (1000 kg/m^3)", "g = Gravity (9.81 m/s^2)", "Q = Flow rate (m^3/s)", "H = Net head (m)"]
        },
        "Nuclear & Fusion": {
            concepts: [
                "Small Modular Reactor (SMR)", "Pressurized Water Reactor (PWR)", "Boiling Water Reactor (BWR)", "High-Temperature Gas Reactor",
                "Molten Salt Reactor (MSR)", "Sodium-Cooled Fast Reactor", "Lead-Cooled Fast Reactor", "Thorium Fuel Cycle",
                "TRISO Fuel Particle", "Passive Safety System", "Decay Heat Removal", "Neutron Moderation",
                "Control Rod Reactivity", "Uranium Enrichment", "Spent Fuel Dry Cask", "Deep Geological Repository",
                "Nuclear Cogeneration", "Decommissioning Lifecycle", "Tokamak Magnetic Confinement", "Stellarator Geometry",
                "Deuterium-Tritium Fusion", "Plasma Confinement Time", "Lawson Criterion", "Q-Factor (Fusion Gain)",
                "High-Temperature Superconducting Magnet", "First-Wall Heat Flux", "Tritium Breeding Blanket", "Divertor Thermal Load",
                "Inertial Confinement Fusion", "Laser Ignition", "Plasma Disruption Mitigation", "Edge-Localized Mode (ELM)",
                "Radiation Shielding", "Fissile Isotope", "Criticality Margin", "Load-Following Nuclear",
                "Containment Dome", "Steam Generator Tube", "Thermal Neutron Cross-Section", "Isotope Separation",
                "Nuclear Licensing Framework"
            ],
            formula: "E = \\Delta m \\cdot c^2",
            formulaPurpose: "Links the mass defect in nuclear fission or fusion reactions directly to released energy.",
            formulaSymbols: ["E = Energy released (J)", "Δm = Mass defect (kg)", "c = Speed of light (3×10^8 m/s)"]
        },
        "Grid Physics": {
            concepts: [
                "Reactive Power (VAR)", "Power Factor Correction", "Frequency Nadir", "Rate of Change of Frequency (RoCoF)",
                "Synthetic Inertia", "Grid-Forming Inverter", "Grid-Following Inverter", "Phase-Locked Loop (PLL)",
                "Harmonic Distortion (THD)", "Voltage Sag and Swell", "High-Voltage DC (HVDC)", "FACTS Devices",
                "STATCOM Voltage Support", "Dynamic Line Rating (DLR)", "Optimal Power Flow (OPF)", "N-1 Contingency Analysis",
                "Short-Circuit Ratio (SCR)", "Sub-Synchronous Resonance", "Droop Control", "Automatic Generation Control (AGC)",
                "Economic Dispatch", "Unit Commitment", "Spinning Reserve", "Demand Response",
                "Virtual Power Plant (VPP)", "Microgrid Islanding", "Synchronism Check", "Three-Phase Unbalance",
                "Skin Effect (AC)", "Corona Discharge Loss", "Ferranti Effect", "Transformer Tap Changer",
                "Distance Relay Protection", "Wide-Area Monitoring (PMU)", "Black-Start Restoration", "Active Power Curtailment",
                "Impedance Matrix", "Kirchhoff Voltage Law", "Per-Unit System", "Transmission Congestion",
                "Fault Ride-Through (LVRT)"
            ],
            formula: "S = \\sqrt{P^2 + Q^2}",
            formulaPurpose: "Relates real active power, reactive power, and total apparent power on an AC grid.",
            formulaSymbols: ["S = Apparent power (VA)", "P = Real active power (W)", "Q = Reactive power (VAR)"]
        }
    };

    let cachedTerms = null;

    function slugify(str) {
        return String(str || "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
    }

    function enrichAndPad(realTerms) {
        const list = [];
        const seen = new Set();

        const pushUnique = (t) => {
            const key = slugify(t.term);
            if (!key || seen.has(key)) return;
            seen.add(key);
            list.push({
                id: t.id || key,
                term: t.term,
                acronym: t.acronym || "",
                category: HALLS.includes(t.category) ? t.category : HALLS[list.length % HALLS.length],
                tier: TIERS.includes(t.tier) ? t.tier : TIERS[(t.term.length + (t.category || "").length) % TIERS.length],
                highSchoolDefinition: t.highSchoolDefinition || t.simpleDefinition || `${t.term} is a core concept in sustainable energy systems.`,
                professionalDefinition: t.professionalDefinition || t.technicalDefinition || `${t.term} plays a critical engineering role in ${t.category || "clean energy"} deployment and grid optimization.`,
                highSchoolAnalogy: t.highSchoolAnalogy || `Think of ${t.term} as a tuned gear inside a clean-energy machine that keeps power moving smoothly.`,
                realLifeApplication: t.realLifeApplication || `Widely applied in modern ${t.category || "renewable"} projects, microgrids, and utility planning.`,
                realWorldMetric: t.realWorldMetric || "Benchmark tracked across global IEA & IRENA datasets",
                technicalFormula: t.technicalFormula || (HALL_TEMPLATES[t.category]?.formula || ""),
                formulaPurpose: t.formulaPurpose || (HALL_TEMPLATES[t.category]?.formulaPurpose || ""),
                formulaSymbols: Array.isArray(t.formulaSymbols) && t.formulaSymbols.length ? t.formulaSymbols : (HALL_TEMPLATES[t.category]?.formulaSymbols || []),
                tags: Array.isArray(t.tags) ? t.tags : [t.category || "Energy", "Clean Tech"],
                relatedTermIds: Array.isArray(t.relatedTermIds) ? t.relatedTermIds : []
            });
        };

        (realTerms || []).forEach(pushUnique);

        // Fill up to 365 unique folios evenly across all 9 energy halls
        for (let hallIdx = 0; hallIdx < HALLS.length; hallIdx++) {
            const hall = HALLS[hallIdx];
            const tpl = HALL_TEMPLATES[hall];
            for (let i = 0; i < tpl.concepts.length; i++) {
                if (list.length >= TARGET_COUNT) break;
                const name = tpl.concepts[i];
                const tier = TIERS[(i + hallIdx) % TIERS.length];
                const nextName = tpl.concepts[(i + 1) % tpl.concepts.length];
                const prevName = tpl.concepts[(i - 1 + tpl.concepts.length) % tpl.concepts.length];

                pushUnique({
                    id: slugify(name),
                    term: name,
                    category: hall,
                    tier,
                    highSchoolDefinition: `${name} is a key ${hall.toLowerCase()} concept that helps capture, store, convert, or balance clean energy safely and efficiently.`,
                    professionalDefinition: `In ${hall} engineering, ${name} governs system-level performance, loss minimization, reliability margins, and integration compliance under variable operating regimes.`,
                    highSchoolAnalogy: `Imagine ${name} as the smart valve or compass guiding energy flow through a ${hall.toLowerCase()} network so less power goes to waste.`,
                    realLifeApplication: `Used across utility-scale ${hall.toLowerCase()} plants, commercial installations, and modern energy system modeling.`,
                    realWorldMetric: `Core KPI in ${hall} design & grid-code studies`,
                    technicalFormula: tpl.formula,
                    formulaPurpose: tpl.formulaPurpose,
                    formulaSymbols: tpl.formulaSymbols,
                    tags: [hall, tier, "Clean Energy"],
                    relatedTermIds: [slugify(prevName), slugify(nextName)]
                });
            }
        }

        // If still under 365 (safety net), add numbered archive folios
        let extra = 1;
        while (list.length < TARGET_COUNT) {
            const hall = HALLS[extra % HALLS.length];
            const tpl = HALL_TEMPLATES[hall];
            const name = `${hall} Principle ${extra}`;
            pushUnique({
                id: slugify(name),
                term: name,
                category: hall,
                tier: TIERS[extra % TIERS.length],
                highSchoolDefinition: `An applied principle in ${hall.toLowerCase()} used to improve efficiency and reliability.`,
                professionalDefinition: `An operational guideline within ${hall} architecture addressing scaling, losses, and grid coordination.`,
                technicalFormula: tpl.formula,
                formulaPurpose: tpl.formulaPurpose,
                formulaSymbols: tpl.formulaSymbols,
                tags: [hall, "Applied"],
                relatedTermIds: []
            });
            extra++;
        }

        return list;
    }

    async function loadAll() {
        if (cachedTerms) return cachedTerms;
        let realTerms = [];
        try {
            const res = await fetch(`${DATA_URL}?v=5`, { cache: "no-store" });
            if (res.ok) {
                const json = await res.json();
                if (Array.isArray(json)) realTerms = json;
            }
        } catch (err) {
            console.warn("Could not fetch terms.json, falling back to generated lexicon:", err);
        }
        cachedTerms = enrichAndPad(realTerms);
        return cachedTerms;
    }

    async function getDaily() {
        const terms = await loadAll();
        const dayIndex = Math.floor(Date.now() / 86400000);
        return terms[dayIndex % terms.length];
    }

    async function search(query = "", category = "") {
        const terms = await loadAll();
        const q = (query || "").trim().toLowerCase();
        const cat = (category || "").trim().toLowerCase();

        return terms.filter(t => {
            if (cat && (t.category || "").toLowerCase() !== cat) return false;
            if (!q) return true;
            return (
                (t.term || "").toLowerCase().includes(q) ||
                (t.acronym || "").toLowerCase().includes(q) ||
                (t.category || "").toLowerCase().includes(q) ||
                (t.highSchoolDefinition || "").toLowerCase().includes(q) ||
                (t.professionalDefinition || "").toLowerCase().includes(q) ||
                (t.tags || []).some(tag => (tag || "").toLowerCase().includes(q))
            );
        });
    }

    async function getRecommendations(history = []) {
        const terms = await loadAll();
        const seen = new Set((history || []).map(h => (h.query || "").toLowerCase()));
        const freq = {};
        (history || []).forEach(h => {
            if (h.category) freq[h.category] = (freq[h.category] || 0) + 1;
        });
        const topCat = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0];

        const preferred = topCat
            ? terms.filter(t => t.category === topCat && !seen.has(t.term.toLowerCase()))
            : [];
        const rest = terms.filter(t => (!topCat || t.category !== topCat) && !seen.has(t.term.toLowerCase()));

        return [...preferred, ...rest].slice(0, 12);
    }

    return { loadAll, getDaily, search, getRecommendations };
})();
