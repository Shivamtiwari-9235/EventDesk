"use client";
import * as React from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const ToastContext = React.createContext(null);

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = React.useState([]);
  const showToast = React.useCallback((message, tone = "info") => {
    const id = crypto.randomUUID();
    setToasts((p) => [...p, { id, message, tone }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 4000);
  }, []);
  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div aria-live="polite" aria-relevant="additions" className="fixed bottom-0 right-0 z-50 flex w-full max-w-sm flex-col gap-2 px-4 pb-4 sm:bottom-5 sm:right-5 sm:px-0 sm:pb-0">
        {toasts.map((t) => (
          <div key={t.id} className={cn("motion-safe:animate-[toast-in_180ms_ease-out] flex items-center justify-between gap-3 rounded border px-4 py-3 text-sm shadow-lift",
            t.tone === "success" && "border-forest bg-forest-soft text-forest",
            t.tone === "error" && "border-danger bg-danger-soft text-danger",
            t.tone === "info" && "border-ink bg-paper-elevated text-ink")}>
            <div className="flex items-center gap-2">{t.tone === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}<span>{t.message}</span></div>
            <button type="button" aria-label="Dismiss notification" onClick={() => setToasts((p) => p.filter((x) => x.id !== t.id))}><X className="h-3.5 w-3.5" /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
