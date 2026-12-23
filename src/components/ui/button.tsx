import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-colors duration-200 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover active:bg-primary-hover",
        outline:
          "border-border bg-card text-foreground shadow-sm hover:bg-muted hover:border-border",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary-hover",
        ghost:
          "text-foreground hover:bg-muted",
        destructive:
          "bg-danger text-white shadow-sm hover:bg-danger-hover",
        link: "text-primary underline-offset-4 hover:underline",
        premium:
          "bg-premium text-white shadow-sm hover:bg-premium-hover",
        success:
          "bg-success text-white shadow-sm hover:bg-success-hover",
        glass:
          "bg-card text-foreground border-border shadow-sm hover:bg-muted",
      },
      size: {
        default:
          "h-11 min-h-11 gap-2 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-9 min-h-9 gap-1.5 rounded-lg px-3 text-xs in-data-[slot=button-group]:rounded-xl has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-10 min-h-10 gap-1.5 rounded-xl px-4 text-sm in-data-[slot=button-group]:rounded-xl has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3 [&_svg:not([class*='size-'])]:size-4",
        lg: "h-12 min-h-12 gap-2.5 px-6 sm:px-7 has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5 text-base",
        xl: "h-14 min-h-14 gap-3 px-8 sm:px-10 has-data-[icon=inline-end]:pr-7 has-data-[icon=inline-start]:pl-7 text-lg",
        icon: "size-11 min-h-11 min-w-11",
        "icon-xs":
          "size-9 min-h-9 min-w-9 rounded-lg in-data-[slot=button-group]:rounded-xl [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm":
          "size-10 min-h-10 min-w-10 rounded-xl in-data-[slot=button-group]:rounded-xl [&_svg:not([class*='size-'])]:size-4",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
