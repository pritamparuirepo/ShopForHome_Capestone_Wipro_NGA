// This class extends the default IdentityUser. We can add custom properties
// to our users here in the future, like FirstName or LastName.
using Microsoft.AspNetCore.Identity;
using System.Collections.Generic;

namespace ShopForHome.Api.Models
{
    public class ApplicationUser : IdentityUser
    {
        // Navigation properties for related data
        public virtual ICollection<Cart> Carts { get; set; } = new List<Cart>();
        public virtual ICollection<Wishlist> Wishlists { get; set; } = new List<Wishlist>();
    }
}

