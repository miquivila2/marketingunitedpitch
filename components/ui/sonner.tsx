"use client";

import { CircleCheck, CircleAlert, Info, Loader2, TriangleAlert } from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * shadcn's Toaster without next-themes: colors come from Marketing United tokens, which already follow `data-theme`.
 * Use for confirmations that offer "Deshacer" (undo) instead of asking first.
 */
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-center"
      className="toaster group"
      icons={{
        success: <CircleCheck className="size-4 text-success" strokeWidth={1.75} />,
        info: <Info className="size-4 text-brand" strokeWidth={1.75} />,
        warning: <TriangleAlert className="size-4 text-warning" strokeWidth={1.75} />,
        error: <CircleAlert className="size-4 text-danger" strokeWidth={1.75} />,
        loading: <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />,
      }}
      style={
        {
          "--normal-bg": "var(--color-surface-raised)",
          "--normal-text": "var(--color-ink)",
          "--normal-border": "var(--color-line)",
          "--border-radius": "14px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "!font-sans !text-label !shadow-md",
          description: "!text-ink-muted !text-caption",
          actionButton: "!bg-transparent !text-brand !font-medium !text-label",
        },
      }}
      {...props}
    />
  );
}

export { toast } from "sonner";
