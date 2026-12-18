import { cn } from "@/lib/utils"

export function Label({ className, ...props }) {
  return <label className={cn("mb-2 block text-sm font-medium", className)} {...props} />
}
