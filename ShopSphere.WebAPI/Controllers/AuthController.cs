using Microsoft.AspNetCore.Mvc;
using ShopSphere.Business;
using ShopSphere.Business.DTOs;

namespace ShopSphere.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthServisi _authServisi;

        public AuthController(IAuthServisi authServisi)
        {
            _authServisi = authServisi;
        }

        [HttpPost("kayit")]
        public async Task<IActionResult> Kayit([FromBody] KayitDTO kayit)
        {
            var sonuc = await _authServisi.KayitOl(kayit);
            if (sonuc == null) return BadRequest(new { Message = "Email adresi zaten kullanımda." });
            return Ok(sonuc);
        }

        [HttpPost("giris")]
        public async Task<IActionResult> Giris([FromBody] GirisDTO giris)
        {
            var sonuc = await _authServisi.GirisYap(giris);
            if (sonuc == null) return Unauthorized(new { Message = "Email veya şifre hatalı." });
            return Ok(sonuc);
        }
    }
}
