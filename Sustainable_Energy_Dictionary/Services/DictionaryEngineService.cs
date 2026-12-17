using System.Text.Json;
using Raffinert.FuzzySharp;
using Sustainable_Energy_Dictionary.Models;

namespace Sustainable_Energy_Dictionary.Services
{
    public class DictionaryEngineService
    {
        private readonly List<EnergyTerm> _terms;

        private record DomainSpec(
            string Formula,
            string Purpose,
            string[] Symbols,
            string RealLife,
            string Metric,
            string Analogy,
            string HsCore,
            string ProCore
        );

        public DictionaryEngineService(IWebHostEnvironment env)
        {
            var path = Path.Combine(env.WebRootPath, "data", "terms.json");
            if (File.Exists(path))
            {
                var json = File.ReadAllText(path);
                _terms = JsonSerializer.Deserialize<List<EnergyTerm>>(json,
                    new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new();
            }
            else
            {
                _terms = new();
            }

            EnrichCoreTerms();
            Ensure365Topics();
        }

        private static Dictionary<string, DomainSpec> GetDomainSpecs() => new(StringComparer.OrdinalIgnoreCase)
        {
            ["Solar"] = new(
                "P = G \\cdot A \\cdot \\eta_{pv} \\cdot (1 - \\beta\\,\\Delta T)",
                "Calculates real electrical power produced by a solar array under actual sunlight and rooftop heat. Use this when sizing rooftop panels or predicting summer output drops.",
                new[] { "P (Watts): Actual electrical power output", "G (W/m²): Incoming sunlight intensity (irradiance)", "A (m²): Surface area of panels", "η_pv: Panel conversion efficiency (typically 0.20–0.24)", "β·ΔT: Heat loss factor as panels warm above 25°C" },
                "Used today in solar farms from the Mojave Desert to rooftop microgrids across Southeast Asia, Australia, and Europe to match daytime air-conditioning demand.",
                "Commercial silicon panels: 20%–24% efficiency",
                "Think of sunlight like rain falling on a roof: the wider the roof (A) and the heavier the rain (G), the more water you collect—though hot roofs cause some to evaporate (β·ΔT).",
                "focuses on how sunlight (photons) is captured cleanly by semiconductor materials and turned into steady electricity without moving parts or exhaust.",
                "optimizes spectral absorption, junction recombination losses, irradiance tracking, and thermal derating to maximize utility-scale yield and lower $/MWh."
            ),
            ["Wind"] = new(
                "P = \\tfrac{1}{2}\\,\\rho\\,A\\,v^{3}\\,C_p",
                "Determines wind power captured by turbine blades. Use this when choosing turbine sites—because wind speed is cubed (v³), doubling wind speed yields 8× more energy.",
                new[] { "P (Watts): Power extracted from the wind", "ρ (kg/m³): Air density (~1.225 at sea level)", "A (m²): Swept circular area of blades (πr²)", "v (m/s): Wind speed cubed—the dominant lever", "C_p: Power coefficient (Betz limit max ≈ 0.593)" },
                "Drives offshore wind corridors in the North Sea, coastal Asia, and onshore plains powering millions of homes with zero fuel cost.",
                "Offshore capacity factor: 40%–55%",
                "Like a sailboat catching a gust: a slightly stronger breeze pushes far harder than you'd expect, which is why tall turbines sit higher where winds blow faster and steadier.",
                "explains how moving air spins aerodynamic blades to turn kinetic energy into clean electricity day and night.",
                "addresses aerodynamic torque, Betz-limit blade pitch control, wake interference across turbine arrays, and drivetrain fatigue loading."
            ),
            ["Grid Storage"] = new(
                "E_{usable} = C_{nom} \\cdot DoD \\cdot \\eta_{rt}",
                "Tells you how much electricity a battery bank can actually deliver after accounting for safe discharge limits and round-trip heat losses. Use this when planning backup power.",
                new[] { "E_usable (kWh): Electricity you can actually use", "C_nom (kWh): Total nameplate battery capacity", "DoD: Depth of Discharge allowed (e.g., 0.80–0.90)", "η_rt: Round-trip efficiency (typically 0.85–0.90)" },
                "Deployed in giant battery parks (California, Texas, South Australia) to store midday solar energy and release it smoothly after sunset.",
                "LFP round-trip efficiency: 86%–90%",
                "Like a water tank where you never drain the bottom mud (DoD) and lose a tiny splash while pumping water in and out (η_rt).",
                "shows how excess clean power from sunny or windy hours is saved safely and released later when homes turn on lights at night.",
                "governs cell degradation, C-rate thermal management, state-of-charge estimation, frequency regulation, and arbitrage dispatch."
            ),
            ["Hydrogen"] = new(
                "2H_2O_{(l)} \\xrightarrow{\\text{elec.}} 2H_{2(g)} + O_{2(g)}",
                "Represents water electrolysis splitting pure water into green hydrogen and oxygen. Use this to evaluate industrial clean-fuel production from surplus renewable electricity.",
                new[] { "H₂O: Liquid water fed into the electrolyzer", "Electricity: Clean power driving the reaction", "H₂: Hydrogen gas stored as high-density fuel", "O₂: Clean oxygen byproduct" },
                "Emerging in green steel mills in Sweden, ammonia shipping corridors, and heavy-duty truck fleets where batteries are too heavy.",
                "Electrolyzer demand: ~50–55 kWh per kg H₂",
                "Think of electrolysis as reversing a battery—using renewable electricity to split water so energy can be bottled and carried to steel furnaces or ships.",
                "demonstrates how clean electricity turns ordinary water into a storable zero-carbon fuel for heavy industry and transport.",
                "evaluates PEM/alkaline stack overpotential, Faradaic efficiency, compression energy penalty, and pipeline embrittlement mitigation."
            ),
            ["Geothermal"] = new(
                "Q = \\dot{m} \\cdot c_p \\cdot (T_{in} - T_{out})",
                "Calculates thermal power harvested from underground hot water or rock. Use this when designing district heating loops or baseload geothermal steam plants.",
                new[] { "Q (Watts): Heat energy captured per second", "ṁ (kg/s): Mass flow rate of circulating fluid", "c_p (J/kg·K): Specific heat capacity of fluid", "T_in − T_out (K): Temperature drop as heat is extracted" },
                "Supplies steady 24/7 power and heating across Iceland, Indonesia, New Zealand, and the western United States regardless of weather.",
                "Baseload capacity factor: 80%–95%",
                "Like dipping a cold metal spoon into hot soup: the faster fresh fluid moves through deep warm rock, the more steady heat you bring to the surface.",
                "taps Earth's natural internal heat to produce constant, weather-proof electricity and building warmth.",
                "models reservoir enthalpy decline, binary Organic Rankine Cycle efficiency, reinjection pressure balance, and micro-seismic risk."
            ),
            ["Hydro & Marine"] = new(
                "P = \\rho \\cdot g \\cdot Q \\cdot H \\cdot \\eta",
                "Measures power generated by falling or flowing water. Use this when estimating hydroelectric dam output or pumped-storage gravity batteries.",
                new[] { "P (Watts): Electrical power output", "ρ (kg/m³): Water density (1000 kg/m³)", "g (m/s²): Gravity (9.81 m/s²)", "Q (m³/s): Water flow rate through turbines", "H (m): Vertical drop height (hydraulic head)", "η: Turbine + generator efficiency (~0.85–0.92)" },
                "Accounts for the world's largest share of renewable electricity today, from Norway's mountain reservoirs to river turbines and tidal barrages.",
                "Pumped hydro efficiency: 75%–82%",
                "Water held high behind a dam is like a giant stone lifted on a shelf—the higher the drop (H) and the wider the waterfall (Q), the more power it creates falling down.",
                "turns the pull of gravity on moving rivers, tides, and reservoirs into reliable electricity.",
                "integrates penstock head-loss, cavitation margins, Kaplan/Pelton runner selection, and ecological minimum-flow constraints."
            ),
            ["Nuclear & Fusion"] = new(
                "E = \\Delta m \\cdot c^{2}",
                "Links tiny losses in atomic mass directly to enormous heat energy released during fission or fusion. Use this to understand why a pellet of fuel produces megawatts of clean heat.",
                new[] { "E (Joules): Thermal energy released", "Δm (kg): Mass defect converted into energy", "c (m/s): Speed of light (~3×10⁸ m/s), squared" },
                "Provides zero-carbon baseload electricity in France, Japan, South Korea, and the US while small modular reactors (SMRs) target industrial heat.",
                "Capacity factor: ~90%–93%",
                "Unlike burning wood where atoms merely rearrange, nuclear reactions unlock energy tightly locked inside the atom's core—producing millions of times more heat per gram.",
                "releases vast carbon-free heat from atomic nuclei to boil steam and spin grid turbines continuously.",
                "covers neutron economy, reactivity feedback coefficients, passive decay-heat removal, and high-burnup fuel cycles."
            ),
            ["Policy & Economics"] = new(
                "LCOE = \\frac{\\sum (I_t + M_t + F_t)(1+r)^{-t}}{\\sum E_t (1+r)^{-t}}",
                "Calculates the true lifetime cost per unit of electricity ($/MWh) so different energy sources can be compared fairly. Use this when deciding between solar, wind, storage, or gas.",
                new[] { "I_t ($): Upfront capital build cost in year t", "M_t ($): Annual maintenance & operations cost", "F_t ($): Fuel cost (zero for solar/wind)", "r: Discount rate (cost of financing)", "E_t (MWh): Electricity generated in year t" },
                "Used by energy ministries, utilities, and investors worldwide to design clean-energy auctions, carbon pricing, and net-metering tariffs.",
                "Utility solar LCOE: ~$24–$96/MWh",
                "Think of buying a car: you don't only look at the sticker price—you add gas, insurance, and repairs over 10 years, then divide by the total miles driven.",
                "explains how countries and households measure the real lifetime price of clean electricity and reward low-carbon choices.",
                "evaluates weighted average cost of capital (WACC), capacity credits, dispatchable value-adjusted LCOE (VALCOE), and policy subsidies."
            ),
            ["Grid Physics"] = new(
                "P_{loss} = I^{2} \\cdot R",
                "Shows why power lines lose energy as heat when electrical current is high. Use this to understand why grids step voltage up to hundreds of thousands of volts for long-distance travel.",
                new[] { "P_loss (Watts): Energy wasted as heat in wires", "I (Amps): Electrical current squared", "R (Ohms): Wire electrical resistance" },
                "The exact reason high-voltage transmission towers link distant wind farms and hydro dams to dense cities with minimal heat loss.",
                "Transmission losses: ~2%–6%",
                "Pushing too much electricity through a thin wire at low voltage is like forcing water through a narrow garden hose—friction heats it up. High voltage eases the flow.",
                "keeps electricity balanced, steady, and efficient as it travels from clean power plants to every wall outlet.",
                "governs reactive power (VAR) compensation, phase-angle stability, harmonic distortion limits, and HVDC converter losses."
            )
        };

        private void EnrichCoreTerms()
        {
            var specs = GetDomainSpecs();
            foreach (var t in _terms)
            {
                if (specs.TryGetValue(t.Category, out var s))
                {
                    if (string.IsNullOrWhiteSpace(t.RealLifeApplication)) t.RealLifeApplication = s.RealLife;
                    if (string.IsNullOrWhiteSpace(t.FormulaPurpose)) t.FormulaPurpose = s.Purpose;
                    if (t.FormulaSymbols.Count == 0) t.FormulaSymbols = s.Symbols.ToList();
                    if (string.IsNullOrWhiteSpace(t.TechnicalFormula)) t.TechnicalFormula = s.Formula;
                }
            }
        }

        private void Ensure365Topics()
        {
            var specs = GetDomainSpecs();
            var domains = specs.Keys.ToArray();
            var prefixes = new[]
            {
                "Quantum", "Distributed", "Offshore", "Solid-State", "Passive",
                "Dynamic", "Cryogenic", "Bifacial", "Perovskite", "Pumped",
                "Thermal", "Smart", "Hybrid", "Zero-Carbon", "Autonomous",
                "Superconducting", "Microgrid", "Electrochemical", "Modular",
                "Seasonal", "Tidal"
            };
            var cores = new[]
            {
                "Inversion", "Dispatch", "Arbitrage", "Electrolysis",
                "Interconnection", "Curtailment", "Sequestration", "Cogeneration",
                "Resonance", "Transmission", "Rectification", "Capacity Margin",
                "Demand Response", "Albedo Effect", "Carnot Cycle",
                "Exergy Balance", "Voltage Regulation", "Harmonic Filtering"
            };
            var tiers = new[] { "Beginner", "Intermediate", "Hard", "Geek" };

            int idx = 1;
            foreach (var p in prefixes)
            {
                foreach (var c in cores)
                {
                    if (_terms.Count >= 365) return;

                    var cat = domains[idx % domains.Length];
                    var s = specs[cat];
                    var title = $"{p} {c}";
                    if (_terms.Any(t => t.Term.Equals(title, StringComparison.OrdinalIgnoreCase)))
                        continue;

                    _terms.Add(new EnergyTerm
                    {
                        Id = $"vv-{idx}",
                        Term = title,
                        Acronym = $"{p[0]}{c[0]}",
                        Category = cat,
                        Tier = tiers[idx % tiers.Length],
                        Tags = new() { cat.ToLowerInvariant(), p.ToLowerInvariant(), c.ToLowerInvariant(), "atlas-archive" },
                        RelatedTermIds = _terms.Take(3).Select(t => t.Id).ToList(),
                        HighSchoolDefinition = $"{title} is a {cat.ToLowerInvariant()} approach that combines {p.ToLowerInvariant()} design with {c.ToLowerInvariant()}. Step by step, it {s.HsCore}",
                        HighSchoolAnalogy = s.Analogy,
                        ProfessionalDefinition = $"{title} is a specialized {cat.ToLowerInvariant()} method integrating {p.ToLowerInvariant()} subsystems with {c.ToLowerInvariant()} control. In practice, it {s.ProCore}",
                        RealLifeApplication = s.RealLife,
                        TechnicalFormula = s.Formula,
                        FormulaPurpose = s.Purpose,
                        FormulaSymbols = s.Symbols.ToList(),
                        RealWorldMetric = $"{s.Metric} · Folio #{idx:D3}"
                    });
                    idx++;
                }
            }
        }

        public IEnumerable<EnergyTerm> Search(string query, string? category = null)
        {
            var pool = string.IsNullOrWhiteSpace(category)
                ? _terms
                : _terms.Where(t => t.Category.Equals(category, StringComparison.OrdinalIgnoreCase));

            if (string.IsNullOrWhiteSpace(query))
                return pool.OrderBy(t => t.Term).Take(24);

            var q = query.Trim().ToLowerInvariant();

            return pool
                .Select(term => new { Term = term, Score = CalculateSearchScore(term, q) })
                .Where(x => x.Score >= 55)
                .OrderByDescending(x => x.Score)
                .Select(x => x.Term);
        }

        private static double CalculateSearchScore(EnergyTerm term, string q)
        {
            if (term.Term.Equals(q, StringComparison.OrdinalIgnoreCase) ||
                term.Acronym.Equals(q, StringComparison.OrdinalIgnoreCase))
                return 100;

            double termScore = Fuzz.WeightedRatio(term.Term.ToLowerInvariant(), q);
            double tagScore = term.Tags.Count > 0
                ? term.Tags.Max(tag => Fuzz.PartialRatio(tag.ToLowerInvariant(), q))
                : 0;
            double prefixBonus = term.Term.StartsWith(q, StringComparison.OrdinalIgnoreCase) ? 15 : 0;

            return Math.Min(100, Math.Max(termScore, tagScore) + prefixBonus);
        }

        public EnergyTerm GetDailyFeaturedTopic()
        {
            if (_terms.Count == 0) return new EnergyTerm();
            int daySeed = DateTime.UtcNow.Year * 1000 + DateTime.UtcNow.DayOfYear;
            return _terms[new Random(daySeed).Next(_terms.Count)];
        }

        public IEnumerable<EnergyTerm> GetRecommendations(List<SearchHistoryItem> history, int count = 6)
        {
            if (history == null || history.Count == 0)
            {
                int seed = DateTime.UtcNow.DayOfYear;
                return _terms.OrderBy(_ => new Random(seed++).Next()).Take(count);
            }

            var weights = new Dictionary<string, double>(StringComparer.OrdinalIgnoreCase);
            var now = DateTime.UtcNow;
            foreach (var item in history)
            {
                double decay = Math.Exp(-(now - item.Timestamp).TotalHours / 72.0);
                weights[item.Category] = weights.GetValueOrDefault(item.Category) + decay;
            }
            var seen = history.Select(h => h.Query.ToLowerInvariant()).ToHashSet();

            return _terms
                .Select(term =>
                {
                    double score = weights.GetValueOrDefault(term.Category, 0.1) * 10;
                    if (seen.Contains(term.Term.ToLowerInvariant())) score *= 0.35;
                    score += new Random(term.Id.GetHashCode() ^ DateTime.UtcNow.DayOfYear).NextDouble() * 2.0;
                    return new { Term = term, Score = score };
                })
                .OrderByDescending(x => x.Score)
                .Take(count)
                .Select(x => x.Term);
        }
    }
}