using MatatuPlatform.Domain.Common;
using MatatuPlatform.Domain.Entities;

namespace MatatuPlatform.Domain.Pricing;

/// Fare is what the SACCO receives. Commission is what the platform keeps. Passenger pays both.
public sealed record PriceQuote(decimal Fare, decimal Commission, decimal PassengerPrice);

public static class PriceCalculator
{
    public static PriceQuote Quote(decimal fare, PricingRule rule)
    {
        if (fare <= 0 || fare != Money.RoundToShilling(fare))
            throw new DomainException("Fare must be a positive whole-shilling amount.");

        var commission = Money.RoundToShilling(rule.FixedFee + fare * rule.PercentFee);
        return new PriceQuote(fare, commission, fare + commission);
    }

    /// The most specific effective rule wins (route > SACCO > platform). A newer start date breaks ties.
    public static PricingRule? SelectRule(IEnumerable<PricingRule> rules, Guid saccoId, Guid routeId, DateTimeOffset at) =>
        rules.Where(r => r.IsEffectiveAt(at) && r.AppliesTo(saccoId, routeId))
             .OrderByDescending(r => r.Specificity)
             .ThenByDescending(r => r.EffectiveFrom)
             .FirstOrDefault();
}
