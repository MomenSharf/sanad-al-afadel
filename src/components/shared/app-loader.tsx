import { Landmark } from "lucide-react"

import { cn } from "@/lib/utils"

type AppLoaderProps = {
  label?: string
  className?: string
}

export function AppLoader({
  label = "جاري التحميل...",
  className,
}: AppLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center justify-center gap-6", className)}
    >
      <div className="relative size-20">
        {/* track */}
        <span className="border-primary/15 absolute inset-0 rounded-full border-4" />

        {/* outer ring */}
        <span className="border-t-primary absolute inset-0 animate-spin rounded-full border-4 border-transparent motion-reduce:animate-none" />

        {/* inner ring, spins the opposite way, slower */}
        <span className="border-b-primary/50 absolute inset-3 animate-spin rounded-full border-4 border-transparent [animation-direction:reverse] [animation-duration:1.6s] motion-reduce:animate-none" />

        {/* center icon: swap for your real logo */}
        <span className="text-primary absolute inset-0 flex items-center justify-center">
          <Landmark className="size-7 animate-pulse motion-reduce:animate-none" />
        </span>
      </div>

      <div className="space-y-1 text-center">
        <p className="text-lg font-bold">سند الأفاضل</p>
        <p className="text-muted-foreground text-sm">{label}</p>
      </div>

      {/* bouncing dots */}
      <div className="flex items-center gap-1.5" aria-hidden>
        <span className="bg-primary size-2 animate-bounce rounded-full [animation-delay:-0.3s] motion-reduce:animate-none" />
        <span className="bg-primary size-2 animate-bounce rounded-full [animation-delay:-0.15s] motion-reduce:animate-none" />
        <span className="bg-primary size-2 animate-bounce rounded-full motion-reduce:animate-none" />
      </div>

      <span className="sr-only">{label}</span>
    </div>
  )
}