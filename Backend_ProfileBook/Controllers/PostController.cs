using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProfileBookAPI.Data;
using ProfileBookAPI.Models;
using System.Security.Claims;

namespace ProfileBookAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PostController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _env;

        public PostController(AppDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        
        [Authorize]
        [HttpGet]
        public IActionResult GetApprovedPosts()
        {
            var posts = _context.Posts
                .Include(p => p.User)
                .Include(p => p.Likes)
                .Include(p => p.Comments).ThenInclude(c => c.User)
                .Where(p => p.Status == "Approved")
                .OrderByDescending(p => p.PostId)
                .ToList()
                .Select(p => new
                {
                    p.PostId,
                    p.Content,
                    p.PostImage,
                    p.Status,
                    p.UserId,
                    Author = p.User != null ? p.User.Username : "Unknown",
                    AuthorImage = p.User != null ? p.User.ProfileImage : null,
                    LikeCount = p.Likes.Count,
                    CommentCount = p.Comments.Count,
                    Comments = p.Comments.Select(c => new
                    {
                        c.CommentId,
                        c.CommentText,
                        c.CreatedAt,
                        c.UserId,
                        Author = c.User != null ? c.User.Username : "Unknown"
                    }).ToList()
                }).ToList();

            return Ok(posts);
        }

        
        [Authorize(Roles = "Admin")]
        [HttpGet("all")]
        public IActionResult GetAllPosts()
        {
            var posts = _context.Posts
                .Include(p => p.User)
                .OrderByDescending(p => p.PostId)
                .Select(p => new
                {
                    p.PostId,
                    p.Content,
                    p.PostImage,
                    p.Status,
                    p.UserId,
                    Author = p.User != null ? p.User.Username : "Unknown"
                }).ToList();
            return Ok(posts);
        }

        
        [Authorize(Roles = "Admin")]
        [HttpGet("pending")]
        public IActionResult GetPendingPosts()
        {
            var posts = _context.Posts
                .Include(p => p.User)
                .Where(p => p.Status == "Pending")
                .Select(p => new
                {
                    p.PostId,
                    p.Content,
                    p.PostImage,
                    p.Status,
                    p.UserId,
                    Author = p.User != null ? p.User.Username : "Unknown"
                }).ToList();
            return Ok(posts);
        }

       
        [Authorize]
        [HttpGet("user/{userId}")]
        public IActionResult GetPostsByUser(int userId)
        {
            var posts = _context.Posts
                .Where(p => p.UserId == userId)
                .OrderByDescending(p => p.PostId)
                .ToList();
            return Ok(posts);
        }

       
        [Authorize]
        [HttpPost]
        public async Task<IActionResult> CreatePost([FromForm] string content, IFormFile? file)
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            var post = new Post
            {
                UserId = userId,
                Content = content,
                Status = "Pending"
            };

            if (file != null && file.Length > 0)
            {
                var folder = Path.Combine(_env.WebRootPath ?? "wwwroot", "uploads", "posts");
                Directory.CreateDirectory(folder);
                var fileName = $"{userId}_{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
                using var stream = new FileStream(Path.Combine(folder, fileName), FileMode.Create);
                await file.CopyToAsync(stream);
                post.PostImage = $"/uploads/posts/{fileName}";
            }

            _context.Posts.Add(post);
            _context.SaveChanges();

          
            _context.Notifications.Add(new Notification
            {
                UserId = userId,
                Message = "Your post has been submitted and is awaiting approval.",
                Type = "PostSubmitted",
                CreatedAt = DateTime.UtcNow
            });
            _context.SaveChanges();

            return Ok(new { message = "Post submitted for approval.", postId = post.PostId });
        }

       
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/approve")]
        public IActionResult ApprovePost(int id)
        {
            var post = _context.Posts.Find(id);
            if (post == null) return NotFound(new { message = "Post not found." });

            post.Status = "Approved";
            _context.SaveChanges();

            _context.Notifications.Add(new Notification
            {
                UserId = post.UserId,
                Message = "Your post has been approved!",
                Type = "PostApproved",
                CreatedAt = DateTime.UtcNow
            });
            _context.SaveChanges();

            return Ok(new { message = "Post approved." });
        }

     
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/reject")]
        public IActionResult RejectPost(int id)
        {
            var post = _context.Posts.Find(id);
            if (post == null) return NotFound(new { message = "Post not found." });

            post.Status = "Rejected";
            _context.SaveChanges();

            _context.Notifications.Add(new Notification
            {
                UserId = post.UserId,
                Message = "Your post has been rejected by admin.",
                Type = "PostRejected",
                CreatedAt = DateTime.UtcNow
            });
            _context.SaveChanges();

            return Ok(new { message = "Post rejected." });
        }

    
        [Authorize]
        [HttpDelete("{id}")]
        public IActionResult DeletePost(int id)
        {
            var post = _context.Posts.Find(id);
            if (post == null) return NotFound(new { message = "Post not found." });

            var userIdClaim = User.FindFirst("UserId")?.Value;
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            if (role != "Admin" && post.UserId.ToString() != userIdClaim)
                return Forbid();

            _context.Posts.Remove(post);
            _context.SaveChanges();
            return Ok(new { message = "Post deleted." });
        }

       
        [Authorize]
        [HttpPost("{id}/like")]
        public IActionResult LikePost(int id)
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            var existing = _context.Likes
                .FirstOrDefault(l => l.PostId == id && l.UserId == userId);

            if (existing != null)
            {
                _context.Likes.Remove(existing);
                _context.SaveChanges();
                return Ok(new { message = "Unliked.", liked = false });
            }

            _context.Likes.Add(new Like { PostId = id, UserId = userId });
            _context.SaveChanges();
            return Ok(new { message = "Liked.", liked = true });
        }

        [Authorize]
        [HttpPost("{id}/comment")]
        public IActionResult AddComment(int id, [FromBody] CommentDto dto)
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            if (string.IsNullOrEmpty(dto.CommentText))
                return BadRequest(new { message = "Comment text required." });

            var comment = new Comment
            {
                PostId = id,
                UserId = userId,
                CommentText = dto.CommentText,
                CreatedAt = DateTime.UtcNow
            };

            _context.Comments.Add(comment);
            _context.SaveChanges();
            return Ok(new { message = "Comment added.", commentId = comment.CommentId });
        }

      
        [Authorize]
        [HttpDelete("comment/{commentId}")]
        public IActionResult DeleteComment(int commentId)
        {
            var comment = _context.Comments.Find(commentId);
            if (comment == null) return NotFound(new { message = "Comment not found." });

            var userIdClaim = User.FindFirst("UserId")?.Value;
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            if (role != "Admin" && comment.UserId.ToString() != userIdClaim)
                return Forbid();

            _context.Comments.Remove(comment);
            _context.SaveChanges();
            return Ok(new { message = "Comment deleted." });
        }
    }

    public class CommentDto
    {
        public string? CommentText { get; set; }
    }
}