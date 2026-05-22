import React from 'react'

export default function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-dark-surface p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border flex items-center animate-pulse">
      <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-800 mr-4 shrink-0" />
      <div className="flex-1">
        <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full w-24 mb-2" />
        <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded-full w-32" />
      </div>
    </div>
  )
}
