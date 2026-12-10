import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const Button = React.forwardRef(
  ({ className, variant = "primary", size = "md", loading = false, disabled, children, type = "button", ...props }, ref) => {
    const variants = {
      primary: "bg-terracotta text-paper-elevated border border-ink hover:bg-terracotta-hover hover:shadow-lift",
      secondary: "bg-forest text-paper-elevated border border-ink hover:bg-forest-hover hover:shadow-lift",
      outline: "bg-paper-elevated text-ink border border-ink hover:bg-sand hover:shadow-lift",
      ghost: "bg-transparent text-ink border border-transparent hover:bg-sand/70",
      danger: "bg-danger text-paper-elevated border border-ink hover:opacity-90",
    };
    const sizes = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", lg: "h-12 px-6 text-base" };
    return (
      <button ref={ref} type={type} disabled={disabled || loading} aria-busy={loading}
        className={cn("inline-flex items-center justify-center gap-2 rounded font-medium transition-all duration-200 hover:-translate-y-0.5 active:translate-y-px active:shadow-none motion-reduce:transform-none motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta disabled:pointer-events-none disabled:opacity-50", variants[variant], sizes[size], className)}
        {...props}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
