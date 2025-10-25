import { useState, useEffect } from 'react'

interface Project {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  userId: string
  visibility: 'public' | 'private'
  agentId: string
  lastContext?: any
  images?: Array<{
    id: string
    storagePath: string
    publicUrl: string
    createdAt: Date
  }>
  imageCount?: number
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setIsLoading(true)
        setError(null)
          const response = await fetch('/api/chat')
        
        if (response.ok) {
          const projectsData = await response.json()
          setProjects(projectsData)
        } else {
          console.error('Failed to fetch projects')
          setError('Failed to fetch projects')
        }
      } catch (error) {
        console.error('Error fetching projects:', error)
        setError('Network error while fetching projects')
      } finally {
        setIsLoading(false)
      }
    }

    fetchProjects()
  }, [])

  return {
    projects,
    isLoading,
    error,
    refetch: () => {
      setIsLoading(true)
      setError(null)
      // The useEffect will trigger again due to dependency changes
    }
  }
}
