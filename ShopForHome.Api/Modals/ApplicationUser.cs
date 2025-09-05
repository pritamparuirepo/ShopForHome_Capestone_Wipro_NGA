
using Microsoft.AspNetCore.Identity;
using System.Collections.Generic;

namespace ShopForHome.Api.Models
{
    public class ApplicationUser : IdentityUser
    {
        
        public virtual ICollection<Cart> Carts { get; set; } = new List<Cart>();
        public virtual ICollection<Wishlist> Wishlists { get; set; } = new List<Wishlist>();
    }
}

