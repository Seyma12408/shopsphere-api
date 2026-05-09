using Microsoft.EntityFrameworkCore;
using ShopSphere.Entities;

namespace ShopSphere.DataAccess
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Kullanici> Kullanicilar { get; set; }
        public DbSet<Urun> Urunler { get; set; }
        public DbSet<Kategori> Kategoriler { get; set; }
        public DbSet<Sepet> Sepetler { get; set; }
        public DbSet<SepetKalemi> SepetKalemleri { get; set; }
        public DbSet<Siparis> Siparisler { get; set; }
        public DbSet<SiparisKalemi> SiparisKalemleri { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            
            // Decimal hassasiyeti ayarları
            modelBuilder.Entity<Urun>().Property(p => p.Fiyat).HasColumnType("decimal(18,2)");
            modelBuilder.Entity<Siparis>().Property(p => p.ToplamTutar).HasColumnType("decimal(18,2)");
            modelBuilder.Entity<SiparisKalemi>().Property(p => p.BirimFiyat).HasColumnType("decimal(18,2)");
        }
    }
}
