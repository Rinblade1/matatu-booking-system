import { DashboardShell } from "@/components/DashboardShell";
import { SACCO_NAV } from "@/lib/resources";
export default function Layout({ children }: { children: React.ReactNode }) { return <DashboardShell title="SACCO admin" nav={SACCO_NAV}>{children}</DashboardShell>; }
