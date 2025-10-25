"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { 
  CircleSlash, 
  Square, 
  Focus, 
  Sliders, 
  ArrowUpRight,
  Expand,
  X,
  Eraser,
  Scissors
} from "lucide-react"

interface ImageEditToolbarProps {
  selectedImageId: string | null
  position: { x: number; y: number }
  onOpacityClick: () => void
  onShadowClick: () => void
  onBlurClick: () => void
  onAdjustmentsClick: () => void
  onUpscaleClick: () => void
  onExpandClick: () => void
  onRemoveObjectClick: () => void
  onRemoveBackgroundClick: () => void
  onClose: () => void
}

export function ImageEditToolbar({
  selectedImageId,
  position,
  onOpacityClick,
  onShadowClick,
  onBlurClick,
  onAdjustmentsClick,
  onUpscaleClick,
  onExpandClick,
  onRemoveObjectClick,
  onRemoveBackgroundClick,
  onClose
}: ImageEditToolbarProps) {
  if (!selectedImageId) return null

  return (
    <div 
      className="absolute z-50 bg-white rounded-lg shadow-lg border border-gray-200 p-2"
      style={{
        left: '50%',
        top: '2%', // Position above the selected image
        transform: 'translateX(-50%)'
      }}
    >
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-1"
          onClick={onOpacityClick}
          title="Opacity"
        >
          <CircleSlash className="h-4 w-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-1"
          onClick={onShadowClick}
          title="Shadow"
        >
          <Square className="h-4 w-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-1"
          onClick={onBlurClick}
          title="Layer Blur"
        >
          <Focus className="h-4 w-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-1"
          onClick={onAdjustmentsClick}
          title="Adjustments"
        >
          <Sliders className="h-4 w-4" />
        </Button>
        
        <Separator orientation="vertical" className="h-6 mx-1" />
        
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-1"
          onClick={onUpscaleClick}
          title="Upscale to HD"
        >
          <ArrowUpRight className="h-4 w-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-1"
          onClick={onExpandClick}
          title="Expand"
        >
          <Expand className="h-4 w-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-1"
          onClick={onRemoveObjectClick}
          title="Remove Object"
        >
          <Eraser className="h-4 w-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-1"
          onClick={onRemoveBackgroundClick}
          title="Remove Background"
        >
          <Scissors className="h-4 w-4" />
        </Button>
        
        <Separator orientation="vertical" className="h-6 mx-1" />
        
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-1 text-gray-500 hover:text-gray-700"
          onClick={onClose}
          title="Close"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
