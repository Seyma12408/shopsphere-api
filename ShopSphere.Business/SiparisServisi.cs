using ShopSphere.Business.DTOs;
using ShopSphere.DataAccess;
using ShopSphere.Entities;
using Microsoft.EntityFrameworkCore;

namespace ShopSphere.Business
{
    public interface ISiparisServisi
    {
        Task<int> SiparisOlustur(int kullaniciId);
        Task<IEnumerable<SiparisDTO>> KullaniciSiparisleri(int kullaniciId);
        Task<IEnumerable<SiparisDTO>> TumSiparisler();
    }

    public class SiparisServisi : ISiparisServisi
    {
        private readonly AppDbContext _context;

        public SiparisServisi(AppDbContext context)
        {
            _context = context;
        }

        public async Task<int> SiparisOlustur(int kullaniciId)
        {
            var sepet = await _context.Sepetler
                .Include(s => s.Kalemler)
                .ThenInclude(k => k.Urun)
                .FirstOrDefaultAsync(s => s.KullaniciId == kullaniciId);

            if (sepet == null || !sepet.Kalemler.Any()) return 0;

            var siparis = new Siparis
            {
                KullaniciId = kullaniciId,
                ToplamTutar = sepet.Kalemler.Sum(k => k.Adet * k.Urun!.Fiyat),
                Durum = "Hazırlanıyor",
                Kalemler = sepet.Kalemler.Select(k => new SiparisKalemi
                {
                    UrunId = k.UrunId,
                    Adet = k.Adet,
                    BirimFiyat = k.Urun!.Fiyat
                }).ToList()
            };

            _context.Siparisler.Add(siparis);
            _context.SepetKalemleri.RemoveRange(sepet.Kalemler);
            await _context.SaveChangesAsync();

            return siparis.Id;
        }

        public async Task<IEnumerable<SiparisDTO>> KullaniciSiparisleri(int kullaniciId)
        {
            return await _context.Siparisler
                .Include(s => s.Kalemler)
                .ThenInclude(k => k.Urun)
                .Where(s => s.KullaniciId == kullaniciId)
                .Select(s => new SiparisDTO(
                    s.Id, s.OlusturulmaTarihi, s.ToplamTutar, s.Durum,
                    s.Kalemler.Select(k => new SiparisKalemiDTO(k.Urun!.Ad, k.Adet, k.BirimFiyat)).ToList()
                )).ToListAsync();
        }

        public async Task<IEnumerable<SiparisDTO>> TumSiparisler()
        {
            return await _context.Siparisler
                .Include(s => s.Kalemler)
                .ThenInclude(k => k.Urun)
                .Select(s => new SiparisDTO(
                    s.Id, s.OlusturulmaTarihi, s.ToplamTutar, s.Durum,
                    s.Kalemler.Select(k => new SiparisKalemiDTO(k.Urun!.Ad, k.Adet, k.BirimFiyat)).ToList()
                )).ToListAsync();
        }
    }
}
