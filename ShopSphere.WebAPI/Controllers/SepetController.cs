using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Business;
using ShopSphere.Business.DTOs;

namespace ShopSphere.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class SepetController : ControllerBase
    {
        private readonly ISepetServisi _sepetServisi;

        public SepetController(ISepetServisi sepetServisi)
        {
            _sepetServisi = sepetServisi;
        }

        private int KullaniciId => int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

        [HttpGet]
        public async Task<IActionResult> Getir()
        {
            return Ok(await _sepetServisi.GetirKullaniciSepeti(KullaniciId));
        }

        [HttpPost("ekle")]
        public async Task<IActionResult> Ekle([FromBody] SepeteEkleDTO ekle)
        {
            await _sepetServisi.SepeteEkle(KullaniciId, ekle);
            return Ok(new { Message = "Ürün sepete eklendi." });
        }

        [HttpDelete("sil/{urunId}")]
        public async Task<IActionResult> Sil(int urunId)
        {
            await _sepetServisi.SepettenSil(KullaniciId, urunId);
            return Ok(new { Message = "Ürün sepetten çıkarıldı." });
        }
    }
}
