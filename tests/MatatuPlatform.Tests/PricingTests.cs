using MatatuPlatform.Domain.Common;
using MatatuPlatform.Domain.Entities;
using MatatuPlatform.Domain.Enums;
using MatatuPlatform.Domain.Pricing;
using Xunit;

namespace MatatuPlatform.Tests;

public class PricingTests
{
    private static readonly DateTimeOffset Epoch = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);

    [Fact]
    public void Fixed_fee_is_added_on_top_of_fare()
    {
        var rule = PricingRule.Create(PricingScope.Platform, null, null, 30, 0, Epoch, null, "test");
        var q = PriceCalculator.Quote(500, rule);
        Assert.Equal(500, q.Fare);
        Assert.Equal(30, q.Commission);
        Assert.Equal(530, q.PassengerPrice);
    }

    [Fact]
    public void Fare_change_flows_to_passenger_price_without_touching_commission_rule()
    {
        var rule = PricingRule.Create(PricingScope.Platform, null, null, 30, 0, Epoch, null, "test");
        Assert.Equal(630, PriceCalculator.Quote(600, rule).PassengerPrice);
    }

    [Fact]
    public void Percentage_fee_uses_exact_decimal_arithmetic_and_rounds_to_whole_shillings()
    {
        var rule = PricingRule.Create(PricingScope.Platform, null, null, 0, 0.025m, Epoch, null, "test");
        var q = PriceCalculator.Quote(333, rule); // 333 * 2.5% = 8.325, rounds to 8
        Assert.Equal(8, q.Commission);
        Assert.Equal(341, q.PassengerPrice);
    }

    [Fact]
    public void Fractional_fares_are_rejected()
    {
        var rule = PricingRule.Create(PricingScope.Platform, null, null, 30, 0, Epoch, null, "test");
        Assert.Throws<DomainException>(() => PriceCalculator.Quote(500.5m, rule));
    }

    [Fact]
    public void Route_rule_beats_sacco_rule_beats_platform_rule()
    {
        var sacco = Guid.NewGuid();
        var routeA = Guid.NewGuid();
        var routeB = Guid.NewGuid();
        var platform = PricingRule.Create(PricingScope.Platform, null, null, 30, 0, Epoch, null, "p");
        var saccoRule = PricingRule.Create(PricingScope.Sacco, sacco, null, 20, 0, Epoch, null, "p");
        var routeRule = PricingRule.Create(PricingScope.Route, sacco, routeA, 10, 0, Epoch, null, "p");
        var rules = new[] { platform, saccoRule, routeRule };
        var at = Epoch.AddDays(1);

        Assert.Same(routeRule, PriceCalculator.SelectRule(rules, sacco, routeA, at));
        Assert.Same(saccoRule, PriceCalculator.SelectRule(rules, sacco, routeB, at));
        Assert.Same(platform, PriceCalculator.SelectRule(rules, Guid.NewGuid(), routeA, at));
    }

    [Fact]
    public void Rules_outside_their_effective_window_are_ignored()
    {
        var expired = PricingRule.Create(PricingScope.Platform, null, null, 99, 0, Epoch, Epoch.AddDays(1), "p");
        var current = PricingRule.Create(PricingScope.Platform, null, null, 30, 0, Epoch.AddDays(1), null, "p");
        var selected = PriceCalculator.SelectRule(new[] { expired, current }, Guid.NewGuid(), Guid.NewGuid(), Epoch.AddDays(2));
        Assert.Same(current, selected);
    }

    [Fact]
    public void Rule_scope_must_match_its_targets()
    {
        Assert.Throws<DomainException>(() =>
            PricingRule.Create(PricingScope.Route, Guid.NewGuid(), null, 10, 0, Epoch, null, "p"));
    }
}

public class BookingTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 10, 4, 0, 0, TimeSpan.Zero);

    private static Trip NewTrip(decimal fare = 500) => Trip.Schedule(
        Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(),
        Now.AddDays(1), fare);

    private static PassengerDetails P(string seat) => new(seat, "Test Passenger", "254712345678");

    [Fact]
    public void Booking_totals_are_multiplied_per_passenger()
    {
        var trip = NewTrip(500);
        var quote = new PriceQuote(500, 30, 530);
        var booking = Booking.Create(trip, Guid.NewGuid(), quote, new[] { P("1A"), P("1B") }, Now, TimeSpan.FromMinutes(10));

        Assert.Equal(1000, booking.FareTotal);
        Assert.Equal(60, booking.CommissionTotal);
        Assert.Equal(1060, booking.PassengerTotal);
        Assert.Equal(2, booking.Tickets.Count);
        Assert.Equal(BookingStatus.PendingPayment, booking.Status);
    }

    [Fact]
    public void Fare_change_does_not_alter_an_existing_booking_snapshot()
    {
        var trip = NewTrip(500);
        var booking = Booking.Create(trip, Guid.NewGuid(), new PriceQuote(500, 30, 530), new[] { P("1A") }, Now, TimeSpan.FromMinutes(10));

        trip.ChangeFare(600);

        Assert.Equal(500, booking.FareTotal);
        Assert.Equal(530, booking.PassengerTotal);
    }

    [Fact]
    public void Booking_references_are_eight_unambiguous_characters()
    {
        var trip = NewTrip();
        var booking = Booking.Create(trip, Guid.NewGuid(), new PriceQuote(500, 30, 530), new[] { P("1A") }, Now, TimeSpan.FromMinutes(10));
        Assert.Matches("^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$", booking.Reference);
    }

    [Fact]
    public void Hold_expires_and_stops_being_active()
    {
        var trip = NewTrip();
        var booking = Booking.Create(trip, Guid.NewGuid(), new PriceQuote(500, 30, 530), new[] { P("1A") }, Now, TimeSpan.FromMinutes(10));

        Assert.True(booking.IsHoldActive(Now.AddMinutes(9)));
        Assert.False(booking.IsHoldActive(Now.AddMinutes(11)));
    }

    [Fact]
    public void Confirm_is_one_way()
    {
        var trip = NewTrip();
        var booking = Booking.Create(trip, Guid.NewGuid(), new PriceQuote(500, 30, 530), new[] { P("1A") }, Now, TimeSpan.FromMinutes(10));
        booking.Confirm(Now);
        Assert.Throws<DomainException>(() => booking.Confirm(Now));
    }

    [Fact]
    public void Driver_and_conductor_must_be_different_people()
    {
        var same = Guid.NewGuid();
        Assert.Throws<DomainException>(() =>
            Trip.Schedule(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), same, same, Now.AddDays(1), 500));
    }
}

public class TripAndLedgerTests
{
    private static readonly DateTimeOffset Base = new(2026, 12, 10, 7, 0, 0, TimeSpan.Zero); // 10:00 EAT

    [Fact]
    public void Trip_blocks_its_vehicle_for_four_hours()
    {
        var trip = Trip.Schedule(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Base, 500);
        Assert.True(trip.OverlapsWith(Base.AddHours(2), Base.AddHours(4)));
        Assert.False(trip.OverlapsWith(Base.AddHours(5), Base.AddHours(6)));
    }

    [Fact]
    public void Ledger_reversal_is_a_new_opposite_entry_linked_to_the_original()
    {
        var sacco = Guid.NewGuid();
        var original = LedgerEntry.Post("FARE:abc", LedgerEntryType.BookingFare, sacco, null, 500, Base);
        var reversal = original.Reverse(Base.AddMinutes(5));

        Assert.Equal(-500, reversal.Amount);
        Assert.Equal(original.Id, reversal.ReversesEntryId);
        Assert.NotEqual(original.ReferenceKey, reversal.ReferenceKey);
    }

    [Fact]
    public void Zero_value_ledger_entries_are_rejected()
    {
        Assert.Throws<DomainException>(() =>
            LedgerEntry.Post("FARE:zero", LedgerEntryType.BookingFare, Guid.NewGuid(), null, 0, Base));
    }

    [Fact]
    public void Sacco_moves_through_approval_and_suspension()
    {
        var sacco = Sacco.Register("Test Sacco");
        Assert.False(sacco.IsOperational);
        sacco.Approve();
        Assert.True(sacco.IsOperational);
        sacco.Suspend();
        Assert.False(sacco.IsOperational);
        Assert.Throws<DomainException>(() => sacco.Approve());
    }

    [Theory]
    [InlineData("0712 345 678", "254712345678")]
    [InlineData("+254 712 345 678", "254712345678")]
    [InlineData("712345678", "254712345678")]
    public void Kenyan_numbers_normalise_to_daraja_format(string input, string expected) =>
        Assert.Equal(expected, PhoneNumber.NormalizeKenyan(input));

    [Fact]
    public void Non_kenyan_length_numbers_are_rejected() =>
        Assert.Throws<DomainException>(() => PhoneNumber.NormalizeKenyan("12345"));
}
