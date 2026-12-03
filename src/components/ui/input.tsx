import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-xl border border-giro-separator bg-white px-3.5 py-1 text-[15px] text-giro-fg transition-[color,box-shadow] outline-none selection:bg-giro-accent selection:text-white file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-giro-fg placeholder:text-giro-muted disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-giro-surface-2 disabled:opacity-60",
        "focus-visible:border-giro-accent focus-visible:ring-[3px] focus-visible:ring-giro-accent/25",
        "aria-invalid:border-giro-accent aria-invalid:ring-giro-accent/20",
        className
      )}
      {...props}
    />
  )
}

export { Input }
