import { cn } from "@/lib/utils"

export function Card({ className, ...props }) {
  return <div className={cn("reveal rounded-lg border border-border bg-card/80 p-6 text-card-foreground backdrop-blur-sm transition-colors duration-300 hover:border-white/20", className)} {...props} />
}
