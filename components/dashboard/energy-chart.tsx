"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { TrendingUp } from "lucide-react"

const data = [
  { hora: "00h", consumo: 65, anterior: 70 },
  { hora: "02h", consumo: 45, anterior: 55 },
  { hora: "04h", consumo: 35, anterior: 40 },
  { hora: "06h", consumo: 55, anterior: 60 },
  { hora: "08h", consumo: 85, anterior: 90 },
  { hora: "10h", consumo: 95, anterior: 100 },
  { hora: "12h", consumo: 110, anterior: 120 },
  { hora: "14h", consumo: 100, anterior: 115 },
  { hora: "16h", consumo: 90, anterior: 95 },
  { hora: "18h", consumo: 105, anterior: 110 },
  { hora: "20h", consumo: 85, anterior: 90 },
  { hora: "22h", consumo: 70, anterior: 75 },
]

export function EnergyChart() {
  return (
    <div className="card-glass rounded-xl p-5 glow-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Gráfico de Consumo</h3>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-blue-300">Consumo</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-800" />
            <span className="text-blue-300">Anterior</span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-4 mb-4 text-sm">
        <div className="bg-slate-900/50 rounded-lg px-3 py-2 border border-blue-500/20">
          <span className="text-blue-300">Consumo: </span>
          <span className="text-white font-mono font-semibold">848 kWh</span>
        </div>
        <div className="bg-slate-900/50 rounded-lg px-3 py-2 border border-green-500/20">
          <span className="text-green-300">Economia: </span>
          <span className="text-green-400 font-mono font-semibold">29 %</span>
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={2}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(59, 130, 246, 0.1)" />
            <XAxis 
              dataKey="hora" 
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={{ stroke: 'rgba(59, 130, 246, 0.2)' }}
            />
            <YAxis 
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              axisLine={{ stroke: 'rgba(59, 130, 246, 0.2)' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Bar 
              dataKey="anterior" 
              fill="rgba(30, 64, 175, 0.6)" 
              radius={[4, 4, 0, 0]}
              name="Anterior"
            />
            <Bar 
              dataKey="consumo" 
              fill="rgba(59, 130, 246, 0.8)" 
              radius={[4, 4, 0, 0]}
              name="Consumo"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
