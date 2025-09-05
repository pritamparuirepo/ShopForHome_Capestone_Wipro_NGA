using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using ShopForHome.Api.Models;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class WishlistController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public WishlistController(ApplicationDbContext context)
    {
        _context = context;
    }

    private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier);

    [HttpGet]
    public async Task<IActionResult> GetWishlistItems()
    {
        var userId = GetUserId();
        // Use the new DbSet name here
        var wishlistItems = await _context.UserFavorites
            .Where(w => w.UserId == userId)
            .Include(w => w.Product)
            .ThenInclude(p => p.Category)
            .ToListAsync();
            
        return Ok(wishlistItems);
    }

    [HttpPost]
    public async Task<IActionResult> AddToWishlist([FromBody] WishlistDto wishlistDto)
    {
        var userId = GetUserId();
        
        // Use the new DbSet name here
        var existingItem = await _context.UserFavorites
            .FirstOrDefaultAsync(w => w.UserId == userId && w.ProductId == wishlistDto.ProductId);

        if (existingItem != null)
        {
            return Ok(new { message = "Item is already in your wishlist." });
        }

        var wishlistItem = new Wishlist
        {
            UserId = userId,
            ProductId = wishlistDto.ProductId
        };

        // Use the new DbSet name here
        _context.UserFavorites.Add(wishlistItem);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Item added to wishlist." });
    }

    [HttpDelete("{productId}")]
    public async Task<IActionResult> RemoveFromWishlist(int productId)
    {
        var userId = GetUserId();
        // Use the new DbSet name here
        var wishlistItem = await _context.UserFavorites
            .FirstOrDefaultAsync(w => w.UserId == userId && w.ProductId == productId);

        if (wishlistItem == null)
        {
            return NotFound();
        }

        // Use the new DbSet name here
        _context.UserFavorites.Remove(wishlistItem);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}

public class WishlistDto
{
    public int ProductId { get; set; }
}
