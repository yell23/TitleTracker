import React from 'react'

interface SkeletonTableProps {
  rows?: number
  columns?: number
}

export default function SkeletonTable({ rows = 5, columns = 5 }: SkeletonTableProps) {
  return (
    <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden w-full animate-pulse">
      <div className="grid border-b border-gray-100 dark:border-dark-border bg-gray-50/50 dark:bg-[#1A1A1A] px-6 py-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, i) => (
          <div key={`th-${i}`} className="h-4 bg-gray-200 dark:bg-gray-800 rounded-full w-24" />
        ))}
      </div>
      <div className="divide-y divide-gray-100 dark:divide-dark-border">
        {Array.from({ length: rows }).map((_, rIndex) => (
          <div key={`tr-${rIndex}`} className="grid px-6 py-5 items-center" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {Array.from({ length: columns }).map((_, cIndex) => (
              <div key={`td-${rIndex}-${cIndex}`} className={`h-4 bg-gray-200 dark:bg-gray-800 rounded-full ${cIndex === 0 ? 'w-32' : 'w-20'}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
