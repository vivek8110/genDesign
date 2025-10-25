"use client"

import { BaseCard } from "./BaseCard"
import { ChevronRight } from "lucide-react"
import { useRouter } from "next/navigation"

interface GeneratedImage {
  id: string
  url: string
  prompt: string
  model: string
  style?: string
  createdAt: string
}

interface Project {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  userId: string
  visibility: 'public' | 'private'
  agentId: string
  lastContext?: any
}

interface User {
  id: string
  email: string
  fullName?: string
  avatarUrl?: string
}

interface ProjectsSectionProps {
  user: User | null
  projects: Project[]
  isCreatingProject: boolean
  isLoadingProjects: boolean
  onNewProject: () => void
  onDeleteProject?: (projectId: string) => void
  onSeeAll?: () => void
}

export function ProjectsSection({ 
  user, 
  projects, 
  isCreatingProject, 
  isLoadingProjects, 
  onNewProject, 
  onDeleteProject,
  onSeeAll
}: ProjectsSectionProps) {

  const router = useRouter()
  const handleProjectClick = (projectId: string) => {
    router.push(`/chat/${projectId}`)
  }

  return (
    <div id="projects-section" className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">
          {user ? 'Recent Projects' : 'Welcome to GenDesigns'}
        </h2>
        {user && onSeeAll && (
          <button
            onClick={onSeeAll}
            className="flex cursor-pointer font-medium items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>See All</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {/* New Project Card - only show if user is logged in */}
        

        {/* Loading Shimmer Cards */}
        {isLoadingProjects && user && Array.from({ length: 5 }).map((_, index) => (
          <BaseCard 
            key={`loading-${index}`}
            type="loading"
            data={{ index }}
          />
        ))}

        {/* Existing Projects */}
        {!isLoadingProjects && user && projects.map((project) => (
          <BaseCard
            key={project.id}
            type="project"
            data={project}
            onClick={() => handleProjectClick(project.id)}
            onDelete={onDeleteProject}
          />
        ))}
      </div>
    </div>
  )
}
