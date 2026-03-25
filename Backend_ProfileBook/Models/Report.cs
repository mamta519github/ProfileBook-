using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ProfileBookAPI.Models
{
    public class Report
    {
        [Key]
        public int ReportId { get; set; }
        public int ReportedUserId { get; set; }
        public int ReportingUserId { get; set; }
        public string? Reason { get; set; }
        public DateTime TimeStamp { get; set; } = DateTime.UtcNow;
        public string? Status { get; set; } = "Pending";

        [ForeignKey("ReportedUserId")]
        public virtual User? ReportedUser { get; set; }

        [ForeignKey("ReportingUserId")]
        public virtual User? ReportingUser { get; set; }
    }
}