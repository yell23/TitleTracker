import React, { useState } from 'react'
import { useProfiles, useManageUserAccess, Profile } from '../../hooks/useProfiles'
import { Search, Mail, ShieldAlert, Shield, UserCog, AlertTriangle, UserCheck, UserX } from 'lucide-react'
import EmptyState from '../../components/ui/EmptyState'
import SkeletonTable from '../../components/ui/SkeletonTable'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '../../store/authStore'

export default function Users() {
  const { profile: currentUser } = useAuthStore()
  // Fetch only staff, lawyers, and super_admins
  const { data: users, isLoading } = useProfiles(['super_admin', 'lawyer', 'staff'])
  const manageAccess = useManageUserAccess()
  const [searchTerm, setSearchTerm] = useState('')

  const filteredUsers = users?.filter(user => 
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleRoleChange = async (userId: string, newRole: 'super_admin' | 'lawyer' | 'staff' | 'client') => {
    if (userId === currentUser?.id) {
      toast.error("You cannot change your own role.")
      return
    }

    try {
      await manageAccess.mutateAsync({
        id: userId,
        role: newRole
      })
      toast.success('User role updated successfully')
    } catch (error: any) {
      toast.error('Failed to update user role')
    }
  }

  const handleToggleStatus = async (user: Profile) => {
    if (user.id === currentUser?.id) {
      toast.error("You cannot deactivate your own account.")
      return
    }

    try {
      await manageAccess.mutateAsync({
        id: user.id,
        is_active: !user.is_active
      })
      toast.success(`User ${user.full_name} is now ${!user.is_active ? 'active' : 'inactive'}`)
    } catch (error: any) {
      toast.error('Failed to update user status')
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <ShieldAlert className="w-6 h-6 mr-2 text-primary" />
            Users Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Manage system access, roles, and permissions for the internal team.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search team members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-64 pl-9 pr-4 py-2 bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none transition-all dark:text-white"
          />
        </div>
      </div>

      {/* Warning Banner */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 rounded-r-xl flex items-start">
        <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 mr-3 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-500">Super Admin Access Only</h3>
          <p className="text-xs text-yellow-700 dark:text-yellow-600 mt-1">
            Changing a user's role grants them immediate access to sensitive client data. Deactivating a user immediately revokes all system access.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="glass-card-light dark:glass-card-dark rounded-2xl border border-gray-200 dark:border-dark-border overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <SkeletonTable rows={5} columns={4} />
          </div>
        ) : filteredUsers?.length === 0 ? (
          <div className="py-12">
            <EmptyState
              icon={UserCog}
              title="No users found"
              description={searchTerm ? "No team members match your search criteria." : "There are no team members registered."}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-dark-border bg-gray-50/50 dark:bg-dark-surface/50">
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">User</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Access Role</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-dark-border">
                <AnimatePresence>
                  {filteredUsers?.map((user) => {
                    const isSelf = user.id === currentUser?.id;

                    return (
                      <motion.tr 
                        key={user.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className={`hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors group ${isSelf ? 'bg-primary/5 dark:bg-primary/5' : ''}`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-dark-bg border border-gray-200 dark:border-dark-border flex items-center justify-center flex-shrink-0 overflow-hidden">
                              {user.avatar_url ? (
                                <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-gray-500 dark:text-gray-400 font-bold text-sm uppercase">
                                  {user.full_name?.charAt(0) || 'U'}
                                </span>
                              )}
                            </div>
                            <div>
                              <div className="flex items-center space-x-2">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">{user.full_name}</p>
                                {isSelf && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary text-white">
                                    You
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                <Mail className="w-3 h-3 mr-1" />
                                {user.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={user.role}
                            onChange={(e) => handleRoleChange(user.id, e.target.value as any)}
                            disabled={isSelf || manageAccess.isPending}
                            className={`text-sm rounded-lg border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-bg px-3 py-1.5 outline-none focus:ring-2 focus:ring-primary/30 transition-all ${
                              isSelf ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                            }`}
                          >
                            <option value="super_admin">Super Admin</option>
                            <option value="lawyer">Lawyer</option>
                            <option value="staff">Staff</option>
                            <option value="client">Demote to Client</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                            user.is_active 
                              ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800'
                              : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
                          }`}>
                            {user.is_active ? 'Active' : 'Revoked'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleToggleStatus(user)}
                            disabled={isSelf || manageAccess.isPending}
                            className={`p-2 rounded-lg transition-colors ${
                              isSelf 
                                ? 'text-gray-300 dark:text-gray-700 cursor-not-allowed' 
                                : 'text-gray-400 hover:text-primary dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10'
                            }`}
                            title={user.is_active ? "Revoke Access" : "Restore Access"}
                          >
                            {user.is_active ? <ShieldAlert className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                          </button>
                        </td>
                      </motion.tr>
                    )
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
