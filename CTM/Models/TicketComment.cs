using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CTM.Models
{
    public class TicketComment
    {
        public int Id { get; set; }
        
        public int TicketId { get; set; }
        
        public int UserId { get; set; }
        
        [Column(TypeName = "nvarchar(max)")]
        [Required]
        public string Content { get; set; } = string.Empty;
        
        public bool IsInternal { get; set; } = false; // Internal notes vs public comments
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        // Navigation properties
        [ForeignKey("TicketId")]
        public Ticket? Ticket { get; set; }
        
        [ForeignKey("UserId")]
        public User? User { get; set; }
    }
}

