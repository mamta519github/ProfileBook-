using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ProfileBookAPI.Models
{
    public class User
    {
        [Key]
        public int UserId { get; set; }
        public string? Username { get; set; }
        public string? Email { get; set; }
        public string? Password { get; set; }
        public string? Role { get; set; } = "User";
        public string? ProfileImage { get; set; }
        public bool IsBanned { get; set; } = false;

        public virtual ICollection<Post> Posts { get; set; } = new List<Post>();

        [InverseProperty("Sender")]
        public virtual ICollection<Message> SentMessages { get; set; } = new List<Message>();

        [InverseProperty("Receiver")]
        public virtual ICollection<Message> ReceivedMessages { get; set; } = new List<Message>();

        [InverseProperty("ReportingUser")]
        public virtual ICollection<Report> ReportsMade { get; set; } = new List<Report>();

        [InverseProperty("ReportedUser")]
        public virtual ICollection<Report> ReportsReceived { get; set; } = new List<Report>();

        public virtual ICollection<Group> Groups { get; set; } = new List<Group>();
        public virtual ICollection<Like> Likes { get; set; } = new List<Like>();
        public virtual ICollection<Comment> Comments { get; set; } = new List<Comment>();
        public virtual ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    }
}