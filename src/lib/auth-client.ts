import { createClient } from '@/lib/supabase/client'
import { redirect } from 'next/navigation'

// Enhanced auth methods with better error handling
export const signIn = {
  email: async ({ email, password }: { email: string; password: string }) => {
    try {
      const supabase = await createClient()
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        return { error }
      }
      return { data, error: null }
    } catch (err: any) {
      console.log('Auth error:', err)
      return { error: err }
    }
  },

  social: async ({ provider, callbackURL }: { provider: string; callbackURL?: string }) => {
    try {
      const supabase = await createClient()
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${process.env.NEXT_PUBLIC_FRONTEND_URL}/auth/callback`,
        }
      });

      if (error) {
        return { error }
      }

      return { data, error: null }
    } catch (err: any) {
      return { error: err }
    }
  }
}

export const signUp = async ({ email, password, name }: { email: string; password: string; name?: string }) => {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name || '',
        }
      }
    })

    if (error) {
      return { error }
    }
    return { data, error: null }
  } catch (err: any) {
    console.log('Sign up error:', err)
    return { error: err }
  }
}

export const signOut = async () => {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export const forgetPassword = async ({ email }: { email: string }) => {
  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    })

    if (error) {
      return { error }
    }

    return { error: null }
  } catch (err: any) {
    return { error: err }
  }
}

export const resetPassword = async ({ password }: { password: string }) => {
  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.updateUser({
      password
    })

    if (error) {
      return { error }
    }

    return { error: null }
  } catch (err: any) {
    return { error: err }
  }
}
