"use client";
import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = Omit<HTMLMotionProps<"button">, "children"> & { children?: ReactNode; variant?: "primary" | "accent" | "ghost" | "danger"; loading?: boolean; loadingText?: string };
const styles = {
  primary: "bg-navy-900 text-white hover:bg-navy-700",
  accent: "bg-teal-500 text-white hover:bg-teal-600",
  ghost: "bg-white text-navy-900 border border-navy-100 hover:bg-navy-50",
  danger: "bg-bad text-white hover:bg-red-700",
};
export function Dots() { return <span aria-hidden className="inline-flex gap-0.5">{[0, 1, 2].map((i) => <motion.span key={i} className="h-1 w-1 rounded-full bg-current" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} />)}</span>; }

/** While `loading`: disabled, shows a shimmer sweep, a spinner and (optionally) a progress label. Screen readers get aria-busy. */
export function Button({ variant = "primary", loading, loadingText, className, children, disabled, ...p }: Props) {
  return (
    <motion.button whileTap={{ scale: 0.97 }} whileHover={{ y: -1 }} disabled={disabled || loading} aria-busy={loading || undefined}
      className={cn("relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-lg px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60", styles[variant], className)} {...p}>
      {loading && <span aria-hidden className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/25 to-transparent" />}
      {loading && <svg aria-hidden className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".3" strokeWidth="3" /><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>}
      <span className="relative inline-flex items-center gap-1.5">{loading && loadingText ? <>{loadingText}<Dots /></> : children}</span>
    </motion.button>
  );
}
