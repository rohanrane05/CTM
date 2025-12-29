using CTM.Data;
using CTM.Models;
using CTM.Utilities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CTM.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class TicketsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public TicketsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Ticket>>> GetTickets()
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdString)) return Unauthorized();
            
            var userId = int.Parse(userIdString);
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            List<Ticket> tickets;

            if (role == "Admin")
            {
                tickets = await _context.Tickets
                    .AsNoTracking()
                    .Include(t => t.Client)
                    .Include(t => t.AssignedTo)
                    .ToListAsync();
            }
            else if (role == "Employee")
            {
                // Employees see tickets assigned to them or unassigned (Queue)
                tickets = await _context.Tickets
                    .AsNoTracking()
                    .Include(t => t.Client)
                    .Include(t => t.AssignedTo)
                    .Where(t => t.AssignedToId == userId || t.AssignedToId == null)
                    .ToListAsync();
            }
            else // Client
            {
                tickets = await _context.Tickets
                    .AsNoTracking()
                    .Include(t => t.Client)
                    .Include(t => t.AssignedTo)
                    .Where(t => t.ClientId == userId)
                    .ToListAsync();
            }

            // Clear circular references to prevent serialization issues
            foreach (var ticket in tickets)
            {
                if (ticket.Client != null)
                {
                    ticket.Client.CreatedTickets = new List<Ticket>();
                    ticket.Client.AssignedTickets = new List<Ticket>();
                    ticket.Client.Comments = new List<TicketComment>();
                }
                if (ticket.AssignedTo != null)
                {
                    ticket.AssignedTo.CreatedTickets = new List<Ticket>();
                    ticket.AssignedTo.AssignedTickets = new List<Ticket>();
                    ticket.AssignedTo.Comments = new List<TicketComment>();
                }
            }

            return tickets;
        }

        [HttpPost]
        public async Task<ActionResult<Ticket>> CreateTicket([FromBody] TicketCreateDto? ticketDto)
        {
            try
            {
                var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdString)) return Unauthorized();

                var userId = int.Parse(userIdString);
                
                // Check if DTO is null or invalid
                if (ticketDto == null)
                {
                    return BadRequest(new { message = "Ticket data is required" });
                }

                // Manual validation (bypass model state for now)
                if (string.IsNullOrWhiteSpace(ticketDto.Subject))
                {
                    return BadRequest(new { message = "Subject is required", field = "subject" });
                }

                if (string.IsNullOrWhiteSpace(ticketDto.Description))
                {
                    return BadRequest(new { message = "Description is required", field = "description" });
                }

                // Check model state and log errors for debugging
                if (!ModelState.IsValid)
                {
                    var errors = ModelState
                        .Where(x => x.Value?.Errors.Count > 0)
                        .ToDictionary(
                            x => x.Key,
                            x => x.Value!.Errors.Select(e => e.ErrorMessage).ToArray()
                        );
                    
                    // Log for debugging
                    foreach (var error in errors)
                    {
                        Console.WriteLine($"Validation Error - {error.Key}: {string.Join(", ", error.Value)}");
                    }
                    
                    // Still try to create if only non-critical fields have issues
                    if (string.IsNullOrWhiteSpace(ticketDto.Subject) || string.IsNullOrWhiteSpace(ticketDto.Description))
                    {
                        return BadRequest(new { 
                            message = "Validation failed", 
                            errors = errors 
                        });
                    }
                }

                // Generate unique Token ID first (must be set before saving)
                string tokenId;
                try
                {
                    tokenId = TokenIdGenerator.GenerateTokenId(_context);
                    if (string.IsNullOrEmpty(tokenId))
                    {
                        // Fallback if generation fails
                        var year = DateTime.UtcNow.Year;
                        var timestamp = DateTime.UtcNow.Ticks % 1000000;
                        tokenId = $"#TKN-{year}-{timestamp:D3}";
                    }
                }
                catch (Exception ex)
                {
                    // Fallback token generation
                    var year = DateTime.UtcNow.Year;
                    var timestamp = DateTime.UtcNow.Ticks % 1000000;
                    tokenId = $"#TKN-{year}-{timestamp:D3}";
                    Console.WriteLine($"TokenId generation failed, using fallback: {ex.Message}");
                }
                
                // Create new ticket object
                var newTicket = new Ticket
                {
                    TokenId = tokenId, // Always set TokenId - required by database
                    Subject = ticketDto.Subject.Trim(),
                    Description = ticketDto.Description.Trim(),
                    Priority = ticketDto.Priority ?? "Medium",
                    Status = "Open",
                    Source = ticketDto.Source ?? "Portal",
                    Category = ticketDto.Category ?? "General",
                    ClientId = userId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                
                _context.Tickets.Add(newTicket);
                await _context.SaveChangesAsync();

                // Reload with navigation properties but prevent circular reference
                // Use AsNoTracking to prevent EF from loading all navigation properties
                var createdTicket = await _context.Tickets
                    .AsNoTracking()
                    .Include(t => t.Client)
                    .Include(t => t.AssignedTo)
                    .FirstOrDefaultAsync(t => t.Id == newTicket.Id);

                if (createdTicket == null)
                {
                    return BadRequest(new { message = "Failed to retrieve created ticket" });
                }

                // Clear the circular reference to prevent serialization issues
                if (createdTicket.Client != null)
                {
                    createdTicket.Client.CreatedTickets = new List<Ticket>();
                    createdTicket.Client.AssignedTickets = new List<Ticket>();
                    createdTicket.Client.Comments = new List<TicketComment>();
                }
                if (createdTicket.AssignedTo != null)
                {
                    createdTicket.AssignedTo.CreatedTickets = new List<Ticket>();
                    createdTicket.AssignedTo.AssignedTickets = new List<Ticket>();
                    createdTicket.AssignedTo.Comments = new List<TicketComment>();
                }

                return CreatedAtAction(nameof(GetTickets), new { id = createdTicket.Id }, createdTicket);
            }
            catch (DbUpdateException ex)
            {
                var errorMsg = ex.InnerException?.Message ?? ex.Message;
                return BadRequest(new { 
                    message = "Database error", 
                    error = errorMsg 
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { 
                    message = "Error creating ticket", 
                    error = ex.Message
                });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Ticket>> GetTicket(int id)
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdString)) return Unauthorized();
            
            var userId = int.Parse(userIdString);
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            var ticket = await _context.Tickets
                .AsNoTracking()
                .Include(t => t.Client)
                .Include(t => t.AssignedTo)
                .Include(t => t.ResolvedBy)
                .Include(t => t.Comments)
                    .ThenInclude(c => c.User)
                .Include(t => t.Tags)
                .Include(t => t.Attachments)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (ticket == null) return NotFound();

            // Authorization check
            if (role == "Client" && ticket.ClientId != userId)
            {
                return Forbid();
            }

            // Clear circular references to prevent serialization issues
            if (ticket.Client != null)
            {
                ticket.Client.CreatedTickets = new List<Ticket>();
                ticket.Client.AssignedTickets = new List<Ticket>();
                ticket.Client.Comments = new List<TicketComment>();
            }
            if (ticket.AssignedTo != null)
            {
                ticket.AssignedTo.CreatedTickets = new List<Ticket>();
                ticket.AssignedTo.AssignedTickets = new List<Ticket>();
                ticket.AssignedTo.Comments = new List<TicketComment>();
            }
            if (ticket.ResolvedBy != null)
            {
                ticket.ResolvedBy.CreatedTickets = new List<Ticket>();
                ticket.ResolvedBy.AssignedTickets = new List<Ticket>();
                ticket.ResolvedBy.Comments = new List<TicketComment>();
            }
            // Clear circular references in comments
            foreach (var comment in ticket.Comments)
            {
                if (comment.User != null)
                {
                    comment.User.CreatedTickets = new List<Ticket>();
                    comment.User.AssignedTickets = new List<Ticket>();
                    comment.User.Comments = new List<TicketComment>();
                }
            }

            return ticket;
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTicket(int id, Ticket ticket)
        {
            if (id != ticket.Id) return BadRequest();

            var existingTicket = await _context.Tickets.FindAsync(id);
            if (existingTicket == null) return NotFound();

            // Update fields
            existingTicket.Subject = ticket.Subject;
            existingTicket.Description = ticket.Description;
            existingTicket.Status = ticket.Status;
            existingTicket.Priority = ticket.Priority;
            existingTicket.Category = ticket.Category;
            existingTicket.AssignedToId = ticket.AssignedToId;
            existingTicket.UpdatedAt = DateTime.UtcNow;

            if (ticket.Status == "Resolved" && existingTicket.ResolvedAt == null)
            {
                existingTicket.ResolvedAt = DateTime.UtcNow;
                var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!string.IsNullOrEmpty(userIdString))
                {
                    existingTicket.ResolvedById = int.Parse(userIdString);
                }
            }
            
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Tickets.Any(e => e.Id == id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }
    }
}
