import { cn } from "@/lib/utils"

interface LoadingSpinnerProps {
  message?: string
  className?: string
  fullScreen?: boolean
}

export function LoadingSpinner({ 
  message = "Loading...", 
  className,
  fullScreen = false 
}: LoadingSpinnerProps) {
  const spinner = (
    <div className={cn("text-center", className)}>
      <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent mx-auto mb-4"></div>
      {message && (
        <p className="text-muted-foreground">{message}</p>
      )}
    </div>
  )

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        {spinner}
      </div>
    )
  }

  return spinner
}
