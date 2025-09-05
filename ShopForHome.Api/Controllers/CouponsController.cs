using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

[Route("api/[controller]")]
[ApiController]
[Authorize] // Authorize for regular users
public class CouponsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    public CouponsController(ApplicationDbContext context)
    {
        _context = context;
    }

    private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier);

    // GET: api/coupons/my-coupons
    [HttpGet("my-coupons")]
    public async Task<IActionResult> GetMyCoupons()
    {
        var userId = GetUserId();
        var userCoupons = await _context.UserCoupons
            .Where(uc => uc.UserId == userId && !uc.IsUsed && uc.Coupon.IsActive && uc.Coupon.ExpiryDate > DateTime.UtcNow)
            .Include(uc => uc.Coupon)
            .Select(uc => uc.Coupon)
            .ToListAsync();

        return Ok(userCoupons);
    }
}
