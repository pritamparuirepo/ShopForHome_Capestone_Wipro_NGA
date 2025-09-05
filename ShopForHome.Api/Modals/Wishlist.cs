using ShopForHome.Api.Models;

public class Wishlist
{
    public int Id { get; set; }

    // Foreign Key for the user
    public string UserId { get; set; }
    public ApplicationUser User { get; set; }

    // Foreign Key for the product
    public int ProductId { get; set; }
    public Product Product { get; set; }
}
