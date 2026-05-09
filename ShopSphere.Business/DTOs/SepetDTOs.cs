namespace ShopSphere.Business.DTOs
{
    public record SepetKalemiDTO(int UrunId, string UrunAd, decimal Fiyat, int Adet, string ResimUrl);
    public record SepetDTO(int KullaniciId, List<SepetKalemiDTO> Kalemler, decimal ToplamTutar);
    public record SepeteEkleDTO(int UrunId, int Adet);
}
