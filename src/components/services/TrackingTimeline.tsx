import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Clock, AlertCircle } from 'lucide-react'
import { ServiceStage, StageStatus, supabase } from '../../lib/supabase'

interface TrackingTimelineProps {
  serviceId: string
  stages: ServiceStage[]
}

export default function TrackingTimeline({ serviceId, stages: initialStages }: TrackingTimelineProps) {
  const [stages, setStages] = useState<ServiceStage[]>(initialStages)

  // Real-time subscription to stages
  useEffect(() => {
    if (!serviceId) return

    const channel = supabase.channel(`public:service_stages:service_id=eq.${serviceId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'service_stages',
          filter: `service_id=eq.${serviceId}`
        },
        (payload) => {
          const updatedStage = payload.new as ServiceStage
          setStages(prev => prev.map(s => s.id === updatedStage.id ? updatedStage : s))
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [serviceId])

  // Sort stages by order
  const sortedStages = [...stages].sort((a, b) => a.stage_order - b.stage_order)
  
  const completedCount = sortedStages.filter(s => s.status === 'completed' || s.status === 'skipped').length
  const progressPercent = sortedStages.length > 0 ? Math.round((completedCount / sortedStages.length) * 100) : 0

  const getStatusIcon = (status: StageStatus, order: number) => {
    switch (status) {
      case 'completed': return <Check className="w-4 h-4 text-white" />
      case 'active': return <Clock className="w-4 h-4 text-white" />
      case 'skipped': return <AlertCircle className="w-4 h-4 text-white" />
      default: return <span className="text-xs font-bold text-gray-500">{order}</span>
    }
  }

  const getStatusColor = (status: StageStatus) => {
    switch (status) {
      case 'completed': return 'bg-green-500 border-green-500 shadow-[0_0_12px_rgba(34,197,94,0.4)]'
      case 'active': return 'bg-blue-500 border-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.6)] animate-pulse'
      case 'skipped': return 'bg-gray-400 border-gray-400'
      default: return 'bg-white dark:bg-[#1A1A1A] border-gray-300 dark:border-gray-600'
    }
  }

  return (
    <div className="bg-white dark:bg-dark-surface rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-dark-border">
      
      {/* Overall Progress */}
      <div className="mb-10">
        <div className="flex justify-between items-end mb-3">
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Overall Progress</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {completedCount} of {sortedStages.length} stages completed
            </p>
          </div>
          <span className="text-3xl font-bold text-primary">{progressPercent}%</span>
        </div>
        <div className="w-full bg-gray-100 dark:bg-dark-border rounded-full h-3 overflow-hidden">
          <motion.div 
            className="bg-primary h-full rounded-full" 
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Vertical Timeline */}
      <div className="relative pl-4 md:pl-8 py-2">
        {/* Continuous Line */}
        <div className="absolute top-4 bottom-4 left-[27px] md:left-[43px] w-0.5 bg-gray-100 dark:bg-dark-border -z-10" />
        
        {/* Dynamic Progress Line (fills up behind completed stages) */}
        <div 
          className="absolute top-4 left-[27px] md:left-[43px] w-0.5 bg-primary -z-10 transition-all duration-1000 ease-out" 
          style={{ height: sortedStages.length > 0 ? `${(completedCount / sortedStages.length) * 100}%` : '0%' }}
        />

        <div className="space-y-8">
          {sortedStages.map((stage, index) => {
            const isCompleted = stage.status === 'completed' || stage.status === 'skipped'
            const isActive = stage.status === 'active'

            return (
              <motion.div 
                key={stage.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative flex items-start"
              >
                {/* Status Indicator */}
                <div className="flex-shrink-0 mr-4 md:mr-6 z-10 relative bg-white dark:bg-dark-surface py-1">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${getStatusColor(stage.status)}`}>
                    {getStatusIcon(stage.status, stage.stage_order)}
                  </div>
                </div>
                
                {/* Content */}
                <div className={`flex-1 pt-1.5 transition-all duration-300 ${isActive ? 'scale-105 transform origin-left' : ''}`}>
                  <h4 className={`text-base font-bold ${
                    isActive ? 'text-primary' : 
                    isCompleted ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {stage.stage_name}
                  </h4>
                  
                  <p className={`text-sm mt-1 ${isCompleted || isActive ? 'text-gray-600 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500'}`}>
                    {stage.description}
                  </p>

                  {/* Stage Details Card (if active or completed) */}
                  {(isCompleted || isActive) && (stage.remarks || stage.completed_at) && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-3 bg-gray-50 dark:bg-white/5 rounded-xl p-4 border border-gray-100 dark:border-dark-border"
                    >
                      {stage.remarks && (
                        <div className="mb-2">
                          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider block mb-1">Remarks</span>
                          <p className="text-sm text-gray-800 dark:text-gray-200">{stage.remarks}</p>
                        </div>
                      )}
                      {stage.completed_at && (
                        <div className="flex items-center text-xs text-green-600 dark:text-green-400 font-medium">
                          <Check className="w-3.5 h-3.5 mr-1" />
                          Completed on {new Date(stage.completed_at).toLocaleString()}
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
