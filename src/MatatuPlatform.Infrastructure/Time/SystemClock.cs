using MatatuPlatform.Application.Abstractions;

namespace MatatuPlatform.Infrastructure.Time;

public sealed class SystemClock : IClock
{
    public DateTimeOffset UtcNow => DateTimeOffset.UtcNow;
}
