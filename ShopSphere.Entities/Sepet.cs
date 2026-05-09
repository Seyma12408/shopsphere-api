namespace ShopSphere.Entities
{
    public class Sepet : BaseEntity
    {
        public int KullaniciId { get; set; }
        public Kullanici? Kullanici { get; set; }
        public ICollection<SepetKalemi> Kalemler { get; set; } = new List<SepetKalemi>();
    }

    public class SepetKalemi : BaseEntity
    {
        public int SepetId { get; set; }
        public Sepet? Sepet { get; set; }
        public int UrunId { get; set; }
        public Urun? Urun { get; set; }
        public int Adet { get; set; }
    }
}
