"use client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { dashboardService } from "@/services";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { errMsg, money } from "@/lib/utils";

/** Stats + chart, entirely driven by the backend response. */
export function StatsOverview({ scope }: { scope: "sacco" | "admin" | "passenger" }) {
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["dash", scope], queryFn: () => dashboardService.stats(scope) });
  if (isLoading) return <ListSkeleton rows={2} />;
  if (error || !data) return <ErrorState message={errMsg(error)} onRetry={() => refetch()} />;
  const max = Math.max(1, ...(data.series?.map((s) => s.value) ?? [1]));
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{data.stats.map((s) => <div key={s.key} className="card card-lift p-4"><p className="text-sm text-ink/60">{s.label}</p><p className="mt-1 text-2xl font-bold">{s.format === "currency" ? money(s.value) : s.value.toLocaleString("en-KE")}</p></div>)}</div>
      {data.series && data.series.length > 0 && (
        <section className="card p-5" aria-label={data.seriesLabel ?? "Trend"}><h2 className="font-bold">{data.seriesLabel ?? "Trend"}</h2>
          <div className="mt-4 flex h-40 items-end gap-2">{data.series.map((p, i) => <div key={p.label} className="flex flex-1 flex-col items-center gap-1"><motion.div className="w-full rounded-t bg-teal-500" initial={{ height: 0 }} animate={{ height: `${(p.value / max) * 100}%` }} transition={{ delay: i * 0.04, duration: 0.5 }} title={`${p.label}: ${p.value}`} /><span className="text-[10px] text-ink/60">{p.label}</span></div>)}</div></section>)}
    </div>
  );
}

export interface Column { key: string; header: string; badge?: boolean; money?: boolean }
/** Generic backend-driven list with loading, error and empty states. */
export function ResourceTable({ endpoint, columns, empty }: { endpoint: string; columns: Column[]; empty: string }) {
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["res", endpoint], queryFn: () => dashboardService.list(endpoint) });
  if (isLoading) return <ListSkeleton />;
  if (error) return <ErrorState message={errMsg(error)} onRetry={() => refetch()} />;
  if (!data?.items.length) return <EmptyState title={empty} />;
  const cell = (row: Record<string, unknown>, c: Column) => { const v = row[c.key]; if (v == null) return "—"; if (c.badge) return <StatusBadge status={String(v)} />; if (c.money) return money(Number(v)); return String(v); };
  return (
    <div className="card overflow-x-auto"><table className="w-full min-w-[32rem] text-left text-sm"><thead className="border-b border-navy-100 text-ink/60"><tr>{columns.map((c) => <th key={c.key} scope="col" className="px-4 py-3 font-medium">{c.header}</th>)}</tr></thead>
      <tbody>{data.items.map((r, i) => <tr key={String((r as { id?: string }).id ?? i)} className="border-b border-navy-50 last:border-0">{columns.map((c) => <td key={c.key} className="px-4 py-3">{cell(r, c)}</td>)}</tr>)}</tbody></table></div>
  );
}
