using Microsoft.AspNetCore.Mvc;
using Sustainable_Energy_Dictionary.Models;
using Sustainable_Energy_Dictionary.Services;

namespace Sustainable_Energy_Dictionary.Controllers
{
    [Route("api/dictionary")]
    [ApiController]
    public class DictionaryApiController : ControllerBase
    {
        private readonly DictionaryEngineService _engine;

        public DictionaryApiController(DictionaryEngineService engine) => _engine = engine;

        [HttpGet("search")]
        public IActionResult Search([FromQuery] string q = "", [FromQuery] string? category = null)
        {
            var results = _engine.Search(q, category);
            return Ok(results);
        }

        [HttpGet("daily")]
        public IActionResult GetDailyTopic() => Ok(_engine.GetDailyFeaturedTopic());

        [HttpPost("recommend")]
        public IActionResult GetRecommendations([FromBody] List<SearchHistoryItem> history)
        {
            return Ok(_engine.GetRecommendations(history, count: 6));
        }
    }
}