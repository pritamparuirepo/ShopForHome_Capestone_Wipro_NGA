using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using ShopForHome.Api.Models;
using System.Security.Claims;

namespace ShopForHome.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // Ensures only logged-in users can access the cart
    public class CartController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public CartController(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        private string GetUserId()
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier);
        }

        [HttpGet]
        public async Task<IActionResult> GetCartItems()
        {
            var userId = GetUserId();
            var cartItems = await _context.Carts
                .Where(c => c.UserId == userId)
                .Include(c => c.Product)
                .ThenInclude(p => p.Category) // Also include category info
                .ToListAsync();
            return Ok(cartItems);
        }

        [HttpPost]
        public async Task<IActionResult> AddToCart([FromBody] CartItemDto cartItemDto)
        {
            var userId = GetUserId();
            var existingCartItem = await _context.Carts
                .FirstOrDefaultAsync(c => c.UserId == userId && c.ProductId == cartItemDto.ProductId);

            if (existingCartItem != null)
            {
                existingCartItem.Quantity += cartItemDto.Quantity;
                _context.Carts.Update(existingCartItem);
            }
            else
            {
                var newCartItem = new Cart
                {
                    UserId = userId,
                    ProductId = cartItemDto.ProductId,
                    Quantity = cartItemDto.Quantity
                };
                await _context.Carts.AddAsync(newCartItem);
            }

            await _context.SaveChangesAsync();
            return Ok();
        }

        // --- START: New Endpoint to Update Quantity ---
        // PUT: api/cart
        [HttpPut]
        public async Task<IActionResult> UpdateCartQuantity([FromBody] CartItemDto cartItemDto)
        {
            var userId = GetUserId();
            var cartItem = await _context.Carts
                .FirstOrDefaultAsync(c => c.UserId == userId && c.ProductId == cartItemDto.ProductId);

            if (cartItem == null)
            {
                return NotFound("Item not found in cart.");
            }

            if (cartItemDto.Quantity <= 0)
            {
                // If quantity is 0 or less, remove the item
                _context.Carts.Remove(cartItem);
            }
            else
            {
                cartItem.Quantity = cartItemDto.Quantity;
                _context.Carts.Update(cartItem);
            }
            
            await _context.SaveChangesAsync();
            return Ok();
        }
        // --- END: New Endpoint to Update Quantity ---


        // --- START: New Endpoint to Remove Item ---
        // DELETE: api/cart/5 (where 5 is the ProductId)
        [HttpDelete("{productId}")]
        public async Task<IActionResult> RemoveFromCart(int productId)
        {
            var userId = GetUserId();
            var cartItem = await _context.Carts
                .FirstOrDefaultAsync(c => c.UserId == userId && c.ProductId == productId);

            if (cartItem == null)
            {
                return NotFound("Item not found in cart.");
            }

            _context.Carts.Remove(cartItem);
            await _context.SaveChangesAsync();
            return Ok();
        }
        // --- END: New Endpoint to Remove Item ---
    }

    public class CartItemDto
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }
}

