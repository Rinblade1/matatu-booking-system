"use client";
import { motion } from "framer-motion";
import type { SeatCell, SeatState, VehicleLayout } from "@/types";
import { cn } from "@/lib/utils";

interface Props { layout: VehicleLayout; seats: SeatState[]; selected: string[]; max: number; onToggle: (label: string) => void }

/** Renders the vehicle layout exactly as supplied by the backend. Seat status always comes from `seats` (server truth). */
export function SeatMap({ layout, seats, selected, max, onToggle }: Props) {
  const status = new Map(seats.map((s) => [s.label, s]));
  const grid: Record<string, SeatCell> = {};
  layout.cells.forEach((c) => { grid[`${c.row}-${c.col}`] = c; });

  return (
    <div>
      <ul className="mb-4 flex flex-wrap gap-4 text-xs" aria-label="Seat legend">
        {[["bg-white border-navy-100", "Available"], ["bg-teal-500 border-teal-500", "Selected"], ["bg-amber-200 border-amber-300", "Held by someone"], ["bg-navy-100 border-navy-100", "Taken"]].map(([c, l]) => <li key={l} className="flex items-center gap-1.5"><span className={cn("h-4 w-4 rounded border", c)} />{l}</li>)}
      </ul>
      <div className="mx-auto w-fit rounded-2xl border border-navy-100 bg-white p-4" role="group" aria-label="Seat map">
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${layout.cols}, 2.75rem)` }}>
          {Array.from({ length: layout.rows * layout.cols }).map((_, i) => {
            const row = Math.floor(i / layout.cols), col = i % layout.cols, cell = grid[`${row}-${col}`];
            if (!cell || cell.kind === "aisle") return <div key={i} aria-hidden />;
            if (cell.kind !== "seat" || !cell.label) return <div key={i} aria-hidden className="grid h-11 place-items-center rounded bg-navy-50 text-[10px] text-ink/50">{cell.kind === "driver" ? "Driver" : "Door"}</div>;
            const s = status.get(cell.label), isSel = selected.includes(cell.label);
            const free = s?.status === "available" || s?.heldByMe;
            const blocked = !isSel && (!free || selected.length >= max);
            return (
              <motion.button key={i} type="button" layout whileTap={{ scale: 0.9 }} animate={{ scale: isSel ? 1.06 : 1 }} transition={{ type: "spring", stiffness: 500, damping: 30 }}
                aria-pressed={isSel} aria-label={`Seat ${cell.label}, ${isSel ? "selected" : s?.status ?? "unknown"}`} disabled={blocked} onClick={() => onToggle(cell.label!)}
                className={cn("h-11 rounded-md border text-xs font-semibold", isSel ? "border-teal-500 bg-teal-500 text-white" : s?.status === "occupied" ? "border-navy-100 bg-navy-100 text-ink/40" : s?.status === "held" && !s.heldByMe ? "border-amber-300 bg-amber-200 text-amber-900" : "border-navy-100 bg-white hover:border-teal-500", blocked && !isSel && "cursor-not-allowed")}>{cell.label}</motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
