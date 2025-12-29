using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CTM.Models
{
    public class TicketTag
    {
        public int Id { get; set; }
        
        public int TicketId { get; set; }
        
        [Required]
        [MaxLength(50)]
        public string TagName { get; set; } = string.Empty; // e.g., "Billing", "Bug", "Dashboard"
        
        // Navigation properties
        [ForeignKey("TicketId")]
        public Ticket? Ticket { get; set; }
    }
}

