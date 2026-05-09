using ShopSphere.Business.DTOs;
using ShopSphere.DataAccess;
using ShopSphere.Entities;
using Microsoft.EntityFrameworkCore;

namespace ShopSphere.Business
{
    public interface IUrunServisi
    {
        Task<IEnumerable<UrunDTO>> TumUrunleriGetir(string? arama, int? kategoriId);
        Task<UrunDTO?> GetirById(int id);
        Task Ekle(UrunEkleDTO urun);
        Task Guncelle(int id, UrunEkleDTO urun);
        Task Sil(int id);
    }

    public class UrunServisi : IUrunServisi
    {
        private readonly IRepository<Urun> _urunRepo;
        private readonly AppDbContext _context;

        public UrunServisi(IRepository<Urun> urunRepo, AppDbContext context)
        {
            _urunRepo = urunRepo;
            _context = context;
        }

        public async Task<IEnumerable<UrunDTO>> TumUrunleriGetir(string? arama, int? kategoriId)
        {
            var query = _context.Urunler.Include(u => u.Kategori).AsQueryable();

            if (!string.IsNullOrEmpty(arama))
                query = query.Where(u => u.Ad.Contains(arama) || u.Aciklama.Contains(arama));

            if (kategoriId.HasValue)
                query = query.Where(u => u.KategoriId == kategoriId.Value);

            return await query.Select(u => new UrunDTO(
                u.Id, u.Ad, u.Aciklama, u.Fiyat, u.Stok, u.ResimUrl, u.KategoriId, u.Kategori != null ? u.Kategori.Ad : ""
            )).ToListAsync();
        }

        public async Task<UrunDTO?> GetirById(int id)
        {
            var u = await _context.Urunler.Include(u => u.Kategori).FirstOrDefaultAsync(x => x.Id == id);
            if (u == null) return null;

            return new UrunDTO(u.Id, u.Ad, u.Aciklama, u.Fiyat, u.Stok, u.ResimUrl, u.KategoriId, u.Kategori?.Ad ?? "");
        }

        public async Task Ekle(UrunEkleDTO urun)
        {
            var yeniUrun = new Urun
            {
                Ad = urun.Ad,
                Aciklama = urun.Aciklama,
                Fiyat = urun.Fiyat,
                Stok = urun.Stok,
                ResimUrl = urun.ResimUrl,
                KategoriId = urun.KategoriId
            };
            await _urunRepo.AddAsync(yeniUrun);
            await _urunRepo.SaveChangesAsync();
        }

        public async Task Guncelle(int id, UrunEkleDTO urun)
        {
            var mevcut = await _urunRepo.GetByIdAsync(id);
            if (mevcut != null)
            {
                mevcut.Ad = urun.Ad;
                mevcut.Aciklama = urun.Aciklama;
                mevcut.Fiyat = urun.Fiyat;
                mevcut.Stok = urun.Stok;
                mevcut.ResimUrl = urun.ResimUrl;
                mevcut.KategoriId = urun.KategoriId;
                _urunRepo.Update(mevcut);
                await _urunRepo.SaveChangesAsync();
            }
        }

        public async Task Sil(int id)
        {
            var mevcut = await _urunRepo.GetByIdAsync(id);
            if (mevcut != null)
            {
                _urunRepo.Remove(mevcut);
                await _urunRepo.SaveChangesAsync();
            }
        }
    }
}
