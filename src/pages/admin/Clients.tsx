import React, { useState } from 'react'
import { useProfiles, useUpdateProfile, Profile } from '../../hooks/useProfiles'
import { Search, Mail, Phone, MapPin, MoreHorizontal, UserX, UserCheck, ShieldAlert } from 'lucide-react'
import EmptyState from '../../components/ui/EmptyState'
import SkeletonTable from '../../components/ui/SkeletonTable'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'

export default function Clients() {
  const { data: clients, isLoading } = useProfiles(['client'])
  const updateProfile = useUpdateProfile()
  const [searchTerm, setSearchTerm] = useState('')
  const [editingClient, setEditingClient] = useState<Profile | null>(null)

  const filteredClients = clients?.filter(client => 
    client.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.phone?.includes(searchTerm)
  )

  const handleToggleStatus = async (client: Profile) => {
    try {
      await updateProfile.mutateAsync({
        id: client.id,
        updates: { is_active: !client.is_active }
      })
      toast.success(`Client ${client.full_name} is now ${!client.is_active ? 'active' : 'inactive'}`)
    } catch (error: any) {
      toast.error('Failed to update client status')
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Clients Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            View and manage all registered clients in the system.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search clients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-64 pl-9 pr-4 py-2 bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none transition-all dark:text-white"
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="glass-card-light dark:glass-card-dark rounded-2xl border border-gray-200 dark:border-dark-border overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <SkeletonTable rows={5} columns={5} />
          </div>
        ) : filteredClients?.length === 0 ? (
          <div className="py-12">
            <EmptyState
              icon={UserX}
              title="No clients found"
              description={searchTerm ? "No clients match your search criteria." : "There are no registered clients yet."}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-dark-border bg-gray-50/50 dark:bg-dark-surface/50">
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Client</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">Address</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-dark-border">
                <AnimatePresence>
                  {filteredClients?.map((client) => (
                    <motion.tr 
                      key={client.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {client.avatar_url ? (
                              <img src={client.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-primary font-bold text-sm uppercase">
                                {client.full_name?.charAt(0) || 'C'}
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{client.full_name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Joined {new Date(client.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                            <Mail className="w-3.5 h-3.5 mr-2 text-gray-400" />
                            {client.email}
                          </div>
                          {client.phone && (
                            <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                              <Phone className="w-3.5 h-3.5 mr-2 text-gray-400" />
                              {client.phone}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        {client.address ? (
                          <div className="flex items-start text-sm text-gray-600 dark:text-gray-300 max-w-xs">
                            <MapPin className="w-3.5 h-3.5 mr-2 text-gray-400 flex-shrink-0 mt-0.5" />
                            <span className="truncate">{client.address}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400 italic">Not provided</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                          client.is_active 
                            ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800'
                            : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
                        }`}>
                          {client.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleToggleStatus(client)}
                          disabled={updateProfile.isPending}
                          className="p-2 text-gray-400 hover:text-primary dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors"
                          title={client.is_active ? "Deactivate Client" : "Activate Client"}
                        >
                          {client.is_active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
