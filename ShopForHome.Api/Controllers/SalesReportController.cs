using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using System;
using System.Linq;
using System.Threading.Tasks;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class SalesReportsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public SalesReportsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/salesreports?startDate=2023-01-01&endDate=2023-01-31
    [HttpGet]
    public async Task<IActionResult> GetSalesReport([FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
    {
        // Ensure the time part of endDate goes to the end of the day
        var inclusiveEndDate = endDate.Date.AddDays(1).AddTicks(-1);

        var ordersInDateRange = await _context.Orders
            .Where(o => o.OrderDate >= startDate && o.OrderDate <= inclusiveEndDate)
            .Include(o => o.OrderItems)
            .ThenInclude(oi => oi.Product)
            .ToListAsync();

        if (!ordersInDateRange.Any())
        {
            return Ok(new 
            {
                TotalSales = 0,
                TotalOrders = 0,
                TopSellingProducts = new List<object>()
            });
        }

        var totalSales = ordersInDateRange.Sum(o => o.OrderTotal);
        var totalOrders = ordersInDateRange.Count;

        var topSellingProducts = ordersInDateRange
            .SelectMany(o => o.OrderItems)
            .GroupBy(oi => oi.Product)
            .Select(g => new
            {
                ProductId = g.Key.Id,
                ProductName = g.Key.Name,
                QuantitySold = g.Sum(oi => oi.Quantity),
                TotalRevenue = g.Sum(oi => oi.Quantity * oi.Price)
            })
            .OrderByDescending(p => p.QuantitySold)
            .Take(10) // Top 10 selling products
            .ToList();

        var report = new
        {
            TotalSales = totalSales,
            TotalOrders = totalOrders,
            TopSellingProducts = topSellingProducts
        };

        return Ok(report);
    }
}
