using MatatuPlatform.Application.Saccos;
using MatatuPlatform.Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatatuPlatform.API.Controllers;

[ApiController]
[Route("api/v1/saccos")]
public sealed class SaccosController(SaccoService saccos) : ControllerBase
{
    public sealed record RegisterSaccoRequest(string Name);

    /// Creates a SACCO in PendingApproval. It cannot take bookings until a platform admin approves it.
    [AllowAnonymous]
    [HttpPost]
    public async Task<ActionResult<Guid>> Register(RegisterSaccoRequest request, CancellationToken ct) =>
        Ok(await saccos.RegisterAsync(request.Name, ct));

    [Authorize(Roles = Roles.SuperAdmin)]
    [HttpPost("{id:guid}/approve")]
    public async Task<IActionResult> Approve(Guid id, CancellationToken ct)
    {
        await saccos.ApproveAsync(id, ct);
        return NoContent();
    }

    [Authorize(Roles = Roles.SuperAdmin)]
    [HttpPost("{id:guid}/suspend")]
    public async Task<IActionResult> Suspend(Guid id, CancellationToken ct)
    {
        await saccos.SuspendAsync(id, ct);
        return NoContent();
    }
}
