namespace ShopForHome.Api.Models
{
    public class Cart
    {
        public int Id { get; set; }
        public int Quantity { get; set; }
        public required string UserId { get; set; }
        public virtual ApplicationUser User { get; set; } = null!;
        public int ProductId { get; set; }
        public virtual Product Product { get; set; } = null!;
    }
}

