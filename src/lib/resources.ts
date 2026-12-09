import type { Column } from "@/components/Dashboard";
export interface ResourceDef { title: string; endpoint: string; empty: string; columns: Column[] }

export const SACCO_NAV = [
  ["", "Overview"], ["vehicles", "Vehicles"], ["drivers", "Drivers"], ["conductors", "Conductors"], ["routes", "Routes"], ["trips", "Trips"],
  ["bookings", "Bookings"], ["fares", "Fares"], ["revenue", "Revenue"], ["manifests", "Manifests"], ["notifications", "Notifications"], ["profile", "Profile"],
].map(([p, label]) => ({ href: `/sacco${p ? `/${p}` : ""}`, label }));

export const SACCO_RESOURCES: Record<string, ResourceDef> = {
  vehicles: { title: "Vehicles", endpoint: "/sacco/vehicles", empty: "No vehicles yet", columns: [{ key: "registration", header: "Registration" }, { key: "type", header: "Type" }, { key: "capacity", header: "Seats" }, { key: "status", header: "Status", badge: true }] },
  drivers: { title: "Drivers", endpoint: "/sacco/drivers", empty: "No drivers yet", columns: [{ key: "name", header: "Name" }, { key: "phone", header: "Phone" }, { key: "status", header: "Status", badge: true }] },
  conductors: { title: "Conductors", endpoint: "/sacco/conductors", empty: "No conductors yet", columns: [{ key: "name", header: "Name" }, { key: "phone", header: "Phone" }, { key: "status", header: "Status", badge: true }] },
  routes: { title: "Routes", endpoint: "/sacco/routes", empty: "No routes yet", columns: [{ key: "origin", header: "From" }, { key: "destination", header: "To" }, { key: "distanceKm", header: "Distance (km)" }] },
  trips: { title: "Trips", endpoint: "/sacco/trips", empty: "No trips scheduled", columns: [{ key: "route", header: "Route" }, { key: "departureAt", header: "Departs" }, { key: "vehicle", header: "Vehicle" }, { key: "status", header: "Status", badge: true }] },
  bookings: { title: "Bookings", endpoint: "/sacco/bookings", empty: "No bookings yet", columns: [{ key: "reference", header: "Reference" }, { key: "passenger", header: "Passenger" }, { key: "seats", header: "Seats" }, { key: "amount", header: "Amount", money: true }, { key: "status", header: "Status", badge: true }] },
  fares: { title: "Fares", endpoint: "/sacco/fares", empty: "No fares set", columns: [{ key: "route", header: "Route" }, { key: "amount", header: "Fare", money: true }] },
  revenue: { title: "Revenue", endpoint: "/sacco/revenue", empty: "No revenue yet", columns: [{ key: "period", header: "Period" }, { key: "gross", header: "Gross", money: true }, { key: "net", header: "Net payout", money: true }] },
  manifests: { title: "Passenger manifests", endpoint: "/sacco/manifests", empty: "No manifests yet", columns: [{ key: "trip", header: "Trip" }, { key: "passengers", header: "Passengers" }, { key: "boarded", header: "Boarded" }] },
  notifications: { title: "Notifications", endpoint: "/sacco/notifications", empty: "You’re all caught up", columns: [{ key: "message", header: "Message" }, { key: "createdAt", header: "When" }] },
  profile: { title: "SACCO profile", endpoint: "/sacco/profile", empty: "No profile found", columns: [{ key: "name", header: "Name" }, { key: "email", header: "Email" }, { key: "phone", header: "Phone" }] },
};

export const ADMIN_NAV = [
  ["", "Overview"], ["saccos", "SACCOs"], ["users", "Users"], ["pricing", "Pricing"], ["commission", "Commission"], ["finance", "Financial reports"],
  ["transactions", "Transactions"], ["logs", "Activity logs"], ["support", "Support"], ["settings", "Settings"],
].map(([p, label]) => ({ href: `/admin${p ? `/${p}` : ""}`, label }));

export const ADMIN_RESOURCES: Record<string, ResourceDef> = {
  saccos: { title: "SACCOs", endpoint: "/admin/saccos", empty: "No SACCOs registered", columns: [{ key: "name", header: "SACCO" }, { key: "vehicles", header: "Vehicles" }, { key: "gross", header: "Gross", money: true }, { key: "status", header: "Status", badge: true }] },
  users: { title: "Users", endpoint: "/admin/users", empty: "No users", columns: [{ key: "name", header: "Name" }, { key: "email", header: "Email" }, { key: "role", header: "Role" }, { key: "status", header: "Status", badge: true }] },
  pricing: { title: "Platform pricing", endpoint: "/admin/pricing", empty: "No pricing rules", columns: [{ key: "name", header: "Rule" }, { key: "amount", header: "Fee", money: true }] },
  commission: { title: "Commission", endpoint: "/admin/commissions", empty: "No commission rules", columns: [{ key: "sacco", header: "SACCO" }, { key: "percent", header: "Rate (%)" }] },
  finance: { title: "Financial reports", endpoint: "/admin/reports/finance", empty: "No reports yet", columns: [{ key: "period", header: "Period" }, { key: "gross", header: "Gross", money: true }, { key: "commission", header: "Commission", money: true }, { key: "refunds", header: "Refunds", money: true }] },
  transactions: { title: "Transactions", endpoint: "/admin/transactions", empty: "No transactions", columns: [{ key: "reference", header: "Reference" }, { key: "amount", header: "Amount", money: true }, { key: "status", header: "Status", badge: true }, { key: "createdAt", header: "When" }] },
  logs: { title: "Activity logs", endpoint: "/admin/logs", empty: "No activity yet", columns: [{ key: "actor", header: "Who" }, { key: "action", header: "Action" }, { key: "createdAt", header: "When" }] },
  support: { title: "Complaints and support", endpoint: "/admin/support", empty: "No open complaints", columns: [{ key: "subject", header: "Subject" }, { key: "from", header: "From" }, { key: "status", header: "Status", badge: true }] },
  settings: { title: "Platform settings", endpoint: "/admin/settings", empty: "No settings", columns: [{ key: "key", header: "Setting" }, { key: "value", header: "Value" }] },
};

export const PASSENGER_NAV = [
  ["", "Overview"], ["upcoming", "Upcoming"], ["previous", "Previous"], ["cancelled", "Cancelled"], ["tickets", "Tickets"], ["payments", "Payments"], ["notifications", "Notifications"], ["profile", "Profile"],
].map(([p, label]) => ({ href: `/passenger${p ? `/${p}` : ""}`, label }));
const bookingCols: Column[] = [{ key: "reference", header: "Reference" }, { key: "route", header: "Route" }, { key: "departureAt", header: "Departs" }, { key: "seats", header: "Seats" }, { key: "status", header: "Status", badge: true }];
export const PASSENGER_RESOURCES: Record<string, ResourceDef> = {
  upcoming: { title: "Upcoming bookings", endpoint: "/me/bookings?scope=upcoming", empty: "No upcoming trips", columns: bookingCols },
  previous: { title: "Previous bookings", endpoint: "/me/bookings?scope=previous", empty: "No past trips yet", columns: bookingCols },
  cancelled: { title: "Cancelled bookings", endpoint: "/me/bookings?scope=cancelled", empty: "No cancelled bookings", columns: bookingCols },
  tickets: { title: "Digital tickets", endpoint: "/me/tickets", empty: "No tickets yet", columns: [{ key: "reference", header: "Reference" }, { key: "route", header: "Route" }, { key: "seats", header: "Seats" }] },
  payments: { title: "Payment history", endpoint: "/me/payments", empty: "No payments yet", columns: [{ key: "reference", header: "Reference" }, { key: "amount", header: "Amount", money: true }, { key: "status", header: "Status", badge: true }, { key: "createdAt", header: "When" }] },
  notifications: { title: "Notifications", endpoint: "/me/notifications", empty: "You’re all caught up", columns: [{ key: "message", header: "Message" }, { key: "createdAt", header: "When" }] },
};
