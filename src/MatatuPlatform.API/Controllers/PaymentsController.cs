using System.Security.Claims;
using System.Text.Json;
using MatatuPlatform.Application.Payments;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MatatuPlatform.API.Controllers;

[ApiController]
[Route("api/v1/payments")]
public sealed class PaymentsController(PaymentService payments) : ControllerBase
{
    public sealed record StkPushRequest(string Phone);

    [Authorize]
    [HttpPost("bookings/{bookingId:guid}/stk-push")]
    public async Task<IActionResult> InitiateStkPush(Guid bookingId, StkPushRequest request, CancellationToken ct)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                                ?? throw new UnauthorizedAccessException());
        var checkoutId = await payments.InitiateStkPushAsync(userId, bookingId, request.Phone, ct);
        return Accepted(new { checkoutRequestId = checkoutId, message = "Check your phone to enter your M-Pesa PIN." });
    }

    /// Daraja calls this endpoint without a user token. The handler re-verifies every payment with Daraja.
    [AllowAnonymous]
    [HttpPost("mpesa/callback")]
    public async Task<IActionResult> MpesaCallback([FromBody] JsonElement body, CancellationToken ct)
    {
        var parsed = ParseCallback(body);
        if (parsed is not null)
            await payments.HandleCallbackAsync(parsed, ct);

        // Daraja expects a 200 acknowledgement.
        return Ok(new { ResultCode = 0, ResultDesc = "Accepted" });
    }

    private static StkCallbackPayload? ParseCallback(JsonElement root)
    {
        if (!root.TryGetProperty("Body", out var body) || !body.TryGetProperty("stkCallback", out var cb))
            return null;

        var checkoutId = cb.GetProperty("CheckoutRequestID").GetString();
        if (string.IsNullOrEmpty(checkoutId)) return null;

        var resultCode = cb.GetProperty("ResultCode").GetInt32();
        var resultDesc = cb.TryGetProperty("ResultDesc", out var d) ? d.GetString() : null;

        decimal? amount = null;
        string? receipt = null;
        if (cb.TryGetProperty("CallbackMetadata", out var meta) && meta.TryGetProperty("Item", out var items))
        {
            foreach (var item in items.EnumerateArray())
            {
                var name = item.GetProperty("Name").GetString();
                if (!item.TryGetProperty("Value", out var value)) continue;
                if (name == "Amount") amount = value.GetDecimal();
                if (name == "MpesaReceiptNumber") receipt = value.GetString();
            }
        }
        return new StkCallbackPayload(checkoutId, resultCode, resultDesc, amount, receipt);
    }
}
