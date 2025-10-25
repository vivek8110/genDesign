"use client"

import { ProjectItem } from "./ProjectItem"
import { useEffect, useState, useCallback, useRef } from "react"
import { usePublicProjects } from "@/hooks/use-public-projects"

interface ProjectItemData {
  id: string
  image: string
  title?: string
  username: string
  userProfile: string
  likes: number
  shares: number
  views: number
  icon: string
  height?: 'short' | 'medium' | 'tall'
  category: string
}

interface ProjectFeedProps {
  initialData?: ProjectItemData[]
  onLoadMore?: () => Promise<ProjectItemData[]>
  onLike?: (id: string) => void
  onShare?: (id: string) => void
  onView?: (id: string) => void
  activeCategory?: string
}


export function ProjectFeed({ 
  initialData, 
  onLoadMore, 
  onLike, 
  onShare, 
  onView,
  activeCategory = "All"
}: ProjectFeedProps) {
  // Fetch public projects from database with generated images
  const { projects: publicProjects, isLoading, hasMore, loadMore } = usePublicProjects()
  console.log("🚀 ~ ProjectFeed ~ publicProjects:", publicProjects)
  const [allProjects, setAllProjects] = useState<ProjectItemData[]>(initialData || [])
  console.log("🚀 ~ ProjectFeed ~ allProjects:", allProjects)
  const [loading, setLoading] = useState(false)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const loadingRef = useRef<HTMLDivElement | null>(null)

  // Convert public projects to ProjectItemData format
  // Memoize to prevent random regeneration
  const convertToProjectItemData = useCallback((project: any): ProjectItemData => {
    const heights: ('short' | 'medium' | 'tall')[] = ['short', 'medium', 'tall']
    const sampleIcons = ["🎨", "✨", "🔥", "💎", "🌟", "🚀", "⚡", "🎯", "💫", "🎪", "🎭", "🎨", "🌈", "💝", "🎊", "🎉"]
    const categories = ["Branding", "Posters & Ads", "Illustration", "UI Layout", "Character Design", "Videos & Storyboards", "Product Design", "Architectural Design"]

    // Use the first generated image if available, otherwise use fallback
    const primaryImage = project.images && project.images.length > 0   ? project.images[0].publicUrl  : ""

    // Generate username from user data or fallback
    const username = project.userFullName
      ? project.userFullName.split(' ')[0]
      : project.userEmail?.split('@')[0] || `User${project.userId.slice(-4)}`

    // Use user avatar or generate one
    const userProfile = project.userAvatarUrl

    // Use project ID as seed for consistent random values
    const seed = parseInt(project.id.split('').map((c: string) => c.charCodeAt(0)).join('').slice(0, 9))
    const seededRandom = (min: number, max: number) => {
      const x = Math.sin(seed) * 10000
      return Math.floor((x - Math.floor(x)) * (max - min) + min)
    }

    return {
      id: project.id,
      image: primaryImage,
      title: project.title || 'Untitled Project',
      username,
      userProfile,
      likes: seededRandom(1000, 50000), // Consistent random based on project ID
      shares: seededRandom(100, 5000),
      views: seededRandom(10000, 500000),
      icon: sampleIcons[seededRandom(0, sampleIcons.length)],
      height: heights[seededRandom(0, heights.length)],
      category: categories[seededRandom(0, categories.length)]
    }
  }, [])

  // Track processed project IDs to avoid re-conversion
  const processedIdsRef = useRef<Set<string>>(new Set())

  // Update allProjects when publicProjects change
  useEffect(() => {
    if (publicProjects.length > 0) {
      // Only convert new projects that haven't been processed yet
      const newProjects = publicProjects.filter(p => !processedIdsRef.current.has(p.id))

      if (newProjects.length > 0) {
        const convertedNewProjects = newProjects.map(convertToProjectItemData)
        newProjects.forEach(p => processedIdsRef.current.add(p.id))

        setAllProjects(prev => {
          // Remove duplicates and add new projects
          const existingIds = new Set(prev.map(p => p.id))
          const uniqueNewProjects = convertedNewProjects.filter(p => !existingIds.has(p.id))
          return [...prev, ...uniqueNewProjects]
        })
      }
    }
  }, [publicProjects, convertToProjectItemData])

  // Filter projects based on active category
  const filteredProjects = activeCategory === "All" 
    ? allProjects 
    : allProjects.filter(project => project.category === activeCategory)
  console.log("🚀 ~ ProjectFeed ~ filteredProjects:", filteredProjects)

  // const loadMoreProjects = useCallback(async () => {
  //   if (loading || !hasMore) return

  //   setLoading(true)
  //   try {
  //     loadMore()
  //   } catch (error) {
  //     console.error('Error loading more projects:', error)
  //   } finally {
  //     setLoading(false)
  //   }
  // }, [loading, hasMore, loadMore])

  // useEffect(() => {
  //   if (observerRef.current) {
  //     observerRef.current.disconnect()
  //   }

  //   observerRef.current = new IntersectionObserver(
  //     (entries) => {
  //       if (entries[0].isIntersecting && hasMore && !loading) {
  //         loadMoreProjects()
  //       }
  //     },
  //     { threshold: 0.1 }
  //   )

  //   if (loadingRef.current) {
  //     observerRef.current.observe(loadingRef.current)
  //   }

  //   return () => {
  //     if (observerRef.current) {
  //       observerRef.current.disconnect()
  //     }
  //   }
  // }, [loadMoreProjects, hasMore, loading])

  return (
    <div className="w-full">
      <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 2xl:columns-5 gap-1 space-y-6">
        {filteredProjects.map((project) => (
          <div key={project.id} className="break-inside-avoid mb-1">
            <ProjectItem
              data={project}
              onLike={onLike}
              onShare={onShare}
              onView={onView}
            />
          </div>
        ))}
      </div>

      {/* Loading indicator */}
      <div ref={loadingRef} className="flex justify-center py-8">
        {(loading || isLoading) && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <div className="w-4 h-4 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin"></div>
            <span>Loading more projects...</span>
          </div>
        )}
        {!hasMore && allProjects.length > 0 && (
          <div className="text-muted-foreground text-center py-4">
            <p>You've reached the end of the feed</p>
          </div>
        )}
      </div>
    </div>
  )
}
