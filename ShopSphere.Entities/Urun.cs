namespace ShopSphere.Entities
{
    public class Urun : BaseEntity
    {
        public string Ad { get; set; } = string.Empty;
        public string Aciklama { get; set; } = string.Empty;
        public decimal Fiyat { get; set; }
        public int Stok { get; set; }
        public string ResimUrl { get; set; } = string.Empty;
        
        public int KategoriId { get; set; }
        public Kategori? Kategori { get; set; }
    }
}
