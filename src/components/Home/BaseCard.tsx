"use client"

import { Card } from "@/components/ui/card"
import { Clock, Plus, Trash2 } from "lucide-react"
import { OrbitalLoader } from "@/components/orbital-loader"
import { getSafeImageUrl, handleImageError } from '@/lib/utils/image-placeholder'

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

type CardType = 'project' | 'new-project' | 'loading'

interface BaseCardProps {
  type: CardType
  data?: Project | { index: number }
  onClick?: () => void
  onDelete?: (projectId: string) => void
  isCreating?: boolean
}

export function BaseCard({ type, data, onClick, onDelete, isCreating = false }: BaseCardProps) {
  const renderContent = () => {
    switch (type) {
      case 'project':
        const project = data as Project & { 
          images?: Array<{ 
            id: string; 
            storagePath: string; 
            publicUrl: string; 
            createdAt: Date; 
          }>; 
          imageCount?: number; 
        }
        
        // Use actual images from database or fallback to sample images
        const projectImages = project.images || []
        const imageCount = project.imageCount || projectImages.length || 0
        
        // Fallback sample images for projects with no images
        const sampleImages = [
          "https://t4.ftcdn.net/jpg/05/61/82/83/360_F_561828375_KCtTuNdpQTjHrMqDrcoCpoLaYhLrZQdI.jpg", // Burger
          "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop", // Club scene
          "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=300&fit=crop", // Portrait
          "https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=300&fit=crop", // Beach scene
        ]
        
        // Use project images if available, otherwise use sample images
        const displayImages = projectImages.length > 0 
          ? projectImages.map(img => img.publicUrl)
          : sampleImages
        
        const renderImageGrid = () => {
          if (imageCount === 0) {
            return (
              <div className="flex items-center justify-center h-full">
                <span className="text-muted-foreground text-xs">No Preview</span>
              </div>
            )
          }
          
          if (imageCount === 1) {
            return (
              <img
                src={getSafeImageUrl(displayImages[0])}
                alt={project.title}
                className="w-full h-full object-cover rounded-md transition-transform duration-300 ease-in-out "
                onError={handleImageError}
              />
            )
          }
          
          if (imageCount === 2) {
            return (
              <div className="grid grid-cols-2 gap-1 h-full ">
                <img src={getSafeImageUrl(displayImages[0])} alt="" className="w-full h-full object-cover rounded-l-md transition-transform duration-300 ease-in-out" onError={handleImageError} />
                <img src={getSafeImageUrl(displayImages[1])} alt="" className="w-full h-full object-cover rounded-r-md transition-transform duration-300 ease-in-out" onError={handleImageError} />
              </div>
            )
          }
          
          if (imageCount === 3) {
            return (
              <div className="grid grid-cols-2 gap-1 h-full ">
                <img src={getSafeImageUrl(displayImages[0])} alt="" className="w-full h-full object-cover rounded-tl-md transition-transform duration-300 ease-in-out" onError={handleImageError} />
                <div className="grid grid-rows-2 gap-1">
                  <img src={getSafeImageUrl(displayImages[1])} alt="" className="w-full h-full object-cover rounded-tr-md transition-transform duration-300 ease-in-out" onError={handleImageError} />
                  <img src={getSafeImageUrl(displayImages[2])} alt="" className="w-full h-full object-cover rounded-br-md transition-transform duration-300 ease-in-out" onError={handleImageError} />
                </div>
              </div>
            )
          }
          
          // 4 or more images - show 2x2 grid
          return (
            <div className="grid grid-cols-2 gap-1 h-full ">
              <img src={getSafeImageUrl(displayImages[0])} alt="" className="w-full h-full object-cover rounded-tl-md transition-transform duration-300 ease-in-out" onError={handleImageError} />
              <img src={getSafeImageUrl(displayImages[1])} alt="" className="w-full h-full object-cover rounded-tr-md transition-transform duration-300 ease-in-out" onError={handleImageError} />
              <img src={getSafeImageUrl(displayImages[2])} alt="" className="w-full h-full object-cover rounded-bl-md transition-transform duration-300 ease-in-out" onError={handleImageError} />
              <img src={getSafeImageUrl(displayImages[3])} alt="" className="w-full h-full object-cover rounded-br-md transition-transform duration-300 ease-in-out" onError={handleImageError} />
            </div>
          )
        }
        
        return (
          <div className="h-full flex flex-col ">
            <div className="flex-1 bg-muted rounded-md mb-3 flex items-center justify-center overflow-hidden group cursor-pointer relative">
              <div>

              <div className="w-full h-full transition-transform duration-300 ease-in-out group-hover:scale-110">
                {renderImageGrid()}
              </div>
              </div>
              {/* Delete button - appears on hover */}
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(project.id)
                  }}
                  className="absolute top-2 right-2 w-8 h-8 bg-black/70 hover:bg-black/90 text-white rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
                  aria-label="Delete project"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="space-y-1 ">
              <h3 className="font-medium text-sm truncate">{project.title}</h3>
              {/* <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span className="truncate">Last refined on {new Date(project.updatedAt).toLocaleDateString()}</span>
              </div> */}
            </div>
          </div>
        )

      
      case 'loading':
        return (
          <div className="p-3 h-full flex flex-col border-2 border-muted">
            <div className="flex-1 bg-muted rounded-md mb-3 flex items-center justify-center overflow-hidden">
              <div className="w-full h-full bg-gradient-to-r from-muted via-muted/50 to-muted animate-pulse rounded-md"></div>
            </div>
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded animate-pulse"></div>
              <div className="h-3 bg-muted rounded animate-pulse w-3/4"></div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  const getCardClassName = () => {
    switch (type) {
      case 'new-project':
        return "cursor-pointer  transition-colors bg-muted/30 shadow-lg"
      case 'loading':
        return "animate-pulse"
      case 'project':
        return "cursor-pointer  transition-colors shadow-lg"
      default:
        return "shadow-lg"
    }
  }

  const isInteractive = type !== 'loading'

  return (
    <Card
      className={`aspect-[4/3] ${getCardClassName()}`}
      onClick={isInteractive ? onClick : undefined}
    >
      {renderContent()}
    </Card>
  )
}
