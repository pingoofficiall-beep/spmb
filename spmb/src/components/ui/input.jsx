import { cn } from "@/lib/utils"

export const inputCls =
  "flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none transition-all duration-200 hover:border-foreground/40 focus-visible:border-foreground/60 focus-visible:ring-2 focus-visible:ring-ring"

export function Input({ className, ...props }) {
  return <input className={cn(inputCls, className)} {...props} />
}
