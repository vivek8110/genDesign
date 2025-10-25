"use client"

import { Card } from "@/components/ui/card"
import { Heart, Share2, Eye } from "lucide-react"
import { useState } from "react"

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
  height?: 'short' | 'medium' | 'tall' // Variable heights
  category: string
}

interface ProjectItemProps {
  data: ProjectItemData
  onLike?: (id: string) => void
  onShare?: (id: string) => void
  onView?: (id: string) => void
}

export function ProjectItem({ data, onLike, onShare, onView }: ProjectItemProps) {
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(data.likes)

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation()
    const newLiked = !isLiked
    setIsLiked(newLiked)
    setLikeCount(prev => newLiked ? prev + 1 : prev - 1)
    onLike?.(data.id)
  }

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation()
    onShare?.(data.id)
  }

  const handleView = (e: React.MouseEvent) => {
    e.stopPropagation()
    onView?.(data.id)
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M'
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K'
    }
    return num.toString()
  }

  // Dynamic height classes
  const getHeightClass = () => {
    switch (data.height) {
      case 'short': return 'aspect-[4/2.5]'
      case 'tall': return 'aspect-[4/5]'
      default: return 'aspect-[4/3]'
    }
  }

  return (
    <div className="group cursor-pointer">
      <div className="relative overflow-hidden bg-white shadow-sm hover:shadow-2xl ">
        {/* Project Image */}
        <div className={`${getHeightClass()} overflow-hidden relative`}>
          <img
            src={data?.image || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' font-family='Arial, sans-serif' font-size='16' fill='%239ca3af' text-anchor='middle' dy='.3em'%3ENo Image%3C/text%3E%3C/svg%3E"}
            alt={data.title || 'Project'}
            className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-110"
          />
          
          {/* Hover Overlay with User Info and Actions */}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-between p-4">
            {/* Top Section - User Profile */}
            <div className="flex items-center gap-3 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 delay-100">
              <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-white/20">
                <img
                  src={data.userProfile || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23e5e7eb'/%3E%3Ccircle cx='50' cy='35' r='12' fill='%239ca3af'/%3E%3Cpath d='M50 50c-8 0-15 4-18 10h36c-3-6-10-10-18-10z' fill='%239ca3af'/%3E%3C/svg%3E"}
                  alt={data.username}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="text-white font-semibold text-sm">{data.username}</span>
              </div>
            </div>

            {/* Bottom Section - Stats and Actions */}
            <div className="flex items-center justify-between transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 delay-150">
              {/* Like Count */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleLike}
                  className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1.5 hover:bg-white/30 transition-all duration-200"
                >
                  <Heart className={`h-4 w-4 text-white ${isLiked ? 'fill-white' : ''}`} />
                  <span className="text-white text-sm font-medium">{formatNumber(likeCount)}</span>
                </button>
              </div>

              {/* View Action */}
              <button
                onClick={handleView}
                className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-200"
              >
                <Eye className="h-4 w-4 text-white" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
