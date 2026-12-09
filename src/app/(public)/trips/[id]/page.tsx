"use client";
import { Suspense, use, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { SeatMap } from "@/components/SeatMap";
import { Button } from "@/components/ui/Button";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useSeatSocket } from "@/hooks/useSeatSocket";
import { tripService } from "@/services";
import { day, errMsg, money, time } from "@/lib/utils";

function TripView({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const max = Math.max(1, Number(useSearchParams().get("passengers") ?? 1));
  const [selected, setSelected] = useState<string[]>([]);
  const trip = useQuery({ queryKey: ["trip", id], queryFn: () => tripService.get(id) });
  const seats = useQuery({ queryKey: ["seats", id], queryFn: () => tripService.seats(id), refetchInterval: 15_000 });
  useSeatSocket(id);

  const hold = useMutation({
    mutationFn: (labels: string[]) => tripService.hold(id, labels),
    onSuccess: ({ hold }) => router.push(`/checkout?hold=${hold.id}`),
    onError: (e) => { toast(errMsg(e), "err"); seats.refetch(); setSelected([]); },
  });

  if (trip.isLoading) return <div className="mx-auto max-w-4xl p-4"><ListSkeleton rows={4} /></div>;
  if (trip.error || !trip.data) return <div className="mx-auto max-w-4xl p-4"><ErrorState message={errMsg(trip.error)} onRetry={() => trip.refetch()} /></div>;
  const t = trip.data.trip;
  const toggle = (l: string) => setSelected((s) => (s.includes(l) ? s.filter((x) => x !== l) : [...s, l]));
  // drop selections that another passenger just took
  const live = seats.data?.seats ?? [];
  const valid = selected.filter((l) => live.find((s) => s.label === l && (s.status === "available" || s.heldByMe)));

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 pb-32 md:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        <section className="card p-5">
          <p className="text-sm text-ink/60">{t.sacco.name}</p>
          <h1 className="text-2xl font-bold">{t.origin} to {t.destination}</h1>
          <p className="mt-1 text-sm">{day(t.departureAt)} · departs {time(t.departureAt)} from {t.terminal}</p>
          {t.stops.length > 0 && <p className="mt-3 flex flex-wrap items-center gap-1 text-sm text-ink/70"><MapPin className="h-4 w-4" aria-hidden />{t.stops.join(" → ")}</p>}
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm"><div><dt className="text-ink/60">Vehicle</dt><dd className="font-medium">{t.vehicle.type} · {t.vehicle.registration}</dd></div><div><dt className="text-ink/60">Capacity</dt><dd className="font-medium">{t.vehicle.capacity} seats</dd></div>
            {t.driver && <div><dt className="text-ink/60">Driver</dt><dd className="font-medium">{t.driver.name}</dd></div>}{t.conductor && <div><dt className="text-ink/60">Conductor</dt><dd className="font-medium">{t.conductor.name}</dd></div>}</dl>
          {t.vehicle.photoUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={t.vehicle.photoUrl} alt={`${t.vehicle.type} ${t.vehicle.registration}`} className="mt-4 h-48 w-full rounded-lg object-cover" />}
        </section>
        <section className="card p-5"><h2 className="mb-4 text-lg font-bold">Choose your seat{max > 1 ? "s" : ""}</h2>
          {seats.isLoading ? <ListSkeleton rows={2} /> : seats.error ? <ErrorState message={errMsg(seats.error)} onRetry={() => seats.refetch()} /> : <SeatMap layout={t.vehicle.layout} seats={live} selected={valid} max={max} onToggle={toggle} />}
        </section>
        <section className="card p-5 text-sm"><h2 className="text-lg font-bold">Cancellation policy</h2><p className="mt-2 text-ink/70">{t.cancellationPolicy}</p></section>
      </div>
      <aside className="safe-b fixed inset-x-0 bottom-0 z-30 border-t border-navy-100 bg-white px-4 pt-4 md:sticky md:top-20 md:h-fit md:rounded-xl md:border md:shadow-lift">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 md:block">
          <div><p className="text-sm text-ink/60">{valid.length ? `Seat ${valid.join(", ")}` : `Select ${max} seat${max > 1 ? "s" : ""}`}</p>
            <p className="text-xl font-bold">{money(t.fare.total * valid.length, t.fare.currency)}</p>
            <p className="hidden text-xs text-ink/60 md:block">{money(t.fare.base)} fare + {money(t.fare.platformFee)} service fee per seat</p></div>
          <Button variant="accent" className="md:mt-4 md:w-full" disabled={valid.length === 0} loadingText="Holding your seats" loading={hold.isPending} onClick={() => hold.mutate(valid)}>Continue to checkout</Button>
        </div>
      </aside>
    </div>
  );
}
export default function TripPage({ params }: { params: Promise<{ id: string }> }) { const { id } = use(params); return <PublicLayout><Suspense><TripView id={id} /></Suspense></PublicLayout>; }
