// Represents the Wishlists table, linking a User to a Product.
namespace ShopForHome.Api.Models
{

    public class Wishlist
    {
        public int Id { get; set; }

        // Foreign key and navigation property for the User
        public required string UserId { get; set; }
        public virtual ApplicationUser User { get; set; } = null!;

        // Foreign key and navigation property for the Product
        public int ProductId { get; set; }
        public virtual Product Product { get; set; } = null!;
    }
}
