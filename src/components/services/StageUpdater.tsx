import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Clock, AlertCircle, Save } from 'lucide-react'
import { ServiceStage, StageStatus } from '../../lib/supabase'

interface StageUpdaterProps {
  stages: ServiceStage[]
  onUpdateStage: (stageId: string, status: StageStatus, remarks: string) => Promise<void>
}

export default function StageUpdater({ stages, onUpdateStage }: StageUpdaterProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [tempStatus, setTempStatus] = useState<StageStatus>('pending')
  const [tempRemarks, setTempRemarks] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)

  // Sort stages by order
  const sortedStages = [...stages].sort((a, b) => a.stage_order - b.stage_order)

  const handleEditClick = (stage: ServiceStage) => {
    setEditingId(stage.id)
    setTempStatus(stage.status)
    setTempRemarks(stage.remarks || '')
  }

  const handleSave = async (stageId: string) => {
    setIsUpdating(true)
    try {
      await onUpdateStage(stageId, tempStatus, tempRemarks)
      setEditingId(null)
    } catch (error) {
      console.error(error)
    } finally {
      setIsUpdating(false)
    }
  }

  const getStatusColor = (status: StageStatus) => {
    switch (status) {
      case 'completed': return 'bg-green-500 ring-green-100 text-white'
      case 'active': return 'bg-blue-500 ring-blue-100 text-white animate-pulse'
      case 'skipped': return 'bg-gray-400 ring-gray-100 text-white'
      default: return 'bg-gray-200 ring-white text-gray-500'
    }
  }

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Service Progress</h3>
      
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute top-0 bottom-0 left-6 w-0.5 bg-gray-200 dark:bg-dark-border" />
        
        <div className="space-y-8">
          {sortedStages.map((stage, index) => (
            <motion.div 
              key={stage.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative flex items-start"
            >
              <div className="flex-shrink-0 mr-4 z-10 relative">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ring-8 ${getStatusColor(stage.status)} dark:ring-dark-bg transition-colors duration-300`}>
                  {stage.status === 'completed' && <Check className="w-5 h-5" />}
                  {stage.status === 'active' && <Clock className="w-5 h-5" />}
                  {stage.status === 'pending' && <span className="font-semibold text-sm">{stage.stage_order}</span>}
                  {stage.status === 'skipped' && <AlertCircle className="w-5 h-5" />}
                </div>
              </div>
              
              <div className="flex-1 min-w-0 bg-white dark:bg-dark-surface rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-dark-border">
                {editingId === stage.id ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-base font-semibold text-gray-900 dark:text-white">{stage.stage_name}</h4>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                          disabled={isUpdating}
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={() => handleSave(stage.id)}
                          className="flex items-center px-3 py-1.5 bg-primary hover:bg-primary-dark text-white text-sm font-semibold rounded-lg transition-colors"
                          disabled={isUpdating}
                        >
                          <Save className="w-4 h-4 mr-1" />
                          Save
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Status</label>
                        <select 
                          value={tempStatus} 
                          onChange={(e) => setTempStatus(e.target.value as StageStatus)}
                          className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-gray-50 dark:bg-[#1A1A1A] text-sm text-gray-900 dark:text-white outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="active">Active</option>
                          <option value="completed">Completed</option>
                          <option value="skipped">Skipped</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Remarks / Notes</label>
                        <input 
                          type="text"
                          value={tempRemarks}
                          onChange={(e) => setTempRemarks(e.target.value)}
                          placeholder="Add details about this stage..."
                          className="w-full px-3 py-2 border border-gray-200 dark:border-dark-border rounded-xl bg-gray-50 dark:bg-[#1A1A1A] text-sm text-gray-900 dark:text-white outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-base font-semibold text-gray-900 dark:text-white flex items-center">
                        {stage.stage_name}
                      </h4>
                      <button 
                        onClick={() => handleEditClick(stage)}
                        className="text-sm font-medium text-primary hover:text-primary-dark transition-colors"
                      >
                        Update
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{stage.description}</p>
                    
                    {stage.remarks && (
                      <div className="bg-gray-50 dark:bg-white/5 rounded-lg p-3 mt-2 border border-gray-100 dark:border-dark-border">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Remarks:</p>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{stage.remarks}</p>
                      </div>
                    )}
                    
                    {stage.completed_at && (
                      <p className="text-xs text-gray-400 mt-3 flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        Completed on: {new Date(stage.completed_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
