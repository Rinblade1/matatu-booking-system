"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { PublicLayout } from "@/components/PublicLayout";
import { SearchForm } from "@/components/SearchForm";
import { TripCard } from "@/components/TripCard";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { tripService } from "@/services";
import { errMsg } from "@/lib/utils";

const BUCKETS = { any: [0, 24], morning: [0, 12], afternoon: [12, 17], evening: [17, 24] } as const;

function Results() {
  const sp = useSearchParams();
  const q = { origin: sp.get("origin") ?? "", destination: sp.get("destination") ?? "", date: sp.get("date") ?? "", passengers: Number(sp.get("passengers") ?? 1) };
  const ready = !!(q.origin && q.destination && q.date);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["search", q], queryFn: () => tripService.search(q), enabled: ready });
  const [sort, setSort] = useState<"time" | "price">("time");
  const [sacco, setSacco] = useState("all");
  const [bucket, setBucket] = useState<keyof typeof BUCKETS>("any");
  const [maxPrice, setMaxPrice] = useState("");
  const [onlyAvail, setOnlyAvail] = useState(true);

  const items = useMemo(() => {
    const [a, b] = BUCKETS[bucket];
    return (data?.items ?? [])
      .filter((t) => (sacco === "all" || t.sacco.id === sacco) && (!maxPrice || t.fare.total <= Number(maxPrice)) && (!onlyAvail || t.seatsAvailable >= q.passengers) && new Date(t.departureAt).getHours() >= a && new Date(t.departureAt).getHours() < b)
      .sort((x, y) => (sort === "price" ? x.fare.total - y.fare.total : +new Date(x.departureAt) - +new Date(y.departureAt)));
  }, [data, sacco, bucket, maxPrice, onlyAvail, sort, q.passengers]);
  const saccos = useMemo(() => [...new Map((data?.items ?? []).map((t) => [t.sacco.id, t.sacco.name]))], [data]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <SearchForm defaults={q} />
      {!ready ? <div className="mt-6"><EmptyState title="Start with a route" hint="Enter where you’re leaving from, where you’re going and the date." /></div> : (
        <>
          <div className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-5" role="group" aria-label="Filters and sorting">
            <select aria-label="Sort by" className="field" value={sort} onChange={(e) => setSort(e.target.value as never)}><option value="time">Earliest first</option><option value="price">Cheapest first</option></select>
            <select aria-label="SACCO" className="field" value={sacco} onChange={(e) => setSacco(e.target.value)}><option value="all">All SACCOs</option>{saccos.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select>
            <select aria-label="Departure time" className="field" value={bucket} onChange={(e) => setBucket(e.target.value as never)}><option value="any">Any time</option><option value="morning">Before noon</option><option value="afternoon">12–5 pm</option><option value="evening">After 5 pm</option></select>
            <input aria-label="Maximum fare" inputMode="numeric" placeholder="Max fare (KES)" className="field" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value.replace(/\D/g, ""))} />
            <label className="col-span-2 flex items-center gap-2 text-sm md:col-span-1"><input type="checkbox" checked={onlyAvail} onChange={(e) => setOnlyAvail(e.target.checked)} />Seats available</label>
          </div>
          <div className="mt-5" aria-live="polite">
            {isLoading ? <ListSkeleton /> : error ? <ErrorState message={errMsg(error)} onRetry={() => refetch()} /> : items.length === 0 ? <EmptyState title="No trips match" hint="Try another date or loosen the filters." /> : (
              <ul className="space-y-3"><AnimatePresence initial={false}>{items.map((t) => <TripCard key={t.id} trip={t} passengers={q.passengers} />)}</AnimatePresence></ul>)}
          </div>
        </>
      )}
    </div>
  );
}
export default function SearchPage() { return <PublicLayout><Suspense fallback={<div className="p-6"><ListSkeleton /></div>}><Results /></Suspense></PublicLayout>; }
