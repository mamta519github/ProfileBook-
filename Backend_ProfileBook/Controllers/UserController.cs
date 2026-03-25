using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using ProfileBookAPI.Data;
using ProfileBookAPI.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace ProfileBookAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _config;
        private readonly IWebHostEnvironment _env;

        public UserController(AppDbContext context, IConfiguration config, IWebHostEnvironment env)
        {
            _context = context;
            _config = config;
            _env = env;
        }

      
        [HttpPost("register")]
        public IActionResult Register([FromBody] User user)
        {
            if (string.IsNullOrEmpty(user.Email) || string.IsNullOrEmpty(user.Password))
                return BadRequest(new { message = "Email and Password are required." });

            if (_context.Users.Any(u => u.Email == user.Email))
                return BadRequest(new { message = "Email already registered." });

            if (string.IsNullOrEmpty(user.Role)) user.Role = "User";
            user.Password = BCrypt.Net.BCrypt.HashPassword(user.Password);

            _context.Users.Add(user);
            _context.SaveChanges();
            return Ok(new { message = "Registered successfully." });
        }

      
        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginModel model)
        {
            if (string.IsNullOrEmpty(model.Email) || string.IsNullOrEmpty(model.Password))
                return BadRequest(new { message = "Email and Password are required." });

            var user = _context.Users.FirstOrDefault(u => u.Email == model.Email);

            if (user == null || !BCrypt.Net.BCrypt.Verify(model.Password, user.Password))
                return Unauthorized(new { message = "Invalid email or password." });

            if (user.IsBanned)
                return Unauthorized(new { message = "Your account has been banned." });

            return Ok(new
            {
                token = GenerateToken(user),
                userId = user.UserId,
                username = user.Username,
                email = user.Email,
                role = user.Role,
                profileImage = user.ProfileImage
            });
        }

        [Authorize(Roles = "Admin")]
        [HttpGet]
        public IActionResult GetAllUsers()
        {
            var users = _context.Users
                .Select(u => new
                {
                    u.UserId,
                    u.Username,
                    u.Email,
                    u.Role,
                    u.ProfileImage,
                    u.IsBanned
                }).ToList();
            return Ok(users);
        }

        
        [Authorize]
        [HttpGet("{id}")]
        public IActionResult GetUser(int id)
        {
            var user = _context.Users
                .Where(u => u.UserId == id)
                .Select(u => new
                {
                    u.UserId,
                    u.Username,
                    u.Email,
                    u.Role,
                    u.ProfileImage,
                    u.IsBanned
                }).FirstOrDefault();

            if (user == null) return NotFound(new { message = "User not found." });
            return Ok(user);
        }

      
        [Authorize]
        [HttpPut("{id}")]
        public IActionResult UpdateUser(int id, [FromBody] User updated)
        {
            var role = User.FindFirst(ClaimTypes.Role)?.Value;
            var emailClaim = User.FindFirst(ClaimTypes.Name)?.Value;

            var user = _context.Users.Find(id);
            if (user == null) return NotFound(new { message = "User not found." });
            if (role != "Admin" && user.Email != emailClaim) return Forbid();

            if (!string.IsNullOrEmpty(updated.Username)) user.Username = updated.Username;
            if (!string.IsNullOrEmpty(updated.Password))
                user.Password = BCrypt.Net.BCrypt.HashPassword(updated.Password);
            if (role == "Admin" && !string.IsNullOrEmpty(updated.Role))
                user.Role = updated.Role;

            _context.SaveChanges();
            return Ok(new { message = "User updated successfully." });
        }

        // DELETE — Admin only

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult DeleteUser(int id)
        {
            var user = _context.Users
                .Include(u => u.Posts)
                .Include(u => u.SentMessages)
                .Include(u => u.ReceivedMessages)
                .Include(u => u.ReportsMade)
                .Include(u => u.ReportsReceived)
                .Include(u => u.Likes)
                .Include(u => u.Comments)
                .Include(u => u.Notifications)
                .FirstOrDefault(u => u.UserId == id);

            if (user == null) return NotFound(new { message = "User not found." });

            _context.Messages.RemoveRange(user.SentMessages);
            _context.Messages.RemoveRange(user.ReceivedMessages);
            _context.Reports.RemoveRange(user.ReportsMade);
            _context.Reports.RemoveRange(user.ReportsReceived);
            _context.Likes.RemoveRange(user.Likes);
            _context.Comments.RemoveRange(user.Comments);
            _context.Notifications.RemoveRange(user.Notifications);
            _context.Posts.RemoveRange(user.Posts);
            _context.Users.Remove(user);
            _context.SaveChanges();

            return Ok(new { message = "User deleted." });
        }

        // PUT /api/user/{id}/ban — Admin only
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/ban")]
        public IActionResult BanUser(int id)
        {
            var user = _context.Users.Find(id);
            if (user == null) return NotFound(new { message = "User not found." });
            user.IsBanned = true;
            _context.SaveChanges();
            return Ok(new { message = "User banned." });
        }

        // PUT /api/user/{id}/unban — Admin only
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/unban")]
        public IActionResult UnbanUser(int id)
        {
            var user = _context.Users.Find(id);
            if (user == null) return NotFound(new { message = "User not found." });
            user.IsBanned = false;
            _context.SaveChanges();
            return Ok(new { message = "User unbanned." });
        }

      
        [Authorize]
        [HttpGet("search")]
        public IActionResult SearchUsers([FromQuery] string query)
        {
            if (string.IsNullOrEmpty(query))
                return BadRequest(new { message = "Query required." });

            var users = _context.Users
                .Where(u => (u.Username != null && u.Username.Contains(query)) ||
                            (u.Email != null && u.Email.Contains(query)))
                .Select(u => new
                {
                    u.UserId,
                    u.Username,
                    u.Email,
                    u.ProfileImage
                }).ToList();
            return Ok(users);
        }

        // POST /api/user/upload-profile-picture
        [Authorize]
        [HttpPost("upload-profile-picture")]
        public async Task<IActionResult> UploadProfilePicture([FromForm] int userId, IFormFile file)
        {
            var user = _context.Users.Find(userId);
            if (user == null) return NotFound(new { message = "User not found." });
            if (file == null || file.Length == 0)
                return BadRequest(new { message = "No file provided." });

            var folder = Path.Combine(_env.WebRootPath ?? "wwwroot", "uploads", "profiles");
            Directory.CreateDirectory(folder);
            var fileName = $"{userId}_{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
            using (var stream = new FileStream(Path.Combine(folder, fileName), FileMode.Create))
                await file.CopyToAsync(stream);

            user.ProfileImage = $"/uploads/profiles/{fileName}";
            _context.SaveChanges();
            return Ok(new { profileImage = user.ProfileImage });
        }

        // POST /api/user/admin/create — Admin only
        [Authorize(Roles = "Admin")]
        [HttpPost("admin/create")]
        public IActionResult AdminCreateUser([FromBody] User user)
        {
            if (string.IsNullOrEmpty(user.Email) || string.IsNullOrEmpty(user.Password))
                return BadRequest(new { message = "Email and Password required." });

            if (_context.Users.Any(u => u.Email == user.Email))
                return BadRequest(new { message = "Email already exists." });

            user.Password = BCrypt.Net.BCrypt.HashPassword(user.Password);
            if (string.IsNullOrEmpty(user.Role)) user.Role = "User";

            _context.Users.Add(user);
            _context.SaveChanges();
            return Ok(new { message = "User created.", userId = user.UserId });
        }

        private string GenerateToken(User user)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.Name, user.Email ?? ""),
                new Claim(ClaimTypes.Role, user.Role ?? "User"),
                new Claim("UserId", user.UserId.ToString())
            };

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(8),
                signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}