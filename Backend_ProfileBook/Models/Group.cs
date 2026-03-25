using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace ProfileBookAPI.Models
{
    public class Group
    {
        [Key]
        public int GroupId { get; set; }
        public string? GroupName { get; set; }
        public virtual ICollection<User> Members { get; set; } = new List<User>();
    }
}