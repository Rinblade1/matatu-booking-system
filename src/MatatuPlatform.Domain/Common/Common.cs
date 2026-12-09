namespace MatatuPlatform.Domain.Common;

public static class Roles
{
    public const string SuperAdmin = "SUPER_ADMIN";
    public const string SaccoAdmin = "SACCO_ADMIN";
    public const string Driver = "DRIVER";
    public const string Conductor = "CONDUCTOR";
    public const string Passenger = "PASSENGER";
}

public static class Money
{
    public const string Currency = "KES";

    /// Daraja STK Push only accepts whole shillings, so every platform amount is a whole-shilling value.
    public static decimal RoundToShilling(decimal amount) =>
        Math.Round(amount, 0, MidpointRounding.AwayFromZero);
}

public class DomainException : Exception
{
    public DomainException(string message) : base(message) { }
}

public static class PhoneNumber
{
    /// Normalises Kenyan mobile numbers (07xx, 01xx, +254..., 254...) to the 2547xxxxxxxx form Daraja expects.
    public static string NormalizeKenyan(string input)
    {
        var digits = new string(input.Where(char.IsDigit).ToArray());
        var normalized = digits.StartsWith("0") ? "254" + digits[1..]
                       : digits.StartsWith("7") || digits.StartsWith("1") ? "254" + digits
                       : digits;
        if (normalized.Length != 12 || !normalized.StartsWith("254"))
            throw new DomainException("Invalid Kenyan phone number.");
        return normalized;
    }
}
