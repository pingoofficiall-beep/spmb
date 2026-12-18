import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const variants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-semibold transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-[0_8px_30px_-6px_rgba(255,255,255,0.5)]",
        outline: "border border-input bg-transparent hover:-translate-y-0.5 hover:border-foreground/60 hover:bg-secondary",
        ghost: "hover:bg-secondary",
      },
      size: { default: "h-11 px-6", sm: "h-9 px-4", lg: "h-12 px-8" },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

export function Button({ className, variant, size, ...props }) {
  return <button className={cn(variants({ variant, size }), className)} {...props} />
}
export { variants as buttonVariants }
