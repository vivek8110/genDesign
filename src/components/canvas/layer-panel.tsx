"use client"

import { Button } from "@/components/ui/button"
import { Eye, Unlock, Square } from "lucide-react"

interface LayerPanelProps {
  opacity: number
  onOpacityChange: (opacity: number) => void
}

export function LayerPanel({ opacity, onOpacityChange }: LayerPanelProps) {
  return (
    <div className="p-4 flex-1">
      <h2 className="text-sm font-medium mb-4">Layer</h2>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Eye className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Unlock className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Square className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Opacity</span>
            <span className="text-xs text-muted-foreground">{opacity}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={opacity}
            onChange={(e) => onOpacityChange(Number(e.target.value))}
            className="w-full h-1 bg-muted rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-2 p-2 bg-muted/50 rounded">
          <div className="w-2 h-2 bg-primary rounded-full"></div>
          <span className="text-sm">Vector 1</span>
        </div>
      </div>
    </div>
  )
}
