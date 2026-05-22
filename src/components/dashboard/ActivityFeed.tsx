import React from 'react'
import { TrackingHistory } from '../../lib/supabase'

interface ActivityFeedProps {
  activities: TrackingHistory[]
  isLoading: boolean
}

export default function ActivityFeed({ activities, isLoading }: ActivityFeedProps) {
  if (isLoading) {
    return <div className="p-6 bg-white dark:bg-dark-surface rounded-2xl animate-pulse h-64"></div>
  }

  return (
    <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden h-full">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border">
        <h3 className="font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
      </div>
      
      <div className="p-6">
        <div className="space-y-6">
          {activities.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 text-sm">No recent activity.</p>
          ) : (
            activities.map((activity, index) => (
              <div key={activity.id} className="relative flex gap-4">
                {/* Vertical line connecting timeline items */}
                {index !== activities.length - 1 && (
                  <span className="absolute top-5 left-2 -ml-px h-full w-0.5 bg-gray-200 dark:bg-dark-border" aria-hidden="true"></span>
                )}
                
                <div className="relative mt-1">
                  <div className="h-4 w-4 rounded-full bg-primary/20 flex items-center justify-center ring-4 ring-white dark:ring-dark-surface">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {activity.action}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                    {activity.notes || 'Status updated'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1.5">
                    {new Date(activity.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
