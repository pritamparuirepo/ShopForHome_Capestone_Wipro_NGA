using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using System.Linq;
using System.Threading.Tasks;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class StockManagementController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public StockManagementController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/stockmanagement
    [HttpGet]
    public async Task<IActionResult> GetStockLevels()
    {
        var stockLevels = await _context.Products
            .Include(p => p.Category)
            .Select(p => new {
                p.Id,
                p.Name,
                // FIX: Explicitly name the category property to avoid conflict
                CategoryName = p.Category.Name,
                p.StockQuantity
            })
            .ToListAsync();
            
        return Ok(stockLevels);
    }

    // GET: api/stockmanagement/low-stock
    [HttpGet("low-stock")]
    public async Task<IActionResult> GetLowStockProducts()
    {
        var lowStockProducts = await _context.Products
            .Where(p => p.StockQuantity < 10)
            .Include(p => p.Category)
            .Select(p => new {
                p.Id,
                p.Name,
                // FIX: Explicitly name the category property here as well
                CategoryName = p.Category.Name,
                p.StockQuantity
            })
            .ToListAsync();
            
        return Ok(lowStockProducts);
    }
}

