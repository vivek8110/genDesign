export interface GeneratedImage {
  id: string
  url: string
  prompt: string
  model: string
  style?: string
  createdAt: string
}

export interface Project {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  userId: string
  visibility: 'public' | 'private'
  agentId: string
  lastContext?: any
  images?: Array<{
    id: string
    storagePath: string
    publicUrl: string
    createdAt: Date
  }>
  imageCount?: number
}

export interface User {
  id: string
  email: string
  fullName?: string
  avatarUrl?: string
}
