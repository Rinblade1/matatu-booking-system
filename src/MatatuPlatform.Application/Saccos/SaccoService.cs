using MatatuPlatform.Application.Abstractions;
using MatatuPlatform.Application.Common;
using MatatuPlatform.Domain.Entities;

namespace MatatuPlatform.Application.Saccos;

public sealed class SaccoService(IMatatuDb db)
{
    public async Task<Guid> RegisterAsync(string name, CancellationToken ct)
    {
        var sacco = Sacco.Register(name);
        db.Add(sacco);
        await db.SaveChangesAsync(ct);
        return sacco.Id;
    }

    public async Task ApproveAsync(Guid saccoId, CancellationToken ct)
    {
        var sacco = await db.FindSaccoAsync(saccoId, ct) ?? throw new NotFoundException("SACCO");
        sacco.Approve();
        await db.SaveChangesAsync(ct);
    }

    public async Task SuspendAsync(Guid saccoId, CancellationToken ct)
    {
        var sacco = await db.FindSaccoAsync(saccoId, ct) ?? throw new NotFoundException("SACCO");
        sacco.Suspend();
        await db.SaveChangesAsync(ct);
    }
}
