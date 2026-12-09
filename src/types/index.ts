export type Role = "passenger" | "sacco_admin" | "super_admin" | "driver" | "conductor";

export interface User { id: string; name: string; email: string; phone?: string; role: Role; saccoId?: string }
export interface Sacco { id: string; name: string; logoUrl?: string; rating?: number; description?: string }

/** Vehicle seating is supplied by the backend. The UI only renders it. */
export interface SeatCell { row: number; col: number; kind: "seat" | "aisle" | "driver" | "door"; label?: string }
export interface VehicleLayout { rows: number; cols: number; cells: SeatCell[] }
export interface Vehicle { id: string; registration: string; type: string; capacity: number; photoUrl?: string; layout: VehicleLayout }
export interface Person { name: string; phone?: string }

export interface Fare { base: number; platformFee: number; total: number; currency: string }
export interface Trip {
  id: string; sacco: Sacco; vehicle: Vehicle; origin: string; destination: string; terminal: string;
  departureAt: string; arrivalAt?: string; stops: string[]; fare: Fare; seatsAvailable: number;
  cancellationPolicy: string; driver?: Person; conductor?: Person;
}

export type SeatStatus = "available" | "occupied" | "held";
export interface SeatState { label: string; status: SeatStatus; heldByMe?: boolean }

export interface Hold { id: string; expiresAt: string; seats: string[]; trip: Trip; fare: Fare }
export type PaymentStatus = "pending" | "confirmed" | "failed" | "expired" | "cancelled";
export interface Booking { id: string; reference: string; status: "pending" | "confirmed" | "cancelled"; paymentStatus: PaymentStatus; ticketReference?: string }
export interface Payment { id: string; status: PaymentStatus; message?: string; bookingId: string; ticketReference?: string }

export interface Ticket {
  reference: string; ticketNumber: string; passengerName: string; sacco: string; vehicleRegistration: string;
  seats: string[]; origin: string; destination: string; terminal: string; departureAt: string;
  paymentStatus: PaymentStatus; qrPayload: string;
}

export interface StatItem { key: string; label: string; value: number; format?: "number" | "currency" }
export interface DashboardData { stats: StatItem[]; series?: { label: string; value: number }[]; seriesLabel?: string }
export interface Paged<T> { items: T[]; total?: number }
