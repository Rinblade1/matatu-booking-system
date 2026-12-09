import { DashboardShell } from "@/components/DashboardShell";
import { PASSENGER_NAV } from "@/lib/resources";
export default function Layout({ children }: { children: React.ReactNode }) { return <DashboardShell title="My trips" nav={PASSENGER_NAV}>{children}</DashboardShell>; }
