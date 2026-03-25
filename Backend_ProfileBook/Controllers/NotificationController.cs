using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProfileBookAPI.Data;
using ProfileBookAPI.Models;

namespace ProfileBookAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class NotificationController : ControllerBase
    {
        private readonly AppDbContext _context;

        public NotificationController(AppDbContext context)
        {
            _context = context;
        }

        
        [Authorize]
        [HttpGet]
        public IActionResult GetMyNotifications()
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            var notifs = _context.Notifications
                .Where(n => n.UserId == userId)
                .OrderByDescending(n => n.CreatedAt)
                .Select(n => new
                {
                    n.NotificationId,
                    n.Message,
                    n.IsRead,
                    n.CreatedAt,
                    n.Type
                }).ToList();

            return Ok(notifs);
        }

        
        [Authorize]
        [HttpGet("unread-count")]
        public IActionResult UnreadCount()
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            var count = _context.Notifications
                .Count(n => n.UserId == userId && !n.IsRead);

            return Ok(new { unreadCount = count });
        }

        
        [Authorize]
        [HttpPut("{id}/read")]
        public IActionResult MarkRead(int id)
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            var notif = _context.Notifications
                .FirstOrDefault(x => x.NotificationId == id && x.UserId == userId);

            if (notif == null) return NotFound(new { message = "Notification not found." });

            notif.IsRead = true;
            _context.SaveChanges();
            return Ok(new { message = "Marked as read." });
        }

        
        [Authorize]
        [HttpPut("read-all")]
        public IActionResult MarkAllRead()
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            var unread = _context.Notifications
                .Where(n => n.UserId == userId && !n.IsRead)
                .ToList();

            unread.ForEach(n => n.IsRead = true);
            _context.SaveChanges();
            return Ok(new { message = "All marked as read." });
        }

        
        [Authorize]
        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            var notif = _context.Notifications
                .FirstOrDefault(x => x.NotificationId == id && x.UserId == userId);

            if (notif == null) return NotFound(new { message = "Notification not found." });

            _context.Notifications.Remove(notif);
            _context.SaveChanges();
            return Ok(new { message = "Deleted." });
        }
    }
}