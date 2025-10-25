"use client"

import { Card } from "@/components/ui/card"
import { Clock } from "lucide-react"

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
  name: string
  description?: string
  updatedAt: string
  createdAt: string
  canvasImages?: GeneratedImage[]
}

interface ProjectCardProps {
  project: Project
  onClick: (projectId: string) => void
}

export function ProjectCard({ project, onClick }: ProjectCardProps) {
  return (
    <Card
      className="aspect-[4/3] cursor-pointer hover:border-primary/50 transition-colors"
      onClick={() => onClick(project.id)}
    >
      <div className="p-3 h-full flex flex-col">
        <div className="flex-1 bg-muted rounded-md mb-3 flex items-center justify-center overflow-hidden">
          {project.canvasImages && project.canvasImages.length > 0 ? (
            <div className="relative w-full h-full">
              <img
                src={project.canvasImages[0].url}
                alt={project.canvasImages[0].prompt || project.name}
                className="w-full h-full object-cover rounded-md"
              />
              {project.canvasImages.length > 1 && (
                <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
                  +{project.canvasImages.length - 1}
                </div>
              )}
            </div>
          ) : (
            <span className="text-muted-foreground text-xs">No Preview</span>
          )}
        </div>
        <div className="space-y-1">
          <h3 className="font-medium text-sm truncate">{project.name}</h3>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span className="truncate">{new Date(project.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
