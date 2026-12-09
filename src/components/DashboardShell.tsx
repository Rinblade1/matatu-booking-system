"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bus, LogOut } from "lucide-react";
import { authService } from "@/services";
import { cn } from "@/lib/utils";

export interface NavItem { href: string; label: string }
export function DashboardShell({ title, nav, children }: { title: string; nav: NavItem[]; children: React.ReactNode }) {
  const path = usePathname(), router = useRouter();
  const logout = async () => { try { await authService.logout(); } finally { document.cookie = "role=; path=/; max-age=0"; router.replace("/login"); } };
  return (
    <div className="min-h-screen md:grid md:grid-cols-[14rem_1fr]">
      <aside className="hidden flex-col bg-navy-900 p-4 text-white md:flex">
        <Link href="/" className="mb-6 flex items-center gap-2 font-bold"><Bus className="h-5 w-5 text-teal-500" aria-hidden />Safiri</Link>
        <p className="mb-2 text-xs text-white/60">{title}</p>
        <nav aria-label={title} className="flex flex-1 flex-col gap-1">{nav.map((n) => <Link key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined} className={cn("rounded-lg px-3 py-2 text-sm hover:bg-white/10", path === n.href && "bg-white/15 font-semibold")}>{n.label}</Link>)}</nav>
        <button onClick={logout} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-white/10"><LogOut className="h-4 w-4" aria-hidden />Sign out</button>
      </aside>
      <div>
        <nav aria-label={`${title} sections`} className="flex gap-1 overflow-x-auto bg-navy-900 p-2 text-white md:hidden">{nav.map((n) => <Link key={n.href} href={n.href} className={cn("whitespace-nowrap rounded-lg px-3 py-2 text-sm", path === n.href && "bg-white/15 font-semibold")}>{n.label}</Link>)}<button onClick={logout} className="ml-auto px-3 text-sm">Sign out</button></nav>
        <main className="mx-auto max-w-6xl p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
