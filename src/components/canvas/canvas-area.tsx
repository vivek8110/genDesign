"use client"

import { useRef } from "react"
import type React from "react"
import { DrawingElement } from "./drawing-element"

import type { GeneratedImageData } from "@/lib/storage"

interface DrawnElement {
  id: string
  type: "rectangle" | "ellipse" | "pen" | "text"
  x: number
  y: number
  width?: number
  height?: number
  radius?: number
  path?: string
  text?: string
  color: string
}



interface ResizeHandle {
  x: number
  y: number
  cursor: string
  position: string
}

interface CanvasAreaProps {
  canvasScale: number
  canvasPosition: { x: number; y: number }
  isDragging: boolean
  selectedTool: string | null
  drawnElements: DrawnElement[]
  selectedElement: string | null
  canvasImages: GeneratedImageData[]
  canvasVideos: any[] // Added for videos
  selectedImageId: string | null
  selectedVideoId: string | null // Added for videos
  isDrawing: boolean
  currentPath: string
  onMouseDown: (e: React.MouseEvent) => void
  onMouseMove: (e: React.MouseEvent) => void
  onMouseUp: (e: React.MouseEvent) => void
  onWheel: (e: React.WheelEvent) => void
  onElementClick: (id: string, e: React.MouseEvent) => void
  onImageClick: (id: string, e: React.MouseEvent) => void
  onVideoClick: (id: string, e: React.MouseEvent) => void // Added for videos
  onResizeMouseDown: (e: React.MouseEvent, id: string, position: string) => void
  getResizeHandles: (element: DrawnElement) => ResizeHandle[]
  onCanvasClick: (e: React.MouseEvent) => void
}

export function CanvasArea({
  canvasScale,
  canvasPosition,
  isDragging,
  selectedTool,
  drawnElements,
  selectedElement,
  canvasImages,
  canvasVideos,
  selectedImageId,
  selectedVideoId,
  isDrawing,
  currentPath,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onWheel,
  onElementClick,
  onImageClick,
  onVideoClick,
  onResizeMouseDown,
  getResizeHandles,
  onCanvasClick,
}: CanvasAreaProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  return (
    <div
      className="flex-1 bg-muted/20 relative overflow-hidden cursor-grab h-full touch-none overscroll-contain select-none"
      ref={canvasRef}
      data-canvas-area
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onWheel={onWheel}
      onClick={onCanvasClick}
      style={{
        cursor: isDragging
          ? "grabbing"
          : selectedTool && selectedTool !== "select"
            ? "crosshair"
            : "grab",
      }}
    >
      {/* Canvas Content */}
      <div
        className="flex items-center justify-center h-full transition-transform"
        style={{
          transform: `translate(${canvasPosition.x}px, ${canvasPosition.y}px) scale(${canvasScale / 100})`,
        }}
      >
        <div className="relative">
          {/* Canvas Background */}
          <div 
            className="bg-card border-2 border-dashed border-border rounded-lg flex items-center justify-center"
            style={{
              // width: canvasImages.length > 0 
              //   ? `${Math.max(400, Math.max(...canvasImages.map(img => (img.x || 0) + (img.width || 200))) + 100)}px`
              //   : '400px',
              height: (canvasImages.length > 0 || canvasVideos.length > 0)
                ? `${Math.max(300, Math.max(
                    ...canvasImages.map(img => (img.y || 0) + (img.height || 200)),
                    ...canvasVideos.map(video => (video.y || 0) + (video.height || 200))
                  ) + 100)}px`
                : '300px',
              minWidth: '400px',
              minHeight: '300px'
            }}
          >
            {canvasImages.length === 0 && canvasVideos.length === 0 && drawnElements.length === 0 ? (
              <span className="text-muted-foreground">Canvas Area</span>
            ) : null}

          </div>

          <svg
            ref={svgRef}
            className="absolute top-0 left-0 pointer-events-none"
            style={{ 
              overflow: "visible",
              // width: canvasImages.length > 0 
              //   ? `${Math.max(400, Math.max(...canvasImages.map(img => (img.x || 0) + (img.width || 200))) + 100)}px`
              //   : '400px',
              height: (canvasImages.length > 0 || canvasVideos.length > 0)
                ? `${Math.max(300, Math.max(
                    ...canvasImages.map(img => (img.y || 0) + (img.height || 200)),
                    ...canvasVideos.map(video => (video.y || 0) + (video.height || 200))
                  ) + 100)}px`
                : '300px'
            }}
          >
            {drawnElements.map((element) => {
              const isSelected = selectedElement === element.id
              const resizeHandles = isSelected ? getResizeHandles(element) : []

              return (
                <DrawingElement
                  key={element.id}
                  element={element}
                  isSelected={isSelected}
                  resizeHandles={resizeHandles}
                  onElementClick={onElementClick}
                  onResizeMouseDown={onResizeMouseDown}
                />
              )
            })}

            {/* Current drawing preview */}
            {isDrawing && selectedTool === "pen" && currentPath && (
              <path
                d={currentPath}
                fill="none"
                stroke="#ef4444"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>

          {canvasImages.map((image, index) => {
            const isSelected = selectedImageId === image.id
            const imageWidth = image.width || 200
            const imageHeight = image.height || 200
            const imageX = image.x || (index % 3) * 220 + 50
            const imageY = image.y || Math.floor(index / 3) * 220 + 50
            
            console.log('🎨 Rendering canvas image:', { id: image.id, x: imageX, y: imageY, index })
            
            return (
              <div
                key={image.id}
                className={`absolute rounded-lg overflow-hidden cursor-pointer transition-all ${
                  isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : 'hover:shadow-lg'
                }`}
                style={{ 
                  left: imageX,
                  top: imageY,
                  width: imageWidth,
                  height: imageHeight,
                  zIndex: isSelected ? 100 : index + 1 
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  onImageClick(image.id, e)
                }}
              >
                <img 
                  src={image.url || "/placeholder.svg"} 
                  alt={image.prompt} 
                  className="w-full h-full object-cover"
                  style={{
                    opacity: 1,
                    filter: `
                      blur(${image.blur || 0}px)
                      saturate(${100 + (image.adjustments?.saturation || 0)}%)
                      contrast(${100 + (image.adjustments?.contrast || 0)}%)
                      brightness(${100 + (image.adjustments?.exposure || 0)}%)
                    `,
                    boxShadow: image.shadow?.enabled ? 
                      `${image.shadow.offsetX}px ${image.shadow.offsetY}px ${image.shadow.blur}px ${image.shadow.color}` : 
                      'none'
                  }}
                />
                {isSelected && (
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-1 right-1 bg-blue-500 text-white text-xs px-1 rounded">
                      Selected
                    </div>
                  </div>
                )}
              </div>
            )
          })}

          {canvasVideos.map((video, index) => {
            const isSelected = selectedVideoId === video.id
            const videoWidth = video.width || 200
            const videoHeight = video.height || 200
            const videoX = video.x || ((canvasImages.length + index) % 3) * 220 + 50
            const videoY = video.y || Math.floor((canvasImages.length + index) / 3) * 220 + 50
            
            console.log('🎬 Rendering canvas video:', { id: video.id, x: videoX, y: videoY, index })
            
            return (
              <div
                key={video.id}
                className={`absolute rounded-lg overflow-hidden cursor-pointer transition-all ${
                  isSelected ? 'ring-2 ring-green-500 ring-offset-2' : 'hover:shadow-lg'
                }`}
                style={{ 
                  left: videoX,
                  top: videoY,
                  width: videoWidth,
                  height: videoHeight,
                  zIndex: isSelected ? 100 : canvasImages.length + index + 1 
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  onVideoClick(video.id, e)
                }}
              >
                <video 
                  src={video.url || "/placeholder.mp4"} 
                  className="w-full h-full object-cover"
                  controls
                  muted
                  loop
                  style={{
                    opacity: 1,
                    filter: `
                      blur(${video.blur || 0}px)
                      saturate(${100 + (video.adjustments?.saturation || 0)}%)
                      contrast(${100 + (video.adjustments?.contrast || 0)}%)
                      brightness(${100 + (video.adjustments?.exposure || 0)}%)
                    `,
                    boxShadow: video.shadow?.enabled ? 
                      `${video.shadow.offsetX}px ${video.shadow.offsetY}px ${video.shadow.blur}px ${video.shadow.color}` : 
                      'none'
                  }}
                />
                {isSelected && (
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-1 right-1 bg-green-500 text-white text-xs px-1 rounded">
                      Selected
                    </div>
                  </div>
                )}
              </div>
            )
          })}


        </div>
      </div>
    </div>
  )
}
