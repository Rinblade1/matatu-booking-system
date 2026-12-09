import { AlertTriangle, Inbox } from "lucide-react";
import { Button } from "./Button";
export const EmptyState = ({ title, hint }: { title: string; hint?: string }) => (
  <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center"><Inbox className="h-8 w-8 text-navy-500" aria-hidden /><p className="font-semibold">{title}</p>{hint && <p className="max-w-sm text-sm text-ink/60">{hint}</p>}</div>
);
export const ErrorState = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <div role="alert" className="card flex flex-col items-center gap-3 px-6 py-12 text-center"><AlertTriangle className="h-8 w-8 text-bad" aria-hidden /><p className="font-semibold">We couldn’t load this</p><p className="max-w-sm text-sm text-ink/60">{message}</p>{onRetry && <Button variant="ghost" onClick={onRetry}>Try again</Button>}</div>
);
