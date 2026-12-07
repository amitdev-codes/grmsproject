import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type = "text", maxLength, ...props }: React.ComponentProps<"input">) {
  const hasTextLength = ["text", "email", "tel", "url", "search", "password"].includes(type)
  const effectiveMaxLength = hasTextLength
    ? Math.min(maxLength ?? 50, 50)
    : undefined

  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:inline-flex file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
        className
      )}
      maxLength={effectiveMaxLength}
      {...props}
    />
  )
}

export { Input }
