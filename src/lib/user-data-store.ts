import { createClient } from '@/lib/supabase/client'

// User data interface matching your database schema
export interface UserData {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  provider: 'email' | 'google'
  credits_balance: number
  created_at: string
  updated_at: string
}

// Client-side user data operations
export class UserDataStore {
  private supabase = createClient()

  // Create user profile in database
  async createUserProfile(authUser: any): Promise<{ data: UserData | null; error: any }> {
    try {
      const { data, error } = await this.supabase
        .from('users')
        .insert({
          id: authUser.id,
          email: authUser.email,
          full_name: authUser.user_metadata?.full_name || '',
          avatar_url: authUser.user_metadata?.avatar_url || '',
          provider: authUser.app_metadata?.provider || 'email',
          credits_balance: 100, // Starting free credits
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (error) {
        console.log('Create user profile error:', error)
        return { data: null, error }
      }

      return { data, error: null }
    } catch (err: any) {
      console.log('Create user profile error:', err)
      return { data: null, error: err }
    }
  }

  // Get user profile from database
  async getUserProfile(userId: string): Promise<{ data: UserData | null; error: any }> {
    try {
      const { data, error } = await this.supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.log('Get user profile error:', error)
        return { data: null, error }
      }

      return { data, error: null }
    } catch (err: any) {
      console.log('Get user profile error:', err)
      return { data: null, error: err }
    }
  }
}

// Create singleton instance
export const userDataStore = new UserDataStore()
