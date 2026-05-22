import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../store/authStore'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'

export const useAuth = () => {
  const { setUser, setProfile, setRole, setLoading } = useAuthStore()
  const [isAuthenticating, setIsAuthenticating] = useState(false)
  const navigate = useNavigate()

  const login = async (email: string, password: string) => {
    setIsAuthenticating(true)
    setLoading(true)
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (authError) throw authError

      if (authData.user) {
        setUser({ id: authData.user.id, email: authData.user.email! })
        
        // Fetch profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authData.user.id)
          .single()

        if (profileError) throw profileError

        if (profileData) {
          setProfile(profileData)
          setRole(profileData.role)
          
          toast.success('Successfully logged in!')
          
          // Redirect based on role
          if (['super_admin', 'lawyer'].includes(profileData.role)) {
            navigate('/admin/dashboard')
          } else if (profileData.role === 'staff') {
            navigate('/admin/services')
          } else {
            navigate('/client/dashboard')
          }
        }
      }
    } catch (error: any) {
      console.error('Login error:', error)
      toast.error(error.message || 'Failed to login')
    } finally {
      setIsAuthenticating(false)
      setLoading(false)
    }
  }

  const logout = async () => {
    setIsAuthenticating(true)
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      
      const { logout: clearStore } = useAuthStore.getState()
      clearStore()
      navigate('/login')
      toast.success('Successfully logged out')
    } catch (error: any) {
      console.error('Logout error:', error)
      toast.error(error.message || 'Failed to logout')
    } finally {
      setIsAuthenticating(false)
    }
  }

  const resetPassword = async (email: string) => {
    setIsAuthenticating(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) throw error
      toast.success('Password reset email sent!')
    } catch (error: any) {
      console.error('Reset password error:', error)
      toast.error(error.message || 'Failed to send reset email')
    } finally {
      setIsAuthenticating(false)
    }
  }

  return {
    login,
    logout,
    resetPassword,
    isAuthenticating
  }
}
