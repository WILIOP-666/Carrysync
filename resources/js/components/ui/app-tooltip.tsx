import * as React from "react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type TooltipSide = "top" | "right" | "bottom" | "left"
type TooltipAlign = "start" | "center" | "end"

interface AppTooltipProps {
  /** The tooltip message to display */
  message: string
  /** The element that triggers the tooltip on hover */
  children: React.ReactNode
  /** Which side of the trigger the tooltip appears on */
  side?: TooltipSide
  /** Alignment of the tooltip relative to the trigger */
  align?: TooltipAlign
  /** Delay in milliseconds before showing the tooltip */
  delayDuration?: number
  /** Show or hide the arrow pointer */
  showArrow?: boolean
  /** Additional classes for the tooltip content */
  className?: string
  /** Disable tooltip entirely */
  disabled?: boolean
}

/**
 * AppTooltip — A reusable tooltip wrapper.
 *
 * Usage:
 * ```tsx
 * <AppTooltip message="This is a tooltip">
 *   <Button>Hover me</Button>
 * </AppTooltip>
 * ```
 */
export function AppTooltip({
  message,
  children,
  side = "top",
  align = "center",
  delayDuration = 200,
  showArrow = true,
  className,
  disabled = false,
}: AppTooltipProps) {
  if (disabled) return <>{children}</>

  return (
    <Tooltip delayDuration={delayDuration}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side={side}
        align={align}
        showArrow={showArrow}
        className={cn(
          "bg-crm-grey-h2  text-white text-xs px-3 py-2 rounded-lg shadow-lg max-w-xs",
          className
        )}
      >
        {message}
      </TooltipContent>
    </Tooltip>
  )
}
