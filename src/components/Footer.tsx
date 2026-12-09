import Link from "next/link";
export const Footer = () => (
  <footer className="mt-16 bg-navy-900 text-white/80">
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm md:grid-cols-3">
      <div><p className="text-lg font-bold text-white">Safari</p><p className="mt-2 max-w-xs">One place to compare SACCOs, choose your seat and pay with M-Pesa.</p></div>
      <div><p className="font-semibold text-white">Support</p><Link href="/policies/contact" className="mt-2 block">Contact and help</Link></div>
      <div className="flex flex-col gap-2"><p className="font-semibold text-white">Policies</p><Link href="/policies/terms">Terms of use</Link><Link href="/policies/privacy">Privacy</Link><Link href="/policies/refunds">Cancellations and refunds</Link></div>
    </div>
  </footer>
);
