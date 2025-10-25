"use client"

import { Card } from "@/components/ui/card"
import { Plus } from "lucide-react"

interface NewProjectCardProps {
  isCreating: boolean
  onClick: () => void
}

export function NewProjectCard({ isCreating, onClick }: NewProjectCardProps) {
  return (
    <Card 
      className="aspect-[4/3] flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors bg-muted/30"
      onClick={onClick}
    >
      <div className="w-12 h-12 bg-foreground rounded-full flex items-center justify-center mb-3">
        {isCreating ? (
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-background"></div>
        ) : (
          <Plus className="h-6 w-6 text-background" />
        )}
      </div>
      <span className="font-medium text-sm">
        {isCreating ? 'Creating...' : 'New Project'}
      </span>
    </Card>
  )
}
