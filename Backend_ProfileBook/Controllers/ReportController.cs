using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProfileBookAPI.Data;
using ProfileBookAPI.Models;

namespace ProfileBookAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReportController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ReportController(AppDbContext context)
        {
            _context = context;
        }

        [Authorize(Roles = "Admin")]
        [HttpGet]
        public IActionResult GetAllReports()
        {
            var reports = _context.Reports
                .Include(r => r.ReportedUser)
                .Include(r => r.ReportingUser)
                .OrderByDescending(r => r.TimeStamp)
                .Select(r => new
                {
                    r.ReportId,
                    r.ReportedUserId,
                    ReportedUsername = r.ReportedUser != null ? r.ReportedUser.Username : "Unknown",
                    r.ReportingUserId,
                    ReportingUsername = r.ReportingUser != null ? r.ReportingUser.Username : "Unknown",
                    r.Reason,
                    r.TimeStamp,
                    r.Status
                }).ToList();

            return Ok(reports);
        }

        // POST /api/report
        [Authorize]
        [HttpPost]
        public IActionResult ReportUser([FromBody] ReportDto dto)
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            if (userId == dto.ReportedUserId)
                return BadRequest(new { message = "You cannot report yourself." });

            if (_context.Users.Find(dto.ReportedUserId) == null)
                return NotFound(new { message = "User not found." });

            if (_context.Reports.Any(r => r.ReportingUserId == userId && r.ReportedUserId == dto.ReportedUserId))
                return BadRequest(new { message = "You have already reported this user." });

            var report = new Report
            {
                ReportedUserId = dto.ReportedUserId,
                ReportingUserId = userId,
                Reason = dto.Reason,
                TimeStamp = DateTime.UtcNow,
                Status = "Pending"
            };

            _context.Reports.Add(report);
            _context.SaveChanges();
            return Ok(new { message = "User reported.", reportId = report.ReportId });
        }

        // PUT /api/report/{id}/resolve — Admin
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/resolve")]
        public IActionResult ResolveReport(int id, [FromBody] ReportActionDto dto)
        {
            var report = _context.Reports.Find(id);
            if (report == null) return NotFound(new { message = "Report not found." });

            report.Status = dto.Action;
            _context.SaveChanges();

            if (dto.Action == "Resolved" && dto.BanUser)
            {
                var user = _context.Users.Find(report.ReportedUserId);
                if (user != null)
                {
                    user.IsBanned = true;
                    _context.SaveChanges();
                }
            }

            return Ok(new { message = $"Report {dto.Action}." });
        }

        // DELETE /api/report/{id} — Admin only
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult DeleteReport(int id)
        {
            var report = _context.Reports.Find(id);
            if (report == null) return NotFound(new { message = "Report not found." });

            _context.Reports.Remove(report);
            _context.SaveChanges();
            return Ok(new { message = "Report deleted." });
        }
    }

    public class ReportDto
    {
        public int ReportedUserId { get; set; }
        public string? Reason { get; set; }
    }

    public class ReportActionDto
    {
        public string Action { get; set; } = "Resolved";
        public bool BanUser { get; set; } = false;
    }
}