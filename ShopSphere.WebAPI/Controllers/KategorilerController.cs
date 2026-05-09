using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Business;

namespace ShopSphere.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class KategorilerController : ControllerBase
    {
        private readonly IKategoriServisi _kategoriServisi;

        public KategorilerController(IKategoriServisi kategoriServisi)
        {
            _kategoriServisi = kategoriServisi;
        }

        [HttpGet]
        public async Task<IActionResult> Getir()
        {
            return Ok(await _kategoriServisi.TumKategorileriGetir());
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Ekle([FromBody] string ad)
        {
            await _kategoriServisi.Ekle(ad);
            return Ok(new { Message = "Kategori eklendi." });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Sil(int id)
        {
            await _kategoriServisi.Sil(id);
            return Ok(new { Message = "Kategori silindi." });
        }
    }
}
