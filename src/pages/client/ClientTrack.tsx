import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Search, FileText, Clock, CheckCircle2, MessageSquare, AlertCircle, Loader2 } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import TrackingTimeline from '../../components/services/TrackingTimeline'
import { useServices, useServiceDetails } from '../../hooks/useServices'
import { useAuthStore } from '../../store/authStore'
import SkeletonTable from '../../components/ui/SkeletonTable'

export default function ClientTrack() {
  const [searchParams] = useSearchParams()
  const serviceId = searchParams.get('id')
  const [searchQuery, setSearchQuery] = useState('')
  
  const { user } = useAuthStore()

  // Queries
  const { data: allServices, isLoading: isLoadingAll } = useServices({
    client_id: user?.id,
    is_archived: false
  })

  const { data: serviceDetails, isLoading: isLoadingDetails } = useServiceDetails(serviceId || '', false)

  // Format all services with computed progress
  const formattedServices = allServices?.map(s => {
    const totalStages = s.stages?.length || 0
    const completedStages = s.stages?.filter(stg => stg.status === 'completed').length || 0
    const progress = totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0
    return {
      ...s,
      progress
    }
  }) || []

  // If there's an ID, show the details view
  if (serviceId) {
    if (isLoadingDetails) {
      return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-10">
          <Link to="/client/track" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-primary transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Services
          </Link>
          <div className="bg-white dark:bg-dark-surface rounded-2xl p-6 border border-gray-100 dark:border-dark-border">
            <SkeletonTable rows={3} />
          </div>
        </div>
      )
    }

    if (!serviceDetails) {
      return (
        <div className="flex flex-col items-center justify-center h-96 text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Service Not Found</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 mb-6">The service you are looking for doesn't exist or you don't have access.</p>
          <Link to="/client/track" className="px-6 py-2 bg-primary text-white font-medium rounded-xl hover:bg-primary-dark transition-colors">
            Back to All Services
          </Link>
        </div>
      )
    }

    const totalStages = serviceDetails.stages?.length || 0
    const completedStages = serviceDetails.stages?.filter(stg => stg.status === 'completed').length || 0
    const progress = totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0

    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-10">
        {/* Back Button */}
        <Link to="/client/track" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Services
        </Link>

        {/* Service Header */}
        <div className="bg-white dark:bg-dark-surface rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-dark-border">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <div className="flex items-center space-x-3 mb-3">
                <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full font-mono">
                  {serviceDetails.tracking_number}
                </span>
                <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                  serviceDetails.status === 'completed' ? 'bg-green-100 text-green-700' :
                  serviceDetails.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                  'bg-amber-100 text-amber-700'
                }`}>
                  {serviceDetails.status.replace(/_/g, ' ').toUpperCase()}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{serviceDetails.title}</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1 capitalize">Service Type: {serviceDetails.service_type.replace(/_/g, ' ')}</p>
            </div>

            {serviceDetails.estimated_completion && (
              <div className="md:text-right">
                <p className="text-sm text-gray-500 dark:text-gray-400">Estimated Completion</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white flex items-center md:justify-end mt-1">
                  <Clock className="w-5 h-5 mr-2 text-primary" />
                  {new Date(serviceDetails.estimated_completion).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Two Column Layout for Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Timeline Column */}
          <div className="lg:col-span-2">
            <TrackingTimeline serviceId={serviceDetails.id} stages={serviceDetails.stages as any} />
          </div>

          {/* Sidebar Column */}
          <div className="space-y-6">
            {/* Quick Actions / Info */}
            <div className="bg-white dark:bg-dark-surface rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-dark-border">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">Service Information</h3>
              <ul className="space-y-4">
                <li className="flex flex-col">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Date Started</span>
                  <span className="font-medium text-gray-900 dark:text-white">{new Date(serviceDetails.created_at).toLocaleDateString()}</span>
                </li>
                <li className="flex flex-col">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Overall Progress</span>
                  <div className="flex items-center mt-1">
                    <div className="flex-1 bg-gray-100 dark:bg-dark-border rounded-full h-2 mr-3">
                      <div className="bg-primary h-2 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="text-sm font-bold text-primary">{progress}%</span>
                  </div>
                </li>
              </ul>
            </div>

            {/* Support Box */}
            <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-6 border border-primary/20">
              <MessageSquare className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">Need help?</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                If you have questions about this specific service, you can message the staff directly.
              </p>
              <button className="w-full py-2.5 bg-primary text-white text-sm font-medium rounded-xl hover:bg-primary-dark transition-colors shadow-sm">
                Message Staff
              </button>
            </div>
          </div>
        </div>

      </div>
    )
  }

  // List View (No ID selected)
  const filteredServices = formattedServices.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.tracking_number.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Services</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Track and manage all your active and past services.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search tracking number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-72 pl-9 pr-4 py-2 bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:ring-2 focus:ring-primary/30 outline-none transition-all dark:text-white"
          />
        </div>
      </div>

      {isLoadingAll ? (
        <div className="bg-white dark:bg-dark-surface rounded-2xl p-6 border border-gray-100 dark:border-dark-border">
          <SkeletonTable rows={3} />
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="py-12 text-center bg-white dark:bg-dark-surface rounded-2xl border border-gray-100 dark:border-dark-border">
           <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
           <p className="text-gray-500 font-medium">No services found matching your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredServices.map((service, idx) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white dark:bg-dark-surface rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-dark-border flex flex-col h-full hover:shadow-md hover:border-primary/30 transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full font-mono">
                  {service.tracking_number}
                </span>
                <span className={`flex items-center text-xs font-semibold ${
                  service.status === 'completed' ? 'text-green-600' :
                  service.status === 'in_progress' ? 'text-blue-600' :
                  'text-amber-600'
                }`}>
                  {service.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5 mr-1" />}
                  {service.status.replace(/_/g, ' ').toUpperCase()}
                </span>
              </div>
              
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">
                {service.title}
              </h3>
              
              <div className="mt-auto pt-6">
                <div className="flex justify-between items-end mb-2">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Overall Progress</p>
                  </div>
                  <span className="text-sm font-bold text-primary">{service.progress}%</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-dark-border rounded-full h-2 mb-4 overflow-hidden">
                  <div className="bg-primary h-2 rounded-full transition-all duration-1000" style={{ width: `${service.progress}%` }} />
                </div>
                
                <Link 
                  to={`/client/track?id=${service.id}`}
                  className="w-full flex justify-center items-center py-2.5 bg-gray-50 dark:bg-[#1A1A1A] group-hover:bg-primary group-hover:text-white text-gray-900 dark:text-white text-sm font-semibold rounded-xl transition-colors border border-gray-200 dark:border-dark-border group-hover:border-primary"
                >
                  View Details
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
