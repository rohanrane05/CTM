using CTM.Data;
using CTM.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace CTM.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(AppDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(UserRegisterDto request)
        {
            if (await _context.Users.AnyAsync(u => u.Username == request.Username))
            {
                return BadRequest("Username already exists.");
            }

            // In production, use a proper password hasher like BCrypt
            var user = new User
            {
                Username = request.Username,
                PasswordHash = request.Password, // Plain text for demo purposes only!
                Role = request.Role,
                FullName = request.FullName,
                Email = request.Email
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(user);
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(UserLoginDto request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == request.Username);
            
            if (user == null)
            {
                return BadRequest("Invalid username or password.");
            }

            if (user.PasswordHash != request.Password) // Plain text check
            {
                return BadRequest("Invalid username or password.");
            }

            if (!user.IsActive)
            {
                return BadRequest("User account is inactive.");
            }

            // Normalize role - fix common issues
            string normalizedRole = user.Role?.Trim();
            if (string.IsNullOrEmpty(normalizedRole))
            {
                normalizedRole = "Client"; // Default role
            }

            // Fix incorrect role values
            if (normalizedRole == "12345" || normalizedRole == "1234")
            {
                // Try to determine role from username or other fields
                if (user.Username == "ananya.mishara" || user.Department != null)
                {
                    normalizedRole = "Employee";
                }
                else if (user.CompanyName != null)
                {
                    normalizedRole = "Client";
                }
                else
                {
                    normalizedRole = "Client"; // Default
                }
                
                // Update the database
                user.Role = normalizedRole;
                await _context.SaveChangesAsync();
            }

            string token = CreateToken(user);

            return Ok(new { 
                token, 
                role = normalizedRole, 
                id = user.Id, 
                username = user.Username, 
                fullName = user.FullName,
                email = user.Email
            });
        }

        private string CreateToken(User user)
        {
            List<Claim> claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var keyString = _configuration["Jwt:Key"];
            if (string.IsNullOrEmpty(keyString))
            {
                // Fallback for development if config is missing
                keyString = "ThisIsASuperSecretKeyForMyCTMApp123!"; 
            }

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyString));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"] ?? "CTM_Server",
                audience: _configuration["Jwt:Audience"] ?? "CTM_Client",
                claims: claims,
                expires: DateTime.Now.AddDays(1),
                signingCredentials: creds
            );

            var jwt = new JwtSecurityTokenHandler().WriteToken(token);
            return jwt;
        }
    }

    public class UserRegisterDto
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Role { get; set; } = "Client";
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
    }

    public class UserLoginDto
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string? Role { get; set; } // Optional role for validation
    }
}
