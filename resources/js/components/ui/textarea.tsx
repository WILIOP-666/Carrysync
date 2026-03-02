import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-16 w-full rounded-md border border-crm-stroke-hard bg-crm-grey-light-input px-3 py-2 text-xs shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-crm-primary-normal focus-visible:ring-crm-primary-normal/20 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-xs aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
