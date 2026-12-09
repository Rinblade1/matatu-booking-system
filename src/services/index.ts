import { api } from "@/lib/api";
import type { Booking, DashboardData, Hold, Paged, Payment, Sacco, SeatState, Ticket, Trip, User } from "@/types";

export const authService = {
  login: (b: { email: string; password: string }) => api<{ user: User }>("/auth/login", { method: "POST", json: b }),
  logout: () => api<void>("/auth/logout", { method: "POST" }),
  me: () => api<{ user: User }>("/auth/me"),
};

export const catalogService = {
  locations: () => api<{ items: string[] }>("/locations"),
  popularDestinations: () => api<{ items: { name: string; fromPrice?: number; imageUrl?: string }[] }>("/destinations/popular"),
  featuredSaccos: () => api<{ items: Sacco[] }>("/saccos/featured"),
  testimonials: () => api<{ items: { id: string; name: string; text: string; route?: string }[] }>("/testimonials"),
};

export interface SearchParams { origin: string; destination: string; date: string; passengers: number }
export const tripService = {
  search: (p: SearchParams) => api<{ items: Trip[] }>("/trips/search", { params: { ...p } }),
  get: (id: string) => api<{ trip: Trip }>(`/trips/${id}`),
  seats: (id: string) => api<{ seats: SeatState[] }>(`/trips/${id}/seats`),
  hold: (id: string, seats: string[]) => api<{ hold: Hold }>(`/trips/${id}/holds`, { method: "POST", json: { seats } }),
  getHold: (holdId: string) => api<{ hold: Hold }>(`/holds/${holdId}`),
  releaseHold: (holdId: string) => api<void>(`/holds/${holdId}`, { method: "DELETE" }),
};

export const bookingService = {
  create: (b: { holdId: string; passengerName: string; passengerPhone: string; passengerEmail?: string }) =>
    api<{ booking: Booking }>("/bookings", { method: "POST", json: b }),
  payMpesa: (b: { bookingId: string; phone: string }) => api<{ payment: Payment }>("/payments/mpesa", { method: "POST", json: b }),
  paymentStatus: (id: string) => api<{ payment: Payment }>(`/payments/${id}`),
  ticket: (reference: string) => api<{ ticket: Ticket }>(`/tickets/${reference}`),
  cancel: (id: string) => api<void>(`/bookings/${id}/cancel`, { method: "POST" }),
};

export const dashboardService = {
  stats: (scope: "sacco" | "admin" | "passenger") => api<DashboardData>(`/dashboard/${scope}`),
  list: <T = Record<string, unknown>>(endpoint: string) => api<Paged<T>>(endpoint),
  verifyBoarding: (ticketNumber: string) =>
    api<{ passengerName: string; seat: string; status: "boarded" | "already_boarded" }>("/boardings/verify", { method: "POST", json: { ticketNumber } }),
  updateProfile: (b: { name: string; phone: string }) => api<{ user: User }>("/me/profile", { method: "PATCH", json: b }),
};
