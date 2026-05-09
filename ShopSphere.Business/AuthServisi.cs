using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using ShopSphere.Business.DTOs;
using ShopSphere.DataAccess;
using ShopSphere.Entities;
using BC = BCrypt.Net.BCrypt;

namespace ShopSphere.Business
{
    public interface IAuthServisi
    {
        Task<TokenDTO?> KayitOl(KayitDTO kayit);
        Task<TokenDTO?> GirisYap(GirisDTO giris);
    }

    public class AuthServisi : IAuthServisi
    {
        private readonly IRepository<Kullanici> _kullaniciRepo;
        private readonly IConfiguration _config;

        public AuthServisi(IRepository<Kullanici> kullaniciRepo, IConfiguration config)
        {
            _kullaniciRepo = kullaniciRepo;
            _config = config;
        }

        public async Task<TokenDTO?> KayitOl(KayitDTO kayit)
        {
            var varMi = await _kullaniciRepo.FindAsync(u => u.Email == kayit.Email);
            if (varMi.Any()) return null;

            var kullanici = new Kullanici
            {
                Ad = kayit.Ad,
                Soyad = kayit.Soyad,
                Email = kayit.Email,
                SifreHash = BC.HashPassword(kayit.Sifre),
                Rol = "User"
            };

            await _kullaniciRepo.AddAsync(kullanici);
            await _kullaniciRepo.SaveChangesAsync();

            return UretToken(kullanici);
        }

        public async Task<TokenDTO?> GirisYap(GirisDTO giris)
        {
            var kullanicilar = await _kullaniciRepo.FindAsync(u => u.Email == giris.Email);
            var kullanici = kullanicilar.FirstOrDefault();

            if (kullanici == null || !BC.Verify(giris.Sifre, kullanici.SifreHash))
                return null;

            return UretToken(kullanici);
        }

        private TokenDTO UretToken(Kullanici kullanici)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, kullanici.Id.ToString()),
                new Claim(ClaimTypes.Email, kullanici.Email),
                new Claim(ClaimTypes.Role, kullanici.Rol),
                new Claim("AdSoyad", $"{kullanici.Ad} {kullanici.Soyad}")
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"] ?? "CokGizliBirAnahtar1234567890!"));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddDays(1),
                signingCredentials: creds
            );

            return new TokenDTO(new JwtSecurityTokenHandler().WriteToken(token), kullanici.Email, kullanici.Rol);
        }
    }
}
