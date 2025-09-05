using System.ComponentModel.DataAnnotations;

namespace ShopForHome.Api.Models
{
    public class Product
    {
        public int Id { get; set; }

        [Required]
        public required string Name { get; set; }

        public string? Description { get; set; }

        [Required]
        public decimal Price { get; set; }

        [Required]
        public int StockQuantity { get; set; }

        public decimal Rating { get; set; }

        public string? ImageUrl { get; set; }

        // This is the foreign key. It is required.
        public int CategoryId { get; set; }

        // This is the navigation property. It should NOT be marked as [Required].
        // Entity Framework handles this relationship automatically.
        public virtual Category Category { get; set; } = null!;

        
    }
}

