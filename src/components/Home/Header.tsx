"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

interface User {
  id: string
  email: string
  fullName?: string
  avatarUrl?: string
}

interface HeaderProps {
  user: User | null
  onLogout: () => void
}

export function Header({ user, onLogout }: HeaderProps) {
  const [showUserDropdown, setShowUserDropdown] = useState(false)
  const router = useRouter()

  const handleLogin = () => {
    router.push('/login')
  }

  const handleSignup = () => {
    router.push('/auth/signup')
  }

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/80 border-b border-gray-100">
      <div className="container mx-auto px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Logo Section */}
          <div className="flex items-center gap-3">
            <div 
              className="w-8 h-8 bg-gradient-to-br from-gray-900 to-gray-700 rounded-lg flex items-center justify-center cursor-pointer hover:from-gray-800 hover:to-gray-600 transition-all duration-200 shadow-sm"
              onClick={() => router.push('/')}
              title="Go to Home"
            >
              <span className="text-sm font-bold text-white">G</span>
            </div>
            <span className="text-lg font-semibold text-gray-900 tracking-tight">GenDesigns</span>
          </div>
          
          {/* User Section */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  className="w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center hover:from-gray-200 hover:to-gray-300 transition-all duration-200 overflow-hidden shadow-sm border border-gray-200"
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                >
                  {user.avatarUrl ? (
                    <img 
                      src={user.avatarUrl} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs font-medium text-gray-700">
                      {user.fullName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                    </span>
                  )}
                </button>
                
                {showUserDropdown && (
                  <div className="absolute right-0 top-10 bg-white border border-gray-200 rounded-xl shadow-xl py-2 min-w-[200px] z-50 backdrop-blur-sm">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-semibold text-sm text-gray-900">{user.fullName}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    <button
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150"
                      onClick={() => {
                        setShowUserDropdown(false)
                        router.push('/profile')
                      }}
                    >
                      Profile
                    </button>
                    <button
                      className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors duration-150"
                      onClick={() => {
                        setShowUserDropdown(false)
                        onLogout()
                      }}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleLogin}
                  className="text-gray-600 hover:text-gray-900 hover:bg-gray-100 px-4 py-1.5 text-sm font-medium transition-all duration-200"
                >
                  Login
                </Button>
                <Button 
                  size="sm" 
                  onClick={handleSignup}
                  className="bg-gray-900 hover:bg-gray-800 text-white px-4 py-1.5 text-sm font-medium transition-all duration-200 shadow-sm"
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
