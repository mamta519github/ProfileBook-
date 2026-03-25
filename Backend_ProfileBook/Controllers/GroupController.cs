using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProfileBookAPI.Data;
using ProfileBookAPI.Models;

namespace ProfileBookAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GroupController : ControllerBase
    {
        private readonly AppDbContext _context;

        public GroupController(AppDbContext context)
        {
            _context = context;
        }

        
        [Authorize]
        [HttpGet]
        public IActionResult GetGroups()
        {
            var groups = _context.Groups
                .Include(g => g.Members)
                .Select(g => new
                {
                    g.GroupId,
                    g.GroupName,
                    MemberCount = g.Members.Count,
                    Members = g.Members.Select(m => new
                    {
                        m.UserId,
                        m.Username,
                        m.ProfileImage
                    })
                }).ToList();
            return Ok(groups);
        }

        
        [Authorize]
        [HttpGet("{id}")]
        public IActionResult GetGroup(int id)
        {
            var group = _context.Groups
                .Include(g => g.Members)
                .Where(g => g.GroupId == id)
                .Select(g => new
                {
                    g.GroupId,
                    g.GroupName,
                    Members = g.Members.Select(m => new
                    {
                        m.UserId,
                        m.Username,
                        m.ProfileImage
                    })
                }).FirstOrDefault();

            if (group == null) return NotFound(new { message = "Group not found." });
            return Ok(group);
        }

        
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public IActionResult CreateGroup([FromBody] GroupDto dto)
        {
            if (string.IsNullOrEmpty(dto.GroupName))
                return BadRequest(new { message = "Group name required." });

            var group = new Group { GroupName = dto.GroupName };
            _context.Groups.Add(group);
            _context.SaveChanges();
            return Ok(new { message = "Group created.", groupId = group.GroupId });
        }

        
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public IActionResult UpdateGroup(int id, [FromBody] GroupDto dto)
        {
            var group = _context.Groups.Find(id);
            if (group == null) return NotFound(new { message = "Group not found." });

            if (!string.IsNullOrEmpty(dto.GroupName)) group.GroupName = dto.GroupName;
            _context.SaveChanges();
            return Ok(new { message = "Group updated." });
        }

        
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult DeleteGroup(int id)
        {
            var group = _context.Groups
                .Include(g => g.Members)
                .FirstOrDefault(g => g.GroupId == id);

            if (group == null) return NotFound(new { message = "Group not found." });

            _context.Groups.Remove(group);
            _context.SaveChanges();
            return Ok(new { message = "Group deleted." });
        }

        
        [Authorize(Roles = "Admin")]
        [HttpPost("{groupId}/add-user/{userId}")]
        public IActionResult AddUser(int groupId, int userId)
        {
            var group = _context.Groups
                .Include(g => g.Members)
                .FirstOrDefault(g => g.GroupId == groupId);
            if (group == null) return NotFound(new { message = "Group not found." });

            var user = _context.Users.Find(userId);
            if (user == null) return NotFound(new { message = "User not found." });

            if (group.Members.Any(m => m.UserId == userId))
                return BadRequest(new { message = "User already in group." });

            group.Members.Add(user);
            _context.SaveChanges();
            return Ok(new { message = "User added to group." });
        }

        
        [Authorize(Roles = "Admin")]
        [HttpDelete("{groupId}/remove-user/{userId}")]
        public IActionResult RemoveUser(int groupId, int userId)
        {
            var group = _context.Groups
                .Include(g => g.Members)
                .FirstOrDefault(g => g.GroupId == groupId);
            if (group == null) return NotFound(new { message = "Group not found." });

            var user = group.Members.FirstOrDefault(m => m.UserId == userId);
            if (user == null) return NotFound(new { message = "User not in group." });

            group.Members.Remove(user);
            _context.SaveChanges();
            return Ok(new { message = "User removed from group." });
        }
    }

    public class GroupDto
    {
        public string? GroupName { get; set; }
    }
}