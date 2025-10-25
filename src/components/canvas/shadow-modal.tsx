"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Plus, RotateCcw, Eye, EyeOff } from "lucide-react"

interface ShadowModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  shadowSettings: {
    enabled: boolean
    offsetX: number
    offsetY: number
    blur: number
    color: string
    opacity: number
  }
  onShadowChange: (settings: any) => void
}

export function ShadowModal({ 
  open, 
  onOpenChange, 
  shadowSettings, 
  onShadowChange 
}: ShadowModalProps) {
  const [localSettings, setLocalSettings] = useState(shadowSettings)

  const handleSettingChange = (key: string, value: any) => {
    const updated = { ...localSettings, [key]: value }
    setLocalSettings(updated)
    onShadowChange(updated)
  }

  const handleReset = () => {
    const resetSettings = {
      enabled: false,
      offsetX: 20,
      offsetY: 20,
      blur: 4,
      color: "#000000",
      opacity: 25
    }
    setLocalSettings(resetSettings)
    onShadowChange(resetSettings)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-80 p-0">
        <DialogHeader className="p-4 pb-2">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold">Shadow</DialogTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSettingChange('enabled', !localSettings.enabled)}
                className="h-6 w-6 p-0"
              >
                {localSettings.enabled ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-6 w-6 p-0"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onOpenChange(false)}
                className="h-6 w-6 p-0"
              >
                <Plus className="h-4 w-4 rotate-45" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="p-4 space-y-4">
          {/* Shadow Toggle */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={localSettings.enabled}
              onChange={(e) => handleSettingChange('enabled', e.target.checked)}
              className="rounded"
            />
            <span className="text-sm font-medium">Shadow</span>
          </div>

          {/* Offset X */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm">OffsetX</label>
              <Input
                type="number"
                value={localSettings.offsetX}
                onChange={(e) => handleSettingChange('offsetX', parseInt(e.target.value))}
                className="w-16 h-6 text-xs text-right"
              />
            </div>
            <Slider
              value={[localSettings.offsetX]}
              onValueChange={(value) => handleSettingChange('offsetX', value[0])}
              max={100}
              min={-100}
              step={1}
              className="w-full"
            />
          </div>

          {/* Offset Y */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm">OffsetY</label>
              <Input
                type="number"
                value={localSettings.offsetY}
                onChange={(e) => handleSettingChange('offsetY', parseInt(e.target.value))}
                className="w-16 h-6 text-xs text-right"
              />
            </div>
            <Slider
              value={[localSettings.offsetY]}
              onValueChange={(value) => handleSettingChange('offsetY', value[0])}
              max={100}
              min={-100}
              step={1}
              className="w-full"
            />
          </div>

          {/* Blur */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm">Blur</label>
              <Input
                type="number"
                value={localSettings.blur}
                onChange={(e) => handleSettingChange('blur', parseInt(e.target.value))}
                className="w-16 h-6 text-xs text-right"
              />
            </div>
            <Slider
              value={[localSettings.blur]}
              onValueChange={(value) => handleSettingChange('blur', value[0])}
              max={50}
              min={0}
              step={1}
              className="w-full"
            />
          </div>

          {/* Color */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm">Color</label>
              <div className="flex items-center gap-2">
                <div 
                  className="w-6 h-6 rounded border cursor-pointer"
                  style={{ backgroundColor: localSettings.color }}
                  onClick={() => {
                    const input = document.createElement('input')
                    input.type = 'color'
                    input.value = localSettings.color
                    input.onchange = (e) => handleSettingChange('color', (e.target as HTMLInputElement).value)
                    input.click()
                  }}
                />
                <Input
                  type="text"
                  value={localSettings.color}
                  onChange={(e) => handleSettingChange('color', e.target.value)}
                  className="w-20 h-6 text-xs"
                  placeholder="#000000"
                />
              </div>
            </div>
          </div>

          {/* Opacity */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm">Opacity</label>
              <div className="flex items-center gap-1">
                <Input
                  type="number"
                  value={localSettings.opacity}
                  onChange={(e) => handleSettingChange('opacity', parseInt(e.target.value))}
                  className="w-12 h-6 text-xs text-right"
                />
                <span className="text-xs">%</span>
              </div>
            </div>
            <Slider
              value={[localSettings.opacity]}
              onValueChange={(value) => handleSettingChange('opacity', value[0])}
              max={100}
              min={0}
              step={1}
              className="w-full"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
