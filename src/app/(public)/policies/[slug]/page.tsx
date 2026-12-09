"use client";
import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { PublicLayout } from "@/components/PublicLayout";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { api } from "@/lib/api";
import { errMsg } from "@/lib/utils";

/** Policy text is owned by the platform admin and served by the backend (terms, privacy, refunds, contact). */
export default function Policy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["policy", slug], queryFn: () => api<{ title: string; body: string }>(`/policies/${slug}`) });
  return (
    <PublicLayout><div className="mx-auto max-w-2xl px-4 py-8">
      {isLoading ? <ListSkeleton rows={2} /> : error || !data ? <ErrorState message={errMsg(error)} onRetry={() => refetch()} /> : (<article><h1 className="text-2xl font-bold">{data.title}</h1><div className="mt-4 whitespace-pre-line leading-relaxed text-ink/80">{data.body}</div></article>)}
    </div></PublicLayout>
  );
}
