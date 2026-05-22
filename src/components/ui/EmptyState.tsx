import React from 'react'
import { FileQuestion } from 'lucide-react'

interface EmptyStateProps {
  title: string
  description: string
  icon?: React.ElementType
  action?: React.ReactNode
}

export default function EmptyState({ title, description, icon: Icon = FileQuestion, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center w-full min-h-[300px] bg-white dark:bg-dark-surface rounded-2xl border border-dashed border-gray-200 dark:border-dark-border">
      <div className="w-16 h-16 bg-gray-50 dark:bg-[#1A1A1A] rounded-2xl flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{title}</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-6">
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  )
}
