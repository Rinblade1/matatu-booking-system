"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { rankMatches } from "@/lib/locations";
import { cn } from "@/lib/utils";

interface Props { id: string; label: string; value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; error?: string; exclude?: string }

/** Type "na" and get Nairobi, Nakuru, Naivasha… Arrow keys + Enter pick; Escape closes. */
export function Combobox({ id, label, value, onChange, options, placeholder, error, exclude }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const listId = useId();
  const items = useMemo(() => rankMatches(options.filter((o) => o.toLowerCase() !== exclude?.trim().toLowerCase()), value), [options, value, exclude]);
  useEffect(() => setActive(0), [value]);
  useEffect(() => {
    const off = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", off); return () => document.removeEventListener("mousedown", off);
  }, []);
  const pick = (v: string) => { onChange(v); setOpen(false); };
  const hl = (t: string) => { const i = t.toLowerCase().indexOf(value.trim().toLowerCase()); if (!value.trim() || i < 0) return t; return <>{t.slice(0, i)}<strong className="text-teal-700">{t.slice(i, i + value.trim().length)}</strong>{t.slice(i + value.trim().length)}</>; };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, items.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && open && items[active]) { e.preventDefault(); pick(items[active]); }
    else if (e.key === "Escape") setOpen(false);
  };
  return (
    <div ref={box} className="relative min-w-0">
      <label className="text-xs font-semibold" htmlFor={id}>{label}</label>
      <input id={id} role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list" aria-activedescendant={open && items[active] ? `${listId}-${active}` : undefined}
        className="field mt-1" placeholder={placeholder} autoComplete="off" value={value} onFocus={() => setOpen(true)} onChange={(e) => { onChange(e.target.value); setOpen(true); }} onKeyDown={onKey} />
      {error && <p role="alert" className="mt-1 text-xs text-bad">{error}</p>}
      <AnimatePresence>
        {open && items.length > 0 && (
          <motion.ul id={listId} role="listbox" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
            className="absolute z-30 mt-1 max-h-60 w-full min-w-[12rem] overflow-auto rounded-lg border border-navy-100 bg-white py-1 shadow-lifted">
            {items.map((o, i) => (
              <li key={o} id={`${listId}-${i}`} role="option" aria-selected={i === active} onMouseDown={(e) => { e.preventDefault(); pick(o); }} onMouseEnter={() => setActive(i)}
                className={cn("flex cursor-pointer items-center gap-2 px-3 py-2.5 text-sm", i === active && "bg-teal-50")}><MapPin className="h-4 w-4 shrink-0 text-navy-500" aria-hidden />{hl(o)}</li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
