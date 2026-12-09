"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Clock, Smartphone, XCircle } from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { Button } from "@/components/ui/Button";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { useCountdown } from "@/hooks/useCountdown";
import { bookingService, tripService } from "@/services";
import { day, errMsg, money, time } from "@/lib/utils";

const schema = z.object({
  passengerName: z.string().min(2, "Enter the passenger’s full name"),
  passengerEmail: z.string().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().regex(/^(?:\+?254|0)(7|1)\d{8}$/, "Enter a Safaricom number like 0712 345 678"),
});
type V = z.infer<typeof schema>;

function Checkout() {
  const router = useRouter();
  const holdId = useSearchParams().get("hold") ?? "";
  const holdQ = useQuery({ queryKey: ["hold", holdId], queryFn: () => tripService.getHold(holdId), enabled: !!holdId });
  const cd = useCountdown(holdQ.data?.hold.expiresAt);
  const [paymentId, setPaymentId] = useState<string>();
  const { register, handleSubmit, formState: { errors } } = useForm<V>({ resolver: zodResolver(schema) });

  const pay = useMutation({
    mutationFn: async (v: V) => {
      const { booking } = await bookingService.create({ holdId, passengerName: v.passengerName, passengerPhone: v.phone, passengerEmail: v.passengerEmail || undefined });
      return (await bookingService.payMpesa({ bookingId: booking.id, phone: v.phone })).payment;
    },
    onSuccess: (p) => setPaymentId(p.id),
  });

  // Poll the backend until the payment reaches a final state. The UI never assumes success.
  const status = useQuery({
    queryKey: ["payment", paymentId], enabled: !!paymentId,
    queryFn: async () => {
      const { payment } = await bookingService.paymentStatus(paymentId!);
      if (payment.status === "confirmed" && payment.ticketReference) router.replace(`/tickets/${payment.ticketReference}`);
      return payment;
    },
    refetchInterval: (q) => (q.state.data && q.state.data.status !== "pending" ? false : 3000),
  });

  if (!holdId) return <div className="mx-auto max-w-xl p-4"><ErrorState message="No seats are being held. Choose seats first." /></div>;
  if (holdQ.isLoading) return <div className="mx-auto max-w-xl p-4"><ListSkeleton /></div>;
  if (holdQ.error || !holdQ.data) return <div className="mx-auto max-w-xl p-4"><ErrorState message={errMsg(holdQ.error)} onRetry={() => holdQ.refetch()} /></div>;
  const { hold } = holdQ.data, t = hold.trip, n = hold.seats.length;
  const waiting = !!paymentId && (!status.data || status.data.status === "pending");
  const failed = status.data && ["failed", "expired", "cancelled"].includes(status.data.status);

  return (
    <div className="mx-auto grid max-w-4xl gap-6 px-4 py-6 md:grid-cols-2">
      <section className="card h-fit p-5">
        <h2 className="text-lg font-bold">Your trip</h2>
        <p className="mt-2 font-semibold">{t.origin} to {t.destination}</p>
        <p className="text-sm text-ink/70">{t.sacco.name} · {t.vehicle.registration}</p><p className="text-sm text-ink/70">{day(t.departureAt)}, {time(t.departureAt)}</p>
        <p className="mt-2 text-sm">Seat{n > 1 ? "s" : ""}: <strong>{hold.seats.join(", ")}</strong></p>
        <dl className="mt-4 space-y-1 border-t border-navy-100 pt-4 text-sm">
          <div className="flex justify-between"><dt>Fare × {n}</dt><dd>{money(hold.fare.base * n, hold.fare.currency)}</dd></div>
          <div className="flex justify-between"><dt>Service fee × {n}</dt><dd>{money(hold.fare.platformFee * n, hold.fare.currency)}</dd></div>
          <div className="flex justify-between border-t border-navy-100 pt-2 text-base font-bold"><dt>Total</dt><dd>{money(hold.fare.total * n, hold.fare.currency)}</dd></div>
        </dl>
        <p className={`mt-4 flex items-center gap-2 text-sm ${cd.left !== null && cd.left < 60 ? "text-bad" : "text-ink/70"}`}><Clock className="h-4 w-4" aria-hidden />{cd.expired ? "Your hold has expired" : `Seats held for ${cd.label}`}</p>
      </section>

      <section className="card p-5">
        {cd.expired && !paymentId ? <ErrorState message="Your seats were released. Go back and choose again." onRetry={() => router.push(`/trips/${t.id}`)} /> : waiting ? (
          <div role="status" className="flex flex-col items-center gap-3 py-8 text-center"><span className="relative grid h-16 w-16 place-items-center"><span aria-hidden className="absolute inset-0 rounded-full bg-teal-500/30 motion-safe:animate-ring" /><span aria-hidden className="absolute inset-0 rounded-full bg-teal-500/20 [animation-delay:.9s] motion-safe:animate-ring" /><Smartphone className="relative h-9 w-9 text-teal-600" aria-hidden /></span><p className="font-semibold">Check your phone</p><p className="text-sm text-ink/70">Enter your M-Pesa PIN on the prompt to pay {money(hold.fare.total * n)}. This page updates by itself.</p><div className="h-1 w-40 overflow-hidden rounded-full bg-teal-100"><div className="h-full w-2/5 animate-bar rounded-full bg-teal-500" /></div></div>
        ) : failed ? (
          <div role="alert" className="flex flex-col items-center gap-3 py-8 text-center"><XCircle className="h-10 w-10 text-bad" aria-hidden /><p className="font-semibold">Payment didn’t go through</p><p className="text-sm text-ink/70">{status.data?.message ?? "No money was taken. You can try again."}</p><Button onClick={() => setPaymentId(undefined)}>Try again</Button></div>
        ) : status.data?.status === "confirmed" ? (
          <div className="flex flex-col items-center gap-3 py-8"><CheckCircle2 className="h-10 w-10 text-ok" aria-hidden /><p className="font-semibold">Payment confirmed</p></div>
        ) : (
          <form onSubmit={handleSubmit((v) => pay.mutate(v))} className="space-y-4" noValidate>
            <h2 className="text-lg font-bold">Passenger and payment</h2>
            <div><label htmlFor="n" className="text-sm font-medium">Full name</label><input id="n" className="field mt-1" autoComplete="name" {...register("passengerName")} />{errors.passengerName && <p role="alert" className="mt-1 text-xs text-bad">{errors.passengerName.message}</p>}</div>
            <div><label htmlFor="e" className="text-sm font-medium">Email (optional)</label><input id="e" type="email" className="field mt-1" autoComplete="email" {...register("passengerEmail")} />{errors.passengerEmail && <p role="alert" className="mt-1 text-xs text-bad">{errors.passengerEmail.message}</p>}</div>
            <div><label htmlFor="p" className="text-sm font-medium">M-Pesa number</label><input id="p" inputMode="tel" placeholder="0712 345 678" className="field mt-1" autoComplete="tel" {...register("phone")} />{errors.phone && <p role="alert" className="mt-1 text-xs text-bad">{errors.phone.message}</p>}</div>
            <p className="text-xs text-ink/60">You’ll get a prompt on this number. Enter your M-Pesa PIN to complete payment.</p>
            {pay.error && <p role="alert" className="text-sm text-bad">{errMsg(pay.error)}</p>}
            <Button type="submit" variant="accent" className="w-full" loadingText="Sending M-Pesa prompt" loading={pay.isPending} disabled={cd.expired}>Pay {money(hold.fare.total * n, hold.fare.currency)}</Button>
          </form>
        )}
      </section>
    </div>
  );
}
export default function CheckoutPage() { return <PublicLayout><Suspense fallback={<div className="p-6"><ListSkeleton /></div>}><Checkout /></Suspense></PublicLayout>; }
