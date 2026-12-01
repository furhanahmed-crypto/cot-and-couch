"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

/** Distance from the top of the screen: clears the sticky 4rem shop header. */
const TOP_OFFSET = "5rem"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="top-center"
      offset={{ top: TOP_OFFSET }}
      mobileOffset={{ top: TOP_OFFSET }}
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "cn-toast surface-overlay relative flex w-full items-center gap-3 rounded-2xl p-3.5 pr-4 font-sans text-sm text-popover-foreground shadow-xl shadow-foreground/10 backdrop-blur",
          content: "flex min-w-0 flex-1 flex-col gap-0.5",
          title: "font-medium leading-snug",
          description: "text-[0.8125rem] leading-snug text-muted-foreground",
          actionButton:
            "btn-elevated btn-primary inline-flex h-8 shrink-0 items-center rounded-full px-3.5 text-xs font-medium",
          cancelButton:
            "btn-elevated btn-outline inline-flex h-8 shrink-0 items-center rounded-full px-3.5 text-xs font-medium",
          closeButton:
            "!border-border !bg-card !text-foreground hover:!bg-secondary",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
