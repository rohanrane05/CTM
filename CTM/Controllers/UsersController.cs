using CTM.Data;
using CTM.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CTM.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UsersController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("employees")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<User>>> GetEmployees()
        {
            return await _context.Users
                .Where(u => u.Role == "Employee")
                .AsNoTracking()
                .Select(u => new User
                {
                    Id = u.Id,
                    Username = u.Username,
                    FullName = u.FullName,
                    Email = u.Email,
                    Role = u.Role,
                    CompanyName = u.CompanyName,
                    Department = u.Department,
                    AvatarUrl = u.AvatarUrl,
                    CreatedAt = u.CreatedAt,
                    IsActive = u.IsActive
                })
                .ToListAsync();
        }

        [HttpGet("clients")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<User>>> GetClients()
        {
            return await _context.Users
                .Where(u => u.Role == "Client")
                .AsNoTracking()
                .Select(u => new User
                {
                    Id = u.Id,
                    Username = u.Username,
                    FullName = u.FullName,
                    Email = u.Email,
                    Role = u.Role,
                    CompanyName = u.CompanyName,
                    AvatarUrl = u.AvatarUrl,
                    CreatedAt = u.CreatedAt,
                    IsActive = u.IsActive
                })
                .ToListAsync();
        }

        [HttpPost("employees")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<User>> CreateEmployee([FromBody] CreateEmployeeDto dto)
        {
            if (await _context.Users.AnyAsync(u => u.Username == dto.Username))
            {
                return BadRequest(new { message = "Username already exists" });
            }

            var employee = new User
            {
                Username = dto.Username,
                PasswordHash = dto.Password, // In production, hash this
                Role = "Employee",
                FullName = dto.FullName,
                Email = dto.Email,
                Department = dto.Department,
                AvatarUrl = dto.AvatarUrl,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            _context.Users.Add(employee);
            await _context.SaveChangesAsync();

            // Return without password
            return Ok(new
            {
                employee.Id,
                employee.Username,
                employee.FullName,
                employee.Email,
                employee.Role,
                employee.Department,
                employee.AvatarUrl,
                employee.CreatedAt,
                employee.IsActive
            });
        }

        [HttpPut("{id}")]
        [Authorize]
        public async Task<ActionResult<User>> UpdateProfile(int id, [FromBody] UpdateProfileDto dto)
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdString)) return Unauthorized();

            var userId = int.Parse(userIdString);
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            Console.WriteLine($"[UpdateProfile] Request for ID: {id} by UserID: {userId} (Role: {role})");
            Console.WriteLine($"[UpdateProfile] DTO Data: FullName={dto.FullName}, Email={dto.Email}, Company={dto.CompanyName}, Dept={dto.Department}");

            // Users can only update their own profile, unless they're admin
            if (role != "Admin" && userId != id)
            {
                Console.WriteLine("[UpdateProfile] Access Denied: User trying to update another profile.");
                return Forbid();
            }

            var user = await _context.Users.FindAsync(id);
            if (user == null) 
            {
                Console.WriteLine("[UpdateProfile] User not found in DB.");
                return NotFound();
            }

            // Update allowed fields
            if (!string.IsNullOrEmpty(dto.FullName))
                user.FullName = dto.FullName;
            if (!string.IsNullOrEmpty(dto.Email))
                user.Email = dto.Email;
            if (dto.CompanyName != null)
                user.CompanyName = dto.CompanyName;
            if (dto.Department != null)
                user.Department = dto.Department;
            if (dto.AvatarUrl != null)
                user.AvatarUrl = dto.AvatarUrl;

            try 
            {
                await _context.SaveChangesAsync();
                Console.WriteLine("[UpdateProfile] Database updated successfully.");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[UpdateProfile] Error saving to DB: {ex.Message}");
                return StatusCode(500, "Internal server error while updating profile.");
            }

            // Return without password
            return Ok(new
            {
                user.Id,
                user.Username,
                user.FullName,
                user.Email,
                user.Role,
                user.CompanyName,
                user.Department,
                user.AvatarUrl,
                user.CreatedAt,
                user.IsActive
            });
        }

        [HttpPost("{id}/avatar")]
        [Authorize]
        public async Task<ActionResult> UploadAvatar(int id, IFormFile file)
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdString)) return Unauthorized();

            var userId = int.Parse(userIdString);
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            if (role != "Admin" && userId != id)
            {
                return Forbid();
            }

            if (file == null || file.Length == 0)
            {
                return BadRequest(new { message = "No file uploaded" });
            }

            // In production, save to cloud storage (Azure Blob, AWS S3, etc.)
            // For now, we'll just return a placeholder URL
            var avatarUrl = $"https://ui-avatars.com/api/?name={file.FileName}&size=128";

            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound();

            user.AvatarUrl = avatarUrl;
            await _context.SaveChangesAsync();

            return Ok(new { avatarUrl });
        }
    }

    public class CreateEmployeeDto
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Department { get; set; }
        public string? AvatarUrl { get; set; }
    }

    public class UpdateProfileDto
    {
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? CompanyName { get; set; }
        public string? Department { get; set; }
        public string? AvatarUrl { get; set; }
    }
}
