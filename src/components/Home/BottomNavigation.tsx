"use client"

import { Button } from "@/components/ui/button"
import { Home, FolderOpen, Users, Menu } from "lucide-react"

interface BottomNavigationProps {
  activeTab: string
  onTabClick: (tab: string) => void
}

export function BottomNavigation({ activeTab, onTabClick }: BottomNavigationProps) {
  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
      <div className="flex items-center gap-2 bg-card border border-border rounded-full px-4 py-2 shadow-lg">
        {/* Home */}
        <Button
          variant={activeTab === "home" ? "default" : "ghost"}
          size="sm"
          onClick={() => onTabClick("home")}
          className="h-10 w-10 p-0 rounded-full"
          title="Home"
        >
          <Home className="h-4 w-4" />
        </Button>

        {/* Recent Projects */}
        <Button
          variant={activeTab === "projects" ? "default" : "ghost"}
          size="sm"
          onClick={() => onTabClick("projects")}
          className="h-10 w-10 p-0 rounded-full"
          title="Recent Projects"
        >
          <FolderOpen className="h-4 w-4" />
        </Button>

        {/* Separator */}
        <div className="w-px h-6 bg-border mx-1"></div>

        {/* Created by Community */}
        <Button
          variant={activeTab === "community" ? "default" : "ghost"}
          size="sm"
          onClick={() => onTabClick("community")}
          className="h-10 w-10 p-0 rounded-full"
          title="Created by Community"
        >
          <Users className="h-4 w-4" />
        </Button>

        {/* Menu */}
        <Button
          variant={activeTab === "menu" ? "default" : "ghost"}
          size="sm"
          onClick={() => onTabClick("menu")}
          className="h-10 w-10 p-0 rounded-full"
          title="Menu"
        >
          <Menu className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
