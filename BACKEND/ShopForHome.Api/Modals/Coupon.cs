using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace ShopForHome.Api.Models
{
    public class Coupon
    {
        public int Id { get; set; }

        [Required]
        public string Code { get; set; } // e.g., "SUMMER25"

        [Required]
        public decimal DiscountAmount { get; set; } // The value of the discount

        [Required]
        public DateTime ExpiryDate { get; set; }
        
        public bool IsActive { get; set; } = true;

        // Navigation property for the join table
        public ICollection<UserCoupon> UserCoupons { get; set; }
    }

    public class UserCoupon
    {
        public int Id { get; set; }
        
        [Required]
        public string UserId { get; set; }
        public ApplicationUser User { get; set; }

        [Required]
        public int CouponId { get; set; }
        public Coupon Coupon { get; set; }

        public bool IsUsed { get; set; } = false;
    }
}
