namespace ShopSphere.Business.DTOs
{
    public record UrunDTO(int Id, string Ad, string Aciklama, decimal Fiyat, int Stok, string ResimUrl, int KategoriId, string KategoriAd);
    public record UrunEkleDTO(string Ad, string Aciklama, decimal Fiyat, int Stok, string ResimUrl, int KategoriId);
    
    public record KategoriDTO(int Id, string Ad);
}
