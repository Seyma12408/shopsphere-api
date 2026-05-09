namespace ShopSphere.Business.DTOs
{
    public record SiparisKalemiDTO(string UrunAd, int Adet, decimal BirimFiyat);
    public record SiparisDTO(int Id, DateTime Tarih, decimal ToplamTutar, string Durum, List<SiparisKalemiDTO> Kalemler);
}
