using MatatuPlatform.Application.Bookings;
using MatatuPlatform.Application.Fleet;
using MatatuPlatform.Application.Payments;
using MatatuPlatform.Application.Saccos;
using MatatuPlatform.Application.Trips;
using Microsoft.Extensions.DependencyInjection;

namespace MatatuPlatform.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<BookingService>();
        services.AddScoped<PaymentService>();
        services.AddScoped<TripService>();
        services.AddScoped<FleetService>();
        services.AddScoped<SaccoService>();
        return services;
    }
}
