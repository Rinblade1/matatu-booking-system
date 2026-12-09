namespace MatatuPlatform.Domain.Enums;

public enum SaccoStatus { PendingApproval, Active, Suspended }
public enum TripStatus { Scheduled, Active, Delayed, Completed, Cancelled }
public enum SeatStatus { Available, Locked, Booked }
public enum BookingStatus { PendingPayment, Confirmed, Cancelled, Expired }
public enum PaymentStatus { Initiated, Succeeded, Failed, RefundRequired }
public enum PricingScope { Platform, Sacco, Route }
public enum LedgerEntryType { BookingFare, PlatformCommission, Refund }
