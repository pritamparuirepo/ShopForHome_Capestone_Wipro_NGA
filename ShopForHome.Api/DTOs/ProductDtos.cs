using System.ComponentModel.DataAnnotations;

namespace ShopForHome.Api.DTOs
{
    public class CreateProductDto
    {
        [Required]
        public required string Name { get; set; }
        public string? Description { get; set; }
        [Required]
        public decimal Price { get; set; }
        [Required]
        public int StockQuantity { get; set; }
        public decimal Rating { get; set; } = 0;
        public string? ImageUrl { get; set; }
        [Required]
        public int CategoryId { get; set; }
    }
}

