using MatatuPlatform.Application.Abstractions;
using MatatuPlatform.Application.Common;
using MatatuPlatform.Domain.Common;
using MatatuPlatform.Domain.Entities;
using MatatuPlatform.Domain.Enums;

namespace MatatuPlatform.Application.Payments;

/// Parsed Daraja STK callback. The body is not trusted on its own. Status is re-checked with Daraja.
public sealed record StkCallbackPayload(
    string CheckoutRequestId, int ResultCode, string? ResultDesc, decimal? Amount, string? MpesaReceipt);

public sealed class PaymentService(IMatatuDb db, IClock clock, IMpesaGateway mpesa)
{
    private static readonly TimeSpan OpenPaymentWindow = TimeSpan.FromMinutes(2);

    public async Task<string> InitiateStkPushAsync(Guid userId, Guid bookingId, string phone, CancellationToken ct)
    {
        var now = clock.UtcNow;
        var booking = await db.FindBookingAsync(bookingId, ct) ?? throw new NotFoundException("Booking");
        if (booking.UserId != userId) throw new NotFoundException("Booking");
        if (!booking.IsHoldActive(now)) throw new DomainException("This booking hold has expired.");

        // Prevents a second STK prompt for the same booking while the first is still open.
        if (await db.HasOpenPaymentAsync(bookingId, now - OpenPaymentWindow, ct))
            throw new ConflictException("A payment for this booking is already in progress.");

        var msisdn = PhoneNumber.NormalizeKenyan(phone);
        var payment = Payment.Initiate(booking.Id, booking.PassengerTotal, msisdn, now);
        db.Add(payment);
        await db.SaveChangesAsync(ct);

        var checkoutId = await mpesa.StkPushAsync(msisdn, payment.Amount, booking.Reference, ct);
        payment.AttachCheckoutRequest(checkoutId);
        await db.SaveChangesAsync(ct);
        return checkoutId;
    }

    public async Task HandleCallbackAsync(StkCallbackPayload cb, CancellationToken ct)
    {
        var now = clock.UtcNow;
        var payment = await db.FindPaymentByCheckoutIdAsync(cb.CheckoutRequestId, ct);

        // Unknown or already-processed payments are ignored. This makes replayed callbacks harmless.
        if (payment is null || payment.Status != PaymentStatus.Initiated) return;

        if (cb.ResultCode != 0)
        {
            await db.ExecuteInTransactionAsync(async token =>
            {
                payment.MarkFailed(cb.ResultDesc ?? "Payment failed");
                var booking = await db.FindBookingAsync(payment.BookingId, token);
                if (booking is not null && booking.Status == BookingStatus.PendingPayment)
                {
                    booking.Expire();
                    await db.ReleaseSeatsAsync(booking.Id, token);
                }
                await db.SaveChangesAsync(token);
                return true;
            }, ct);
            return;
        }

        var verified = await mpesa.QueryAsync(cb.CheckoutRequestId, ct);
        if (!verified.IsSuccessful || cb.Amount != payment.Amount || string.IsNullOrWhiteSpace(cb.MpesaReceipt))
        {
            payment.MarkFailed(verified.FailureReason ?? "Payment could not be verified with M-Pesa.");
            await db.SaveChangesAsync(ct);
            return;
        }

        try
        {
            await db.ExecuteInTransactionAsync(async token =>
            {
                var booking = await db.FindBookingAsync(payment.BookingId, token)
                              ?? throw new NotFoundException("Booking");

                if (booking.Status != BookingStatus.PendingPayment)
                {
                    // Paid after the hold expired or the booking was cancelled. Keep the money visible for refund.
                    payment.MarkRefundRequired(cb.MpesaReceipt!, "Payment arrived after the booking was no longer valid.");
                    await db.SaveChangesAsync(token);
                    return true;
                }

                payment.MarkSucceeded(cb.MpesaReceipt!);
                booking.Confirm(now);
                await db.MarkSeatsBookedAsync(booking.Id, token);

                // Unique ReferenceKey constraints stop a second callback from posting these again.
                db.Add(LedgerEntry.Post($"FARE:{booking.Id}", LedgerEntryType.BookingFare,
                                        booking.SaccoId, booking.Id, booking.FareTotal, now));
                if (booking.CommissionTotal > 0)
                    db.Add(LedgerEntry.Post($"COMM:{booking.Id}", LedgerEntryType.PlatformCommission,
                                            booking.SaccoId, booking.Id, booking.CommissionTotal, now));

                await db.SaveChangesAsync(token);
                return true;
            }, ct);
        }
        catch (ConflictException)
        {
            // A concurrent callback already confirmed this payment. The transaction rolled back, so nothing changed.
        }
    }
}
