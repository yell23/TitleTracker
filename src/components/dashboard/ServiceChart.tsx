import React from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

interface ServiceChartProps {
  data: { month: string; count: number }[]
  isLoading: boolean
}

export default function ServiceChart({ data, isLoading }: ServiceChartProps) {
  if (isLoading) {
    return <div className="p-6 bg-white dark:bg-dark-surface rounded-2xl animate-pulse h-[300px]"></div>
  }

  return (
    <div className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border">
        <h3 className="font-semibold text-gray-900 dark:text-white">Services Overview (Last 6 Months)</h3>
      </div>
      
      <div className="p-6 h-[300px]">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400">
            No data available to display chart.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{
                top: 5,
                right: 10,
                left: -20,
                bottom: 0,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#33333333" />
              <XAxis 
                dataKey="month" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#888' }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#888' }} 
              />
              <Tooltip 
                cursor={{ fill: 'rgba(200, 16, 46, 0.05)' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              />
              <Bar 
                dataKey="count" 
                fill="#C8102E" 
                radius={[4, 4, 0, 0]} 
                barSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
