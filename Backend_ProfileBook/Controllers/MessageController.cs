using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProfileBookAPI.Data;
using ProfileBookAPI.Models;

namespace ProfileBookAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MessageController : ControllerBase
    {
        private readonly AppDbContext _context;

        public MessageController(AppDbContext context)
        {
            _context = context;
        }

        
        [Authorize]
        [HttpGet]
        public IActionResult GetMyMessages()
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            var messages = _context.Messages
                .Include(m => m.Sender)
                .Include(m => m.Receiver)
                .Where(m => m.SenderId == userId || m.ReceiverId == userId)
                .OrderByDescending(m => m.TimeStamp)
                .Select(m => new
                {
                    m.MessageId,
                    m.SenderId,
                    SenderName = m.Sender != null ? m.Sender.Username : "Unknown",
                    m.ReceiverId,
                    ReceiverName = m.Receiver != null ? m.Receiver.Username : "Unknown",
                    m.MessageContent,
                    m.TimeStamp
                }).ToList();

            return Ok(messages);
        }

        
        [Authorize]
        [HttpGet("conversation/{otherUserId}")]
        public IActionResult GetConversation(int otherUserId)
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            var messages = _context.Messages
                .Include(m => m.Sender)
                .Include(m => m.Receiver)
                .Where(m => (m.SenderId == userId && m.ReceiverId == otherUserId) ||
                            (m.SenderId == otherUserId && m.ReceiverId == userId))
                .OrderBy(m => m.TimeStamp)
                .Select(m => new
                {
                    m.MessageId,
                    m.SenderId,
                    SenderName = m.Sender != null ? m.Sender.Username : "Unknown",
                    m.ReceiverId,
                    ReceiverName = m.Receiver != null ? m.Receiver.Username : "Unknown",
                    m.MessageContent,
                    m.TimeStamp
                }).ToList();

            return Ok(messages);
        }

        // api/message
        [Authorize]
        [HttpPost]
        public IActionResult SendMessage([FromBody] MessageDto dto)
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            if (string.IsNullOrEmpty(dto.MessageContent))
                return BadRequest(new { message = "Message content required." });

            if (_context.Users.Find(dto.ReceiverId) == null)
                return NotFound(new { message = "Recipient not found." });

            var message = new Message
            {
                SenderId = userId,
                ReceiverId = dto.ReceiverId,
                MessageContent = dto.MessageContent,
                TimeStamp = DateTime.UtcNow
            };

            _context.Messages.Add(message);
            _context.SaveChanges();
            return Ok(new { message = "Message sent.", messageId = message.MessageId });
        }

        
        [Authorize]
        [HttpDelete("{id}")]
        public IActionResult DeleteMessage(int id)
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            var message = _context.Messages.Find(id);
            if (message == null) return NotFound(new { message = "Message not found." });
            if (message.SenderId != userId) return Forbid();

            _context.Messages.Remove(message);
            _context.SaveChanges();
            return Ok(new { message = "Message deleted." });
        }

        
        [Authorize(Roles = "Admin")]
        [HttpGet("admin/all")]
        public IActionResult GetAllMessages()
        {
            var messages = _context.Messages
                .Include(m => m.Sender)
                .Include(m => m.Receiver)
                .OrderByDescending(m => m.TimeStamp)
                .Select(m => new
                {
                    m.MessageId,
                    m.SenderId,
                    SenderName = m.Sender != null ? m.Sender.Username : "Unknown",
                    m.ReceiverId,
                    ReceiverName = m.Receiver != null ? m.Receiver.Username : "Unknown",
                    m.MessageContent,
                    m.TimeStamp
                }).ToList();

            return Ok(messages);
        }
    }

    public class MessageDto
    {
        public int ReceiverId { get; set; }
        public string? MessageContent { get; set; }
    }
}