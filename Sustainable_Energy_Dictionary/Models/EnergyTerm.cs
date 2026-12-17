namespace Sustainable_Energy_Dictionary.Models
{
    public enum AudienceLevel { HighSchool, Professional }

    public class EnergyTerm
    {
        public string Id { get; set; } = string.Empty;
        public string Term { get; set; } = string.Empty;
        public string Acronym { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Tier { get; set; } = string.Empty;
        public List<string> Tags { get; set; } = new();
        public List<string> RelatedTermIds { get; set; } = new();

        public string HighSchoolDefinition { get; set; } = string.Empty;
        public string HighSchoolAnalogy { get; set; } = string.Empty;
        public string ProfessionalDefinition { get; set; } = string.Empty;
        public string RealLifeApplication { get; set; } = string.Empty;

        public string TechnicalFormula { get; set; } = string.Empty;
        public string FormulaPurpose { get; set; } = string.Empty;
        public List<string> FormulaSymbols { get; set; } = new();
        public string RealWorldMetric { get; set; } = string.Empty;
    }

    public class SearchHistoryItem
    {
        public string Query { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    }
}