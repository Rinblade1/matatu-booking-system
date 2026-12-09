import { cn } from "@/lib/utils";
export const Skeleton = ({ className }: { className?: string }) => <div aria-hidden className={cn("animate-pulse rounded-lg bg-navy-100/60", className)} />;
export const ListSkeleton = ({ rows = 3 }: { rows?: number }) => (
  <div role="status" aria-label="Loading" className="space-y-3">{Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>
);
