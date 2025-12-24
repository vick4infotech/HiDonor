"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      closeButton
      richColors
      toastOptions={{
        classNames: {
          toast:
            "bg-background text-foreground border border-border shadow-sm rounded-2xl",
          title: "text-sm font-semibold",
          description: "text-sm text-muted-foreground",
        },
      }}
    />
  );
}
