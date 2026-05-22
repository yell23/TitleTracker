import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { UserRole } from '../../lib/supabase'

interface RoleGuardProps {
  children: React.ReactNode
  allowedRoles: UserRole[]
}

export default function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const { role } = useAuthStore()

  // If role is null, we assume ProtectedRoute handles the unauthenticated state
  // and they shouldn't even be here, or it's still loading.
  if (!role) {
    return null
  }

  if (!allowedRoles.includes(role)) {
    // If not allowed, redirect to their appropriate default dashboard
    if (role === 'super_admin' || role === 'lawyer') {
      return <Navigate to="/admin/dashboard" replace />
    } else if (role === 'staff') {
      return <Navigate to="/admin/services" replace />
    } else {
      return <Navigate to="/client/dashboard" replace />
    }
  }

  return <>{children ? children : <Outlet />}</>
}
