# CTM Project Flow and Architecture

## System Overview

The CTM (Query Management System) is a multi-role CRM application that allows Clients to submit support tickets, Employees to manage and resolve them, and Admins to oversee the entire system.

## User Roles and Permissions

### 1. Client Role
- **Can:**
  - View their own tickets
  - Create new tickets
  - View ticket details and comments
  - Upload attachments
  - Add tags to their tickets

- **Cannot:**
  - View other clients' tickets
  - Assign tickets to employees
  - Access admin/employee dashboards

### 2. Employee Role
- **Can:**
  - View tickets assigned to them
  - View unassigned tickets (queue)
  - Update ticket status
  - Add comments (public and internal notes)
  - Assign tickets to themselves
  - Resolve tickets
  - View client information

- **Cannot:**
  - Create tickets (only clients can)
  - Delete tickets
  - Access admin functions

### 3. Admin Role
- **Can:**
  - View all tickets
  - Assign tickets to employees
  - View all users
  - Access analytics and reports
  - Manage system settings
  - All employee permissions

## Application Flow

### Authentication Flow

```
1. User visits login page
2. Selects role (Client/Employee/Admin)
3. Enters username and password
4. POST /api/auth/login
5. Backend validates credentials
6. JWT token generated and returned
7. Token stored in localStorage
8. User redirected to appropriate dashboard
```

### Ticket Creation Flow (Client)

```
1. Client logs in → Client Dashboard
2. Clicks "Submit New Query"
3. Fills out ticket form:
   - Subject
   - Description
   - Category
   - Priority
   - Attachments (optional)
4. POST /api/tickets
5. Backend generates Token ID (#TKN-YYYY-XXX)
6. Ticket created with status "Open"
7. Ticket appears in client's "My Queries"
8. Ticket appears in employee queue (unassigned)
```

### Ticket Assignment Flow (Employee/Admin)

```
1. Employee/Admin views unassigned tickets
2. Clicks "Assign" on a ticket
3. PUT /api/tickets/{id}
4. Updates AssignedToId
5. Ticket status may change to "InProgress"
6. Ticket removed from unassigned queue
7. Ticket appears in employee's assigned tickets
```

### Ticket Resolution Flow

```
1. Employee works on assigned ticket
2. Adds comments/notes as needed
3. Updates ticket status to "Resolved"
4. PUT /api/tickets/{id}
5. Backend sets ResolvedAt timestamp
6. Backend sets ResolvedById
7. Ticket status changes to "Resolved"
8. Client can view resolution
9. Client can close ticket (status → "Closed")
```

## Database Schema Flow

### Entity Relationships

```
Users (1) ──→ (Many) Tickets [as Client]
Users (1) ──→ (Many) Tickets [as AssignedTo]
Users (1) ──→ (Many) Tickets [as ResolvedBy]
Users (1) ──→ (Many) TicketComments

Tickets (1) ──→ (Many) TicketComments
Tickets (1) ──→ (Many) TicketTags
Tickets (1) ──→ (Many) TicketAttachments
```

### Data Flow

1. **User Registration/Login**
   - User data stored in `Users` table
   - Password hashed (currently plain text for demo - should use BCrypt in production)
   - JWT token contains UserId and Role

2. **Ticket Lifecycle**
   - Created: `Status = "Open"`, `AssignedToId = NULL`
   - Assigned: `AssignedToId = EmployeeId`, `Status = "InProgress"`
   - Resolved: `Status = "Resolved"`, `ResolvedAt = DateTime`, `ResolvedById = EmployeeId`
   - Closed: `Status = "Closed"`

3. **Comments Flow**
   - Public comments: `IsInternal = false` (visible to clients)
   - Internal notes: `IsInternal = true` (only visible to employees/admins)

## API Endpoints Flow

### Authentication Endpoints
```
POST /api/auth/login
  → Validates credentials
  → Returns JWT token + user info

POST /api/auth/register (if enabled)
  → Creates new user
  → Returns user object
```

### Ticket Endpoints
```
GET /api/tickets
  → Returns tickets based on user role:
    - Admin: All tickets
    - Employee: Assigned + Unassigned tickets
    - Client: Own tickets only

GET /api/tickets/{id}
  → Returns single ticket with:
    - Client info
    - Assigned employee info
    - All comments
    - All tags
    - All attachments

POST /api/tickets
  → Creates new ticket
  → Auto-generates TokenId
  → Sets ClientId from JWT
  → Returns created ticket

PUT /api/tickets/{id}
  → Updates ticket
  → Updates UpdatedAt timestamp
  → If status = "Resolved", sets ResolvedAt and ResolvedById
```

## Frontend Flow

### Component Hierarchy

```
App
├── LoginComponent
│   └── Role selection + Login form
├── NavbarComponent
│   └── Navigation + User info
└── Dashboard Components
    ├── ClientDashboardComponent
    │   ├── Query Statistics Cards
    │   ├── Query List Table
    │   └── Submit Query Button
    ├── EmployeeDashboardComponent
    │   ├── Performance Metrics
    │   ├── Task Queue Tabs
    │   └── Task List Table
    └── AdminDashboardComponent
        ├── Global Statistics
        ├── Performance Trends Chart
        ├── Top Performers List
        └── Unassigned Queries Table
```

### Routing Flow

```
/ → Redirects to /login
/login → LoginComponent
/client/dashboard → ClientDashboardComponent
/employee/dashboard → EmployeeDashboardComponent
/admin/dashboard → AdminDashboardComponent
/ticket/:id → TicketDetailComponent (if implemented)
```

### State Management Flow

1. **Authentication State**
   - Stored in localStorage: `token`, `user`, `role`
   - AuthGuard checks token validity
   - AuthInterceptor adds token to API requests

2. **Ticket State**
   - Fetched from API on component load
   - Refreshed after create/update operations
   - Filtered/sorted on frontend

## Security Flow

### JWT Authentication

```
1. User logs in → Receives JWT token
2. Token stored in localStorage
3. Every API request includes token in Authorization header
4. Backend validates token on each request
5. Token contains: UserId, Username, Role
6. Authorization checks based on Role
```

### Authorization Checks

- **Ticket Access:**
  - Client: Can only access tickets where `ClientId = UserId`
  - Employee: Can access tickets where `AssignedToId = UserId OR AssignedToId = NULL`
  - Admin: Can access all tickets

- **Ticket Modification:**
  - Only assigned employee or admin can update ticket
  - Only client who created ticket can add public comments
  - Only employees/admins can add internal notes

## Data Flow Diagram (Text)

```
┌─────────────┐
│   Client    │
│  Browser    │
└──────┬──────┘
       │
       │ HTTP Request (JWT Token)
       ▼
┌─────────────────┐
│  Angular App    │
│  (Frontend)     │
└──────┬──────────┘
       │
       │ REST API Calls
       ▼
┌─────────────────┐
│  ASP.NET Core   │
│  Web API        │
│  (Backend)      │
└──────┬──────────┘
       │
       │ Entity Framework
       ▼
┌─────────────────┐
│   SQL Server    │
│   Database      │
└─────────────────┘
```

## Token ID Generation Flow

```
1. New ticket created
2. TokenIdGenerator.GenerateTokenId() called
3. Gets current year (e.g., 2023)
4. Queries database for existing tokens with pattern #TKN-2023-XXX
5. Finds highest number (e.g., 848)
6. Increments to 849
7. Formats as #TKN-2023-849
8. Returns unique token ID
```

## Error Handling Flow

```
1. API request fails
2. Error response returned
3. Frontend catches error
4. Error message displayed to user
5. Logged to console (development)
6. User can retry or contact support
```

## Performance Considerations

1. **Database Indexing:**
   - Indexed on: Username, Email, TokenId, Status, Priority, CreatedAt
   - Improves query performance

2. **Eager Loading:**
   - Uses `.Include()` for related entities
   - Reduces N+1 query problems

3. **Pagination:**
   - Should be implemented for large datasets
   - Currently loads all tickets (OK for small datasets)

## Future Enhancements

1. **Real-time Updates:**
   - SignalR for live ticket updates
   - WebSocket connections

2. **Email Notifications:**
   - Send emails on ticket creation/updates
   - SMTP integration

3. **File Upload:**
   - Implement file storage (Azure Blob, AWS S3)
   - Handle file uploads in API

4. **Advanced Filtering:**
   - Server-side filtering and pagination
   - Date range filters
   - Multi-criteria search

5. **Reporting:**
   - Generate PDF reports
   - Export to Excel
   - Analytics dashboard

6. **Password Security:**
   - Implement BCrypt password hashing
   - Password reset functionality
   - Two-factor authentication

