"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, Users } from "lucide-react";
import type { Trip } from "@/types";
import { money, time } from "@/lib/utils";

export function TripCard({ trip, passengers }: { trip: Trip; passengers: number }) {
  const soldOut = trip.seatsAvailable < passengers;
  return (
    <motion.li layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card card-lift flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        {trip.sacco.logoUrl ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={trip.sacco.logoUrl} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <div className="grid h-12 w-12 place-items-center rounded-lg bg-navy-50 font-bold text-navy-700">{trip.sacco.name[0]}</div>}
        <div><p className="font-semibold">{trip.sacco.name}</p><p className="text-sm text-ink/60">{trip.vehicle.type} · {trip.vehicle.registration}</p></div>
      </div>
      <div className="flex items-center gap-4 text-sm"><span className="flex items-center gap-1"><Clock className="h-4 w-4 text-navy-500" aria-hidden />{time(trip.departureAt)}</span><span className={`flex items-center gap-1 ${trip.seatsAvailable <= 5 ? "text-warn" : ""}`}><Users className="h-4 w-4" aria-hidden />{trip.seatsAvailable} seats left</span></div>
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="text-right"><p className="text-lg font-bold">{money(trip.fare.total, trip.fare.currency)}</p><p className="text-xs text-ink/60">per seat, fees included</p></div>
        {soldOut ? <span className="rounded-lg bg-navy-50 px-4 py-3 text-sm font-semibold text-ink/60">Not enough seats</span> : <Link href={`/trips/${trip.id}?passengers=${passengers}`} className="rounded-lg bg-teal-500 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-600">Choose seats</Link>}
      </div>
    </motion.li>
  );
}
