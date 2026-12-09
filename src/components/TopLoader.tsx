"use client";
import { useIsFetching, useIsMutating } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";

/** Slim progress bar under the top edge while any request is in flight. */
export function TopLoader() {
  const busy = useIsFetching() + useIsMutating() > 0;
  return (
    <AnimatePresence>
      {busy && (
        <motion.div role="progressbar" aria-label="Loading" aria-busy initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.15 }}
          className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1 overflow-hidden bg-teal-100">
          <div className="h-full w-2/5 animate-bar rounded-full bg-teal-500" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
