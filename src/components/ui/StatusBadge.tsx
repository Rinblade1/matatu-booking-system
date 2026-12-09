import { cn } from "@/lib/utils";
const tone: Record<string, string> = {
  confirmed: "bg-green-100 text-green-800", paid: "bg-green-100 text-green-800", active: "bg-green-100 text-green-800", boarded: "bg-green-100 text-green-800",
  pending: "bg-amber-100 text-amber-800", scheduled: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800", cancelled: "bg-red-100 text-red-800", expired: "bg-red-100 text-red-800", suspended: "bg-red-100 text-red-800",
};
export const StatusBadge = ({ status }: { status: string }) => (
  <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold capitalize", tone[status.toLowerCase()] ?? "bg-navy-50 text-navy-700")}>{status.replace(/_/g, " ")}</span>
);
