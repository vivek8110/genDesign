"use client"

import { useState, useEffect, useCallback } from "react"
import React from "react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
// import { AIGenerationPanel } from "@/components/ai-generation-panel"
// import { ChatSystem } from "@/components/chat-system"
// import { ProjectManager } from "@/components/project-manager"
import { Toolbar } from "@/components/canvas/toolbar"
import { HistoryPanel } from "@/components/canvas/history-panel"
import { LayerPanel } from "@/components/canvas/layer-panel"
import { CanvasArea } from "@/components/canvas/canvas-area"

import { ImageEditToolbar } from "@/components/canvas/image-edit-toolbar"
import { ShadowModal } from "@/components/canvas/shadow-modal"
import { UpscaleModal } from "@/components/canvas/upscale-modal"
import { ExpandModal } from "@/components/canvas/expand-modal"
import { AdjustmentsModal } from "@/components/canvas/adjustments-modal"
import { RemoveObjectModal } from "@/components/canvas/remove-object-modal"
import { RemoveBackgroundModal } from "@/components/canvas/remove-background-modal"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import {
  FolderOpen,
  Square,
  Upload,
  GripVertical,
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react"
// import { createClient } from "@/lib/supabase/client"

type ToolType = "select" | "rectangle" | "ellipse" | "text" | "pen" | null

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

const onboardingSteps = [
  { title: "Welcome", content: "Welcome to the canvas interface. Let's get started!" },
  { title: "Step 1", content: "You can add images to the canvas by clicking on them in the history panel." },
  { title: "Step 2", content: "Use the tools on the left sidebar to draw shapes or text." },
  { title: "Step 3", content: "Manage your projects using the project manager." },
]

const quickAddItems = [
  { icon: Upload, label: "Image", shortcut: "A", onClick: () => {} },
  { icon: Square, label: "Frame", shortcut: "F", onClick: () => {} },
  { icon: Upload, label: "Video", shortcut: "", onClick: () => {} },
  { icon: Upload, label: "Upload Image", shortcut: "", onClick: () => {} },
]

    export function CanvasInterface({ messages = [], projectId }: { messages?: any[]; projectId?: string }) {
    console.log("🚀 ~ CanvasInterface ~ messages:", messages)
  const [historyExpanded, setHistoryExpanded] = useState(true)
  const [layerOpacity, setLayerOpacity] = useState(100)
  const [showOnboarding, setShowOnboarding] = useState(true)
  const [onboardingStep, setOnboardingStep] = useState(0)
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [showStyleModal, setShowStyleModal] = useState(false)
  const [showHistoryModal, setShowHistoryModal] = useState(false)
  const [showAIGeneration, setShowAIGeneration] = useState(false)
  const [showProjectManager, setShowProjectManager] = useState(false)
  const [canvasScale, setCanvasScale] = useState(50)
  const [canvasPosition, setCanvasPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [generatedImages, setGeneratedImages] = useState<any[]>([]) // Changed type to any[]
  const [generatedVideos, setGeneratedVideos] = useState<any[]>([]) // Added for videos
  const [canvasImages, setCanvasImages] = useState<any[]>([]) // Changed type to any[]
  const [canvasVideos, setCanvasVideos] = useState<any[]>([]) // Added for videos

  // Extract images and videos from chat messages
  const extractMediaFromMessages = useCallback((messages: any[]) => {
    console.log("🚀 ~ CanvasInterface ~ messages:", messages)
    const extractedImages: any[] = [];
    const extractedVideos: any[] = [];
    let imageCounter = 0;
    let videoCounter = 0;

    messages.forEach((message: any) => {
      // Extract media from message parts
      message.parts?.forEach((part: any, partIndex: number) => {
        // Handle file type images
        if (part.type === 'file' && part.mediaType?.startsWith('image/')) {
          const imageId = `msg_${message.id}_${partIndex}`;
          extractedImages.push({
            id: imageId,
            url: part.url,
            x: (imageCounter % 4) * 280 + 50,
            y: Math.floor(imageCounter / 4) * 280 + 50,
            width: 250,
            height: 250,
            rotation: 0,
            scale: 1,
            opacity: 1,
            prompt: part.filename || 'Uploaded image',
            createdAt: new Date().toISOString(),
            source: 'chat',
            messageId: message.id,
            type: 'image'
          });
          imageCounter++;
        }

        // Handle file type videos
        if (part.type === 'file' && part.mediaType?.startsWith('video/')) {
          const videoId = `msg_${message.id}_${partIndex}`;
          extractedVideos.push({
            id: videoId,
            url: part.url,
            x: (videoCounter % 4) * 280 + 50,
            y: Math.floor(videoCounter / 4) * 280 + 50,
            width: 250,
            height: 250,
            rotation: 0,
            scale: 1,
            opacity: 1,
            prompt: part.filename || 'Uploaded video',
            createdAt: new Date().toISOString(),
            source: 'chat',
            messageId: message.id,
            type: 'video'
          });
          videoCounter++;
        }

        // Extract images from tool outputs - handles both output and result
        if (part.type === 'tool-generateImage') {
          let imageUrl = null;

          // Try to get URL from output field
          if (part.output) {
            imageUrl = part?.output?.publicUrl
          }

          if (imageUrl) {
            const imageId = `tool_${message.id}_${partIndex}`;
            extractedImages.push({
              id: imageId,
              url: imageUrl,
              x: (imageCounter % 4) * 280 + 50,
              y: Math.floor(imageCounter / 4) * 280 + 50,
              width: 250,
              height: 250,
              rotation: 0,
              scale: 1,
              opacity: 1,
              prompt: part.prompt || part.args?.prompt || 'Generated image',
              createdAt: new Date().toISOString(),
              source: 'generated',
              messageId: message.id,
              toolCallId: part.toolCallId,
              type: 'image'
            });
            imageCounter++;
          }
        }

        // Extract videos from tool outputs
        if (part.type === 'tool-generateVideo') {
          let videoUrl = null;

          // Try to get URL from output field
          if (part.output) {
            videoUrl = part?.output?.publicUrl
          }

          if (videoUrl) {
            const videoId = `tool_${message.id}_${partIndex}`;
            extractedVideos.push({
              id: videoId,
              url: videoUrl,
              x: (videoCounter % 4) * 280 + 50,
              y: Math.floor(videoCounter / 4) * 280 + 50,
              width: 250,
              height: 250,
              rotation: 0,
              scale: 1,
              opacity: 1,
              prompt: part.prompt || part.args?.prompt || 'Generated video',
              createdAt: new Date().toISOString(),
              source: 'generated',
              messageId: message.id,
              toolCallId: part.toolCallId,
              type: 'video',
              aspectRatio: part.output?.aspectRatio,
              duration: part.output?.duration
            });
            videoCounter++;
          }
        }
      });
    });

    return { extractedImages, extractedVideos };
  }, []);

  // Update canvasImages and canvasVideos when messages change
  useEffect(() => {
    if (messages && messages.length > 0) {
      const { extractedImages, extractedVideos } = extractMediaFromMessages(messages);
      
      setCanvasImages(prevImages => {
        // Only add new images that aren't already in the canvas
        const newImages = extractedImages.filter(newImg => 
          !prevImages.some(existingImg => existingImg.messageId === newImg.messageId)
        );
        return [...prevImages, ...newImages];
      });

      setCanvasVideos(prevVideos => {
        // Only add new videos that aren't already in the canvas
        const newVideos = extractedVideos.filter(newVideo => 
          !prevVideos.some(existingVideo => existingVideo.messageId === newVideo.messageId)
        );
        return [...prevVideos, ...newVideos];
      });
    }
  }, [messages, extractMediaFromMessages]);
  const [currentProject, setCurrentProject] = useState<any | null>(null) // Changed type to any
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null)
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null) // Added for videos
  const [editToolbarPosition, setEditToolbarPosition] = useState({ x: 0, y: 0 })
  
  // Edit modal states
  const [showShadowModal, setShowShadowModal] = useState(false)
  const [showUpscaleModal, setShowUpscaleModal] = useState(false)
  const [showExpandModal, setShowExpandModal] = useState(false)
  const [showAdjustmentsModal, setShowAdjustmentsModal] = useState(false)
  const [showRemoveObjectModal, setShowRemoveObjectModal] = useState(false)
  const [showRemoveBackgroundModal, setShowRemoveBackgroundModal] = useState(false)

  const [selectedTool, setSelectedTool] = useState<ToolType>(null)
  const [leftSidebarVisible, setLeftSidebarVisible] = useState(true)

  const [showShapesDropdown, setShowShapesDropdown] = useState(false)
  const [isDrawing, setIsDrawing] = useState(false)
  const [drawStart, setDrawStart] = useState({ x: 0, y: 0 })
  const [drawnElements, setDrawnElements] = useState<DrawnElement[]>([])
  const [currentPath, setCurrentPath] = useState("")

  const [selectedElement, setSelectedElement] = useState<string | null>(null)
  const [isResizing, setIsResizing] = useState(false)
  const [resizeHandle, setResizeHandle] = useState<string | null>(null)



  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [titleInput, setTitleInput] = useState("")
  const [isSavingCanvas, setIsSavingCanvas] = useState(false) // New state for canvas saving

  // Routing (auth handled at page level)
  const router = useRouter()
  console.log("🚀 ~ CanvasInterface ~ projectId:", projectId)

  // Initialize current project with projectId
  useEffect(() => {
    if (projectId) {
      setCurrentProject({ id: projectId, name: `Project ${projectId.slice(0, 8)}` })
      setTitleInput(`Project ${projectId.slice(0, 8)}`)
    }
  }, [projectId])


  useEffect(() => {
    const disablePinch = (e: WheelEvent) => {
      if (e.ctrlKey) e.preventDefault();
    };
    window.addEventListener("wheel", disablePinch, { passive: false });
    return () => window.removeEventListener("wheel", disablePinch);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return // Don't handle shortcuts when typing in inputs
      }

      switch (e.key.toLowerCase()) {
        case "escape":
            setSelectedTool("select")
          break
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [selectedTool])

  const handleToolSelect = (tool: ToolType) => {
    setSelectedTool(tool)
    setShowShapesDropdown(false)
  }

  const handleAddToCanvas = (imageId: string) => {
    const image = generatedImages.find((img) => img.id === imageId)
    if (image && !canvasImages.find((img) => img.id === imageId)) {
      setCanvasImages((prev) => [...prev, image])
    }
  }

  const handleGenerate = async (prompt: string, model: string) => {
    // Generate image logic here
    console.log("[v0] Generating image with prompt:", prompt, "model:", model)
  }

  const handleChatGenerateImage = (prompt: string) => {
    setShowAIGeneration(true)
  }

  const handleChatAddToCanvas = (imageData: any) => {
    // Always generate a unique ID to avoid conflicts
    const uniqueId = `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Convert the new image data format to canvas image format
    const canvasImage = {
      id: uniqueId,
      url: imageData.url || imageData.imageUrl,
      prompt: imageData.prompt,
      createdAt: new Date().toISOString(),
      width: 200, // Default dimensions
      height: 200,
      opacity: 100,
      blur: 0,
      shadow: {
        enabled: false,
        offsetX: 20,
        offsetY: 20,
        blur: 4,
        color: "#000000",
        // opacity: 25
      },
      adjustments: {
        saturation: 0,
        tint: 0,
        shadow: 0,
        highlight: 0,
        exposure: 0,
        contrast: 0,
        temperature: 0
      }
    }
    
    // Use functional state update to get the current length for positioning
    setCanvasImages((prev) => {
      const newImage = {
        ...canvasImage,
        x: (prev.length % 3) * 220 + 50, // Grid layout using current length
        y: Math.floor(prev.length / 3) * 220 + 50,
      }
      return [...prev, newImage]
    })
  }

  const handleImageClick = (imageId: string, e: React.MouseEvent) => {
    if(selectedImageId===imageId) {
      setSelectedImageId(null)
      return
    }
    setSelectedImageId(imageId)
    setSelectedVideoId(null) // Clear video selection
    setSelectedElement(null)
    // Calculate toolbar position relative to the image
    const rect = e.currentTarget.getBoundingClientRect()
    setEditToolbarPosition({
      x: rect.left + rect.width / 2,
      y: rect.top
    })
  }

  const handleVideoClick = (videoId: string, e: React.MouseEvent) => {
    setSelectedVideoId(videoId)
    setSelectedImageId(null) // Clear image selection
    setSelectedElement(null)
    // Calculate toolbar position relative to the video
    const rect = e.currentTarget.getBoundingClientRect()
    setEditToolbarPosition({
      x: rect.left + rect.width / 2,
      y: rect.top
    })
  }

  const handleLoadProject = (project: any) => {
    // Changed type to any
    setCurrentProject(project)
    setTitleInput(project.name) // Set title input when project loads
    
    // Ensure all canvas images have unique IDs to prevent React key conflicts
    const canvasImagesWithUniqueIds = (project.canvasImages || []).map((img: any, index: number) => ({
      ...img,
      id: img.id || `loaded_img_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`
    }))
    
    setCanvasImages(canvasImagesWithUniqueIds)
    setDrawnElements(project.drawnElements || [])
  }

  const handleProjectUpdatedFromManager = (project: any) => {
    setCurrentProject(project)
    setTitleInput(project.name)
  }

  const handleSaveProject = async () => {
    if (!currentProject || isSavingCanvas) return
    setIsSavingCanvas(true) // Set saving state

    try {
      const projectData = {
        canvasImages,
        // Add other canvas data as needed
      }

      const response = await fetch(`/api/projects/${currentProject.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: JSON.stringify({
          data: projectData,
          drawnElements,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setCurrentProject(data.project)
        console.log("Canvas data saved successfully")
      } else {
        console.error("Failed to save canvas data")
      }
    } catch (error) {
      console.error("Failed to save canvas data:", error)
    } finally {
      setIsSavingCanvas(false) // Reset saving state
    }
  }

  const handleNewProject = async () => {
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          name: "Untitled Project",
          description: ""
        })
      })

      if (response.ok) {
        const data = await response.json()
        const newProject = data.project
        setCurrentProject(newProject)
        setCanvasImages([])
        setDrawnElements([])
        console.log("Created new project:", newProject)
      } else {
        console.error("Failed to create new project")
      }
    } catch (error) {
      console.error("Error creating new project:", error)
    }
  }

  const getResizeHandles = (element: DrawnElement): ResizeHandle[] => {
    if (!element.width || !element.height) return []

    return [
      { x: element.x, y: element.y, cursor: "nw-resize", position: "top-left" },
      { x: element.x + element.width, y: element.y, cursor: "ne-resize", position: "top-right" },
      { x: element.x, y: element.y + element.height, cursor: "sw-resize", position: "bottom-left" },
      { x: element.x + element.width, y: element.y + element.height, cursor: "se-resize", position: "bottom-right" },
    ]
  }

  const handleElementClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedElement(id)
  }

  const handleResizeMouseDown = (e: React.MouseEvent, elementId: string, position: string) => {
    e.stopPropagation()
    setIsResizing(true)
    setResizeHandle(position)
    setSelectedElement(elementId)
  }

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    // Canvas interaction logic
  }

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    // Canvas interaction logic
  }

  const handleCanvasMouseUp = (e: React.MouseEvent) => {
    // Canvas interaction logic
  }

  // In CanvasInterface
  const handleWheel = (e: React.WheelEvent) => {
    // Detect pinch gesture (ctrlKey is true on pinch-zoom)
    if (e.ctrlKey) {
      e.preventDefault(); // Stop browser zoom
  
      const zoomFactor = 1.05;
      setCanvasScale((prev) => {
        let scale = prev;
        if (e.deltaY < 0) {
          scale = Math.min(prev * zoomFactor, 400); // zoom in
        } else {
          scale = Math.max(prev / zoomFactor, 25); // zoom out
        }
        return Math.round(scale);
      });
      return;
    }
  
    // 🔥 Scroll Panning
    
  };


  const handleTitleClick = () => {
    setIsEditingTitle(true)
    setTitleInput(currentProject?.name || "Untitled Project")
  }

  const handleTitleSave = async () => {
    if (currentProject && titleInput.trim() && titleInput !== currentProject.name) {
      try {
        const response = await fetch(`/api/projects/${currentProject.id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
          body: JSON.stringify({
            name: titleInput.trim(),
          }),
        })

        if (response.ok) {
          const data = await response.json()
          setCurrentProject(data.project)
          console.log("Project title updated successfully")
        } else {
          console.error("Failed to update project title")
        }
      } catch (error) {
        console.error("Failed to update project title:", error)
      }
    }
    setIsEditingTitle(false)
  }

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleTitleSave()
    } else if (e.key === "Escape") {
      setIsEditingTitle(false)
      setTitleInput(currentProject?.name || "Untitled Project")
    }
  }

  const handleCanvasClick = (e: React.MouseEvent) => {
    // Canvas click handler - no comment functionality
  }

  // Image editing handlers
  const updateImageProperty = (imageId: string, property: string, value: any) => {
    setCanvasImages((prev) => 
      prev.map((img) => 
        img.id === imageId ? { ...img, [property]: value } : img
      )
    )
  }

  const updateImageNested = (imageId: string, path: string[], value: any) => {
    setCanvasImages((prev) => 
      prev.map((img) => {
        if (img.id === imageId) {
          const updated = { ...img }
          let current = updated
          for (let i = 0; i < path.length - 1; i++) {
            current[path[i]] = { ...current[path[i]] }
            current = current[path[i]]
          }
          current[path[path.length - 1]] = value
          return updated
        }
        return img
      })
    )
  }

  const handleOpacityChange = (value: number) => {
    if (selectedImageId) {
      updateImageProperty(selectedImageId, 'opacity', value)
    }
  }

  const handleBlurChange = (value: number) => {
    if (selectedImageId) {
      updateImageProperty(selectedImageId, 'blur', value)
    }
  }

  const handleShadowChange = (shadowSettings: any) => {
    if (selectedImageId) {
      updateImageProperty(selectedImageId, 'shadow', shadowSettings)
    }
  }

  const handleAdjustmentsChange = (adjustments: any) => {
    if (selectedImageId) {
      updateImageProperty(selectedImageId, 'adjustments', adjustments)
    }
  }

  const handleUpscale = (factor: number, targetSize: { width: number; height: number }) => {
    if (selectedImageId) {
      updateImageProperty(selectedImageId, 'width', targetSize.width)
      updateImageProperty(selectedImageId, 'height', targetSize.height)
      // Here you would also call an API to actually upscale the image
      console.log(`Upscaling image ${selectedImageId} by ${factor}x to ${targetSize.width}x${targetSize.height}`)
    }
  }

  const handleExpand = (targetSize: { width: number; height: number }, description?: string) => {
    if (selectedImageId) {
      updateImageProperty(selectedImageId, 'width', targetSize.width)
      updateImageProperty(selectedImageId, 'height', targetSize.height)
      // Here you would call an API to expand the image with the description
      console.log(`Expanding image ${selectedImageId} to ${targetSize.width}x${targetSize.height}`, description)
    }
  }

  const handleRemoveObjectComplete = (newImageUrl: string) => {
    if (selectedImageId) {
      updateImageProperty(selectedImageId, 'url', newImageUrl)
      alert('image just replaced but not saved in chat, that part is pending')
      console.log(`Object removed from image ${selectedImageId}, updated with new URL:`, newImageUrl)
    }
  }

  const handleRemoveBackgroundComplete = (newImageUrl: string) => {
    if (selectedImageId) {
      updateImageProperty(selectedImageId, 'url', newImageUrl)
      alert('Background removed successfully! Image updated.')
      console.log(`Background removed from image ${selectedImageId}, updated with new URL:`, newImageUrl)
    }
  }

  const getSelectedImage = () => {
    return canvasImages.find(img => img.id === selectedImageId)
  }

  return (
    <div className="h-full w-full bg-background flex overflow-hidden relative z-10">
      {/* Left Sidebar with toggle
      {leftSidebarVisible && (
        <div className="w-64 bg-card border-r border-border flex flex-col h-full">
          <HistoryPanel
            expanded={historyExpanded}
            images={generatedImages}
            onToggle={() => setHistoryExpanded(!historyExpanded)}
            onAddToCanvas={handleAddToCanvas}
          />
          <Separator />
          <LayerPanel opacity={layerOpacity} onOpacityChange={setLayerOpacity} />
        </div>
      )} */}

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col h-full">
        {/* Top Toolbar */}
        {/* <div className="h-12 bg-card border-b border-border flex items-center justify-between px-4 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/projects")}
              className="h-8 w-8 p-0 flex-shrink-0"
              title="Back to Projects"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLeftSidebarVisible(!leftSidebarVisible)}
              className="h-8 w-8 p-0 flex-shrink-0"
              title={leftSidebarVisible ? "Hide Sidebar" : "Show Sidebar"}
            >
              {leftSidebarVisible ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
            </Button>
            <div
              className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0 cursor-pointer hover:bg-primary/90 transition-colors"
              onClick={() => router.push("/")}
              title="Go to Home"
            >
              <span className="text-xs font-bold text-primary-foreground">v0</span>
            </div>
            <div className="min-w-32 flex-shrink-0">
              {isEditingTitle ? (
                <Input
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  onBlur={handleTitleSave}
                  onKeyDown={handleTitleKeyDown}
                  className="h-8 text-sm font-medium bg-transparent border-none px-2 py-1 focus-visible:ring-0 focus-visible:ring-offset-0 w-full"
                  autoFocus
                />
              ) : (
                <span
                  className="text-sm font-medium cursor-pointer hover:bg-muted px-2 py-1 rounded transition-colors block"
                  onClick={handleTitleClick}
                  title="Click to edit project title"
                >
                  {currentProject?.name || titleInput || "Untitled"}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowProjectManager(true)}>
              <FolderOpen className="h-4 w-4 mr-1" />
              Projects
            </Button>
          </div>
        </div> */}

        {/* Canvas Content Area */}
        <div className="flex-1 relative overflow-hidden">
          <CanvasArea
            canvasScale={canvasScale}
            canvasPosition={canvasPosition}
            isDragging={isDragging}
            selectedTool={selectedTool}
            drawnElements={drawnElements}
            selectedElement={selectedElement}
            canvasImages={canvasImages}
            canvasVideos={canvasVideos}
            selectedImageId={selectedImageId}
            selectedVideoId={selectedVideoId}
            isDrawing={isDrawing}
            currentPath={currentPath}

            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onWheel={handleWheel}
            onElementClick={handleElementClick}
            onImageClick={handleImageClick}
            onVideoClick={handleVideoClick}
            onResizeMouseDown={handleResizeMouseDown}
            getResizeHandles={getResizeHandles}
            onCanvasClick={handleCanvasClick}
          />

          {/* Bottom Controls */}
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-10">
            <div className="flex items-center gap-4 bg-card border border-border rounded-full px-4 py-2">
              {/* Toolbar */}
              <Toolbar
                selectedTool={selectedTool}
                showShapesDropdown={showShapesDropdown}
                onToolSelect={handleToolSelect}
                onQuickAddClick={() => setShowQuickAdd(true)}
                onShapesDropdownToggle={() => setShowShapesDropdown(!showShapesDropdown)}
              />

              {/* Separator */}
              <div className="w-px h-6 bg-border"></div>



              {/* Zoom Controls */}
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm">
                  <div className="w-2 h-2 bg-primary rounded-full mr-2"></div>
                  {canvasScale}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setCanvasScale((prev) => Math.min(400, prev + 25))}>
                  +
                </Button>
                <span className="text-sm">{canvasScale}%</span>
                <Button variant="ghost" size="sm" onClick={() => setCanvasScale((prev) => Math.max(25, prev - 25))}>
                  -
                </Button>
              </div>
            </div>
          </div>


        </div>
      </div>


      {/* Modals and Panels
      <AIGenerationPanel open={showAIGeneration} onOpenChange={setShowAIGeneration} onGenerate={handleGenerate} />

      <ProjectManager
        open={showProjectManager}
        onOpenChange={setShowProjectManager}
        currentProject={currentProject}
        onLoadProject={handleLoadProject}
        onProjectUpdated={handleProjectUpdatedFromManager} // Use the new prop
        onNewProject={handleNewProject}
      /> */}

      {/* Image Edit Toolbar */}

      {
        selectedImageId && (
      
      <ImageEditToolbar
        selectedImageId={selectedImageId}
        position={editToolbarPosition}
        onOpacityClick={() => {
          // Simple opacity control with prompt
          const currentImage = getSelectedImage()
          if (currentImage) {
            const newOpacity = prompt(`Set opacity (0-100):`, currentImage.opacity?.toString() || '100')
            if (newOpacity !== null) {
              const opacity = Math.max(0, Math.min(100, parseInt(newOpacity) || 100))
              handleOpacityChange(opacity)
            }
          }
        }}
        onShadowClick={() => setShowShadowModal(true)}
        onBlurClick={() => {
          // Simple blur control with prompt
          const currentImage = getSelectedImage()
          if (currentImage) {
            const newBlur = prompt(`Set blur (0-50):`, currentImage.blur?.toString() || '0')
            if (newBlur !== null) {
              const blur = Math.max(0, Math.min(50, parseInt(newBlur) || 0))
              handleBlurChange(blur)
            }
          }
        }}
        onAdjustmentsClick={() => setShowAdjustmentsModal(true)}
        onUpscaleClick={() => setShowUpscaleModal(true)}
        onExpandClick={() => setShowExpandModal(true)}
        onRemoveObjectClick={() => setShowRemoveObjectModal(true)}
        onRemoveBackgroundClick={() => setShowRemoveBackgroundModal(true)}
        onClose={() => setSelectedImageId(null)}
      />
      )}

      {/* Image Edit Modals */}
      {selectedImageId && (
        <>
          <ShadowModal
            open={showShadowModal}
            onOpenChange={setShowShadowModal}
            shadowSettings={getSelectedImage()?.shadow || {
              enabled: false,
              offsetX: 20,
              offsetY: 20,
              blur: 4,
              color: "#000000",
              opacity: 25
            }}
            onShadowChange={handleShadowChange}
          />

          <UpscaleModal
            open={showUpscaleModal}
            onOpenChange={setShowUpscaleModal}
            currentSize={{
              width: getSelectedImage()?.width || 200,
              height: getSelectedImage()?.height || 200
            }}
            onUpscale={handleUpscale}
          />

          <ExpandModal
            open={showExpandModal}
            onOpenChange={setShowExpandModal}
            currentSize={{
              width: getSelectedImage()?.width || 200,
              height: getSelectedImage()?.height || 200
            }}
            onExpand={handleExpand}
          />

          <AdjustmentsModal
            open={showAdjustmentsModal}
            onOpenChange={setShowAdjustmentsModal}
            adjustments={getSelectedImage()?.adjustments || {
              saturation: 0,
              tint: 0,
              shadow: 0,
              highlight: 0,
              exposure: 0,
              contrast: 0,
              temperature: 0
            }}
            onAdjustmentsChange={handleAdjustmentsChange}
          />

          <RemoveObjectModal
            open={showRemoveObjectModal}
            onOpenChange={setShowRemoveObjectModal}
            imageUrl={(() => {
              const selectedImage = getSelectedImage()
              console.log('🎯 Selected image for removal:', selectedImage)
              console.log('🎯 Selected image URL:', selectedImage?.url)
              return selectedImage?.url || ''
            })()}
            imageWidth={getSelectedImage()?.width || 200}
            imageHeight={getSelectedImage()?.height || 200}
            onRemoveComplete={handleRemoveObjectComplete}
          />

          <RemoveBackgroundModal
            open={showRemoveBackgroundModal}
            onOpenChange={setShowRemoveBackgroundModal}
            imageUrl={(() => {
              const selectedImage = getSelectedImage()
              return selectedImage?.url || ''
            })()}
            imageWidth={getSelectedImage()?.width || 200}
            imageHeight={getSelectedImage()?.height || 200}
            onRemoveComplete={handleRemoveBackgroundComplete}
          />
        </>
      )}
    </div>
  )
}
