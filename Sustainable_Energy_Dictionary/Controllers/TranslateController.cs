using System.Collections.Concurrent;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

namespace Sustainable_Energy_Dictionary.Controllers
{
    [Route("api/translate")]
    [ApiController]
    public class TranslateController : ControllerBase
    {
        private static readonly HttpClient _http = new();
        private static readonly ConcurrentDictionary<string, string> _cache = new();

        public record TranslateRequest(string Text, string TargetLang = "en", string SourceLang = "auto");

        [HttpPost]
        public async Task<IActionResult> Translate([FromBody] TranslateRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.Text))
                return Ok(new { translated = "" });

            string target = (req.TargetLang ?? "en").ToLowerInvariant();
            string source = (req.SourceLang ?? "auto").ToLowerInvariant();
            string cacheKey = $"{source}|{target}|{req.Text.Trim()}";

            if (_cache.TryGetValue(cacheKey, out var cached))
                return Ok(new { translated = cached });

            try
            {
                string url = $"https://translate.googleapis.com/translate_a/single?client=gtx&sl={source}&tl={target}&dt=t&q={Uri.EscapeDataString(req.Text)}";
                var json = await _http.GetStringAsync(url);

                using var doc = JsonDocument.Parse(json);
                var translated = string.Concat(
                    doc.RootElement[0].EnumerateArray().Select(part => part[0].GetString() ?? "")
                );

                _cache[cacheKey] = translated;
                return Ok(new { translated });
            }
            catch
            {
                return Ok(new { translated = req.Text });
            }
        }
    }
}