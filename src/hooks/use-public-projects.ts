import { callApi } from '@/lib/callApi'
import { useState, useEffect, useCallback, useRef } from 'react'

interface GeneratedImageData {
  id: string
  storagePath: string
  createdAt: string
  publicUrl: string
}

interface PublicProject {
  id: string
  title: string
  createdAt: string
  userId: string
  agentId: string
  visibility: 'public'
  userEmail: string
  userFullName: string | null
  userAvatarUrl: string | null
  images: GeneratedImageData[]
}

export function usePublicProjects() {
  const [projects, setProjects] = useState<PublicProject[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const hasFetchedRef = useRef(false)

  const fetchProjects = useCallback(async (offset = 0, limit = 20) => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await callApi<PublicProject[]>(`api/chat/public?limit=${limit}&offset=${offset}`, {
        method: 'GET',
      })
      console.log("🚀 ~ usePublicProjects ~ response:", response)

      if (response.status === 200 && response.data) {
        const newProjects = response.data
        console.log("🚀 ~ usePublicProjects ~ newProjects:", newProjects)
        if (offset === 0) {
          setProjects(newProjects)
        } else {
          setProjects(prev => [...prev, ...newProjects])
        }
        setHasMore(newProjects.length === limit)
      } else {
        console.error('Failed to fetch public projects')
        setError(response.error || 'Failed to fetch public projects')
      }
    } catch (error) {
      console.error('Error fetching public projects:', error)
      setError('Network error while fetching public projects')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const loadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      fetchProjects(projects.length)
    }
  }, [isLoading, hasMore, projects.length, fetchProjects])

  useEffect(() => {
    if (!hasFetchedRef.current) {
      hasFetchedRef.current = true
      fetchProjects()
    }
  }, [fetchProjects])

  return {
    projects,
    isLoading,
    error,
    hasMore,
    loadMore,
    refetch: () => fetchProjects()
  }
}
