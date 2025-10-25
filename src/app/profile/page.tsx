'use client'

import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EditProfileModal } from '@/components/edit-profile-modal'
import { ConfirmationModal } from '@/components/confirmation-modal'
import { ArrowLeft, Camera, Trash2, Grid, Bookmark, Plus, Share2, Settings, Users, Heart } from 'lucide-react'

interface Project {
  id: string
  name: string
  description?: string
  createdAt: string
  updatedAt: string
}

export default function ProfilePage() {
  const { user, isLoading, refreshUser } = useAuth()
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoadingProjects, setIsLoadingProjects] = useState(true)
  const [activeTab, setActiveTab] = useState<'published' | 'liked'>('published')
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isDeletingAvatar, setIsDeletingAvatar] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login')
      return
    }

    if (user) {
      loadProjects()
    }
  }, [user, isLoading, router])

  const loadProjects = async () => {
    try {
      const response = await fetch('/api/chat', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setProjects(data.projects || [])
      }
    } catch (error) {
      console.error('Error loading projects:', error)
    } finally {
      setIsLoadingProjects(false)
    }
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${user?.fullName}'s Profile - WowArt`,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert('Profile link copied to clipboard!')
    }
  }

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB')
      return
    }

    setIsUploadingAvatar(true)

    try {
      const formData = new FormData()
      formData.append('avatar', file)

      const response = await fetch('/api/user/avatar', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: formData
      })

      if (response.ok) {
        const data = await response.json()
        await refreshUser() // Refresh user data to get new avatar
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to upload avatar')
      }
    } catch (error) {
      console.error('Error uploading avatar:', error)
      alert('Failed to upload avatar')
    } finally {
      setIsUploadingAvatar(false)
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleRemoveAvatar = async () => {
    setIsDeletingAvatar(true)

    try {
      const response = await fetch('/api/user/avatar', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        }
      })

      if (response.ok) {
        await refreshUser() // Refresh user data
        setShowDeleteModal(false) // Close modal on success
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to remove avatar')
      }
    } catch (error) {
      console.error('Error removing avatar:', error)
      alert('Failed to remove avatar')
    } finally {
      setIsDeletingAvatar(false)
    }
  }

  const handleProfileSave = async (updatedUser: any) => {
    // Refresh user data to get the latest information
    await refreshUser()
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div 
                className="w-10 h-10 bg-primary rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors"
                onClick={() => router.push('/')}
                title="Go to Home"
              >
                <span className="text-lg font-bold text-primary-foreground">W</span>
              </div>
              <span className="text-xl font-semibold">WowArt</span>
            </div>
            
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm">
                English
              </Button>
              <Button variant="ghost" size="sm">
                Invite Friends
              </Button>
              <span className="text-sm text-muted-foreground">⚡ 200</span>
              <Button size="sm">Upgrade</Button>
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center overflow-hidden">
                {user?.avatarUrl ? (
                  <img 
                    src={user.avatarUrl} 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-medium text-primary-foreground">
                    {user?.fullName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Full Width Profile Content */}
      <div className="w-full">
        {/* Hero Profile Section */}
        <div className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 border-b border-border">
          <div className="container mx-auto px-6 py-16">
            <div className="flex flex-col lg:flex-row items-center lg:items-start gap-12 max-w-6xl mx-auto">
              
              {/* Left Side - Avatar & Tab Controls */}
              <div className="flex flex-col items-center lg:items-start">
                {/* Avatar Section */}
                <div className="relative group mb-8">
                  <div className={`w-40 h-40 rounded-full overflow-hidden bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center border-4 border-background shadow-2xl transition-all duration-300 ${
                    isUploadingAvatar ? 'opacity-75 scale-95' : ''
                  }`}>
                    {user?.avatarUrl ? (
                      <img 
                        src={user.avatarUrl} 
                        alt="Profile" 
                        className={`w-full h-full object-cover transition-all duration-300 ${
                          isUploadingAvatar ? 'opacity-50' : ''
                        }`}
                      />
                    ) : (
                      <span className={`text-5xl font-bold text-primary-foreground transition-all duration-300 ${
                        isUploadingAvatar ? 'opacity-50' : ''
                      }`}>
                        {user?.fullName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
                      </span>
                    )}
                  </div>
                  {/* Upload overlay - show on hover OR when uploading */}
                  <div className={`absolute inset-0 rounded-full bg-black/50 transition-all duration-300 flex items-center justify-center ${
                    isUploadingAvatar ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-white hover:bg-white/20"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploadingAvatar}
                    >
                      {isUploadingAvatar ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                      ) : (
                        <Camera className="h-5 w-5" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Avatar Actions */}
                <div className="flex gap-3 mb-8">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    className="bg-background/80 backdrop-blur-sm min-w-[140px]"
                  >
                    {isUploadingAvatar ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent mr-2" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Camera className="h-4 w-4 mr-2" />
                        {user?.avatarUrl ? 'Change Avatar' : 'Upload Avatar'}
                      </>
                    )}
                  </Button>
                  {user?.avatarUrl && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowDeleteModal(true)}
                      disabled={isUploadingAvatar || isDeletingAvatar}
                      className="bg-background/80 backdrop-blur-sm hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />

                {/* Tab Controls - Moved to Left */}
                <div className="flex gap-1 bg-background/60 backdrop-blur-sm p-1 rounded-xl border border-border/50">
                  <button
                    className={`px-6 py-3 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                      activeTab === 'published'
                        ? 'bg-primary text-primary-foreground shadow-lg'
                        : 'text-muted-foreground hover:text-foreground hover:bg-background/80'
                    }`}
                    onClick={() => setActiveTab('published')}
                  >
                    <Grid className="h-4 w-4" />
                    Published
                  </button>
                  <button
                    className={`px-6 py-3 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                      activeTab === 'liked'
                        ? 'bg-primary text-primary-foreground shadow-lg'
                        : 'text-muted-foreground hover:text-foreground hover:bg-background/80'
                    }`}
                    onClick={() => setActiveTab('liked')}
                  >
                    <Bookmark className="h-4 w-4" />
                    Liked
                  </button>
                </div>
              </div>

              {/* Right Side - User Info & Stats */}
              <div className="flex-1 text-center lg:text-left">
                {/* User Details */}
                <div className="mb-8">
                  <h1 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                    {user?.fullName}
                  </h1>
                  <p className="text-lg text-muted-foreground mb-2">{user?.email}</p>
                  <p className="text-sm text-muted-foreground">
                    Member since {new Date(user?.createdAt || '').toLocaleDateString('en-US', { 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </p>
                </div>

                {/* Stats Grid
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mb-8">
                  <Card className="p-6 text-center bg-background/60 backdrop-blur-sm border-border/50 hover:shadow-lg transition-all duration-200">
                    <div className="text-3xl font-bold text-primary mb-2">{projects.length}</div>
                    <div className="text-sm text-muted-foreground font-medium">Projects</div>
                  </Card>
                  <Card className="p-6 text-center bg-background/60 backdrop-blur-sm border-border/50 hover:shadow-lg transition-all duration-200">
                    <div className="text-3xl font-bold text-primary mb-2">0</div>
                    <div className="text-sm text-muted-foreground font-medium">Following</div>
                  </Card>
                  <Card className="p-6 text-center bg-background/60 backdrop-blur-sm border-border/50 hover:shadow-lg transition-all duration-200 col-span-2 sm:col-span-1">
                    <div className="text-3xl font-bold text-primary mb-2">0</div>
                    <div className="text-sm text-muted-foreground font-medium">Followers</div>
                  </Card>
                </div> */}

                {/* Action Buttons */}
                <div className="flex flex-wrap justify-center lg:justify-start gap-4">
                  <Button 
                    size="lg" 
                    onClick={() => router.push('/')}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Create New Project
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={handleShare}
                    className="bg-background/80 backdrop-blur-sm hover:bg-background border-border/50"
                  >
                    <Share2 className="h-5 w-5 mr-2" />
                    Share Profile
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={() => setShowEditModal(true)}
                    className="bg-background/80 backdrop-blur-sm hover:bg-background border-border/50"
                  >
                    <Settings className="h-5 w-5 mr-2" />
                    Edit Profile
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Projects Section - Full Width */}
        <div className="w-full py-12">
          <div className="container mx-auto px-6">
            {/* Section Header */}
            <div className="flex items-center justify-between mb-8 max-w-6xl mx-auto">
              <div>
                <h2 className="text-2xl font-bold mb-2">
                  {activeTab === 'published' ? 'My Projects' : 'Liked Projects'}
                </h2>
                <p className="text-muted-foreground">
                  {activeTab === 'published' 
                    ? `${projects.length} projects created` 
                    : 'Projects you\'ve liked will appear here'
                  }
                </p>
              </div>
            </div>

            {/* Projects Grid - Full Width */}
            <div className="max-w-6xl mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                {isLoadingProjects ? (
                  <>
                    {Array.from({ length: 10 }).map((_, index) => (
                      <Card key={`skeleton-${index}`} className="aspect-[4/3] overflow-hidden">
                        <div className="p-4 h-full flex flex-col">
                          <div className="flex-1 bg-muted rounded-lg mb-4 animate-pulse"></div>
                          <div className="space-y-2">
                            <div className="h-4 bg-muted rounded animate-pulse"></div>
                            <div className="h-3 bg-muted rounded w-3/4 animate-pulse"></div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </>
                ) : projects.length > 0 ? (
                  projects.map((project) => (
                    <Card 
                      key={project.id} 
                      className="aspect-[4/3] group cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden border-border/50 bg-background/80 backdrop-blur-sm"
                    >
                      <div className="p-4 h-full flex flex-col">
                        <div className="flex-1 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 rounded-lg mb-4 flex items-center justify-center group-hover:from-primary/20 group-hover:via-secondary/20 group-hover:to-accent/20 transition-all duration-300">
                          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center group-hover:bg-primary/30 transition-all duration-300 group-hover:scale-110">
                            <Grid className="h-8 w-8 text-primary" />
                          </div>
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm mb-1 group-hover:text-primary transition-colors line-clamp-2">
                            {project.name}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            Created {new Date(project.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full text-center py-20">
                    <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-6">
                      {activeTab === 'published' ? (
                        <Grid className="h-10 w-10 text-muted-foreground" />
                      ) : (
                        <Bookmark className="h-10 w-10 text-muted-foreground" />
                      )}
                    </div>
                    <h3 className="text-xl font-semibold mb-3">
                      {activeTab === 'published' ? 'No projects yet' : 'No liked projects'}
                    </h3>
                    <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                      {activeTab === 'published' 
                        ? 'Ready to bring your ideas to life? Create your first project and start designing!' 
                        : 'Discover amazing projects from the community and save your favorites here.'
                      }
                    </p>
                    {activeTab === 'published' && (
                      <Button 
                        onClick={() => router.push('/')}
                        size="lg"
                        className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-200"
                      >
                        <Plus className="h-5 w-5 mr-2" />
                        Create Your First Project
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Avatar Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleRemoveAvatar}
        title="Delete Avatar"
        description="Are you sure you want to remove your profile picture? This action cannot be undone."
        confirmText="Delete Avatar"
        cancelText="Cancel"
        variant="destructive"
        isLoading={isDeletingAvatar}
      />

      {/* Edit Profile Modal */}
      {user && (
        <EditProfileModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          user={user}
          onSave={handleProfileSave}
        />
      )}
    </div>
  )
}