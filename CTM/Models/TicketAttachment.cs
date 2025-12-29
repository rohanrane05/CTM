using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CTM.Models
{
    public class TicketAttachment
    {
        public int Id { get; set; }
        
        public int TicketId { get; set; }
        
        [Required]
        [MaxLength(500)]
        public string FileName { get; set; } = string.Empty;
        
        [MaxLength(500)]
        public string FilePath { get; set; } = string.Empty;
        
        public long FileSize { get; set; } // in bytes
        
        [MaxLength(100)]
        public string ContentType { get; set; } = string.Empty;
        
        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
        
        public int UploadedById { get; set; }
        
        // Navigation properties
        [ForeignKey("TicketId")]
        public Ticket? Ticket { get; set; }
        
        [ForeignKey("UploadedById")]
        public User? UploadedBy { get; set; }
    }
}

