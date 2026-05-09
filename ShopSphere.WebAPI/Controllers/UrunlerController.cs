using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Business;
using ShopSphere.Business.DTOs;

namespace ShopSphere.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UrunlerController : ControllerBase
    {
        private readonly IUrunServisi _urunServisi;

        public UrunlerController(IUrunServisi urunServisi)
        {
            _urunServisi = urunServisi;
        }

        [HttpGet]
        public async Task<IActionResult> Getir([FromQuery] string? arama, [FromQuery] int? kategoriId)
        {
            return Ok(await _urunServisi.TumUrunleriGetir(arama, kategoriId));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetirById(int id)
        {
            var urun = await _urunServisi.GetirById(id);
            if (urun == null) return NotFound(new { Message = "Ürün bulunamadı." });
            return Ok(urun);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Ekle([FromBody] UrunEkleDTO urun)
        {
            await _urunServisi.Ekle(urun);
            return Ok(new { Message = "Ürün başarıyla eklendi." });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Guncelle(int id, [FromBody] UrunEkleDTO urun)
        {
            await _urunServisi.Guncelle(id, urun);
            return Ok(new { Message = "Ürün güncellendi." });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Sil(int id)
        {
            await _urunServisi.Sil(id);
            return Ok(new { Message = "Ürün silindi." });
        }
    }
}
