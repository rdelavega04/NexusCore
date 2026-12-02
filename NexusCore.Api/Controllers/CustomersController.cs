using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NexusCore.Api.Models;
using NexusCore.Application.DTOs;
using NexusCore.Application.Models;
using NexusCore.Application.Services;
using NexusCore.Domain.Entities;

namespace NexusCore.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize] // Requires an authenticated user for all endpoints on this controller
public sealed class CustomersController : ControllerBase
{
    private readonly CustomerService _customerService;

    public CustomersController(CustomerService customerService)
    {
        _customerService = customerService;
    }

    // ==========================================
    // 1. PAGINATED LIST WITH SERVER-SIDE SORT
    // ==========================================
    [HttpGet]
    [Authorize(Roles = "Admin,Manager,Viewer")]
    [ProducesResponseType(typeof(PaginatedResponse<CustomerDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<PaginatedResponse<CustomerDto>>> GetPaginated(
        [FromQuery] int skip = 0,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? sortBy = null,
        [FromQuery] string sortDirection = "asc",
        CancellationToken cancellationToken = default)
    {
        if (pageSize > 100) pageSize = 100;
        if (skip < 0) skip = 0;

        var sortDescending = string.Equals(sortDirection, "desc", StringComparison.OrdinalIgnoreCase);

        int totalCount = await _customerService.GetTotalCountAsync(cancellationToken);

        var customers = await _customerService.GetCustomersPageAsync(
            skip,
            pageSize,
            sortBy,
            sortDescending,
            cancellationToken);

        var response = new PaginatedResponse<CustomerDto>
        {
            Items = customers,
            TotalRecords = totalCount
        };

        return Ok(response);
    }

    // ==========================================
    // 2. INDEX-OPTIMIZED LAST NAME SEARCH
    // ==========================================
    [HttpGet("search")]
    [Authorize(Roles = "Admin,Manager,Viewer")]
    [ProducesResponseType(typeof(IReadOnlyList<CustomerDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<IReadOnlyList<CustomerDto>>> SearchByLastName(
        [FromQuery] string lastName,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(lastName))
        {
            return BadRequest("Search query 'lastName' cannot be empty.");
        }

        var results = await _customerService.SearchByLastNameAsync(lastName, cancellationToken);
        return Ok(results);
    }

    // ==========================================
    // 3. CREATE CUSTOMER (ADMIN / MANAGER ONLY)
    // ==========================================
    [HttpPost]
    [Authorize(Roles = "Admin,Manager")]
    [ProducesResponseType(typeof(Customer), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<Customer>> Create([FromBody] CreateCustomerRequest request, CancellationToken cancellationToken)
    {
        if (request is null || string.IsNullOrWhiteSpace(request.Name))
        {
            return BadRequest("Name is required.");
        }

        try
        {
            var customer = await _customerService.CreateCustomerAsync(
                new CreateCustomerCommand(request.Name, request.Email, request.City, request.State, request.Zip),
                cancellationToken);

            return Created($"/api/customers/{customer.Id}", customer);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = "Admin,Manager,Viewer")]
    [ProducesResponseType(typeof(CustomerDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<CustomerDto>> GetById(int id, CancellationToken cancellationToken = default)
    {
        var customer = await _customerService.GetCustomerByIdAsync(id, cancellationToken);
        if (customer is null)
        {
            return NotFound();
        }

        return Ok(customer);
    }
}