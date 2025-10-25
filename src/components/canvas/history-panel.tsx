"use client"
import { ChevronUp, ChevronDown, Mountain } from "lucide-react"
import type { GeneratedImageData } from "@/lib/storage"

interface HistoryPanelProps {
  expanded: boolean
  images: GeneratedImageData[]
  onToggle: () => void
  onAddToCanvas: (imageId: string) => void
}

export function HistoryPanel({ expanded, images, onToggle, onAddToCanvas }: HistoryPanelProps) {
  return (
    <div className="p-4">
      <div className="flex items-center justify-between cursor-pointer mb-4" onClick={onToggle}>
        <h2 className="text-sm font-medium">History</h2>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </div>

      {expanded && (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {images.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {images.slice(0, 8).map((image) => (
                <div key={image.id} className="aspect-square bg-muted rounded border overflow-hidden">
                  <img
                    src={image.url || "/placeholder.svg"}
                    alt={image.prompt}
                    className="w-full h-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => onAddToCanvas(image.id)}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Mountain className="h-12 w-12 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No history yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
