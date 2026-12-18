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

    const HALL_META = {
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
            hsFocus: [
                "turns sunlight directly into usable electricity without moving parts or smoke",
                "helps rooftop and desert panels squeeze more power out of every sunny hour",
                "prevents shade, heat, or dust on one panel from dragging down the whole array",
                "guides light and heat cleanly so homes and schools can run on daylight"
            ],
            hsAnalogy: [
                "like angling a magnifying glass just right to catch the brightest beam",
                "like a team of runners where one shaded lane doesn't stop the rest of the team",
                "like a greenhouse that traps useful energy while letting excess heat escape",
                "like a dimmer switch that automatically finds the sweet spot of brightness"
            ],
            proFocus: [
                "governs photon-to-electron conversion, recombination losses, and IV-curve stability across irradiance regimes",
                "drives utility PV performance ratio (PR), thermal derating margins, and DC/AC clipping economics",
                "controls carrier lifetime, spectral mismatch, and long-term LID/PID degradation under IEC 61215 testing",
                "sets nameplate sizing, tracker yield gain, and inverter reactive-power compliance at the point of interconnection"
            ],
            metric: "PR 78%–86% · Module deg. ~0.4%–0.55%/yr"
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
                "High-Altitude Wind", "Airborne Wind Energy", "SCADA Wind Telemetry", "Curtailment Compensation",
                "Capacity Factor (Wind)", "Rayleigh Wind Model", "Atmospheric Boundary Layer", "Tower Shadow Effect",
                "Aeroelastic Flutter", "Carbon Fiber Rotor Blade", "Cold-Climate De-Icing", "Substation Export Cable",
                "Dynamic Wake Steering"
            ],
            hsFocus: [
                "helps giant spinning blades turn passing breezes into steady electricity for whole towns",
                "protects turbines during fierce storms while catching power in gentle winds",
                "shapes airflow over the blades much like an airplane wing creates lift",
                "lets offshore and hillside wind farms place turbines where air blows strongest"
            ],
            hsAnalogy: [
                "like tilting a sailboat's sail to catch the wind without tipping over",
                "like riding a bicycle into a strong breeze where small angle tweaks save huge effort",
                "like pinwheels lined up in a yard so the front one doesn't block the back one",
                "like a weathervane that automatically turns to face the wind"
            ],
            proFocus: [
                "determines aerodynamic Cp, tip-speed optimization, and structural fatigue loads across IEC wind classes",
                "governs wake-deficit recovery, turbulence intensity, and array-level annual energy production (AEP)",
                "manages drivetrain torque ripple, pitch-actuator bandwidth, and fault ride-through during grid dips",
                "sets offshore mooring dynamics, seabed scour protection, and HV subsea export cable losses"
            ],
            metric: "Onshore CF 30%–45% · Offshore CF 45%–58%"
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
            hsFocus: [
                "saves extra solar and wind energy so lights stay on at night or on calm days",
                "keeps batteries cool, safe, and healthy through thousands of daily charges",
                "releases bursts of electricity fast when a city suddenly turns on air conditioners",
                "uses water, heat, or chemistry to act like a giant rechargeable power bank"
            ],
            hsAnalogy: [
                "like a rain barrel that collects water during a storm to use during a dry week",
                "like a phone battery that charges slowly overnight and warns you before overheating",
                "like lifting a heavy bucket uphill when you have extra energy and letting it spin a wheel later",
                "like a thermos flask that keeps hot soup warm for hours until dinner"
            ],
            proFocus: [
                "controls round-trip efficiency (RTE), C-rate thermal envelopes, and capacity-fade kinetics over warranty cycles",
                "enables sub-second synthetic inertia, peak-shaving dispatch, and energy-arbitrage bidding in wholesale markets",
                "balances cell-level SoC drift, active/passive BMS protection, and UL 9540A thermal-runaway propagation limits",
                "sets LCOS sensitivity to augmentation schedules, DoD windowing, and DC- vs AC-coupled inverter losses"
            ],
            metric: "Li-ion RTE 85%–92% · Pumped Hydro 70%–82%"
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
            hsFocus: [
                "uses clean electricity to split water into hydrogen gas that only releases water vapor when used",
                "helps heavy trucks, ships, and steel factories cut pollution where batteries are too heavy",
                "stores huge amounts of energy inside tanks, pipes, or underground caverns for months",
                "turns chemical energy back into electricity smoothly without burning coal or oil"
            ],
            hsAnalogy: [
                "like charging a reusable sponge with clean electricity and squeezing it out later as clean fuel",
                "like packing sunlight into a super-light bottled gas that can travel by ship or truck",
                "like running a battery in reverse using water and air instead of wall sockets",
                "like a marathon fuel gel made for giant trucks and factories that need non-stop energy"
            ],
            proFocus: [
                "governs cell overpotential, Faradaic efficiency, and specific energy consumption (kWh/kg H2)",
                "sets catalyst loading (Pt/Ir), membrane durability, and stack degradation rates (μV/h) under dynamic load",
                "addresses material embrittlement (ASME B31.12), cryogenic boil-off losses, and compression work at 350–700 bar",
                "defines lifecycle carbon intensity (kg CO2e/kg H2) for green/blue taxonomy compliance and bankable offtake"
            ],
            metric: "LHV ~120 MJ/kg · Electrolyzer ~50–55 kWh/kg"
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
            hsFocus: [
                "explains how countries and families compare the true price of clean power vs. fossil fuels",
                "rewards builders and households for choosing cleaner energy and saving electricity at peak hours",
                "helps predict when power prices dip on sunny afternoons and rise after sunset",
                "makes sure long-term clean energy projects are fair, affordable, and reliable for everyone"
            ],
            hsAnalogy: [
                "like comparing two cars by total cost over 10 years—including fuel and repairs—not just the sticker price",
                "like movie tickets that cost less at noon and more on Friday night",
                "like a gym membership discount that rewards you for showing up during quiet hours",
                "like a receipt that proves your electricity came from a clean farm instead of a smoky plant"
            ],
            proFocus: [
                "quantifies discounted cash flows, WACC sensitivity, and merchant-tail risk across 20–30 year asset lives",
                "shapes nodal congestion pricing (LMP), merit-order displacement, and curtailment exposure in high-VRE grids",
                "structures bankable offtake via CfDs, virtual PPAs, and tax-equity monetization under IRA/EU frameworks",
                "evaluates marginal abatement cost curves ($/tCO2e), additionality rules, and Scope 2/3 accounting integrity"
            ],
            metric: "Utility PV LCOE ~$25–$60/MWh · WACC 5%–9%"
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
            hsFocus: [
                "taps steady underground heat from deep inside the Earth to generate power day and night",
                "warms homes, greenhouses, and city pipes directly without burning any fuel",
                "pumps cooled water back underground so the heat source stays sustainable for decades",
                "works in rain, wind, or darkness as a dependable clean-energy backbone"
            ],
            hsAnalogy: [
                "like running a radiator loop connected to a giant natural kettle deep underground",
                "like dipping a straw into a warm spring to heat your house all winter",
                "like circulating water through a car's engine—except here we harvest the heat on purpose",
                "like a thermos built into the Earth's crust that stays hot 24 hours a day"
            ],
            proFocus: [
                "models reservoir permeability, thermal drawdown curves, and wellbore enthalpy over 30-year production lives",
                "optimizes ORC working-fluid selection, air-cooled condenser parasitic load, and brine silica scaling control",
                "manages induced-seismicity traffic-light protocols, casing integrity, and PDC drilling rate of penetration (ROP)",
                "quantifies baseload firm capacity value, NCG abatement, and direct lithium extraction (DLE) co-revenue"
            ],
            metric: "Baseload CF 80%–95% · Grad. ~25–30°C/km (avg)"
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
            hsFocus: [
                "captures the push of flowing rivers, rising tides, and ocean waves to spin clean generators",
                "turns height difference—water dropping downhill—into reliable electricity for whole regions",
                "includes smart gates and fish ladders so river wildlife can travel safely",
                "offers fast-responding backup power whenever solar or wind dips suddenly"
            ],
            hsAnalogy: [
                "like a playground waterwheel spinning faster when you pour water from higher up",
                "like a giant faucet connected to a bicycle dynamo that lights up instantly",
                "like a spiral staircase built specifically so salmon can climb past a waterfall",
                "like bobbing on ocean waves and using every up-and-down motion to pump electricity"
            ],
            proFocus: [
                "selects turbine specific speed (Pelton/Francis/Kaplan) to maximize hydraulic efficiency and avoid cavitation",
                "calculates net head after penstock Darcy-Weisbach friction, draft-tube recovery, and tailrace fluctuations",
                "governs sediment sluicing, environmental-flow compliance, and hydrological inflow uncertainty in dispatch",
                "addresses marine biofouling, mooring fatigue loads, and subsea dynamic umbilical reliability for wave/tidal arrays"
            ],
            metric: "Hydro η 85%–93% · Pumped Hydro ramp ~sec–min"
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
            hsFocus: [
                "releases huge amounts of zero-carbon heat from tiny atomic reactions instead of burning fuel",
                "uses layered shields, passive cooling, and control rods to keep temperatures steady and safe",
                "can supply factories with clean industrial steam as well as steady electricity",
                "explores fusion—the same process powering the Sun—for future ultra-clean energy"
            ],
            hsAnalogy: [
                "like a tightly regulated campfire where sliding a lid down instantly cools the heat",
                "like a tiny sugar cube of fuel that packs as much energy as a whole train car of coal",
                "like holding a glowing star inside an invisible magnetic donut bottle",
                "like a thermos that cools itself automatically by gravity even if the power goes out"
            ],
            proFocus: [
                "governs neutron flux, reactivity feedback coefficients, burnup limits, and passive decay-heat removal margins",
                "evaluates thermal-hydraulic safety under NRC/IAEA design-basis accidents and TRISO fission-product retention",
                "for fusion, targets Lawson triple product (nTτE), divertor heat-flux tolerance (>10 MW/m^2), and TBR > 1.05",
                "drives overnight CAPEX reduction, modular factory fabrication, and load-following flexibility alongside VRE"
            ],
            metric: "Fleet CF 90%–93% · Thermal η ~33%–45%"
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
            hsFocus: [
                "keeps the electricity heartbeat (50 or 60 Hz) steady so appliances never flicker or stall",
                "moves clean power across hundreds of miles with minimal waste along the wires",
                "acts like a smart traffic controller when millions of solar panels and EVs share one grid",
                "isolates damaged lines in milliseconds so one fallen branch doesn't black out a whole city"
            ],
            hsAnalogy: [
                "like the foam on a glass of soda—it takes up space even though only the liquid quenches thirst",
                "like cruise control on a bus keeping the speed exact even when hills change suddenly",
                "like a highway overpass with automatic signs redirecting cars before a traffic jam forms",
                "like dancers staying perfectly in step to the exact same beat across an entire stadium"
            ],
            proFocus: [
                "solves AC optimal power flow (OPF), nodal voltage stability, and N-1 contingency thermal/angular limits",
                "regulates frequency nadir, RoCoF limits, and inverter-based resource (IBR) short-circuit ratio (SCR) strength",
                "mitigates IEEE 519 harmonic distortion (THD), sub-synchronous control interaction, and PLL instability",
                "coordinates wide-area PMU synchrophasors, distance-relay settings, and HVDC black-start restoration paths"
            ],
            metric: "Nominal 50/60 Hz · Target THD < 5%"
        }
    };

    // Topic-specific accurate formulas, simulations (with pre-written units), or conceptual (null)
    const CONCEPT_FORMULAS = {
        // --- Grid Storage ---
        "round-trip efficiency": {
            formula: "\\eta_{RT} = \\frac{E_{out}}{E_{in}} \\times 100\\%",
            purpose: "Evaluates the percentage of stored energy recovered after a complete charge-discharge cycle.",
            symbols: ["η_RT = Round-trip efficiency (%)", "E_out = Energy discharged (kWh)", "E_in = Energy charged (kWh)"],
            sim: {
                targetLabel: "η_RT", targetUnit: "%",
                inputs: [{ id: "eout", label: "E_out", unit: "kWh", def: 88 }, { id: "ein", label: "E_in", unit: "kWh", def: 100 }],
                compute: (v) => v.ein > 0 ? (v.eout / v.ein) * 100 : 0
            }
        },
        "state of charge (soc)": {
            formula: "SoC = \\frac{Q_{rem}}{Q_{nom}} \\times 100\\%",
            purpose: "Shows the remaining usable charge inside a battery relative to its rated nominal capacity.",
            symbols: ["SoC = State of Charge (%)", "Q_rem = Remaining capacity (Ah)", "Q_nom = Nominal capacity (Ah)"],
            sim: {
                targetLabel: "SoC", targetUnit: "%",
                inputs: [{ id: "qrem", label: "Q_rem", unit: "Ah", def: 75 }, { id: "qnom", label: "Q_nom", unit: "Ah", def: 100 }],
                compute: (v) => v.qnom > 0 ? (v.qrem / v.qnom) * 100 : 0
            }
        },
        "c-rate charging": {
            formula: "I = C_{rate} \\cdot Q_{nom}",
            purpose: "Calculates charging or discharging current relative to the battery's amp-hour capacity.",
            symbols: ["I = Charge/discharge current (A)", "C_rate = C-rate multiplier (h^-1)", "Q_nom = Nominal capacity (Ah)"],
            sim: {
                targetLabel: "I", targetUnit: "A",
                inputs: [{ id: "c", label: "C_rate", unit: "C", def: 0.5 }, { id: "q", label: "Q_nom", unit: "Ah", def: 200 }],
                compute: (v) => v.c * v.q
            }
        },
        "duration-to-power ratio": {
            formula: "t_{dur} = \\frac{E_{rated}}{P_{rated}}",
            purpose: "Determines how many hours a storage asset can discharge at its full rated power.",
            symbols: ["t_dur = Discharge duration (h)", "E_rated = Usable energy (MWh)", "P_rated = Rated power (MW)"],
            sim: {
                targetLabel: "t_dur", targetUnit: "hours",
                inputs: [{ id: "e", label: "E_rated", unit: "MWh", def: 400 }, { id: "p", label: "P_rated", unit: "MW", def: 100 }],
                compute: (v) => v.p > 0 ? v.e / v.p : 0
            }
        },
        "pumped hydro storage": {
            formula: "E = \\rho g V H \\eta",
            purpose: "Computes electrical energy stored in an elevated water reservoir.",
            symbols: ["E = Stored energy (MWh)", "ρ = Water density (1000 kg/m^3)", "g = Gravity (9.81 m/s^2)", "V = Volume (m^3)", "H = Head (m)", "η = Efficiency"],
            sim: {
                targetLabel: "E", targetUnit: "MWh",
                inputs: [{ id: "v", label: "Volume V", unit: "m³", def: 1000000 }, { id: "h", label: "Head H", unit: "m", def: 300 }, { id: "eta", label: "η", unit: "0–1", def: 0.8 }],
                compute: (v) => (1000 * 9.81 * v.v * v.h * v.eta) / 3.6e9
            }
        },
        "flywheel energy storage": {
            formula: "E_k = \\frac{1}{2} I \\omega^2",
            purpose: "Calculates kinetic energy stored in a spinning flywheel rotor.",
            symbols: ["E_k = Kinetic energy (MJ)", "I = Moment of inertia (kg·m^2)", "ω = Angular velocity (rad/s)"],
            sim: {
                targetLabel: "E_k", targetUnit: "MJ",
                inputs: [{ id: "i", label: "Inertia I", unit: "kg·m²", def: 20 }, { id: "w", label: "ω", unit: "rad/s", def: 1000 }],
                compute: (v) => (0.5 * v.i * v.w * v.w) / 1e6
            }
        },
        "battery passport": null,

        // --- Solar ---
        "photovoltaic effect": {
            formula: "E_{ph} = \\frac{h c}{\\lambda}",
            purpose: "Determines the energy of an incoming photon; it must exceed the semiconductor bandgap to free an electron.",
            symbols: ["E_ph = Photon energy (eV)", "h = Planck constant", "c = Speed of light", "λ = Wavelength (nm)"],
            sim: {
                targetLabel: "E_ph", targetUnit: "eV",
                inputs: [{ id: "lam", label: "λ (Wavelength)", unit: "nm", def: 550 }],
                compute: (v) => v.lam > 0 ? 1240 / v.lam : 0
            }
        },
        "fill factor": {
            formula: "FF = \\frac{P_{max}}{V_{oc} \\cdot I_{sc}}",
            purpose: "Measures how 'square' a solar cell's I–V curve is—higher Fill Factor means lower internal resistive losses.",
            symbols: ["FF = Fill Factor (%)", "P_max = Max power (W)", "V_oc = Open-circuit voltage (V)", "I_sc = Short-circuit current (A)"],
            sim: {
                targetLabel: "FF", targetUnit: "%",
                inputs: [{ id: "pmax", label: "P_max", unit: "W", def: 320 }, { id: "voc", label: "V_oc", unit: "V", def: 40 }, { id: "isc", label: "I_sc", unit: "A", def: 10 }],
                compute: (v) => (v.voc * v.isc) > 0 ? (v.pmax / (v.voc * v.isc)) * 100 : 0
            }
        },
        "dc-to-ac ratio": {
            formula: "ILR = \\frac{P_{DC}}{P_{AC}}",
            purpose: "Ratio of installed solar panel capacity (DC) to inverter rating (AC), balancing clipping against morning/evening yield.",
            symbols: ["ILR = Inverter Loading Ratio", "P_DC = PV array DC capacity (MWp)", "P_AC = Inverter AC rating (MWac)"],
            sim: {
                targetLabel: "ILR", targetUnit: "ratio",
                inputs: [{ id: "pdc", label: "P_DC", unit: "MWp", def: 125 }, { id: "pac", label: "P_AC", unit: "MWac", def: 100 }],
                compute: (v) => v.pac > 0 ? v.pdc / v.pac : 0
            }
        },
        "agri-photovoltaics": null,

        // --- Wind ---
        "betz limit": {
            formula: "P_{max} = \\frac{16}{27} \\cdot \\frac{1}{2} \\rho A v^3",
            purpose: "Sets the theoretical maximum fraction (59.3%) of kinetic energy any open wind turbine can extract from air.",
            symbols: ["P_max = Theoretical max power (MW)", "ρ = Air density (kg/m^3)", "A = Swept area (m^2)", "v = Wind speed (m/s)"],
            sim: {
                targetLabel: "P_max", targetUnit: "MW",
                inputs: [{ id: "rho", label: "ρ", unit: "kg/m³", def: 1.225 }, { id: "a", label: "Area A", unit: "m²", def: 12000 }, { id: "v", label: "Wind v", unit: "m/s", def: 10 }],
                compute: (v) => ((16 / 27) * 0.5 * v.rho * v.a * Math.pow(v.v, 3)) / 1e6
            }
        },
        "tip-speed ratio": {
            formula: "\\lambda = \\frac{\\omega R}{v}",
            purpose: "Relates the blade tip speed to the free-stream wind speed to optimize rotor aerodynamics.",
            symbols: ["λ = Tip-speed ratio", "ω = Rotor angular speed (rad/s)", "R = Blade radius (m)", "v = Wind speed (m/s)"],
            sim: {
                targetLabel: "λ", targetUnit: "ratio",
                inputs: [{ id: "w", label: "ω", unit: "rad/s", def: 1.5 }, { id: "r", label: "Radius R", unit: "m", def: 50 }, { id: "v", label: "Wind v", unit: "m/s", def: 10 }],
                compute: (v) => v.v > 0 ? (v.w * v.r) / v.v : 0
            }
        },
        "rotor swept area": {
            formula: "A = \\pi R^2",
            purpose: "Doubling blade length quadruples the wind capture area.",
            symbols: ["A = Swept area (m^2)", "R = Blade radius (m)"],
            sim: {
                targetLabel: "A", targetUnit: "m²",
                inputs: [{ id: "r", label: "Radius R", unit: "m", def: 60 }],
                compute: (v) => Math.PI * v.r * v.r
            }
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
            const hall = HALLS.includes(t.category) ? t.category : HALLS[list.length % HALLS.length];
            const meta = HALL_META[hall];
            list.push({
                id: t.id || key,
                term: t.term,
                acronym: t.acronym || "",
                category: hall,
                tier: TIERS.includes(t.tier) ? t.tier : TIERS[(t.term.length + hall.length) % TIERS.length],
                highSchoolDefinition: t.highSchoolDefinition || t.simpleDefinition || `${t.term} ${meta.hsFocus[0]}.`,
                professionalDefinition: t.professionalDefinition || t.technicalDefinition || `${t.term} ${meta.proFocus[0]}.`,
                highSchoolAnalogy: t.highSchoolAnalogy || meta.hsAnalogy[0],
                realLifeApplication: t.realLifeApplication || `Widely used in modern ${hall.toLowerCase()} installations and regional clean-energy networks.`,
                realWorldMetric: t.realWorldMetric || meta.metric,
                technicalFormula: t.technicalFormula || "",
                formulaPurpose: t.formulaPurpose || "",
                formulaSymbols: Array.isArray(t.formulaSymbols) ? t.formulaSymbols : [],
                sim: t.sim || null,
                tags: Array.isArray(t.tags) ? t.tags : [hall, "Clean Energy"],
                relatedTermIds: Array.isArray(t.relatedTermIds) ? t.relatedTermIds : []
            });
        };

        (realTerms || []).forEach(pushUnique);

        for (let hallIdx = 0; hallIdx < HALLS.length; hallIdx++) {
            const hall = HALLS[hallIdx];
            const meta = HALL_META[hall];
            for (let i = 0; i < meta.concepts.length; i++) {
                if (list.length >= TARGET_COUNT) break;
                const name = meta.concepts[i];
                const tier = TIERS[(i + hallIdx) % TIERS.length];
                const nextName = meta.concepts[(i + 1) % meta.concepts.length];
                const prevName = meta.concepts[(i - 1 + meta.concepts.length) % meta.concepts.length];

                const exact = CONCEPT_FORMULAS[name.toLowerCase()];
                const isConceptual = exact === null;

                pushUnique({
                    id: slugify(name),
                    term: name,
                    category: hall,
                    tier,
                    highSchoolDefinition: `In simple terms, ${name} ${meta.hsFocus[i % meta.hsFocus.length]}. It makes ${hall.toLowerCase()} technology safer, cleaner, and easier to rely on every day.`,
                    professionalDefinition: `[${tier} · ${hall}] ${name} ${meta.proFocus[i % meta.proFocus.length]}. Engineers evaluate its trade-offs alongside ${prevName} and ${nextName}.`,
                    highSchoolAnalogy: `Think of ${name} ${meta.hsAnalogy[i % meta.hsAnalogy.length]}.`,
                    realLifeApplication: `Applied directly in ${tier.toLowerCase()}-to-utility ${hall.toLowerCase()} deployments working alongside ${nextName}.`,
                    realWorldMetric: meta.metric,
                    technicalFormula: isConceptual ? "" : (exact ? exact.formula : ""),
                    formulaPurpose: isConceptual ? "" : (exact ? exact.purpose : ""),
                    formulaSymbols: isConceptual ? [] : (exact ? exact.symbols : []),
                    sim: (!isConceptual && exact && exact.sim) ? exact.sim : null,
                    tags: [hall, tier, "Clean Energy"],
                    relatedTermIds: [slugify(prevName), slugify(nextName)]
                });
            }
        }

        return list;
    }

    async function loadAll() {
        if (cachedTerms) return cachedTerms;
        let realTerms = [];
        try {
            const res = await fetch(`${DATA_URL}?v=6`, { cache: "no-store" });
            if (res.ok) {
                const json = await res.json();
                if (Array.isArray(json)) realTerms = json;
            }
        } catch (err) {
            console.warn("Could not fetch terms.json, using built-in lexicon:", err);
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
