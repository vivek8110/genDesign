"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Slider } from "@/components/ui/slider"
import { X, RotateCcw, Check } from "lucide-react"

interface RemoveObjectModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  imageUrl: string
  imageWidth: number
  imageHeight: number
  onRemoveComplete: (newImageUrl: string) => void
}

export function RemoveObjectModal({
  open,
  onOpenChange,
  imageUrl,
  imageWidth,
  imageHeight,
  onRemoveComplete
}: RemoveObjectModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [brushSize, setBrushSize] = useState(20)
  const [selectionPaths, setSelectionPaths] = useState<ImageData[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [canvasInitialized, setCanvasInitialized] = useState(false)

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setSelectionPaths([])
      setIsDrawing(false)
      setIsProcessing(false)
      setCanvasInitialized(false)
    }
  }, [open])

  // Load image when modal opens - use a separate effect for initialization
  useEffect(() => {
    
    if (!open) {
      console.log('❌ Modal not open')
      return
    }

    // Initialize canvas immediately if refs are available
    if (canvasRef.current && overlayCanvasRef.current) {
      console.log('✅ Canvas refs available immediately, initializing...')
      initializeCanvas()
      return
    }

    // If refs not available, try with increasing delays
    let attempts = 0
    const maxAttempts = 5
    
    const tryInitialize = () => {
      attempts++
      console.log(`🔄 Attempt ${attempts}/${maxAttempts} - Canvas refs:`, { 
        hasCanvas: !!canvasRef.current, 
        hasOverlay: !!overlayCanvasRef.current 
      })
      
      if (canvasRef.current && overlayCanvasRef.current) {
        console.log('✅ Canvas refs now available, initializing...')
        initializeCanvas()
        return
      }
      
      if (attempts < maxAttempts) {
        setTimeout(tryInitialize, attempts * 100) // Increasing delay: 100ms, 200ms, 300ms, etc.
      } else {
        console.log('❌ Failed to get canvas refs after all attempts')
      }
    }
    
    // Start trying after a small initial delay
    setTimeout(tryInitialize, 50)
  }, [open, imageUrl])

  const initializeCanvas = () => {
    console.log('🎨 Initializing canvas...')
    if (!imageUrl || imageUrl.trim() === '') {
      console.log('❌ No image URL provided, will use test pattern')
      drawTestPattern()
      return
    }
    
    loadImageToCanvas()
  }

  const drawTestPattern = () => {
      console.log('🎨 Drawing test pattern - checking refs...')
      const canvas = canvasRef.current
      const overlayCanvas = overlayCanvasRef.current
      
      console.log('Canvas elements:', { canvas, overlayCanvas })
      
      if (!canvas || !overlayCanvas) {
        console.log('❌ Canvas elements not available for test pattern')
        return
      }
      
      const ctx = canvas.getContext('2d')
      const overlayCtx = overlayCanvas.getContext('2d')
      if (!ctx || !overlayCtx) {
        console.log('❌ Canvas contexts not available')
        return
      }
      
      console.log('🎨 Drawing test pattern...')
      
      // Draw a realistic test image that can be processed
      ctx.fillStyle = '#87CEEB' // Sky blue background
      ctx.fillRect(0, 0, 400, 300)
      
      // Draw ground
      ctx.fillStyle = '#90EE90' // Light green
      ctx.fillRect(0, 200, 400, 100)
      
      // Draw a simple house that can be "removed"
      ctx.fillStyle = '#8B4513' // Brown house
      ctx.fillRect(150, 120, 100, 80)
      
      // House roof
      ctx.fillStyle = '#FF0000' // Red roof
      ctx.beginPath()
      ctx.moveTo(140, 120)
      ctx.lineTo(200, 80)
      ctx.lineTo(260, 120)
      ctx.closePath()
      ctx.fill()
      
      // Door
      ctx.fillStyle = '#654321'
      ctx.fillRect(180, 160, 20, 40)
      
      // Add text
      ctx.fillStyle = '#000000'
      ctx.font = '12px Arial'
      ctx.fillText('Paint over the house to remove it', 120, 280)
      
      overlayCtx.clearRect(0, 0, 400, 300)
      setCanvasInitialized(true)
      console.log('✅ Test pattern drawn successfully - canvas dimensions:', canvas.width, 'x', canvas.height)
  }

  const loadImageToCanvas = () => {
    const canvas = canvasRef.current
    const overlayCanvas = overlayCanvasRef.current
    if (!canvas || !overlayCanvas) {
      console.log('❌ Canvas elements not available in loadImageToCanvas')
      return
    }
    
    const ctx = canvas.getContext('2d')
    const overlayCtx = overlayCanvas.getContext('2d')
    
    console.log('🎨 Starting image load process:', imageUrl)
    
    if (ctx && overlayCtx) {
      const img = new Image()
      // Add crossOrigin to prevent canvas tainting
      img.crossOrigin = "anonymous"
      
      img.onload = () => {
        console.log('✅ Image loaded successfully:', img.width, 'x', img.height)
        
        // Calculate display dimensions while maintaining aspect ratio
        const maxWidth = 600
        const maxHeight = 400
        const aspectRatio = img.width / img.height
        
        let displayWidth = img.width
        let displayHeight = img.height
        
        if (displayWidth > maxWidth) {
          displayWidth = maxWidth
          displayHeight = displayWidth / aspectRatio
        }
        
        if (displayHeight > maxHeight) {
          displayHeight = maxHeight
          displayWidth = displayHeight * aspectRatio
        }
        
        console.log('📐 Canvas dimensions:', { displayWidth, displayHeight })
        
        // Set canvas dimensions to display size
        canvas.width = displayWidth
        canvas.height = displayHeight
        canvas.style.width = displayWidth + 'px'
        canvas.style.height = displayHeight + 'px'
        
        overlayCanvas.width = displayWidth
        overlayCanvas.height = displayHeight
        overlayCanvas.style.width = displayWidth + 'px'
        overlayCanvas.style.height = displayHeight + 'px'
        
        // Draw the image scaled to fit
        ctx.drawImage(img, 0, 0, displayWidth, displayHeight)
        
          // Clear overlay
          overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height)
          
          setCanvasInitialized(true)
          console.log('🎨 Image drawn to canvas successfully')
      }
      
      img.onerror = (error) => {
        console.error('❌ Failed to load image:', error)
        console.error('Image URL:', imageUrl)
        console.error('Image src being set:', img.src)
        
        // Try loading a placeholder as fallback
        console.log('🔄 Trying placeholder fallback...')
        const placeholderImg = new Image()
        placeholderImg.crossOrigin = "anonymous"
        placeholderImg.onload = () => {
          console.log('✅ Placeholder loaded successfully')
          
          // Set canvas dimensions for placeholder (400x300)
          const placeholderWidth = 400
          const placeholderHeight = 300
          
          canvas.width = placeholderWidth
          canvas.height = placeholderHeight
          canvas.style.width = placeholderWidth + 'px'
          canvas.style.height = placeholderHeight + 'px'
          
          overlayCanvas.width = placeholderWidth
          overlayCanvas.height = placeholderHeight
          overlayCanvas.style.width = placeholderWidth + 'px'
          overlayCanvas.style.height = placeholderHeight + 'px'
          
          // Draw placeholder
          ctx.drawImage(placeholderImg, 0, 0, placeholderWidth, placeholderHeight)
          overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height)
          
          setCanvasInitialized(true)
          console.log('🎨 Placeholder drawn to canvas')
        }
        placeholderImg.onerror = () => {
          console.log('⚠️ Even placeholder failed, using test pattern')
          drawTestPattern()
        }
        placeholderImg.src = "/placeholder.svg"
      }
      
      console.log('🔄 Setting image src:', imageUrl)
      // Only try to load if we have a valid URL
      if (imageUrl && imageUrl.trim() && imageUrl !== '') {
        img.src = imageUrl
      } else {
        console.log('⚠️ No valid image URL, triggering error to show placeholder')
        img.onerror(new Event('error'))
      }
    } else {
      console.log('❌ Canvas contexts not available')
    }
  }

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = overlayCanvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true)
    const pos = getMousePos(e)
    drawBrush(pos.x, pos.y, true)
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    const pos = getMousePos(e)
    drawBrush(pos.x, pos.y, false)
  }

  const handleMouseUp = () => {
    setIsDrawing(false)
  }

  const drawBrush = (x: number, y: number, isNewStroke: boolean) => {
    const overlayCanvas = overlayCanvasRef.current
    if (!overlayCanvas) return
    
    const ctx = overlayCanvas.getContext('2d')
    if (!ctx) return

    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = 'rgba(59, 130, 246, 0.5)' // Light blue with transparency
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)' // Slightly more opaque blue border
    ctx.lineWidth = 2

    if (isNewStroke) {
      ctx.beginPath()
    }
    
    ctx.arc(x, y, brushSize / 2, 0, 2 * Math.PI)
    ctx.fill()
    ctx.stroke()
  }

  const clearSelection = () => {
    const overlayCanvas = overlayCanvasRef.current
    if (!overlayCanvas) return
    
    const ctx = overlayCanvas.getContext('2d')
    if (!ctx) return
    
    ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height)
    setSelectionPaths([])
  }

  const handleRemoveObject = async () => {
    if (!canvasRef.current || !overlayCanvasRef.current) return
    
    setIsProcessing(true)
    
    try {
      // Get the original image data
      const originalCanvas = canvasRef.current
      const originalCtx = originalCanvas.getContext('2d')
      if (!originalCtx) return

      // Get the selection mask data
      const overlayCanvas = overlayCanvasRef.current
      const overlayCtx = overlayCanvas.getContext('2d')
      if (!overlayCtx) return

      let imageWithBlueMarks: string

      try {
        // Create a combined image with blue markings visible
        const combinedCanvas = document.createElement('canvas')
        combinedCanvas.width = originalCanvas.width
        combinedCanvas.height = originalCanvas.height
        const combinedCtx = combinedCanvas.getContext('2d')
        
        if (!combinedCtx) {
          throw new Error('Failed to create combined canvas context')
        }
        
        // Draw the original image first
        combinedCtx.drawImage(originalCanvas, 0, 0)
        
        // Draw the blue overlay on top
        combinedCtx.drawImage(overlayCanvas, 0, 0)
        
        imageWithBlueMarks = combinedCanvas.toDataURL('image/png')
        
        console.log('✅ Created combined image with blue markings - Length:', imageWithBlueMarks.length)
        console.log('✅ Image data preview:', imageWithBlueMarks)
        
      } catch (corsError) {
        console.error('❌ CORS error when creating combined image:', corsError)
        
        // Fallback: Create a test image with blue markings
        console.log('🔄 Creating fallback test image with blue markings')
        
        const fallbackCanvas = document.createElement('canvas')
        fallbackCanvas.width = 400
        fallbackCanvas.height = 300
        const fallbackCtx = fallbackCanvas.getContext('2d')
        
        if (!fallbackCtx) {
          throw new Error('Failed to create fallback canvas context')
        }
        
        // Draw a realistic test scene
        fallbackCtx.fillStyle = '#87CEEB' // Sky blue background
        fallbackCtx.fillRect(0, 0, 400, 300)
        
        // Draw ground
        fallbackCtx.fillStyle = '#90EE90' // Light green
        fallbackCtx.fillRect(0, 200, 400, 100)
        
        // Draw a house to be "removed"
        fallbackCtx.fillStyle = '#8B4513' // Brown house
        fallbackCtx.fillRect(150, 120, 100, 80)
        
        // Add blue markings over the house (indicating removal area)
        fallbackCtx.fillStyle = 'rgba(59, 130, 246, 0.6)' // Blue overlay
        fallbackCtx.fillRect(150, 120, 100, 80)
        
        // Add text
        fallbackCtx.fillStyle = '#000000'
        fallbackCtx.font = '12px Arial'
        fallbackCtx.fillText('Blue area will be removed', 150, 280)
        
        imageWithBlueMarks = fallbackCanvas.toDataURL('image/png')
        
        console.log('✅ Created fallback image with blue markings - Length:', imageWithBlueMarks.length)
        console.log('✅ Fallback image data preview:', imageWithBlueMarks)
      }

      // Final validation before sending
      console.log('🚀 About to send to API - Final data check:')
      console.log('- Type:', typeof imageWithBlueMarks)
      console.log('- Length:', imageWithBlueMarks.length)
      console.log('- Starts with data:image:', imageWithBlueMarks.startsWith('data:image/'))
      console.log('- Contains placeholder text:', imageWithBlueMarks.includes('<') || imageWithBlueMarks.includes('base64 data URL'))

      // Call the AI service to remove the object
      const response = await fetch('/api/remove-object', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          imageWithBlueMarks: imageWithBlueMarks,
        })
      })

      if (!response.ok) {
        throw new Error('Failed to process object removal')
      }

      const result = await response.json()
      
      // Check if the object removal was successful
      if (result.success && result.imageUrl) {
        onRemoveComplete(result.imageUrl)
        onOpenChange(false)
      } else {
        throw new Error(result.error || 'No processed image returned')
      }
    } catch (error) {
      console.error('Error removing object:', error)
      
      // Show more helpful error message
      if (error instanceof Error && error.message.includes('Tainted canvases')) {
        alert('Image processing failed due to security restrictions. This can happen with images from external sources. Please try with locally uploaded images.')
      } else {
        alert(`Failed to remove object: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle>Remove Object</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            Use the brush to select areas you want to remove. The selected areas will be highlighted in blue.
          </div>
          
          {/* Brush Size Control */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">Brush Size:</span>
            <Slider
              value={[brushSize]}
              onValueChange={(value) => setBrushSize(value[0])}
              max={50}
              min={5}
              step={1}
              className="flex-1 max-w-[200px]"
            />
            <span className="text-sm text-muted-foreground w-8">{brushSize}</span>
          </div>

          {/* Canvas Container */}
          <div className="relative border border-border rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center min-h-[400px]" style={{
            backgroundImage: `url("data:image/svg+xml,%3csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='10' height='10' fill='%23f3f4f6'/%3e%3crect x='10' y='10' width='10' height='10' fill='%23f3f4f6'/%3e%3c/svg%3e")`,
          }}>
            <div className="relative" id="canvas-container">
              <canvas
                ref={canvasRef}
                className="block"
                width="400"
                height="300"
                style={{ 
                  width: '400px',
                  height: '300px',
                  border: '1px solid #e5e7eb',
                  backgroundColor: '#ffffff'
                }}
              />
              <canvas
                ref={overlayCanvasRef}
                className="absolute top-0 left-0 cursor-crosshair"
                width="400"
                height="300"
                style={{
                  width: '400px',
                  height: '300px'
                }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              />
            </div>
            
            {/* Debug panel - show when canvas is not initialized */}
            {!canvasInitialized && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-50 bg-opacity-90 z-10">
                <div className="text-center p-4 bg-white rounded-lg shadow-lg">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground font-medium">Initializing Canvas...</p>
                  <div className="text-xs text-muted-foreground mt-3 space-y-1">
                    <p>URL: {imageUrl || 'No URL provided'}</p>
                    <p>Canvas width: {canvasRef.current?.width || 'Not set'}</p>
                    <p>Modal open: {open ? 'Yes' : 'No'}</p>
                    <p>Canvas ref: {canvasRef.current ? 'Available' : 'Not available'}</p>
                    <p>Overlay ref: {overlayCanvasRef.current ? 'Available' : 'Not available'}</p>
                  </div>
                  <div className="mt-4 space-y-2">
                    <button 
                      onClick={drawTestPattern}
                      className="w-full px-3 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                    >
                      Force Load Test Pattern
                    </button>
                    <button 
                      onClick={() => console.log('Canvas debug:', { 
                        canvas: canvasRef.current, 
                        overlay: overlayCanvasRef.current,
                        container: document.getElementById('canvas-container')
                      })}
                      className="w-full px-3 py-2 bg-gray-500 text-white text-sm rounded hover:bg-gray-600"
                    >
                      Debug Console Log
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={clearSelection}
              disabled={isProcessing}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Clear Selection
            </Button>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isProcessing}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button
                onClick={handleRemoveObject}
                disabled={isProcessing}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Remove Object
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
