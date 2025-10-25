"use client"

import { Card } from "@/components/ui/card"

interface LoadingCardProps {
  index: number
}

export function LoadingCard({ index }: LoadingCardProps) {
  return (
    <Card key={`shimmer-${index}`} className="aspect-[4/3] animate-pulse">
      <div className="p-3 h-full flex flex-col">
        <div className="flex-1 bg-muted rounded-md mb-3"></div>
        <div className="space-y-2">
          <div className="h-4 bg-muted rounded"></div>
          <div className="h-3 bg-muted rounded w-3/4"></div>
        </div>
      </div>
    </Card>
  )
}
