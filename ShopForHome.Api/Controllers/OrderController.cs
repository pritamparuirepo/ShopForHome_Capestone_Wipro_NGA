using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using ShopForHome.Api.Models;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

// DTO to receive the coupon code from the frontend
public class CreateOrderDto
{
    public string? CouponCode { get; set; }
}

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public OrdersController(ApplicationDbContext context)
    {
        _context = context;
    }

    private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier);

    [HttpPost]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto orderDto)
    {
        var userId = GetUserId();
        
        var cartItems = await _context.Carts
            .Where(c => c.UserId == userId)
            .Include(c => c.Product)
            .ToListAsync();

        if (!cartItems.Any())
        {
            return BadRequest(new { message = "Your cart is empty." });
        }

        var subtotal = cartItems.Sum(item => item.Quantity * item.Product.Price);
        var finalTotal = subtotal;
        UserCoupon? appliedUserCoupon = null;

        if (!string.IsNullOrEmpty(orderDto.CouponCode))
        {
            appliedUserCoupon = await _context.UserCoupons
                .Include(uc => uc.Coupon)
                .FirstOrDefaultAsync(uc => uc.UserId == userId &&
                                      uc.Coupon.Code == orderDto.CouponCode &&
                                      !uc.IsUsed &&
                                      uc.Coupon.IsActive &&
                                      uc.Coupon.ExpiryDate > DateTime.UtcNow);

            if (appliedUserCoupon == null)
            {
                return BadRequest(new { message = "Invalid or expired coupon code." });
            }

            finalTotal = Math.Max(0, subtotal - appliedUserCoupon.Coupon.DiscountAmount);

            // --- START: FIX ---
            // Mark the coupon as used and explicitly tell the context to track this change.
            // This ensures the update is saved to the database.
            appliedUserCoupon.IsUsed = true;
            _context.Entry(appliedUserCoupon).State = EntityState.Modified;
            // --- END: FIX ---
        }

        var order = new Order
        {
            UserId = userId,
            OrderDate = DateTime.UtcNow,
            OrderTotal = finalTotal
        };

        _context.Orders.Add(order);
        await _context.SaveChangesAsync(); // This save will now include the IsUsed update

        foreach (var cartItem in cartItems)
        {
            var orderItem = new OrderItem 
            { 
                OrderId = order.Id,
                ProductId = cartItem.ProductId,
                Quantity = cartItem.Quantity,
                Price = cartItem.Product.Price
            };
            _context.OrderItems.Add(orderItem);
            
            var product = cartItem.Product;
            if (product != null)
            {
                product.StockQuantity -= cartItem.Quantity;
            }
        }
        
        _context.Carts.RemoveRange(cartItems);
        // This final save commits the order items, stock changes, and cart removal.
        await _context.SaveChangesAsync();

        return Ok(new { orderId = order.Id });
    }
}

