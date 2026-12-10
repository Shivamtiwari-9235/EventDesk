"use client";

import { Printer } from "lucide-react";

export default function PrintPassButton() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex h-11 items-center justify-center gap-2 rounded px-4 text-sm font-semibold text-ink-muted transition-colors hover:bg-sand/60 hover:text-ink print:hidden">
      <Printer className="h-4 w-4" /> Print pass
    </button>
  );
}
