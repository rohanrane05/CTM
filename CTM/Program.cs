using CTM.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

public partial class Program
{
    private static void Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        // --------------------
        // Services
        // --------------------

        builder.Services.AddControllers()
            .AddJsonOptions(options =>
            {
                // Use camelCase for JSON properties to match frontend
                options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
                // Handle circular references (e.g., Ticket -> Client -> CreatedTickets -> Client)
                options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
            });
        builder.Services.AddEndpointsApiExplorer();
        builder.Services.AddSwaggerGen();

        // --------------------
        // Database (SQL Server)
        // --------------------

        builder.Services.AddDbContext<AppDbContext>(options =>
            options.UseSqlServer(
                builder.Configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.")
            )
        );

        // --------------------
        // JWT Authentication
        // --------------------

        builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                var keyString = builder.Configuration["Jwt:Key"]
                                ?? "ThisIsASuperSecretKeyForMyCTMApp123!";

                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,

                    ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "CTM_Server",
                    ValidAudience = builder.Configuration["Jwt:Audience"] ?? "CTM_Client",

                    IssuerSigningKey = new SymmetricSecurityKey(
                        Encoding.UTF8.GetBytes(keyString)
                    )
                };
            });

        // --------------------
        // CORS
        // --------------------

        builder.Services.AddCors(options =>
        {
            options.AddPolicy("AllowAll", policy =>
            {
                policy.WithOrigins("http://localhost:4200", "https://localhost:4200")
                      .AllowAnyMethod()
                      .AllowAnyHeader()
                      .AllowCredentials()
                      .WithExposedHeaders("*"); // Allow all response headers
            });
        });

        var app = builder.Build();

        // --------------------
        // Middleware Pipeline
        // --------------------

        if (app.Environment.IsDevelopment())
        {
            app.UseSwagger();
            app.UseSwaggerUI();
        }

        // CORS must be before UseAuthentication and UseAuthorization
        app.UseCors("AllowAll");

        app.UseHttpsRedirection();

        app.UseAuthentication();
        app.UseAuthorization();

        app.MapControllers();

        app.MapGet("/", () => "CTM API is running. Access the frontend at http://localhost:4200");

        app.Run();
    }
}