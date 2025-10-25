"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowUpRight } from "lucide-react"

interface UpscaleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentSize: { width: number; height: number }
  onUpscale: (factor: number, targetSize: { width: number; height: number }) => void
}

export function UpscaleModal({ 
  open, 
  onOpenChange, 
  currentSize,
  onUpscale 
}: UpscaleModalProps) {
  const [selectedFactor, setSelectedFactor] = useState(2)
  const [customWidth, setCustomWidth] = useState(currentSize.width * 2)
  const [customHeight, setCustomHeight] = useState(currentSize.height * 2)

  const upscaleFactors = [
    { factor: 2, label: "2x" },
    { factor: 4, label: "4x" },
    { factor: 8, label: "8x" }
  ]

  const handleFactorSelect = (factor: number) => {
    setSelectedFactor(factor)
    setCustomWidth(currentSize.width * factor)
    setCustomHeight(currentSize.height * factor)
  }

  const handleUpscale = () => {
    onUpscale(selectedFactor, { width: customWidth, height: customHeight })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-96">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowUpRight className="h-5 w-5" />
            Upscale
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="text-sm text-gray-600">
            Select upscale factor
          </div>

          {/* Factor Selection */}
          <div className="flex gap-2">
            {upscaleFactors.map(({ factor, label }) => (
              <Button
                key={factor}
                variant={selectedFactor === factor ? "default" : "outline"}
                size="sm"
                onClick={() => handleFactorSelect(factor)}
                className="flex-1"
              >
                {label}
              </Button>
            ))}
          </div>

          {/* Current Size Display */}
          <div className="text-sm">
            <div className="font-medium mb-2">Current Size:</div>
            <div className="text-gray-600">
              {currentSize.width} × {currentSize.height}
            </div>
          </div>

          {/* Target Size */}
          <div className="space-y-2">
            <div className="font-medium text-sm">Target Size:</div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 flex-1">
                <span className="text-sm w-8">W</span>
                <Input
                  type="number"
                  value={customWidth}
                  onChange={(e) => setCustomWidth(parseInt(e.target.value) || 0)}
                  className="text-center"
                />
              </div>
              <div className="flex items-center gap-2 flex-1">
                <span className="text-sm w-8">H</span>
                <Input
                  type="number"
                  value={customHeight}
                  onChange={(e) => setCustomHeight(parseInt(e.target.value) || 0)}
                  className="text-center"
                />
              </div>
            </div>
          </div>

          {/* Preview Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="text-sm text-blue-700">
              <div className="font-medium mb-1">Preview:</div>
              <div>{customWidth} × {customHeight} ({selectedFactor}x upscale)</div>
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
              onClick={handleUpscale}
              className="flex-1"
            >
              <ArrowUpRight className="h-4 w-4 mr-2" />
              Upscale
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
