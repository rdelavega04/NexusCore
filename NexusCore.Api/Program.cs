using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using NexusCore.Application.Abstractions.Persistence;
using NexusCore.Application.Services;
using NexusCore.Infrastructure.Persistence;
using NexusCore.Infrastructure.Repositories;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<NexusDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// Dev role header scheme (swap for JWT Bearer / Cookie auth when real login is ready)
builder.Services
    .AddAuthentication("DevRole")
    .AddScheme<AuthenticationSchemeOptions, DevRoleAuthenticationHandler>("DevRole", null);

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("CanViewCustomers", policy =>
        policy.RequireRole("Admin", "Manager", "Viewer"));

    options.AddPolicy("CanManageCustomers", policy =>
        policy.RequireRole("Admin", "Manager"));
});

builder.Services.AddScoped<INexusDbContext>(sp => sp.GetRequiredService<NexusDbContext>());
builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();
builder.Services.AddScoped<CustomerService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();

public sealed class DevRoleAuthenticationHandler : AuthenticationHandler<AuthenticationSchemeOptions>
{
    public DevRoleAuthenticationHandler(
        IOptionsMonitor<AuthenticationSchemeOptions> options,
        ILoggerFactory logger,
        UrlEncoder encoder)
        : base(options, logger, encoder)
    {
    }

    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        // Defaults to Admin in dev if X-Role header isn't provided; pass X-Role: Viewer to test 403 on POST
        var role = Request.Headers["X-Role"].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(role))
        {
            role = "Admin";
        }

        var claims = new[]
        {
            new Claim(ClaimTypes.Name, "dev-user"),
            new Claim(ClaimTypes.Role, role),
        };

        var identity = new ClaimsIdentity(claims, Scheme.Name);
        var principal = new ClaimsPrincipal(identity);
        var ticket = new AuthenticationTicket(principal, Scheme.Name);

        return Task.FromResult(AuthenticateResult.Success(ticket));
    }
}