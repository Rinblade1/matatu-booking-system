"use client";
import Link from "next/link";
import { useState } from "react";
import { Bus, Menu, X } from "lucide-react";

const links = [{ href: "/#how", label: "How it works" }, { href: "/#saccos", label: "SACCOs" }, { href: "/#faq", label: "FAQ" }];
export function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-navy-900"><Bus className="h-6 w-6 text-teal-500" aria-hidden />Safari</Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium md:flex">
          {links.map((l) => <Link key={l.href} href={l.href} className="hover:text-teal-600">{l.label}</Link>)}
          <Link href="/login" className="rounded-lg bg-navy-900 px-4 py-2 text-white hover:bg-navy-700">Sign in</Link>
        </nav>
        <button className="grid h-11 w-11 place-items-center md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && <nav aria-label="Mobile" className="flex flex-col gap-1 border-t border-navy-100 bg-white p-3 md:hidden">
        {[...links, { href: "/login", label: "Sign in" }].map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 font-medium hover:bg-navy-50">{l.label}</Link>)}
      </nav>}
    </header>
  );
}
