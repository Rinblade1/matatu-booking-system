using MatatuPlatform.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace MatatuPlatform.Infrastructure.Persistence;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Sacco> Saccos => Set<Sacco>();
    public DbSet<Vehicle> Vehicles => Set<Vehicle>();
    public DbSet<Route> Routes => Set<Route>();
    public DbSet<Trip> Trips => Set<Trip>();
    public DbSet<TripSeat> TripSeats => Set<TripSeat>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<Ticket> Tickets => Set<Ticket>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<LedgerEntry> Ledger => Set<LedgerEntry>();
    public DbSet<PricingRule> PricingRules => Set<PricingRule>();

    protected override void ConfigureConventions(ModelConfigurationBuilder builder)
    {
        // KES amounts are stored as exact decimals, never floats.
        builder.Properties<decimal>().HavePrecision(12, 2);
    }

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<Sacco>(e =>
        {
            e.ToTable("saccos");
            e.Property(x => x.Name).HasMaxLength(150);
        });

        mb.Entity<Vehicle>(e =>
        {
            e.ToTable("vehicles");
            e.HasIndex(x => new { x.SaccoId, x.RegistrationNumber }).IsUnique();
        });

        mb.Entity<Route>(e =>
        {
            e.ToTable("routes");
            e.HasIndex(x => new { x.SaccoId, x.Origin, x.Destination }).IsUnique();
        });

        mb.Entity<Trip>(e =>
        {
            e.ToTable("trips");
            e.HasIndex(x => new { x.VehicleId, x.DepartureTime });
            e.HasIndex(x => new { x.RouteId, x.DepartureTime });
        });

        // Database-level guarantee: one row per seat per trip. Two concurrent bookings cannot both insert or both win.
        mb.Entity<TripSeat>(e =>
        {
            e.ToTable("trip_seats");
            e.HasIndex(x => new { x.TripId, x.SeatNumber }).IsUnique();
        });

        mb.Entity<Booking>(e =>
        {
            e.ToTable("bookings");
            e.HasIndex(x => x.Reference).IsUnique();
            e.HasIndex(x => x.UserId);
            // Postgres row version. Stops a stale write from overwriting a concurrent status change.
            e.UseXminAsConcurrencyToken();
            e.HasMany(x => x.Tickets).WithOne().HasForeignKey(t => t.BookingId);
        });

        mb.Entity<Ticket>(e =>
        {
            e.ToTable("tickets");
            e.HasIndex(x => x.TicketNumber).IsUnique();
        });

        mb.Entity<Payment>(e =>
        {
            e.ToTable("payments");
            e.HasIndex(x => x.CheckoutRequestId).IsUnique();
            e.HasIndex(x => x.MpesaReceipt).IsUnique();
            e.HasIndex(x => x.BookingId);
        });

        // Append-only ledger. A unique key per business event makes posting idempotent.
        mb.Entity<LedgerEntry>(e =>
        {
            e.ToTable("ledger_entries");
            e.HasIndex(x => x.ReferenceKey).IsUnique();
            e.HasIndex(x => x.SaccoId);
            e.HasIndex(x => x.BookingId);
        });

        mb.Entity<PricingRule>(e =>
        {
            e.ToTable("pricing_rules");
            e.HasIndex(x => new { x.Scope, x.SaccoId, x.RouteId, x.EffectiveFrom });
        });
    }
}
