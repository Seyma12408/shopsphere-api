namespace ShopSphere.Business.DTOs
{
    public record KayitDTO(string Ad, string Soyad, string Email, string Sifre);
    public record GirisDTO(string Email, string Sifre);
    public record TokenDTO(string Token, string Email, string Rol);
}
