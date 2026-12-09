using MatatuPlatform.Application.Abstractions;
using MatatuPlatform.Infrastructure.Mpesa;
using MatatuPlatform.Infrastructure.Persistence;
using MatatuPlatform.Infrastructure.Time;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace MatatuPlatform.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration config)
    {
        services.AddDbContext<AppDbContext>(o =>
            o.UseNpgsql(config.GetConnectionString("Default")
                        ?? throw new InvalidOperationException("ConnectionStrings:Default is missing.")));
        services.AddScoped<IMatatuDb, MatatuDb>();
        services.AddSingleton<IClock, SystemClock>();
        services.Configure<DarajaOptions>(config.GetSection("Daraja"));
        services.AddHttpClient<IMpesaGateway, DarajaGateway>();
        return services;
    }
}
