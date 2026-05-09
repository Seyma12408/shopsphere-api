using ShopSphere.Entities;
using Microsoft.EntityFrameworkCore;
using BC = BCrypt.Net.BCrypt;

namespace ShopSphere.DataAccess
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(AppDbContext context)
        {
            // 1. Kategoriler
            var kategoriIsimleri = new[] { "Moda", "Elektronik", "Ev & Yaşam", "Kozmetik", "Spor & Outdoor" };
            foreach (var ad in kategoriIsimleri)
            {
                if (!await context.Kategoriler.AnyAsync(k => k.Ad == ad))
                {
                    context.Kategoriler.Add(new Kategori { Ad = ad });
                }
            }
            await context.SaveChangesAsync();

            var kategoriler = await context.Kategoriler.ToDictionaryAsync(k => k.Ad, k => k.Id);

            // 2. Ürünleri Tek Tek Kontrol Et ve Ekle (Duplicate Önleyici)
            var eklenecekUrunler = new List<Urun>
            {
                new Urun { Ad = "Oversize Unisex Tişört", Aciklama = "%100 Pamuk, Rahat Kesim Günlük Tişört", Fiyat = 349.99m, Stok = 150, KategoriId = kategoriler["Moda"], ResimUrl = "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80" },
                new Urun { Ad = "Siyah Basic Sweatshirt", Aciklama = "Unisex, içi polarlı kışlık sweatshirt. %100 orijinal kumaş.", Fiyat = 499.00m, Stok = 200, KategoriId = kategoriler["Moda"], ResimUrl = "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80" },
                new Urun { Ad = "Oyuncu Laptop G5", Aciklama = "RTX 4060, 16GB RAM, 512GB SSD. Canavar gibi performans!", Fiyat = 38500.00m, Stok = 15, KategoriId = kategoriler["Elektronik"], ResimUrl = "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80" },
                new Urun { Ad = "Akıllı Telefon Pro Max", Aciklama = "6.7 inç ekran, 256GB hafıza. Profesyonel kamera sistemi.", Fiyat = 65000.00m, Stok = 20, KategoriId = kategoriler["Elektronik"], ResimUrl = "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80" },
                new Urun { Ad = "İskandinav Koltuk", Aciklama = "Gri kumaş, ahşap ayaklı modern koltuk. Konforun yeni adresi.", Fiyat = 8500.00m, Stok = 10, KategoriId = kategoriler["Ev & Yaşam"], ResimUrl = "https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=600&q=80" },
                new Urun { Ad = "Yoga Matı", Aciklama = "6mm Kaymaz Yüzey, Taşıma Askılı Profesyonel Yoga Matı.", Fiyat = 550.00m, Stok = 90, KategoriId = kategoriler["Spor & Outdoor"], ResimUrl = "https://plus.unsplash.com/premium_photo-1664102146313-1779b1899986?auto=format&fit=crop&w=600&q=80" },
                new Urun { Ad = "Fitness Eldiveni", Aciklama = "Bilek destekli, hava alan yapı. Maksimum tutuş sağlar.", Fiyat = 250.00m, Stok = 200, KategoriId = kategoriler["Spor & Outdoor"], ResimUrl = "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=600&q=80" }
            };

            foreach (var urun in eklenecekUrunler)
            {
                if (!await context.Urunler.AnyAsync(u => u.Ad == urun.Ad))
                {
                    context.Urunler.Add(urun);
                }
            }

            // 3. Admin
            if (!await context.Kullanicilar.AnyAsync(u => u.Email == "admin@shopsphere.com"))
            {
                var admin = new Kullanici
                {
                    Ad = "Admin",
                    Soyad = "User",
                    Email = "admin@shopsphere.com",
                    SifreHash = BC.HashPassword("Admin123!"),
                    Rol = "Admin"
                };
                await context.Kullanicilar.AddAsync(admin);
            }

            await context.SaveChangesAsync();
        }
    }
}
