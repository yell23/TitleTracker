import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, CheckCircle2, AlertCircle, Info, MessageSquare, ExternalLink } from 'lucide-react'
import { Notification } from '../../lib/supabase'
import { useNavigate } from 'react-router-dom'

interface NotificationListProps {
  notifications: Notification[]
  onClose: () => void
  onMarkRead: (id: string) => void
  onMarkAllRead: () => void
}

export default function NotificationList({ notifications, onClose, onMarkRead, onMarkAllRead }: NotificationListProps) {
  const navigate = useNavigate()

  const getIcon = (type: string) => {
    switch (type) {
      case 'system': return <Info className="w-5 h-5 text-blue-500" />
      case 'stage_update': return <CheckCircle2 className="w-5 h-5 text-green-500" />
      case 'message': return <MessageSquare className="w-5 h-5 text-purple-500" />
      case 'alert': return <AlertCircle className="w-5 h-5 text-red-500" />
      default: return <Info className="w-5 h-5 text-gray-500" />
    }
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.round(diffMs / 60000)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    
    const diffHrs = Math.round(diffMins / 60)
    if (diffHrs < 24) return `${diffHrs}h ago`
    
    const diffDays = Math.round(diffHrs / 24)
    if (diffDays < 7) return `${diffDays}d ago`
    
    return date.toLocaleDateString()
  }

  const handleNotificationClick = (n: Notification) => {
    if (!n.is_read) onMarkRead(n.id)
    if (n.action_url) {
      navigate(n.action_url)
      onClose()
    }
  }

  return (
    <div className="w-80 md:w-96 bg-white dark:bg-dark-surface rounded-2xl shadow-elevated border border-gray-100 dark:border-dark-border overflow-hidden flex flex-col max-h-[500px]">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-dark-border bg-gray-50/50 dark:bg-white/5">
        <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
        {notifications.some(n => !n.is_read) && (
          <button 
            onClick={(e) => { e.stopPropagation(); onMarkAllRead(); }}
            className="text-xs font-medium text-primary hover:text-primary-dark transition-colors flex items-center"
          >
            <Check className="w-3.5 h-3.5 mr-1" /> Mark all read
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-0">
        {notifications.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-12 h-12 bg-gray-100 dark:bg-dark-bg rounded-full flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">You're all caught up!</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">No new notifications</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-dark-border">
            {notifications.map(n => (
              <li 
                key={n.id} 
                onClick={() => handleNotificationClick(n)}
                className={`p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors cursor-pointer relative ${n.is_read ? 'opacity-70' : 'bg-primary/5 dark:bg-primary/10'}`}
              >
                {!n.is_read && (
                  <div className="absolute top-4 left-2 w-2 h-2 rounded-full bg-primary" />
                )}
                <div className="flex items-start ml-2">
                  <div className="flex-shrink-0 mt-0.5 mr-3">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`text-sm ${!n.is_read ? 'font-bold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>
                      {n.title}
                    </h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                      {n.message}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] text-gray-500 dark:text-gray-500">
                        {getTimeAgo(n.created_at)}
                      </span>
                      {n.action_url && (
                        <span className="text-[10px] font-medium text-primary flex items-center">
                          View details <ExternalLink className="w-3 h-3 ml-0.5" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
