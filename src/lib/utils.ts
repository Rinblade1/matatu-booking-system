import clsx, { type ClassValue } from "clsx";
export const cn = (...v: ClassValue[]) => clsx(v);
export const money = (n: number, currency = "KES") =>
  new Intl.NumberFormat("en-KE", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
export const time = (iso: string) => new Date(iso).toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" });
export const day = (iso: string) => new Date(iso).toLocaleDateString("en-KE", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
export const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Try again.");
export const ROLE_HOME = { passenger: "/passenger", sacco_admin: "/sacco", super_admin: "/admin", driver: "/staff", conductor: "/staff" } as const;
