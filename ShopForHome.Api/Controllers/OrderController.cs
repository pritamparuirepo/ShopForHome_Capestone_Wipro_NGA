using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using ShopForHome.Api.Models;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

[Route("api/[controller]")]
[ApiController]
[Authorize] // All logged-in users can create orders
public class OrdersController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public OrdersController(ApplicationDbContext context)
    {
        _context = context;
    }

    private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier);

    // POST: api/orders
    [HttpPost]
    public async Task<IActionResult> CreateOrder()
    {
        var userId = GetUserId();
        
        // 1. Find all items in the user's cart
        var cartItems = await _context.Carts
            .Where(c => c.UserId == userId)
            .Include(c => c.Product)
            .ToListAsync();

        if (!cartItems.Any())
        {
            return BadRequest(new { message = "Your cart is empty." });
        }

        // 2. Create the main Order record
        var order = new Order
        {
            UserId = userId,
            OrderDate = DateTime.UtcNow,
            // Calculate the total price from the cart items
            OrderTotal = cartItems.Sum(item => item.Quantity * item.Product.Price) 
        };

        _context.Orders.Add(order);
        // We need to save here to get an 'order.Id' for the order items
        await _context.SaveChangesAsync();

        // 3. Create OrderItem records for each item in the cart
        foreach (var cartItem in cartItems)
        {
            var orderItem = new OrderItem
            {
                OrderId = order.Id,
                ProductId = cartItem.ProductId,
                Quantity = cartItem.Quantity,
                Price = cartItem.Product.Price // Lock in the price at the time of purchase
            };
            _context.OrderItems.Add(orderItem);

            // 4. Decrease the stock quantity of the product
            var product = cartItem.Product;
            if (product != null)
            {
                product.StockQuantity -= cartItem.Quantity;
            }
        }
        
        // 5. Clear the user's cart
        _context.Carts.RemoveRange(cartItems);

        // 6. Save all changes to the database
        await _context.SaveChangesAsync();

        // Return the newly created order's ID for redirection
        return Ok(new { orderId = order.Id });
    }
}
