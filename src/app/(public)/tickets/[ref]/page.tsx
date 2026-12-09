"use client";
import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import { Download, Printer } from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { Button } from "@/components/ui/Button";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { bookingService } from "@/services";
import { apiUrl } from "@/lib/api";
import { day, errMsg, time } from "@/lib/utils";

export default function TicketPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = use(params);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["ticket", ref], queryFn: () => bookingService.ticket(ref) });
  const t = data?.ticket;
  const rows: [string, string][] = t ? [["Passenger", t.passengerName], ["SACCO", t.sacco], ["Vehicle", t.vehicleRegistration], ["Seat", t.seats.join(", ")], ["Departs", `${day(t.departureAt)}, ${time(t.departureAt)}`], ["From terminal", t.terminal], ["Ticket number", t.ticketNumber]] : [];
  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-6">
        {isLoading ? <ListSkeleton rows={2} /> : error || !t ? <ErrorState message={errMsg(error)} onRetry={() => refetch()} /> : (
          <>
            <article className="card overflow-hidden" aria-label="Digital ticket">
              <div className="bg-navy-900 p-5 text-white"><p className="text-sm text-white/70">Booking {t.reference}</p><h1 className="text-xl font-bold">{t.origin} to {t.destination}</h1></div>
              <div className="flex justify-center p-5"><QRCodeSVG value={t.qrPayload} size={176} role="img" aria-label="Ticket QR code" /></div>
              <dl className="space-y-2 border-t border-dashed border-navy-100 p-5 text-sm">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-ink/60">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
                <div className="flex items-center justify-between"><dt className="text-ink/60">Payment</dt><dd><StatusBadge status={t.paymentStatus} /></dd></div></dl>
            </article>
            <div className="no-print mt-4 grid grid-cols-2 gap-3"><Button variant="ghost" onClick={() => window.print()}><Printer className="h-4 w-4" aria-hidden />Print</Button>
              <a href={apiUrl(`/tickets/${t.reference}/pdf`)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-navy-900 text-sm font-semibold text-white hover:bg-navy-700"><Download className="h-4 w-4" aria-hidden />Download PDF</a></div>
          </>
        )}
      </div>
    </PublicLayout>
  );
}
