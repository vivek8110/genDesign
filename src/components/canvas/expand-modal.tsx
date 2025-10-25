"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Expand } from "lucide-react"

interface ExpandModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentSize: { width: number; height: number }
  onExpand: (targetSize: { width: number; height: number }, description?: string) => void
}

export function ExpandModal({ 
  open, 
  onOpenChange, 
  currentSize,
  onExpand 
}: ExpandModalProps) {
  const [selectedPreset, setSelectedPreset] = useState("Custom")
  const [targetWidth, setTargetWidth] = useState(1920)
  const [targetHeight, setTargetHeight] = useState(1920)
  const [description, setDescription] = useState("")

  const presets = [
    { name: "Custom", width: 1920, height: 1920 },
    { name: "1920 × 1080", width: 1920, height: 1080 },
    { name: "1080 × 1920", width: 1080, height: 1920 },
    { name: "Square", width: 1920, height: 1920 }
  ]

  const handlePresetSelect = (preset: any) => {
    setSelectedPreset(preset.name)
    setTargetWidth(preset.width)
    setTargetHeight(preset.height)
  }

  const handleExpand = () => {
    onExpand({ width: targetWidth, height: targetHeight }, description)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Expand className="h-5 w-5" />
            Expand
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="text-sm text-gray-600">
            Select the area to expand.
          </div>

          {/* Preset Selection */}
          <div className="space-y-2">
            <div className="font-medium text-sm">Preset Sizes:</div>
            <div className="grid grid-cols-2 gap-2">
              {presets.map((preset) => (
                <Button
                  key={preset.name}
                  variant={selectedPreset === preset.name ? "default" : "outline"}
                  size="sm"
                  onClick={() => handlePresetSelect(preset)}
                  className="justify-start"
                >
                  {preset.name}
                </Button>
              ))}
            </div>
          </div>

          {/* Custom Size */}
          <div className="space-y-2">
            <div className="font-medium text-sm">Custom Size:</div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 flex-1">
                <span className="text-sm w-8">W</span>
                <Input
                  type="number"
                  value={targetWidth}
                  onChange={(e) => {
                    setTargetWidth(parseInt(e.target.value) || 0)
                    setSelectedPreset("Custom")
                  }}
                  className="text-center"
                />
              </div>
              <div className="flex items-center gap-2 flex-1">
                <span className="text-sm w-8">H</span>
                <Input
                  type="number"
                  value={targetHeight}
                  onChange={(e) => {
                    setTargetHeight(parseInt(e.target.value) || 0)
                    setSelectedPreset("Custom")
                  }}
                  className="text-center"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <div className="font-medium text-sm">Describe the expanded area... (optional)</div>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Add more sky and clouds above, extend the landscape on both sides"
              className="min-h-[80px] resize-none"
            />
          </div>

          {/* Preview Info */}
          <div className="bg-gray-50 border rounded-lg p-3">
            <div className="text-sm">
              <div className="font-medium mb-1">Current Size:</div>
              <div className="text-gray-600 mb-2">
                {currentSize.width} × {currentSize.height}
              </div>
              <div className="font-medium mb-1">Target Size:</div>
              <div className="text-gray-600">
                {targetWidth} × {targetHeight}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleExpand}
              className="flex-1"
            >
              <Expand className="h-4 w-4 mr-2" />
              Expand
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
