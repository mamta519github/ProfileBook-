using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ProfileBookAPI.Models
{
    public class Like
    {
        [Key]
        public int LikeId { get; set; }
        public int PostId { get; set; }
        public int UserId { get; set; }

        [ForeignKey("PostId")]
        public virtual Post? Post { get; set; }

        [ForeignKey("UserId")]
        public virtual User? User { get; set; }
    }
}