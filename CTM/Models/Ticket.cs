using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CTM.Models
{
    public class Ticket
    {
        public int Id { get; set; }
        
        [MaxLength(50)]
        public string? TokenId { get; set; } // e.g., #TKN-2023-849
        
        [Required(ErrorMessage = "Subject is required")]
        [MaxLength(500)]
        public string Subject { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "Description is required")]
        [Column(TypeName = "nvarchar(max)")]
        public string Description { get; set; } = string.Empty;
        
        [MaxLength(50)]
        public string? Status { get; set; } = "Open"; // Open, InProgress, Resolved, Closed, PendingAction
        
        [MaxLength(50)]
        public string? Priority { get; set; } = "Medium"; // Low, Medium, High
        
        [MaxLength(100)]
        public string? Category { get; set; } // Technical Support, Billing, Development, Security, Product Feedback
        
        [MaxLength(50)]
        public string? Source { get; set; } = "Portal"; // Portal, Email, Phone, Chat
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime? ResolvedAt { get; set; }
        
        public int ClientId { get; set; }
        
        public int? AssignedToId { get; set; }
        
        public int? ResolvedById { get; set; }

        // Navigation properties
        [ForeignKey("ClientId")]
        public User? Client { get; set; }

        [ForeignKey("AssignedToId")]
        public User? AssignedTo { get; set; }

        [ForeignKey("ResolvedById")]
        public User? ResolvedBy { get; set; }
        
        public ICollection<TicketComment> Comments { get; set; } = new List<TicketComment>();
        public ICollection<TicketTag> Tags { get; set; } = new List<TicketTag>();
        public ICollection<TicketAttachment> Attachments { get; set; } = new List<TicketAttachment>();
    }
}
