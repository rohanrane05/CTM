using System.ComponentModel.DataAnnotations;

namespace CTM.Models
{
    public class TicketCreateDto
    {
        [Required(ErrorMessage = "Subject is required")]
        [StringLength(500, ErrorMessage = "Subject cannot exceed 500 characters")]
        public string Subject { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "Description is required")]
        public string Description { get; set; } = string.Empty;
        
        [StringLength(50, ErrorMessage = "Priority cannot exceed 50 characters")]
        public string? Priority { get; set; }
        
        [StringLength(100, ErrorMessage = "Category cannot exceed 100 characters")]
        public string? Category { get; set; }
        
        [StringLength(50, ErrorMessage = "Source cannot exceed 50 characters")]
        public string? Source { get; set; }
    }
}

