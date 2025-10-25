"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Sliders, RotateCcw } from "lucide-react"

interface AdjustmentsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  adjustments: {
    saturation: number
    tint: number
    shadow: number
    highlight: number
    exposure: number
    contrast: number
    temperature: number
  }
  onAdjustmentsChange: (adjustments: any) => void
}

export function AdjustmentsModal({ 
  open, 
  onOpenChange, 
  adjustments, 
  onAdjustmentsChange 
}: AdjustmentsModalProps) {
  const [localAdjustments, setLocalAdjustments] = useState(adjustments)

  const handleAdjustmentChange = (key: string, value: number) => {
    const updated = { ...localAdjustments, [key]: value }
    setLocalAdjustments(updated)
    onAdjustmentsChange(updated)
  }

  const handleReset = () => {
    const resetAdjustments = {
      saturation: 0,
      tint: 0,
      shadow: 0,
      highlight: 0,
      exposure: 0,
      contrast: 0,
      temperature: 0
    }
    setLocalAdjustments(resetAdjustments)
    onAdjustmentsChange(resetAdjustments)
  }

  const adjustmentControls = [
    { key: 'saturation', label: 'Saturation', min: -100, max: 100 },
    { key: 'tint', label: 'Tint', min: -100, max: 100 },
    { key: 'shadow', label: 'Shadow', min: -100, max: 100 },
    { key: 'highlight', label: 'Highlight', min: -100, max: 100 },
    { key: 'exposure', label: 'Exposure', min: -100, max: 100 },
    { key: 'contrast', label: 'Contrast', min: -100, max: 100 },
    { key: 'temperature', label: 'Temperature', min: -100, max: 100 }
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-80">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Sliders className="h-5 w-5" />
              Adjustments
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="h-8 w-8 p-0"
              title="Reset all adjustments"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-4 max-h-96 overflow-y-auto">
          {adjustmentControls.map(({ key, label, min, max }) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">{label}</label>
                <Input
                  type="number"
                  value={localAdjustments[key as keyof typeof localAdjustments]}
                  onChange={(e) => handleAdjustmentChange(key, parseInt(e.target.value) || 0)}
                  className="w-16 h-6 text-xs text-right"
                  min={min}
                  max={max}
                />
              </div>
              <Slider
                value={[localAdjustments[key as keyof typeof localAdjustments]]}
                onValueChange={(value) => handleAdjustmentChange(key, value[0])}
                max={max}
                min={min}
                step={1}
                className="w-full"
              />
            </div>
          ))}
        </div>

        <div className="flex gap-2 pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1"
          >
            Close
          </Button>
          <Button
            onClick={handleReset}
            variant="secondary"
            className="flex-1"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
