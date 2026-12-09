using System.Security.Cryptography;
using MatatuPlatform.Domain.Common;
using MatatuPlatform.Domain.Enums;

namespace MatatuPlatform.Domain.Entities;

public class Sacco
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Name { get; private set; } = string.Empty;
    public SaccoStatus Status { get; private set; } = SaccoStatus.PendingApproval;

    private Sacco() { }

    public static Sacco Register(string name)
    {
        if (string.IsNullOrWhiteSpace(name)) throw new DomainException("SACCO name is required.");
        return new Sacco { Name = name.Trim() };
    }

    public bool IsOperational => Status == SaccoStatus.Active;

    public void Approve()
    {
        if (Status != SaccoStatus.PendingApproval) throw new DomainException("Only pending SACCOs can be approved.");
        Status = SaccoStatus.Active;
    }

    public void Suspend()
    {
        if (Status != SaccoStatus.Active) throw new DomainException("Only active SACCOs can be suspended.");
        Status = SaccoStatus.Suspended;
    }
}

public class Vehicle
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid SaccoId { get; private set; }
    public string RegistrationNumber { get; private set; } = string.Empty;
    public string Model { get; private set; } = string.Empty;
    public string[] SeatNumbers { get; private set; } = [];
    public bool IsActive { get; private set; } = true;

    private Vehicle() { }

    public static Vehicle Register(Guid saccoId, string registrationNumber, string model, IReadOnlyList<string> seatNumbers)
    {
        var seats = seatNumbers.Select(s => s.Trim().ToUpperInvariant()).ToArray();
        if (seats.Length == 0) throw new DomainException("A vehicle needs at least one seat.");
        if (seats.Distinct().Count() != seats.Length) throw new DomainException("Seat numbers must be unique.");
        return new Vehicle
        {
            SaccoId = saccoId,
            RegistrationNumber = registrationNumber.Trim().ToUpperInvariant(),
            Model = model.Trim(),
            SeatNumbers = seats
        };
    }

    public void Deactivate() => IsActive = false;
}

public class Route
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid SaccoId { get; private set; }
    public string Origin { get; private set; } = string.Empty;
    public string Destination { get; private set; } = string.Empty;

    private Route() { }

    public static Route Create(Guid saccoId, string origin, string destination)
    {
        var o = origin.Trim().ToUpperInvariant();
        var d = destination.Trim().ToUpperInvariant();
        if (o.Length == 0 || d.Length == 0 || o == d)
            throw new DomainException("A route needs distinct origin and destination.");
        return new Route { SaccoId = saccoId, Origin = o, Destination = d };
    }
}

public class Trip
{
    /// Time a vehicle and its crew are occupied by one trip. Used for overlap checks.
    public static readonly TimeSpan BlockDuration = TimeSpan.FromHours(4);

    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid SaccoId { get; private set; }
    public Guid VehicleId { get; private set; }
    public Guid RouteId { get; private set; }
    public Guid DriverId { get; private set; }
    public Guid ConductorId { get; private set; }
    public DateTimeOffset DepartureTime { get; private set; }
    public decimal BaseFare { get; private set; }
    public TripStatus Status { get; private set; } = TripStatus.Scheduled;

    private Trip() { }

    public static Trip Schedule(Guid saccoId, Guid vehicleId, Guid routeId, Guid driverId, Guid conductorId,
                                DateTimeOffset departure, decimal fare)
    {
        if (driverId == conductorId) throw new DomainException("Driver and conductor must be different people.");
        var trip = new Trip
        {
            SaccoId = saccoId,
            VehicleId = vehicleId,
            RouteId = routeId,
            DriverId = driverId,
            ConductorId = conductorId,
            DepartureTime = departure.ToUniversalTime()
        };
        trip.SetFare(fare);
        return trip;
    }

    public bool IsBookable => Status is TripStatus.Scheduled or TripStatus.Delayed;

    public bool OverlapsWith(DateTimeOffset start, DateTimeOffset end) =>
        DepartureTime < end && start < DepartureTime + BlockDuration;

    /// Applies to future bookings only. Existing bookings keep their price snapshot.
    public void ChangeFare(decimal fare)
    {
        if (!IsBookable) throw new DomainException("Fare can only change on open trips.");
        SetFare(fare);
    }

    private void SetFare(decimal fare)
    {
        if (fare <= 0 || fare != Money.RoundToShilling(fare))
            throw new DomainException("Fare must be a positive whole-shilling amount.");
        BaseFare = fare;
    }
}

public class TripSeat
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid TripId { get; private set; }
    public string SeatNumber { get; private set; } = string.Empty;
    public SeatStatus Status { get; private set; } = SeatStatus.Available;
    public Guid? BookingId { get; private set; }
    public DateTimeOffset? LockedUntil { get; private set; }

    private TripSeat() { }

    public static TripSeat Create(Guid tripId, string seatNumber) =>
        new() { TripId = tripId, SeatNumber = seatNumber };
}

public sealed record PassengerDetails(string SeatNumber, string FullName, string Phone);

public class Booking
{
    private const string ReferenceAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I

    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Reference { get; private set; } = string.Empty;
    public Guid TripId { get; private set; }
    public Guid SaccoId { get; private set; }
    public Guid UserId { get; private set; }
    public BookingStatus Status { get; private set; } = BookingStatus.PendingPayment;
    public string Currency { get; private set; } = Money.Currency;
    public int SeatCount { get; private set; }

    // Snapshot of commercial terms at booking time. These are never recalculated.
    public decimal FareTotal { get; private set; }
    public decimal CommissionTotal { get; private set; }
    public decimal PassengerTotal { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset LockExpiresAt { get; private set; }
    public DateTimeOffset? ConfirmedAt { get; private set; }
    public List<Ticket> Tickets { get; private set; } = [];

    private Booking() { }

    public static Booking Create(Trip trip, Guid userId, Pricing.PriceQuote quote,
                                 IReadOnlyList<PassengerDetails> passengers, DateTimeOffset now, TimeSpan hold)
    {
        if (passengers.Count == 0) throw new DomainException("At least one passenger is required.");
        var booking = new Booking
        {
            Reference = GenerateReference(),
            TripId = trip.Id,
            SaccoId = trip.SaccoId,
            UserId = userId,
            SeatCount = passengers.Count,
            FareTotal = quote.Fare * passengers.Count,
            CommissionTotal = quote.Commission * passengers.Count,
            PassengerTotal = quote.PassengerPrice * passengers.Count,
            CreatedAt = now,
            LockExpiresAt = now + hold
        };
        booking.Tickets = passengers.Select(p => Ticket.Issue(booking.Id, trip.Id, p)).ToList();
        return booking;
    }

    public bool IsHoldActive(DateTimeOffset now) =>
        Status == BookingStatus.PendingPayment && now < LockExpiresAt;

    public void Confirm(DateTimeOffset now)
    {
        if (Status != BookingStatus.PendingPayment) throw new DomainException("Only pending bookings can be confirmed.");
        Status = BookingStatus.Confirmed;
        ConfirmedAt = now;
    }

    public void Expire()
    {
        if (Status == BookingStatus.PendingPayment) Status = BookingStatus.Expired;
    }

    public void Cancel()
    {
        if (Status != BookingStatus.Confirmed) throw new DomainException("Only confirmed bookings can be cancelled.");
        Status = BookingStatus.Cancelled;
    }

    private static string GenerateReference() =>
        new(Enumerable.Range(0, 8)
            .Select(_ => ReferenceAlphabet[RandomNumberGenerator.GetInt32(ReferenceAlphabet.Length)])
            .ToArray());
}

public class Ticket
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid BookingId { get; private set; }
    public Guid TripId { get; private set; }
    public string TicketNumber { get; private set; } = string.Empty;
    public string SeatNumber { get; private set; } = string.Empty;
    public string PassengerName { get; private set; } = string.Empty;
    public string PassengerPhone { get; private set; } = string.Empty;
    public DateTimeOffset? BoardedAt { get; private set; }

    private Ticket() { }

    public static Ticket Issue(Guid bookingId, Guid tripId, PassengerDetails p) => new()
    {
        BookingId = bookingId,
        TripId = tripId,
        TicketNumber = $"MP{DateTime.UtcNow:yyMMdd}{RandomNumberGenerator.GetInt32(1_000_000):D6}",
        SeatNumber = p.SeatNumber,
        PassengerName = p.FullName,
        PassengerPhone = p.Phone
    };
}

public class Payment
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid BookingId { get; private set; }
    public decimal Amount { get; private set; }
    public string Msisdn { get; private set; } = string.Empty;
    public PaymentStatus Status { get; private set; } = PaymentStatus.Initiated;
    public string? CheckoutRequestId { get; private set; }
    public string? MpesaReceipt { get; private set; }
    public string? FailureReason { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }

    private Payment() { }

    public static Payment Initiate(Guid bookingId, decimal amount, string msisdn, DateTimeOffset now) =>
        new() { BookingId = bookingId, Amount = amount, Msisdn = msisdn, CreatedAt = now };

    public void AttachCheckoutRequest(string checkoutRequestId) => CheckoutRequestId = checkoutRequestId;

    public void MarkSucceeded(string receipt)
    {
        if (Status == PaymentStatus.Succeeded) return;
        Status = PaymentStatus.Succeeded;
        MpesaReceipt = receipt;
    }

    public void MarkRefundRequired(string receipt, string reason)
    {
        Status = PaymentStatus.RefundRequired;
        MpesaReceipt = receipt;
        FailureReason = reason;
    }

    public void MarkFailed(string reason)
    {
        if (Status != PaymentStatus.Initiated) return;
        Status = PaymentStatus.Failed;
        FailureReason = reason;
    }
}

public class LedgerEntry
{
    public Guid Id { get; private set; } = Guid.NewGuid();

    /// Unique idempotency key such as "FARE:{bookingId}". The database refuses a second entry with the same key.
    public string ReferenceKey { get; private set; } = string.Empty;
    public LedgerEntryType Type { get; private set; }
    public Guid SaccoId { get; private set; }
    public Guid? BookingId { get; private set; }
    public decimal Amount { get; private set; }
    public Guid? ReversesEntryId { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }

    private LedgerEntry() { }

    public static LedgerEntry Post(string referenceKey, LedgerEntryType type, Guid saccoId, Guid? bookingId,
                                   decimal amount, DateTimeOffset now, Guid? reverses = null)
    {
        if (amount == 0) throw new DomainException("Ledger entries cannot be zero.");
        return new LedgerEntry
        {
            ReferenceKey = referenceKey,
            Type = type,
            SaccoId = saccoId,
            BookingId = bookingId,
            Amount = amount,
            CreatedAt = now,
            ReversesEntryId = reverses
        };
    }

    /// Entries are never edited. A correction is a new, opposite-signed entry that points at the original.
    public LedgerEntry Reverse(DateTimeOffset now) =>
        Post($"REV:{Id}", Type, SaccoId, BookingId, -Amount, now, Id);
}

public class PricingRule
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public PricingScope Scope { get; private set; }
    public Guid? SaccoId { get; private set; }
    public Guid? RouteId { get; private set; }
    public decimal FixedFee { get; private set; }

    /// Fraction of the fare, e.g. 0.05 means 5%.
    public decimal PercentFee { get; private set; }
    public DateTimeOffset EffectiveFrom { get; private set; }
    public DateTimeOffset? EffectiveTo { get; private set; }
    public string CreatedBy { get; private set; } = string.Empty;

    private PricingRule() { }

    public static PricingRule Create(PricingScope scope, Guid? saccoId, Guid? routeId, decimal fixedFee,
                                     decimal percentFee, DateTimeOffset from, DateTimeOffset? to, string createdBy)
    {
        var valid = scope switch
        {
            PricingScope.Platform => saccoId is null && routeId is null,
            PricingScope.Sacco => saccoId is not null && routeId is null,
            PricingScope.Route => saccoId is not null && routeId is not null,
            _ => false
        };
        if (!valid) throw new DomainException("Rule scope does not match its SACCO or route targets.");
        if (fixedFee < 0 || percentFee < 0 || percentFee >= 1) throw new DomainException("Invalid fee values.");
        if (to is not null && to <= from) throw new DomainException("Rule end must be after its start.");

        return new PricingRule
        {
            Scope = scope,
            SaccoId = saccoId,
            RouteId = routeId,
            FixedFee = fixedFee,
            PercentFee = percentFee,
            EffectiveFrom = from,
            EffectiveTo = to,
            CreatedBy = createdBy
        };
    }

    public bool IsEffectiveAt(DateTimeOffset at) =>
        at >= EffectiveFrom && (EffectiveTo is null || at < EffectiveTo);

    public bool AppliesTo(Guid saccoId, Guid routeId) => Scope switch
    {
        PricingScope.Platform => true,
        PricingScope.Sacco => SaccoId == saccoId,
        PricingScope.Route => SaccoId == saccoId && RouteId == routeId,
        _ => false
    };

    public int Specificity => Scope switch
    {
        PricingScope.Route => 3,
        PricingScope.Sacco => 2,
        _ => 1
    };
}
