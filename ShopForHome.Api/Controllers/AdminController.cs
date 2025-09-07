using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Data;
using ShopForHome.Api.Models;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly ApplicationDbContext _context;
    private readonly IWebHostEnvironment _hostEnvironment; // Injected for file path access

    public AdminController(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        ApplicationDbContext context,
        IWebHostEnvironment hostEnvironment) // Added environment to constructor
    {
        _userManager = userManager;
        _roleManager = roleManager;
        _context = context;
        _hostEnvironment = hostEnvironment; // Assigned for use in the controller
    }

    // --- USER MANAGEMENT ---

    [HttpGet("users")]
    public async Task<IActionResult> GetUsers()
    {
        var users = await _userManager.Users.ToListAsync();
        var userListDto = new List<object>();
        foreach (var user in users)
        {
            userListDto.Add(new
            {
                user.Id,
                user.Email,
                Roles = await _userManager.GetRolesAsync(user)
            });
        }
        return Ok(userListDto);
    }

    [HttpGet("users/{id}")]
    public async Task<IActionResult> GetUserById(string id)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user == null) return NotFound();
        return Ok(new
        {
            user.Id,
            user.Email,
            Roles = (await _userManager.GetRolesAsync(user)).FirstOrDefault() ?? "User"
        });
    }

    [HttpPost("users")]
    public async Task<IActionResult> CreateUser([FromBody] UserForAdminDto userDto)
    {
        var user = new ApplicationUser { UserName = userDto.Email, Email = userDto.Email };
        var result = await _userManager.CreateAsync(user, userDto.Password);
        if (!result.Succeeded) return BadRequest(result.Errors);
        await _userManager.AddToRoleAsync(user, userDto.Role);
        return Ok(new { message = "User created successfully." });
    }

    [HttpPut("users/{id}")]
    public async Task<IActionResult> UpdateUser(string id, [FromBody] UserForAdminDto userDto)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user == null) return NotFound();
        user.Email = userDto.Email;
        user.UserName = userDto.Email;
        await _userManager.UpdateAsync(user);
        var currentRoles = await _userManager.GetRolesAsync(user);
        await _userManager.RemoveFromRolesAsync(user, currentRoles);
        await _userManager.AddToRoleAsync(user, userDto.Role);
        if (!string.IsNullOrEmpty(userDto.Password))
        {
            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            await _userManager.ResetPasswordAsync(user, token, userDto.Password);
        }
        return Ok(new { message = "User updated successfully." });
    }

    [HttpDelete("users/{id}")]
    public async Task<IActionResult> DeleteUser(string id)
    {
        var user = await _userManager.FindByIdAsync(id);
        if (user == null) return NotFound();
        var result = await _userManager.DeleteAsync(user);
        return result.Succeeded ? NoContent() : BadRequest(result.Errors);
    }


    // --- PRODUCT MANAGEMENT ---

    [HttpGet("products")]
    public async Task<IActionResult> GetProducts()
    {
        var products = await _context.Products.Include(p => p.Category).ToListAsync();
        return Ok(products);
    }

    [HttpGet("products/{id}")]
    public async Task<IActionResult> GetProduct(int id)
    {
        var product = await _context.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id);
        if (product == null) return NotFound();
        return Ok(product);
    }

    // This endpoint now accepts multipart/form-data to handle file uploads.
    [HttpPost("products")]
    public async Task<IActionResult> CreateProduct([FromForm] ProductDto productDto)
    {
        var product = new Product
        {
            Name = productDto.Name,
            Description = productDto.Description,
            Price = productDto.Price,
            CategoryId = productDto.CategoryId,
            StockQuantity = productDto.StockQuantity
        };

        // If an image file is included, save it and store the path.
        if (productDto.ImageFile != null)
        {
            product.ImageUrl = await SaveImage(productDto.ImageFile);
        }

        _context.Products.Add(product);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, product);
    }
    
    [HttpPost("products/upload-csv")]
    public async Task<IActionResult> UploadProductsCsv(IFormFile file)
    {
        // .
        if (file == null || file.Length == 0) return BadRequest("Please upload a valid CSV file.");
        var productsToAdd = new List<Product>();
        using (var reader = new StreamReader(file.OpenReadStream()))
        {
            await reader.ReadLineAsync(); // Skip header
            while (!reader.EndOfStream)
            {
                var line = await reader.ReadLineAsync();
                var values = line.Split(',');
                if (values.Length < 6) continue;
                try {
                    productsToAdd.Add(new Product {
                        Name = values[0],
                        Description = values[1],
                        Price = decimal.Parse(values[2], CultureInfo.InvariantCulture),
                        ImageUrl = values[3],
                        CategoryId = int.Parse(values[4]),
                        StockQuantity = int.Parse(values[5])
                    });
                } catch { continue; }
            }
        }
        if (!productsToAdd.Any()) return BadRequest("CSV contained no valid data.");
        await _context.Products.AddRangeAsync(productsToAdd);
        await _context.SaveChangesAsync();
        return Ok(new { message = $"{productsToAdd.Count} products uploaded successfully." });
    }

    // This endpoint now accepts multipart/form-data to handle file uploads.
    [HttpPut("products/{id}")]
    public async Task<IActionResult> UpdateProduct(int id, [FromForm] ProductDto productDto)
    {
        var product = await _context.Products.FindAsync(id);
        if (product == null) return NotFound();

        product.Name = productDto.Name;
        product.Description = productDto.Description;
        product.Price = productDto.Price;
        product.CategoryId = productDto.CategoryId;
        product.StockQuantity = productDto.StockQuantity;

        // If a new image file is provided, delete the old one and save the new one.
        if (productDto.ImageFile != null)
        {
            if (!string.IsNullOrEmpty(product.ImageUrl))
            {
                var imagePath = Path.Combine(_hostEnvironment.WebRootPath, product.ImageUrl.TrimStart('/'));
                if (System.IO.File.Exists(imagePath))
                    System.IO.File.Delete(imagePath);
            }
            product.ImageUrl = await SaveImage(productDto.ImageFile);
        }

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("products/{id}")]
    public async Task<IActionResult> DeleteProduct(int id)
    {
        var product = await _context.Products.FindAsync(id);
        if (product == null) return NotFound();

        // delete the image file from the server when deleting the product.
        if (!string.IsNullOrEmpty(product.ImageUrl))
        {
            var imagePath = Path.Combine(_hostEnvironment.WebRootPath, product.ImageUrl.TrimStart('/'));
            if (System.IO.File.Exists(imagePath))
                System.IO.File.Delete(imagePath);
        }

        _context.Products.Remove(product);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet("categories")]
    public async Task<IActionResult> GetCategories()
    {
        return Ok(await _context.Categories.ToListAsync());
    }

    // --- COUPON MANAGEMENT 
    [HttpGet("coupons")]
    public async Task<IActionResult> GetCoupons()
    {
        return Ok(await _context.Coupons.ToListAsync());
    }
    
    [HttpPost("coupons")]
    public async Task<IActionResult> CreateCoupon([FromBody] CouponDto couponDto)
    {
        var coupon = new Coupon {
            Code = couponDto.Code,
            DiscountAmount = couponDto.DiscountAmount,
            ExpiryDate = couponDto.ExpiryDate,
            IsActive = couponDto.IsActive
        };
        _context.Coupons.Add(coupon);
        await _context.SaveChangesAsync();
        return Ok(coupon);
    }
    
    [HttpPost("coupons/assign")]
    public async Task<IActionResult> AssignCouponToUser([FromBody] AssignCouponDto assignDto)
    {
        var user = await _userManager.FindByIdAsync(assignDto.UserId);
        var coupon = await _context.Coupons.FindAsync(assignDto.CouponId);
        if (user == null || coupon == null) return NotFound("User or Coupon not found.");
        var userCoupon = new UserCoupon { UserId = assignDto.UserId, CouponId = assignDto.CouponId };
        _context.UserCoupons.Add(userCoupon);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Coupon assigned successfully." });
    }

    // --- HELPER METHODS ---

    
    [NonAction]
    public async Task<string> SaveImage(IFormFile imageFile)
    {
        string imageName = new String(Path.GetFileNameWithoutExtension(imageFile.FileName).Take(10).ToArray()).Replace(' ', '-');
        imageName = imageName + DateTime.Now.ToString("yymmssfff") + Path.GetExtension(imageFile.FileName);
        
        var imagesFolderPath = Path.Combine(_hostEnvironment.WebRootPath, "images");

        if (!Directory.Exists(imagesFolderPath))
        {
            Directory.CreateDirectory(imagesFolderPath);
        }

        var imagePath = Path.Combine(imagesFolderPath, imageName);
        
        using (var fileStream = new FileStream(imagePath, FileMode.Create))
        {
            await imageFile.CopyToAsync(fileStream);
        }
        
        return "/images/" + imageName;
    }
}

// --- DTOs (Data Transfer Objects) 

public class UserForAdminDto
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
}

// This DTO has been updated to accept an IFormFile for the image.
public class ProductDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public IFormFile? ImageFile { get; set; } // Property to receive the uploaded file.
    public int CategoryId { get; set; }
    public int StockQuantity { get; set; }
    
}

public class CouponDto
{
    public string Code { get; set; } = string.Empty;
    public decimal DiscountAmount { get; set; }
    public DateTime ExpiryDate { get; set; }
    public bool IsActive { get; set; }
}

public class AssignCouponDto
{
    public string UserId { get; set; } = string.Empty;
    public int CouponId { get; set; }
}

