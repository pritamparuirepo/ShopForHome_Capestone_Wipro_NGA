namespace ShopForHome.Api.Models
{
    public class Category
    {
        public int Id { get; set; }
        public required string Name { get; set; }

        // Navigation property: A category can have many products
        public virtual ICollection<Product> Products { get; set; } = new List<Product>();
    }
}
