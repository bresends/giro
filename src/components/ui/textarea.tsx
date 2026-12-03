import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-xl border border-giro-separator bg-white px-3.5 py-2.5 text-[15px] text-giro-fg transition-[color,box-shadow] outline-none placeholder:text-giro-muted focus-visible:border-giro-accent focus-visible:ring-[3px] focus-visible:ring-giro-accent/25 disabled:cursor-not-allowed disabled:bg-giro-surface-2 disabled:opacity-60 aria-invalid:border-giro-accent aria-invalid:ring-giro-accent/20",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
