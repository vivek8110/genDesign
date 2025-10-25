"use client"

import { forwardRef, useImperativeHandle, useRef } from "react"
import { PromptBox } from "@/components/chatgpt-prompt-input"

interface User {
  id: string
  email: string
  fullName?: string
  avatarUrl?: string
}

interface HeroProps {
  user: User | null
  externalValue?: string
  externalTool?: string
}

export interface HeroRef {
  setInputValue: (value: string) => void
  setSelectedTool: (toolId: string) => void
}

export const Hero = forwardRef<HeroRef, HeroProps>(({ user, externalValue, externalTool }, ref) => {
  const promptBoxRef = useRef<HTMLTextAreaElement>(null)

  useImperativeHandle(ref, () => ({
    setInputValue: (value: string) => {
      if (promptBoxRef.current) {
        promptBoxRef.current.value = value
        // Trigger change event
        const event = new Event('input', { bubbles: true })
        promptBoxRef.current.dispatchEvent(event)
      }
    },
    setSelectedTool: (toolId: string) => {
      // This will be handled by the PromptBox component internally
      // We'll need to modify PromptBox to accept external tool selection
    }
  }))

  return (
    <div className="text-center mb-12">
      <h1 className="text-4xl font-bold mb-6">
        What are we creating today, {user ? user.fullName?.split(' ')[0] || user.email?.split('@')[0] : 'creative'}?
      </h1>
      
      {/* Search Input */}
      <div className="max-w-2xl mx-auto mb-8">
        <PromptBox
          ref={promptBoxRef}
          placeholder="Search projects..."
          className="w-full"
          externalValue={externalValue}
          externalTool={externalTool}
        />
      </div>
    </div>
  )
})

Hero.displayName = "Hero"
