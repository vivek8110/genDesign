import { createClient } from '@/lib/supabase/server'

// Server-side auth utilities
export const getServerSession = async () => {
  try {
    const supabase = await createClient()
    const { data: { session }, error } = await supabase.auth.getSession()
    
    if (error) {
      console.log('Get server session error:', error)
      return { session: null, error }
    }

    return { session, error: null }
  } catch (err: any) {
    console.log('Get server session error:', err)
    return { session: null, error: err }
  }
}

