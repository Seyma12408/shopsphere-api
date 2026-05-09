using ShopSphere.Business.DTOs;
using ShopSphere.DataAccess;
using ShopSphere.Entities;
using Microsoft.EntityFrameworkCore;

namespace ShopSphere.Business
{
    public interface ISepetServisi
    {
        Task<SepetDTO> GetirKullaniciSepeti(int kullaniciId);
        Task SepeteEkle(int kullaniciId, SepeteEkleDTO ekle);
        Task SepettenSil(int kullaniciId, int urunId);
    }

    public class SepetServisi : ISepetServisi
    {
        private readonly AppDbContext _context;

        public SepetServisi(AppDbContext context)
        {
            _context = context;
        }

        public async Task<SepetDTO> GetirKullaniciSepeti(int kullaniciId)
        {
            var sepet = await _context.Sepetler
                .Include(s => s.Kalemler)
                .ThenInclude(k => k.Urun)
                .FirstOrDefaultAsync(s => s.KullaniciId == kullaniciId);

            if (sepet == null)
            {
                sepet = new Sepet { KullaniciId = kullaniciId };
                _context.Sepetler.Add(sepet);
                await _context.SaveChangesAsync();
            }

            var kalemler = sepet.Kalemler.Select(k => new SepetKalemiDTO(
                k.UrunId, k.Urun!.Ad, k.Urun.Fiyat, k.Adet, k.Urun.ResimUrl
            )).ToList();

            return new SepetDTO(kullaniciId, kalemler, kalemler.Sum(k => k.Fiyat * k.Adet));
        }

        public async Task SepeteEkle(int kullaniciId, SepeteEkleDTO ekle)
        {
            var sepet = await _context.Sepetler
                .Include(s => s.Kalemler)
                .FirstOrDefaultAsync(s => s.KullaniciId == kullaniciId);

            if (sepet == null)
            {
                sepet = new Sepet { KullaniciId = kullaniciId };
                _context.Sepetler.Add(sepet);
                await _context.SaveChangesAsync();
            }

            var mevcutKalem = sepet.Kalemler.FirstOrDefault(k => k.UrunId == ekle.UrunId);
            if (mevcutKalem != null)
            {
                mevcutKalem.Adet += ekle.Adet;
            }
            else
            {
                sepet.Kalemler.Add(new SepetKalemi { UrunId = ekle.UrunId, Adet = ekle.Adet });
            }

            await _context.SaveChangesAsync();
        }

        public async Task SepettenSil(int kullaniciId, int urunId)
        {
            var sepet = await _context.Sepetler
                .Include(s => s.Kalemler)
                .FirstOrDefaultAsync(s => s.KullaniciId == kullaniciId);

            if (sepet != null)
            {
                var kalem = sepet.Kalemler.FirstOrDefault(k => k.UrunId == urunId);
                if (kalem != null)
                {
                    sepet.Kalemler.Remove(kalem);
                    await _context.SaveChangesAsync();
                }
            }
        }
    }
}
