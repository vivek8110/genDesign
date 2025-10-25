import { useState, useEffect } from 'react'

interface Preset {
  id: string
  name: string
  description: string
  systemPrompt: string
  instructionPrompt: string
  referenceImageUrl: string
  agentId: string
}

export function usePresets() {
  const [presets, setPresets] = useState<Preset[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPresets = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const response = await fetch('/api/presets')
        
        if (response.ok) {
          const presetsData = await response.json()
          setPresets(presetsData)
        } else {
          console.error('Failed to fetch presets')
        }
      } catch (error) {
        console.error('Error fetching presets:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchPresets()
  }, [])

  return {
    presets,
    isLoading,
    error,
    refetch: () => {
      setIsLoading(true)
      setError(null)
      // The useEffect will trigger again due to dependency changes
    }
  }
}
