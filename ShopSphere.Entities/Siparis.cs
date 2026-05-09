namespace ShopSphere.Entities
{
    public class Siparis : BaseEntity
    {
        public int KullaniciId { get; set; }
        public Kullanici? Kullanici { get; set; }
        public decimal ToplamTutar { get; set; }
        public string Durum { get; set; } = "Hazırlanıyor"; // Hazırlanıyor, Kargolandı, Tamamlandı
        public ICollection<SiparisKalemi> Kalemler { get; set; } = new List<SiparisKalemi>();
    }

    public class SiparisKalemi : BaseEntity
    {
        public int SiparisId { get; set; }
        public Siparis? Siparis { get; set; }
        public int UrunId { get; set; }
        public Urun? Urun { get; set; }
        public int Adet { get; set; }
        public decimal BirimFiyat { get; set; }
    }
}
