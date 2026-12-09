"use client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ChevronDown, CreditCard, QrCode, Armchair, ShieldCheck, Smartphone } from "lucide-react";
import { PublicLayout } from "@/components/PublicLayout";
import { SearchForm } from "@/components/SearchForm";
import { BookingDemo } from "@/components/BookingDemo";
import { catalogService } from "@/services";
import { money } from "@/lib/utils";

const steps = [
  { icon: Armchair, t: "Pick your seat", d: "Compare available SACCOs and choose your preferred seat before travelling." },
  { icon: CreditCard, t: "Pay with M-Pesa", d: "Complete your booking securely using M-Pesa." },
  { icon: QrCode, t: "Show your ticket", d: "Receive your digital ticket and present it when boarding." },
];
const faqs = [
  ["How long is my seat held?", "Seats are held for a short time while you check out. A countdown shows how long you have left."],
  ["Can I cancel a booking?", "Yes. Each trip shows its own cancellation policy before you pay."],
  ["Which SACCOs can I book?", "Every approved operator on the platform. Availability always comes live from the operator."],
];

export default function Home() {
  const dest = useQuery({ queryKey: ["popular"], queryFn: catalogService.popularDestinations });
  const saccos = useQuery({ queryKey: ["featured-saccos"], queryFn: catalogService.featuredSaccos });
  const reviews = useQuery({ queryKey: ["testimonials"], queryFn: catalogService.testimonials });
  return (
    <PublicLayout>
      <section className="hero-photo relative overflow-hidden px-4 pb-24 pt-12 text-white sm:pt-16 md:pb-32 md:pt-20">
        <div className="pointer-events-none absolute inset-0 opacity-[.12]" aria-hidden><svg className="h-full w-full" viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice"><path d="M-40 480C250 170 430 550 720 280S1180 50 1490 250" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="7 12"/><circle cx="720" cy="280" r="5" fill="#63d9c1"/><circle cx="1160" cy="135" r="5" fill="#63d9c1"/></svg></div>
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[.92fr_1.08fr] md:gap-8 lg:gap-12">
          <div className="max-w-xl">
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .4 }} className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-teal-300">Matatu travel, made yours</motion.p>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-[12ch] text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.65rem]">Your journey. Your seat. Your choice.</motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-5 max-w-lg text-base leading-7 text-white/75 sm:text-lg">Compare SACCOs, choose your seat and book your next matatu online. Pay securely with M-Pesa and travel with confidence.</motion.p>
            <div className="mt-7 flex flex-wrap gap-3"><a href="#search" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#0DAB91] px-5 font-semibold text-white shadow-lg shadow-black/10 transition hover:bg-teal-600 focus-visible:outline-white">Explore routes <span aria-hidden className="ml-2">→</span></a><a href="#how" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/25 bg-white/5 px-5 font-semibold text-white transition hover:bg-white/10">How it works</a></div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-white/75 sm:text-sm"><span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-teal-300" />Secure bookings</span><span className="inline-flex items-center gap-1.5"><Smartphone className="h-4 w-4 text-teal-300" />M-Pesa payments</span><span className="inline-flex items-center gap-1.5"><Armchair className="h-4 w-4 text-teal-300" />Choose your seat</span></div>
          </div>
          <BookingDemo />
        </div>
      </section>
      <div id="search" className="relative z-20 mx-auto -mt-12 max-w-6xl px-4 sm:-mt-14"><SearchForm /></div>

      <section id="how" className="mx-auto mt-14 max-w-6xl px-4"><h2 className="text-2xl font-bold">How booking works</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">{steps.map((s, i) => <li key={s.t} className="card card-lift min-h-44 border border-slate-100 p-6"><span className="grid h-11 w-11 place-items-center rounded-xl bg-teal-50"><s.icon className="h-5 w-5 text-teal-600" aria-hidden /></span><p className="mt-4 font-semibold">{i + 1}. {s.t}</p><p className="mt-1 text-sm leading-6 text-ink/70">{s.d}</p></li>)}</ol></section>

      {dest.data && dest.data.items.length > 0 && (
        <section className="mx-auto mt-14 max-w-6xl px-4"><h2 className="text-2xl font-bold">Popular destinations</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">{dest.data.items.map((d) => (
            <a key={d.name} href={`/search?destination=${encodeURIComponent(d.name)}`} className="card card-lift block p-4"><p className="font-semibold">{d.name}</p>{d.fromPrice != null && <p className="text-sm text-ink/60">from {money(d.fromPrice)}</p>}</a>))}</div></section>)}

      {saccos.data && saccos.data.items.length > 0 && (
        <section id="saccos" className="mx-auto mt-14 max-w-6xl px-4"><h2 className="text-2xl font-bold">Featured SACCOs</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">{saccos.data.items.map((s) => (
            <div key={s.id} className="card card-lift flex items-center gap-3 p-4"><div className="grid h-12 w-12 place-items-center rounded-lg bg-navy-50 font-bold text-navy-700">{s.name[0]}</div><div><p className="font-semibold">{s.name}</p>{s.rating != null && <p className="text-sm text-ink/60">Rated {s.rating.toFixed(1)}</p>}</div></div>))}</div></section>)}

      <section className="mx-auto mt-14 flex max-w-6xl items-start gap-3 px-4"><ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-teal-500" aria-hidden /><p className="max-w-2xl text-ink/80">Every operator on Safari is approved by the platform. Fares shown include all fees, so the price you see is the price you pay.</p></section>

      {reviews.data && reviews.data.items.length > 0 && (
        <section className="mx-auto mt-14 max-w-6xl px-4"><h2 className="text-2xl font-bold">What passengers say</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">{reviews.data.items.map((r) => <figure key={r.id} className="card card-lift p-5"><blockquote className="text-sm">{r.text}</blockquote><figcaption className="mt-3 text-sm font-semibold">{r.name}{r.route && <span className="font-normal text-ink/60"> · {r.route}</span>}</figcaption></figure>)}</div></section>)}

      <section id="faq" className="mx-auto mt-14 max-w-3xl px-4"><h2 className="text-2xl font-bold">Questions</h2>
        <div className="mt-4 space-y-2">{faqs.map(([q, a]) => <details key={q} className="card group p-4"><summary className="flex cursor-pointer list-none items-center justify-between font-semibold">{q}<ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden /></summary><p className="mt-2 text-sm text-ink/70">{a}</p></details>)}</div></section>
    </PublicLayout>
  );
}
