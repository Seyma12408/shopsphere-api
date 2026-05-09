using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Business;

namespace ShopSphere.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class SiparislerController : ControllerBase
    {
        private readonly ISiparisServisi _siparisServisi;

        public SiparislerController(ISiparisServisi siparisServisi)
        {
            _siparisServisi = siparisServisi;
        }

        private int KullaniciId => int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

        [HttpPost("tamamla")]
        public async Task<IActionResult> Tamamla()
        {
            var id = await _siparisServisi.SiparisOlustur(KullaniciId);
            if (id == 0) return BadRequest("Sepet boş.");
            return Ok(new { Message = "Sipariş oluşturuldu.", OrderId = id });
        }

        [HttpGet("gecmis")]
        public async Task<IActionResult> Gecmis()
        {
            return Ok(await _siparisServisi.KullaniciSiparisleri(KullaniciId));
        }

        [HttpGet("hepsi")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Hepsi()
        {
            return Ok(await _siparisServisi.TumSiparisler());
        }
    }
}
