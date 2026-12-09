"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Armchair, Bus, Check, MapPin, QrCode, Smartphone } from "lucide-react";

const stages = ["Choose your route", "Pick your seat", "Pay with M-Pesa", "Ready to board", "Your digital ticket"];

export function BookingDemo() {
  const [stage, setStage] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => setStage((current) => (current + 1) % stages.length), 2100);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  return (
    <div className="booking-demo relative mx-auto w-full max-w-[520px]" aria-label="A preview of booking a Safari matatu journey">
      <div className="absolute -inset-8 rounded-full bg-teal-400/10 blur-3xl" aria-hidden />
      <div className="relative overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#102d4f] p-4 shadow-2xl shadow-black/25 sm:p-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white"><span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-400/15 text-teal-300"><Bus className="h-4 w-4" aria-hidden /></span>Safari booking</div>
          <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white/70">Your journey, step by step</span>
        </div>
        <div className="relative mt-4 min-h-[285px] overflow-hidden rounded-2xl bg-[#f4f7fa] p-4 text-[#0d2746] sm:min-h-[310px] sm:p-5" aria-live="polite">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-[.14em] text-slate-500">{stages[stage]}</span><span className="text-xs font-medium text-slate-400">0{stage + 1} / 05</span></div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={stage} initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -8 }} transition={{ duration: reduceMotion ? 0 : 0.35 }} className="mt-5">
              {stage === 0 && <RouteStage />}
              {stage === 1 && <SeatStage />}
              {stage === 2 && <PaymentStage />}
              {stage === 3 && <BoardingStage />}
              {stage === 4 && <TicketStage />}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex gap-1.5" aria-hidden>{stages.map((_, i) => <span key={i} className={`h-1.5 rounded-full transition-all ${i === stage ? "w-6 bg-teal-300" : "w-1.5 bg-white/25"}`} />)}</div>
          <p className="text-[11px] text-white/60">A simpler way to travel</p>
        </div>
      </div>
    </div>
  );
}

function RouteStage() {
  return <div className="grid gap-3">
    <div className="rounded-xl border border-slate-200 bg-white p-3"><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">From</span><div className="mt-1 flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-teal-600" />Nairobi</div></div>
    <div className="rounded-xl border border-slate-200 bg-white p-3"><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">To</span><div className="mt-1 flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-teal-600" />Nakuru</div></div>
    <div className="flex items-center justify-between rounded-xl bg-[#0d2746] px-4 py-3 text-sm text-white"><span>Find your next ride</span><span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-400 text-[#0d2746]">→</span></div>
  </div>;
}
function SeatStage() {
  return <div className="flex h-[190px] items-center justify-center gap-5 rounded-2xl border border-slate-200 bg-white p-4">
    <div className="grid grid-cols-3 gap-2 rounded-[2rem] border-2 border-slate-200 bg-slate-50 p-4">
      {[1,2,3,4,5,6,7,8,9,10,11,12].map((seat) => <span key={seat} className={`grid h-8 w-9 place-items-center rounded-md text-[10px] font-semibold ${seat === 8 ? "bg-teal-500 text-white shadow-md shadow-teal-500/30" : "bg-slate-200 text-slate-500"}`}>{String(seat).padStart(2,"0")}</span>)}
    </div>
    <div><Armchair className="h-7 w-7 text-teal-600" /><p className="mt-2 text-sm font-bold">Seat 08 selected</p><p className="mt-1 text-xs text-slate-500">Choose where you sit</p></div>
  </div>;
}
function PaymentStage() {
  return <div className="mx-auto max-w-[290px] rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-teal-700"><Smartphone className="h-5 w-5" /></span><div><p className="text-sm font-bold">Booking summary</p><p className="text-xs text-slate-500">Nairobi → Nakuru · Seat 08</p></div></div>
    <div className="my-4 space-y-2 border-y border-dashed border-slate-200 py-3 text-xs"><div className="flex justify-between"><span className="text-slate-500">Fare</span><span className="font-medium">Shown before booking</span></div><div className="flex justify-between"><span className="text-slate-500">Payment method</span><span className="font-bold text-emerald-700">M-Pesa</span></div></div>
    <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 py-3 text-sm font-semibold text-emerald-700"><Check className="h-4 w-4 rounded-full bg-emerald-600 p-0.5 text-white" />Payment successful</div>
  </div>;
}
function BoardingStage() {
  return <div className="flex h-[190px] flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#e8f3f2] to-[#f3f6f9]">
    <svg viewBox="0 0 360 150" className="w-full max-w-[390px]" role="img" aria-label="Illustration of a passenger boarding a matatu">
      <path d="M24 128h312" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
      <path d="M75 53q0-12 13-12h165q15 0 22 14l14 29v31H65V68q0-9 10-15Z" fill="#0d2746" />
      <path d="M91 51h57v28H83V59q0-8 8-8Zm67 0h49v28h-49Zm59 0h30q6 0 10 8l8 20h-48Z" fill="#c8e9e5" />
      <path d="M81 89h195v18H81z" fill="#0dab91" /><path d="M94 91h66v9H94zm78 0h18v9h-18z" fill="#fff" opacity=".9" />
      <circle cx="105" cy="116" r="14" fill="#172b43" /><circle cx="252" cy="116" r="14" fill="#172b43" /><circle cx="105" cy="116" r="6" fill="#dce5ec" /><circle cx="252" cy="116" r="6" fill="#dce5ec" />
      <circle cx="310" cy="74" r="9" fill="#b77954" /><path d="M302 84h16l8 27h-31z" fill="#ef9b4c" /><path d="M302 108l-3 18m20-18 4 18" stroke="#0d2746" strokeWidth="5" strokeLinecap="round" /><path d="M307 90h22" stroke="#b77954" strokeWidth="4" strokeLinecap="round" />
      <path d="M283 84h9v28h-9z" fill="#e2e8f0" />
    </svg>
    <p className="mt-1 text-xs font-semibold text-slate-600">Board with confidence</p>
  </div>;
}
function TicketStage() {
  return <div className="mx-auto flex max-w-[330px] items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <div className="grid h-20 w-20 shrink-0 grid-cols-5 grid-rows-5 gap-0.5 rounded-lg border border-slate-200 bg-white p-1" aria-label="QR code placeholder">{Array.from({length:25}, (_,i) => <span key={i} className={(i*7+i%3)%5<2 ? "bg-[#0d2746]" : "bg-transparent"} />)}</div>
    <div className="min-w-0"><div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-teal-700"><QrCode className="h-3.5 w-3.5" /> Safari ticket · sample</div><p className="mt-2 text-sm font-bold">Nairobi <span className="text-teal-600">→</span> Nakuru</p><p className="mt-1 text-xs text-slate-500">Seat 08 · 12 Dec 2026</p><p className="mt-2 text-[10px] text-slate-400">REF: SF-2048 · Booking confirmed</p></div>
  </div>;
}
