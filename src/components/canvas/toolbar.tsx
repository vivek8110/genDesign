"use client"

import { Button } from "@/components/ui/button"
import { Plus, Square, Type, Edit3, Circle } from "lucide-react"

type ToolType = "select" | "rectangle" | "ellipse" | "text" | "pen" | null

interface ToolbarProps {
  selectedTool: ToolType
  showShapesDropdown: boolean
  onToolSelect: (tool: ToolType) => void
  onQuickAddClick: () => void
  onShapesDropdownToggle: () => void
}

export function Toolbar({
  selectedTool,
  showShapesDropdown,
  onToolSelect,
  onQuickAddClick,
  onShapesDropdownToggle,
}: ToolbarProps) {
  return (
    <div className="flex items-center gap-2">
      <Button size="sm" className="w-10 h-10 rounded-full bg-primary" onClick={onQuickAddClick}>
        <Plus className="h-4 w-4" />
      </Button>

      <div className="relative">
        <Button
          variant={selectedTool === "rectangle" || selectedTool === "ellipse" ? "default" : "outline"}
          size="sm"
          className="w-10 h-10 bg-card"
          onClick={onShapesDropdownToggle}
        >
          <Square className="h-4 w-4" />
        </Button>

        {showShapesDropdown && (
          <div className="absolute bottom-12 left-0 bg-card border border-border rounded-lg shadow-lg p-2 min-w-[140px]">
            <div className="text-xs font-medium text-muted-foreground mb-2 px-2">Shapes</div>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-between h-8 px-2"
              onClick={() => onToolSelect("rectangle")}
            >
              <div className="flex items-center gap-2">
                <Square className="h-3 w-3" />
                <span className="text-sm">Rectangle</span>
              </div>
              <span className="text-xs text-muted-foreground">R</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-between h-8 px-2"
              onClick={() => onToolSelect("ellipse")}
            >
              <div className="flex items-center gap-2">
                <Circle className="h-3 w-3" />
                <span className="text-sm">Ellipse</span>
              </div>
              <span className="text-xs text-muted-foreground">O</span>
            </Button>
          </div>
        )}
      </div>

      <Button
        variant={selectedTool === "text" ? "default" : "outline"}
        size="sm"
        className="w-10 h-10 bg-card"
        onClick={() => onToolSelect("text")}
      >
        <Type className="h-4 w-4" />
      </Button>
      <Button
        variant={selectedTool === "pen" ? "default" : "outline"}
        size="sm"
        className="w-10 h-10 bg-card"
        onClick={() => onToolSelect("pen")}
      >
        <Edit3 className="h-4 w-4" />
      </Button>
    </div>
  )
}
