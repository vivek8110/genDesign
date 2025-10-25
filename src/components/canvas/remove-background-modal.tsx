"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { X, Check } from "lucide-react"

interface RemoveBackgroundModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  imageUrl: string
  imageWidth: number
  imageHeight: number
  onRemoveComplete: (newImageUrl: string) => void
}

export function RemoveBackgroundModal({
  open,
  onOpenChange,
  imageUrl,
  imageWidth,
  imageHeight,
  onRemoveComplete
}: RemoveBackgroundModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [canvasInitialized, setCanvasInitialized] = useState(false)

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setIsProcessing(false)
      setCanvasInitialized(false)
    }
  }, [open])

  // Load image when modal opens
  useEffect(() => {
    if (!open) {
      console.log('❌ Modal not open')
      return
    }

    // Initialize canvas immediately if refs are available
    if (canvasRef.current) {
      console.log('✅ Canvas ref available immediately, initializing...')
      initializeCanvas()
      return
    }

    // If refs not available, try with increasing delays
    let attempts = 0
    const maxAttempts = 5
    
    const tryInitialize = () => {
      attempts++
      console.log(`🔄 Attempt ${attempts}/${maxAttempts} - Canvas ref:`, { 
        hasCanvas: !!canvasRef.current
      })
      
      if (canvasRef.current) {
        console.log('✅ Canvas ref now available, initializing...')
        initializeCanvas()
        return
      }
      
      if (attempts < maxAttempts) {
        setTimeout(tryInitialize, attempts * 100)
      } else {
        console.log('❌ Failed to get canvas ref after all attempts')
      }
    }
    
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
    
    console.log('Canvas element:', { canvas })
    
    if (!canvas) {
      console.log('❌ Canvas element not available for test pattern')
      return
    }
    
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      console.log('❌ Canvas context not available')
      return
    }
    
    console.log('🎨 Drawing test pattern...')
    
    // Draw a realistic test image that can be processed
    ctx.fillStyle = '#87CEEB' // Sky blue background
    ctx.fillRect(0, 0, 400, 300)
    
    // Draw ground
    ctx.fillStyle = '#90EE90' // Light green
    ctx.fillRect(0, 200, 400, 100)
    
    // Draw a simple house (main subject)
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
    ctx.fillText('Click "Remove Background" to isolate the house', 80, 280)
    
    setCanvasInitialized(true)
    console.log('✅ Test pattern drawn successfully - canvas dimensions:', canvas.width, 'x', canvas.height)
  }

  const loadImageToCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) {
      console.log('❌ Canvas element not available in loadImageToCanvas')
      return
    }
    
    const ctx = canvas.getContext('2d')
    
    console.log('🎨 Starting image load process:', imageUrl)
    
    if (ctx) {
      const img = new Image()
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
        
        // Draw the image scaled to fit
        ctx.drawImage(img, 0, 0, displayWidth, displayHeight)
        
        setCanvasInitialized(true)
        console.log('🎨 Image drawn to canvas successfully')
      }
      
      img.onerror = (error) => {
        console.error('❌ Failed to load image:', error)
        console.error('Image URL:', imageUrl)
        
        // Try loading a placeholder as fallback
        console.log('🔄 Trying placeholder fallback...')
        const placeholderImg = new Image()
        placeholderImg.crossOrigin = "anonymous"
        placeholderImg.onload = () => {
          console.log('✅ Placeholder loaded successfully')
          
          const placeholderWidth = 400
          const placeholderHeight = 300
          
          canvas.width = placeholderWidth
          canvas.height = placeholderHeight
          canvas.style.width = placeholderWidth + 'px'
          canvas.style.height = placeholderHeight + 'px'
          
          ctx.drawImage(placeholderImg, 0, 0, placeholderWidth, placeholderHeight)
          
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
      if (imageUrl && imageUrl.trim() && imageUrl !== '') {
        img.src = imageUrl
      } else {
        console.log('⚠️ No valid image URL, triggering error to show placeholder')
        img.onerror(new Event('error'))
      }
    } else {
      console.log('❌ Canvas context not available')
    }
  }

  const handleRemoveBackground = async () => {
    if (!canvasRef.current) return
    
    setIsProcessing(true)
    
    try {
      // Get the original image data
      const originalCanvas = canvasRef.current
      const originalCtx = originalCanvas.getContext('2d')
      if (!originalCtx) return

      let imageData: string

      try {
        imageData = originalCanvas.toDataURL('image/png')
        console.log('✅ Created image data for background removal - Length:', imageData.length)
        
      } catch (corsError) {
        console.error('❌ CORS error when creating image data:', corsError)
        
        // Fallback: Create a test image
        console.log('🔄 Creating fallback test image')
        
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
        
        // Draw a house (main subject)
        fallbackCtx.fillStyle = '#8B4513' // Brown house
        fallbackCtx.fillRect(150, 120, 100, 80)
        
        // Add text
        fallbackCtx.fillStyle = '#000000'
        fallbackCtx.font = '12px Arial'
        fallbackCtx.fillText('Background will be removed', 150, 280)
        
        imageData = fallbackCanvas.toDataURL('image/png')
        
        console.log('✅ Created fallback image - Length:', imageData.length)
      }

      // Final validation before sending
      console.log('🚀 About to send to API - Final data check:')
      console.log('- Type:', typeof imageData)
      console.log('- Length:', imageData.length)
      console.log('- Starts with data:image:', imageData.startsWith('data:image/'))

      // Call the AI service to remove the background
      const response = await fetch('/api/remove-background', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          imageData: imageData,
        })
      })

      if (!response.ok) {
        throw new Error('Failed to process background removal')
      }

      const result = await response.json()
      
      // Check if the background removal was successful
      if (result.success && result.imageUrl) {
        onRemoveComplete(result.imageUrl)
        onOpenChange(false)
      } else {
        throw new Error(result.error || 'No processed image returned')
      }
    } catch (error) {
      console.error('Error removing background:', error)
      
      // Show more helpful error message
      if (error instanceof Error && error.message.includes('Tainted canvases')) {
        alert('Image processing failed due to security restrictions. This can happen with images from external sources. Please try with locally uploaded images.')
      } else {
        alert(`Failed to remove background: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle>Remove Background</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            This will automatically remove the background from your image, leaving only the main subject with a transparent background.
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
            </div>
            
            {/* Loading indicator */}
            {!canvasInitialized && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-50 bg-opacity-90 z-10">
                <div className="text-center p-4 bg-white rounded-lg shadow-lg">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground font-medium">Loading Image...</p>
                  <div className="text-xs text-muted-foreground mt-3 space-y-1">
                    <p>URL: {imageUrl || 'No URL provided'}</p>
                    <p>Canvas width: {canvasRef.current?.width || 'Not set'}</p>
                    <p>Modal open: {open ? 'Yes' : 'No'}</p>
                    <p>Canvas ref: {canvasRef.current ? 'Available' : 'Not available'}</p>
                  </div>
                  <div className="mt-4 space-y-2">
                    <button 
                      onClick={drawTestPattern}
                      className="w-full px-3 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                    >
                      Force Load Test Pattern
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              The AI will automatically detect and preserve the main subject while removing the background.
            </div>
            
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
                onClick={handleRemoveBackground}
                disabled={isProcessing}
                className="bg-green-600 hover:bg-green-700"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Remove Background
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
