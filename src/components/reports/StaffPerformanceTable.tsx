import React, { useState } from 'react'
import { Download, ChevronDown, ChevronUp } from 'lucide-react'

export interface StaffPerformanceData {
  id: string
  full_name: string
  role: string
  assigned: number
  completed: number
  delayed: number
  completion_rate: number
  avg_days: number
  total_actions: number
  last_active: string
}

interface StaffPerformanceTableProps {
  data: StaffPerformanceData[]
}

export default function StaffPerformanceTable({ data }: StaffPerformanceTableProps) {
  const [sortConfig, setSortConfig] = useState<{ key: keyof StaffPerformanceData; direction: 'ascending' | 'descending' } | null>(null)

  const sortedData = React.useMemo(() => {
    let sortableItems = [...data]
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1
        }
        return 0
      })
    }
    return sortableItems
  }, [data, sortConfig])

  const requestSort = (key: keyof StaffPerformanceData) => {
    let direction: 'ascending' | 'descending' = 'ascending'
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending'
    }
    setSortConfig({ key, direction })
  }

  const getSortIcon = (columnName: keyof StaffPerformanceData) => {
    if (!sortConfig || sortConfig.key !== columnName) {
      return <ChevronDown className="w-3 h-3 ml-1 text-gray-300 dark:text-gray-600" />
    }
    return sortConfig.direction === 'ascending' 
      ? <ChevronUp className="w-3 h-3 ml-1 text-primary" />
      : <ChevronDown className="w-3 h-3 ml-1 text-primary" />
  }

  const handleExportCSV = () => {
    const headers = 'Name,Role,Assigned,Completed,Delayed,Completion Rate,Avg Days,Total Actions,Last Active\n'
    const rows = sortedData.map(d => 
      `"${d.full_name}","${d.role}",${d.assigned},${d.completed},${d.delayed},${d.completion_rate}%,${d.avg_days},${d.total_actions},"${new Date(d.last_active).toLocaleDateString()}"`
    ).join('\n')
    
    const csvContent = "data:text/csv;charset=utf-8," + headers + rows
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", "Staff_Performance_Report.csv")
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border flex items-center justify-between bg-gray-50/50 dark:bg-[#1A1A1A]">
        <h3 className="font-semibold text-gray-900 dark:text-white">Detailed Breakdown</h3>
        <button 
          onClick={handleExportCSV}
          className="flex items-center px-3 py-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 bg-white dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
        >
          <Download className="w-3 h-3 mr-1.5" /> Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 dark:bg-[#1A1A1A] text-xs font-medium text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-dark-border">
              <th className="px-6 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors" onClick={() => requestSort('full_name')}>
                <div className="flex items-center">Staff Member {getSortIcon('full_name')}</div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors" onClick={() => requestSort('assigned')}>
                <div className="flex items-center">Assigned {getSortIcon('assigned')}</div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors" onClick={() => requestSort('completed')}>
                <div className="flex items-center">Completed {getSortIcon('completed')}</div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors" onClick={() => requestSort('delayed')}>
                <div className="flex items-center">Delayed {getSortIcon('delayed')}</div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors" onClick={() => requestSort('completion_rate')}>
                <div className="flex items-center">Rate {getSortIcon('completion_rate')}</div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors" onClick={() => requestSort('avg_days')}>
                <div className="flex items-center">Avg Days {getSortIcon('avg_days')}</div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 transition-colors" onClick={() => requestSort('last_active')}>
                <div className="flex items-center">Last Active {getSortIcon('last_active')}</div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-dark-border text-sm">
            {sortedData.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-primary-light flex items-center justify-center text-white font-bold text-xs shrink-0 mr-3">
                      {row.full_name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{row.full_name}</p>
                      <p className="text-xs text-gray-500 capitalize">{row.role.replace('_', ' ')}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 font-medium text-gray-700 dark:text-gray-300">{row.assigned}</td>
                <td className="px-6 py-4 font-medium text-green-600 dark:text-green-400">{row.completed}</td>
                <td className="px-6 py-4 font-medium text-red-600 dark:text-red-400">{row.delayed}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    row.completion_rate >= 80 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                    row.completion_rate >= 50 ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' :
                    'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {row.completion_rate}%
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{row.avg_days}</td>
                <td className="px-6 py-4 text-gray-500 text-xs">{new Date(row.last_active).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
