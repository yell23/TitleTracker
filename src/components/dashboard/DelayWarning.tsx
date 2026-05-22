import React from 'react'
import { AlertCircle } from 'lucide-react'
import { Service } from '../../lib/supabase'

interface DelayWarningProps {
  delayedServices: Service[]
  isLoading: boolean
}

export default function DelayWarning({ delayedServices, isLoading }: DelayWarningProps) {
  if (isLoading) return null
  
  if (delayedServices.length === 0) return null

  return (
    <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/50 rounded-2xl p-4 mb-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-500" aria-hidden="true" />
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-red-800 dark:text-red-400">
            Delay Warning: {delayedServices.length} service(s) require attention
          </h3>
          <div className="mt-2 text-sm text-red-700 dark:text-red-300">
            <ul className="list-disc pl-5 space-y-1">
              {delayedServices.slice(0, 3).map((service) => (
                <li key={service.id}>
                  {service.tracking_number} - Past estimated completion ({new Date(service.estimated_completion!).toLocaleDateString()})
                </li>
              ))}
              {delayedServices.length > 3 && (
                <li>...and {delayedServices.length - 3} more</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
