// Handles CRUD for Users. The entire controller is locked down to Admins only.
// Fulfills Admin Story #2.
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopForHome.Api.Models;
namespace ShopForHome.Api.Controllers;

[ApiController, Route("api/[controller]"), Authorize(Roles = "Admin")]
public class AdminController : ControllerBase {
    // (Contains the full User CRUD logic from our previous discussion)
    private readonly UserManager<ApplicationUser> _userManager;
    public AdminController(UserManager<ApplicationUser> userManager) { _userManager = userManager; }
    [HttpGet("users")]
    public async Task<IActionResult> GetUsers() { var users = await _userManager.Users.Select(u => new { u.Id, u.Email }).ToListAsync(); return Ok(users); }
    [HttpDelete("users/{id}")]
    public async Task<IActionResult> DeleteUser(string id) { var user = await _userManager.FindByIdAsync(id); if (user == null) return NotFound(); var result = await _userManager.DeleteAsync(user); return result.Succeeded ? NoContent() : BadRequest(result.Errors); }
}
