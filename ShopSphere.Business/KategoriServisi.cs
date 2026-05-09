using ShopSphere.Business.DTOs;
using ShopSphere.DataAccess;
using ShopSphere.Entities;

namespace ShopSphere.Business
{
    public interface IKategoriServisi
    {
        Task<IEnumerable<KategoriDTO>> TumKategorileriGetir();
        Task Ekle(string ad);
        Task Sil(int id);
    }

    public class KategoriServisi : IKategoriServisi
    {
        private readonly IRepository<Kategori> _kategoriRepo;

        public KategoriServisi(IRepository<Kategori> kategoriRepo)
        {
            _kategoriRepo = kategoriRepo;
        }

        public async Task<IEnumerable<KategoriDTO>> TumKategorileriGetir()
        {
            var kategoriler = await _kategoriRepo.GetAllAsync();
            return kategoriler.Select(k => new KategoriDTO(k.Id, k.Ad));
        }

        public async Task Ekle(string ad)
        {
            await _kategoriRepo.AddAsync(new Kategori { Ad = ad });
            await _kategoriRepo.SaveChangesAsync();
        }

        public async Task Sil(int id)
        {
            var k = await _kategoriRepo.GetByIdAsync(id);
            if (k != null)
            {
                _kategoriRepo.Remove(k);
                await _kategoriRepo.SaveChangesAsync();
            }
        }
    }
}
