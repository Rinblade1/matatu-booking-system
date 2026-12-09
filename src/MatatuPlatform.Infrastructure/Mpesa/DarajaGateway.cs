using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using MatatuPlatform.Application.Abstractions;
using Microsoft.Extensions.Options;

namespace MatatuPlatform.Infrastructure.Mpesa;

public sealed class DarajaGateway(HttpClient http, IOptions<DarajaOptions> options, IClock clock) : IMpesaGateway
{
    private readonly DarajaOptions _o = options.Value;

    public async Task<string> StkPushAsync(string msisdn, decimal amount, string accountReference, CancellationToken ct)
    {
        var token = await GetAccessTokenAsync(ct);
        var timestamp = clock.UtcNow.ToOffset(TimeSpan.FromHours(3)).ToString("yyyyMMddHHmmss"); // EAT

        var body = new
        {
            BusinessShortCode = _o.ShortCode,
            Password = Password(timestamp),
            Timestamp = timestamp,
            TransactionType = "CustomerPayBillOnline",
            Amount = (long)amount,
            PartyA = msisdn,
            PartyB = _o.ShortCode,
            PhoneNumber = msisdn,
            CallBackURL = _o.CallbackUrl,
            AccountReference = accountReference.Length > 12 ? accountReference[..12] : accountReference,
            TransactionDesc = "Matatu ticket"
        };

        using var req = new HttpRequestMessage(HttpMethod.Post, $"{_o.BaseUrl}/mpesa/stkpush/v1/processrequest")
        {
            Content = JsonContent.Create(body)
        };
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

        using var res = await http.SendAsync(req, ct);
        res.EnsureSuccessStatusCode();
        var doc = await res.Content.ReadFromJsonAsync<JsonElement>(ct);
        return doc.GetProperty("CheckoutRequestID").GetString()
               ?? throw new InvalidOperationException("Daraja did not return a CheckoutRequestID.");
    }

    public async Task<StkQueryResult> QueryAsync(string checkoutRequestId, CancellationToken ct)
    {
        var token = await GetAccessTokenAsync(ct);
        var timestamp = clock.UtcNow.ToOffset(TimeSpan.FromHours(3)).ToString("yyyyMMddHHmmss");

        var body = new
        {
            BusinessShortCode = _o.ShortCode,
            Password = Password(timestamp),
            Timestamp = timestamp,
            CheckoutRequestID = checkoutRequestId
        };

        using var req = new HttpRequestMessage(HttpMethod.Post, $"{_o.BaseUrl}/mpesa/stkpushquery/v1/query")
        {
            Content = JsonContent.Create(body)
        };
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);

        using var res = await http.SendAsync(req, ct);
        res.EnsureSuccessStatusCode();
        var doc = await res.Content.ReadFromJsonAsync<JsonElement>(ct);

        var code = doc.TryGetProperty("ResultCode", out var rc) ? rc.ToString() : string.Empty;
        return code == "0"
            ? new StkQueryResult(true, null)
            : new StkQueryResult(false, doc.TryGetProperty("ResultDesc", out var desc) ? desc.ToString() : "Not confirmed by M-Pesa");
    }

    private async Task<string> GetAccessTokenAsync(CancellationToken ct)
    {
        var basic = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{_o.ConsumerKey}:{_o.ConsumerSecret}"));
        using var req = new HttpRequestMessage(HttpMethod.Get, $"{_o.BaseUrl}/oauth/v1/generate?grant_type=client_credentials");
        req.Headers.Authorization = new AuthenticationHeaderValue("Basic", basic);

        using var res = await http.SendAsync(req, ct);
        res.EnsureSuccessStatusCode();
        var doc = await res.Content.ReadFromJsonAsync<JsonElement>(ct);
        return doc.GetProperty("access_token").GetString()
               ?? throw new InvalidOperationException("Daraja returned no access token.");
    }

    private string Password(string timestamp) =>
        Convert.ToBase64String(Encoding.UTF8.GetBytes($"{_o.ShortCode}{_o.Passkey}{timestamp}"));
}
