namespace ShopSphere.Entities
{
    public class Kategori : BaseEntity
    {
        public string Ad { get; set; } = string.Empty;
        public ICollection<Urun> Urunler { get; set; } = new List<Urun>();
    }
}
