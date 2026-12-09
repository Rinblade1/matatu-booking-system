"use client";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { ToastProvider } from "@/components/ui/Toast";
import { ApiError } from "@/lib/api";
import { TopLoader } from "@/components/TopLoader";

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: true, retry: (n, e) => !(e instanceof ApiError && e.status < 500) && n < 2 } },
  }));
  return (
    <QueryClientProvider client={client}>
      {/* reducedMotion="user" makes every Framer animation respect the OS setting */}
      <MotionConfig reducedMotion="user"><ToastProvider><TopLoader />{children}</ToastProvider></MotionConfig>
    </QueryClientProvider>
  );
}
