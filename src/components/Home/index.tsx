"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Header } from "./Header"
import { Hero, HeroRef } from "./Hero"
import { ProjectsSection } from "./ProjectsSection"
import { ProjectFeed } from "./ProjectFeed"
import { AgentPresets } from "./AgentPresets"
import { BottomNavigation } from "./BottomNavigation"
import { MenuModal } from "./MenuModal"
import { ConfirmationModal } from "@/components/ui/confirmation-modal"
import { User, Project } from "./types"
import { CATEGORIES, MODAL_TO_TOOL_MAPPING } from "@/constant"
import { SimpleChatInput } from "./SimpleChatInput"
import { DEFAULT_CHAT_MODEL, DEFAULT_IMAGE_MODEL } from "@/lib/ai/provider-config"
import { DEFAULT_AGENT_ID } from "@/constant"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { usePresets } from "@/hooks/use-presets"
import { useProjects } from "@/hooks/use-projects"

interface HomePageProps {
  session: any;
  modelIdFromCookie?: string;
  agentFromCookie?: string;
}

export function HomePage({ session, modelIdFromCookie, agentFromCookie }: HomePageProps) {
  console.log("🚀 ~ HomePage ~ agentFromCookie:", agentFromCookie)
  const [activeTab, setActiveTab] = useState("home")
  const [showMenuModal, setShowMenuModal] = useState(false)
  const [isCreatingProject, setIsCreatingProject] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean
    projectId: string | null
    projectName: string
  }>({
    isOpen: false,
    projectId: null,
    projectName: ""
  })
  const [activeCategory, setActiveCategory] = useState("All")
  const [inputValue, setInputValue] = useState("")
  const [selectedAgentId, setSelectedAgentId] = useState(agentFromCookie)
  const { presets, isLoading: isLoadingPresets, error: presetsError } = usePresets()
  console.log("🚀 ~ HomePage ~ presets:", presets)
  const { projects, isLoading: isLoadingProjects, error: projectsError } = useProjects()
  const heroRef = useRef<HeroRef>(null)
  const router = useRouter()

  // Set default agent when presets are loaded
  useEffect(() => {
    if (presets.length > 0 ) {
      setSelectedAgentId(presets[0]?.agentId||agentFromCookie)
    }
  }, [presets])

  // Initialize user data
  useEffect(() => {
    if (session?.user) {
      setUser({
        id: session.user.id,
        email: session.user.email || '',
        fullName: session.user.user_metadata?.full_name || session.user.email || 'User',
        avatarUrl: session.user.user_metadata?.avatar_url
      })
      setIsLoading(false)
    }
  }, [session])

  const handleNewProject = async () => {
    if (!user || isCreatingProject) {
      if (!user) {
        // Redirect to login if not authenticated
        router.push('/login')
      }
      return
    }

    setIsCreatingProject(true)

    try {
      // Create new chat/project via API
      const response = await fetch('/api/chat/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: "Untitled Project",
          visibility: "private",
          agentId: selectedAgentId
        })
      })

      if (response.ok) {
        const newProject = await response.json()
        // Navigate to chat with the new project
        router.push(`/chat/${newProject.id}`)
      } else {
        throw new Error('Failed to create project')
      }
    } catch (error) {
      console.error('Error creating project:', error)
      alert('Failed to create project. Please try again.')
    } finally {
      setIsCreatingProject(false)
    }
  }

 

  const handleDeleteProject = (projectId: string) => {
    const project = projects.find(p => p.id === projectId)
    if (project) {
      setDeleteModal({
        isOpen: true,
        projectId: projectId,
        projectName: project.title
      })
    }
  }

  const confirmDeleteProject = async () => {
    if (deleteModal.projectId) {
      try {
        // Delete project via API
        const response = await fetch(`/api/chat/${deleteModal.projectId}`, {
          method: 'DELETE'
        })

        if (response.ok) {
          // Project deleted successfully, the useProjects hook will refetch
          console.log('Project deleted successfully')
        } else {
          throw new Error('Failed to delete project')
        }
      } catch (error) {
        console.error('Error deleting project:', error)
        alert('Failed to delete project. Please try again.')
      }
    }
  }

  const closeDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      projectId: null,
      projectName: ""
    })
  }

  const handleSeeAll = () => {
    // Navigate to all projects page
    router.push('/projects')
  }

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category)
  }

  const handleAgentSelect = (preset: any) => {
    console.log('Selected preset:', preset)
    
    // Set the instruction prompt as input value
    setInputValue(preset.prompt)
    setSelectedAgentId(preset.agentId)
    
 
    
    // Update the Hero component
    if (heroRef.current) {
      heroRef.current.setInputValue(preset.prompt)
    }
  }

  const handleLogout = () => {
    setUser(null)
    router.push('/login')
  }

  const handleTabClick = (tab: string) => {
    setActiveTab(tab)
    
    // Scroll to relevant sections
    switch (tab) {
      case "home":
        window.scrollTo({ top: 0, behavior: 'smooth' })
        break
      case "projects":
        router.push('/projects')
        break
      case "community":
        // Navigate to community/profile page
        router.push('/profile')
        break
      case "menu":
        setShowMenuModal(true)
        break
    }
  }


  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading..." />
  }

  return (
    <div className="min-h-screen bg-background">
      <Header user={user} onLogout={handleLogout} />

      <main className="container  mx-auto px-6 py-12 lg:px-16">
        {/* <Hero 
          ref={heroRef}
          user={user}
          externalValue={inputValue}
          externalTool={selectedTool || undefined}
        /> */}
        <SimpleChatInput
          initialChatModel={modelIdFromCookie || DEFAULT_IMAGE_MODEL}
          initialAgentId={selectedAgentId||agentFromCookie}
          session={session}
          inputvalue={inputValue}
        />

        {/* Agent Presets Section */}
        <AgentPresets onAgentSelect={handleAgentSelect} presets={presets} isLoading={isLoadingPresets}/>
         

        <ProjectsSection
          user={user}
          projects={projects}
          isCreatingProject={isCreatingProject}
          isLoadingProjects={isLoadingProjects}
          onNewProject={handleNewProject}
          onDeleteProject={handleDeleteProject}
          onSeeAll={handleSeeAll}
        />

        {/* Project Feed Section */}
        <section className="mt-20">
          {/* Navigation Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Discover Creative Projects</h2>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500 font-medium">Created by ---</span>
              </div>
            </div>
            
            {/* Category Navigation */}
            <div className="flex items-center gap-8 overflow-x-auto pb-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryChange(category)}
                  className={`whitespace-nowrap px-1 py-2 text-sm font-medium transition-colors duration-200 hover:cursor-pointer ${
                    activeCategory === category
                      ? 'text-gray-900 border-b-2 border-gray-900' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
          
          <ProjectFeed
            activeCategory={activeCategory}
            onLike={(id) => console.log('Liked project:', id)}
            onShare={(id) => console.log('Shared project:', id)}
            onView={(id) => console.log('Viewed project:', id)}
          />
        </section>
      </main>

      <BottomNavigation 
        activeTab={activeTab}
        onTabClick={handleTabClick}
      />

      <MenuModal 
        isOpen={showMenuModal}
        onClose={() => setShowMenuModal(false)}
      />

      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        onConfirm={confirmDeleteProject}
        title="Confirm Delete"
        description={`Are you sure you want to delete "${deleteModal.projectName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  )
}
