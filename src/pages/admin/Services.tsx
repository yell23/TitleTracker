import React, { useState } from 'react'
import { Plus, Search, Eye, Trash2, Archive, RefreshCw, X, Loader2, Calendar, User, Clock, FileText, CheckCircle2 } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import ServiceForm from '../../components/services/ServiceForm'
import StageUpdater from '../../components/services/StageUpdater'
import { useServices, useServiceDetails, useArchiveService, useDeleteService, useUpdateService, useUpdateStage } from '../../hooks/useServices'
import { useProfiles } from '../../hooks/useProfiles'
import { useAuthStore } from '../../store/authStore'
import SkeletonTable from '../../components/ui/SkeletonTable'
import EmptyState from '../../components/ui/EmptyState'
import { toast } from 'react-hot-toast'
import { Link } from 'react-router-dom'

export default function Services() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'active' | 'archived' | 'all'>('active')
  const [statusFilter, setStatusFilter] = useState('all')

  const { user } = useAuthStore()

  // Queries & Mutations
  const { data: services, isLoading, error } = useServices({
    is_archived: activeTab === 'all' ? undefined : activeTab === 'archived'
  })

  // Selected Service Details Query
  const { data: details, isLoading: isLoadingDetails } = useServiceDetails(selectedServiceId || '', false)
  
  // Assignee Dropdowns Queries
  const { data: lawyers } = useProfiles(['lawyer'])
  const { data: staffList } = useProfiles(['staff'])

  const archiveMutation = useArchiveService()
  const deleteMutation = useDeleteService()
  const updateServiceMutation = useUpdateService()
  const updateStageMutation = useUpdateStage()

  const handleToggleArchive = async (id: string, currentArchived: boolean) => {
    try {
      await archiveMutation.mutateAsync({ id, is_archived: !currentArchived })
      toast.success(currentArchived ? 'Service restored successfully' : 'Service archived successfully')
    } catch (err: any) {
      toast.error(err.message || 'Failed to update archive status')
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this service? All tracking history and stages will be lost.')) return
    try {
      await deleteMutation.mutateAsync(id)
      if (selectedServiceId === id) setSelectedServiceId(null)
      toast.success('Service deleted successfully')
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete service')
    }
  }

  const handleUpdateServiceField = async (field: string, value: any) => {
    if (!selectedServiceId) return
    try {
      await updateServiceMutation.mutateAsync({
        id: selectedServiceId,
        updates: { [field]: value }
      })
      toast.success('Service updated successfully')
    } catch (err: any) {
      toast.error(err.message || 'Failed to update service')
    }
  }

  const handleUpdateStage = async (stageId: string, status: any, remarks: string) => {
    try {
      await updateStageMutation.mutateAsync({
        stageId,
        status,
        remarks,
        completedBy: user?.id
      })
      toast.success('Stage updated successfully')
    } catch (err: any) {
      toast.error(err.message || 'Failed to update stage')
      throw err
    }
  }

  const filteredServices = services?.filter(s => {
    const matchesSearch = 
      s.tracking_number.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (s.client?.full_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.title || '').toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' ? true : s.status === statusFilter

    return matchesSearch && matchesStatus
  }) || []

  return (
    <div className="space-y-6 animate-fade-in pb-10 relative">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Services</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage all legal services and track their progress.</p>
        </div>
        <button 
          onClick={() => setIsFormOpen(true)}
          className="flex items-center justify-center px-4 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-semibold rounded-xl shadow-sm transition-all"
        >
          <Plus className="w-5 h-5 mr-1.5" />
          New Service
        </button>
      </div>

      {/* Filters and Search */}
      <div className="glass-card-light dark:glass-card-dark p-4 bg-white/70 dark:bg-dark-surface/75 border border-gray-100 dark:border-dark-border rounded-2xl flex flex-col space-y-4">
        
        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-100/50 dark:bg-[#1A1A1A] p-1 rounded-xl w-max">
          {(['active', 'archived', 'all'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg capitalize transition-colors ${
                activeTab === tab 
                  ? 'bg-white dark:bg-dark-surface text-gray-900 dark:text-white shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search tracking number, title or client..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none text-gray-900 dark:text-white"
            />
          </div>
          
          <div className="flex w-full md:w-auto gap-3 md:ml-auto">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex-1 md:flex-none px-3 py-2 bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-dark-border rounded-xl text-sm text-gray-700 dark:text-gray-300 outline-none"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="delayed">Delayed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table / Loading */}
      {isLoading ? (
        <div className="bg-white dark:bg-dark-surface rounded-2xl p-6 border border-gray-100 dark:border-dark-border">
          <SkeletonTable rows={5} />
        </div>
      ) : error ? (
        <div className="bg-white dark:bg-dark-surface rounded-2xl p-8 text-center border border-gray-100 dark:border-dark-border">
          <p className="text-red-500 font-medium">Failed to load services. Please try again later.</p>
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="bg-white dark:bg-dark-surface rounded-2xl p-6 border border-gray-100 dark:border-dark-border">
          <EmptyState 
            title="No Services Found" 
            description="There are no services in this tab matching your search or filters." 
            action={
              <button 
                onClick={() => setIsFormOpen(true)}
                className="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-xl"
              >
                Add New Service
              </button>
            }
          />
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-gray-50/50 dark:bg-white/5 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider border-b border-gray-100 dark:border-dark-border">
                  <th className="px-6 py-4 font-semibold">Tracking #</th>
                  <th className="px-6 py-4 font-semibold">Client</th>
                  <th className="px-6 py-4 font-semibold">Service Type</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Date Created</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
                {filteredServices.map((service) => (
                  <tr 
                    key={service.id} 
                    onClick={() => setSelectedServiceId(service.id)}
                    className={`hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors group cursor-pointer ${service.is_archived ? 'opacity-60' : ''}`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white font-mono">
                      {service.tracking_number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white flex items-center">
                      {service.client?.full_name || 'Unknown Client'}
                      {service.is_archived && <span className="ml-2 px-2 py-0.5 text-[10px] bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded uppercase">Archived</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300 capitalize">
                      {service.service_type.replace(/_/g, ' ')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${service.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 
                          service.status === 'in_progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                          service.status === 'delayed' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                          'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                        {service.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {new Date(service.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link 
                          to={`/track?number=${service.tracking_number}`} 
                          target="_blank"
                          className="p-1.5 text-gray-400 hover:text-primary transition-colors rounded-lg hover:bg-primary/10" 
                          title="Open Public Tracker"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        
                        <button 
                          onClick={() => handleToggleArchive(service.id, service.is_archived)}
                          className={`p-1.5 transition-colors rounded-lg ${
                            service.is_archived 
                              ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20' 
                              : 'text-gray-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20'
                          }`}
                          title={service.is_archived ? "Restore Service" : "Archive Service"}
                        >
                          {service.is_archived ? <RefreshCw className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                        </button>

                        <button 
                          onClick={() => handleDelete(service.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20" 
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Result count */}
          <div className="px-6 py-4 border-t border-gray-100 dark:border-dark-border flex items-center justify-between bg-gray-50/50 dark:bg-white/5 text-sm">
            <span className="text-gray-500 dark:text-gray-400">Showing {filteredServices.length} of {services?.length || 0} results</span>
          </div>
        </div>
      )}

      {/* New Service Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <ServiceForm 
            isOpen={isFormOpen} 
            onClose={() => setIsFormOpen(false)} 
            onSuccess={() => {}} 
          />
        )}
      </AnimatePresence>

      {/* Right Slide-over Details Drawer */}
      <AnimatePresence>
        {selectedServiceId && (
          <div className="fixed inset-0 z-[100] overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
            <div className="absolute inset-0 overflow-hidden">
              {/* Backdrop */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedServiceId(null)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
              />

              <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
                <motion.div 
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', damping: 26, stiffness: 220 }}
                  className="pointer-events-auto w-screen max-w-2xl"
                >
                  <div className="flex h-full flex-col bg-white dark:bg-dark-surface shadow-2xl border-l border-gray-100 dark:border-dark-border overflow-y-auto">
                    {/* Header */}
                    <div className="px-6 py-5 border-b border-gray-100 dark:border-dark-border bg-gray-50/50 dark:bg-white/5 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-mono font-bold rounded">
                            {details?.tracking_number}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">Created {details ? new Date(details.created_at).toLocaleDateString() : ''}</span>
                        </div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1">{details?.title || 'Loading service...'}</h2>
                      </div>
                      <button
                        onClick={() => setSelectedServiceId(null)}
                        className="rounded-full p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-6 space-y-6">
                      {isLoadingDetails ? (
                        <div className="flex flex-col items-center justify-center py-12">
                          <Loader2 className="w-8 h-8 text-primary animate-spin mb-2" />
                          <p className="text-sm text-gray-500 dark:text-gray-400">Loading service details...</p>
                        </div>
                      ) : details ? (
                        <>
                          {/* Assignment & Status Controls Card */}
                          <div className="bg-gray-50 dark:bg-[#1A1A1A] p-5 rounded-2xl border border-gray-100 dark:border-dark-border space-y-4">
                            <h3 className="font-bold text-gray-900 dark:text-white text-sm uppercase tracking-wider mb-2">Service Controls</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Status */}
                              <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Status</label>
                                <select
                                  value={details.status}
                                  onChange={(e) => handleUpdateServiceField('status', e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-white dark:bg-dark-surface text-sm text-gray-900 dark:text-white outline-none"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="in_progress">In Progress</option>
                                  <option value="completed">Completed</option>
                                  <option value="delayed">Delayed</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                              </div>

                              {/* Estimated Completion Date */}
                              <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Estimated Completion</label>
                                <input
                                  type="date"
                                  value={details.estimated_completion ? details.estimated_completion.split('T')[0] : ''}
                                  onChange={(e) => handleUpdateServiceField('estimated_completion', e.target.value || null)}
                                  className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-white dark:bg-dark-surface text-sm text-gray-900 dark:text-white outline-none"
                                />
                              </div>

                              {/* Assigned Lawyer */}
                              <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Assigned Lawyer</label>
                                <select
                                  value={details.assigned_lawyer_id || ''}
                                  onChange={(e) => handleUpdateServiceField('assigned_lawyer_id', e.target.value || null)}
                                  className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-white dark:bg-dark-surface text-sm text-gray-900 dark:text-white outline-none"
                                >
                                  <option value="">-- Unassigned --</option>
                                  {lawyers?.map(lawyer => (
                                    <option key={lawyer.id} value={lawyer.id}>{lawyer.full_name}</option>
                                  ))}
                                </select>
                              </div>

                              {/* Assigned Staff */}
                              <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Assigned Staff</label>
                                <select
                                  value={details.assigned_staff_id || ''}
                                  onChange={(e) => handleUpdateServiceField('assigned_staff_id', e.target.value || null)}
                                  className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-white dark:bg-dark-surface text-sm text-gray-900 dark:text-white outline-none"
                                >
                                  <option value="">-- Unassigned --</option>
                                  {staffList?.map(staff => (
                                    <option key={staff.id} value={staff.id}>{staff.full_name}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>

                          {/* Stage Updater */}
                          <div className="border-t border-gray-100 dark:border-dark-border pt-4">
                            <StageUpdater 
                              stages={details.stages as any || []}
                              onUpdateStage={handleUpdateStage}
                            />
                          </div>
                        </>
                      ) : (
                        <p className="text-center text-gray-500">Service not found.</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  )
}
