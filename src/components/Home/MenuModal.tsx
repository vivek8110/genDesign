"use client"

import { Button } from "@/components/ui/button"

interface MenuModalProps {
  isOpen: boolean
  onClose: () => void
}

export function MenuModal({ isOpen, onClose }: MenuModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card p-6 rounded-lg max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold mb-4">Menu</h3>
        <div className="space-y-2">
          <button className="w-full text-left p-2 hover:bg-muted rounded">
            Settings
          </button>
          <button className="w-full text-left p-2 hover:bg-muted rounded">
            Help
          </button>
          <button className="w-full text-left p-2 hover:bg-muted rounded">
            About
          </button>
        </div>
        <Button 
          variant="outline" 
          className="w-full mt-4"
          onClick={onClose}
        >
          Close
        </Button>
      </div>
    </div>
  )
}
