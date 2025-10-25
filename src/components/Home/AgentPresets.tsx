"use client"

import { LoadingSpinner } from "@/components/ui/loading-spinner"

interface Preset {
  id: string
  name: string
  description: string
  systemPrompt: string
  instructionPrompt: string
  referenceImageUrl: string
}

interface AgentPresetsProps {
  onAgentSelect?: (preset: Preset) => void
  presets: Preset[]
  isLoading: boolean
}

export function AgentPresets({ onAgentSelect, presets, isLoading }: AgentPresetsProps) {
  
  const handlePresetClick = (preset: Preset) => {
    onAgentSelect?.(preset)
  }

  if (isLoading) {
    return (
      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Choose Your Creative Agent</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 ">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="p-3 h-full flex flex-col border-2 border-muted rounded-lg !h-48">
              <div className="flex-1 bg-muted rounded-md mb-3 flex items-center justify-center overflow-hidden">
                <div className="w-full h-full bg-gradient-to-r from-muted via-muted/50 to-muted animate-pulse rounded-md"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded animate-pulse"></div>
                <div className="h-3 bg-muted rounded animate-pulse w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="mb-8">
      <h2 className="text-2xl font-semibold mb-4">Choose Your Creative Agent</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {presets.map((preset) => (
          <div
            key={preset.id}
            onClick={() => handlePresetClick(preset)}
            className="group cursor-pointer"
          >
            <div className="relative overflow-hidden bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 aspect-[4/3]">
              {/* Preset Image */}
              <div className="w-full h-full overflow-hidden relative">
                <img
                  src={preset.referenceImageUrl || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' font-family='Arial, sans-serif' font-size='16' fill='%239ca3af' text-anchor='middle' dy='.3em'%3ENo Image%3C/text%3E%3C/svg%3E"}
                  alt={preset.name}
                  className="w-full h-full object-cover transition-all duration-300 group-hover:scale-105"
                />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center">
                  <div className="text-center text-white p-3">
                    <p className="text-xs opacity-90 line-clamp-2">
                      {preset.instructionPrompt}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Preset Name - Always Visible */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                <h3 className="font-semibold text-sm text-white">{preset.name}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
