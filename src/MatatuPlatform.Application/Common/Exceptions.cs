using MatatuPlatform.Domain.Common;

namespace MatatuPlatform.Application.Common;

public sealed class NotFoundException(string what) : Exception($"{what} was not found.") { }

public sealed class ForbiddenException(string message) : Exception(message) { }

/// Raised by Infrastructure when a unique or concurrency constraint rejects a write.
public sealed class ConflictException(string message) : Exception(message) { }

public sealed class SeatUnavailableException(string seat)
    : DomainException($"Seat {seat} is no longer available.") { }
