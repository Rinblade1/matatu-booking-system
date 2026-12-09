import { DashboardShell } from "@/components/DashboardShell";
import { ADMIN_NAV } from "@/lib/resources";
export default function Layout({ children }: { children: React.ReactNode }) { return <DashboardShell title="Platform admin" nav={ADMIN_NAV}>{children}</DashboardShell>; }
