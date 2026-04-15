"use client"

import { Zap, Thermometer, Gauge, TrendingDown, TrendingUp } from "lucide-react"

const kpis = [
  {
    label: "Consumo Total",
    value: "325",
    unit: "kWh",
    icon: Zap,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    trend: "down",
    trendValue: "-12%"
  },
  {
    label: "Temperatura Média",
    value: "-32",
    unit: "°C",
    icon: Thermometer,
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/10",
    borderColor: "border-cyan-500/30",
    trend: "stable",
    trendValue: "0%"
  },
  {
    label: "Eficiência",
    value: "88",
    unit: "%",
    icon: Gauge,
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30",
    trend: "up",
    trendValue: "+5%"
  },
]

export function KPISidebar() {
  return (
    <div className="space-y-4">
      {kpis.map((kpi, index) => (
        <div
          key={index}
          className={`card-glass rounded-xl p-4 border ${kpi.borderColor} glow-border`}
        >
          <div className="flex items-center gap-3 mb-3">
            <div className={`p-2 rounded-lg ${kpi.bgColor}`}>
              <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
            </div>
            <span className="text-sm text-slate-400">{kpi.label}</span>
          </div>
          
          <div className="flex items-end justify-between">
            <div className="flex items-baseline gap-1">
              <span className={`text-4xl font-bold ${kpi.color} font-mono`}>
                {kpi.value}
              </span>
              <span className="text-lg text-slate-400">{kpi.unit}</span>
            </div>
            
            <div className={`flex items-center gap-1 text-sm ${
              kpi.trend === "up" ? "text-green-400" : 
              kpi.trend === "down" ? "text-green-400" : "text-slate-400"
            }`}>
              {kpi.trend === "up" && <TrendingUp className="w-4 h-4" />}
              {kpi.trend === "down" && <TrendingDown className="w-4 h-4" />}
              <span>{kpi.trendValue}</span>
            </div>
          </div>
        </div>
      ))}

      {/* Progress bar for efficiency */}
      <div className="card-glass rounded-xl p-4 border border-blue-500/30">
        <p className="text-sm text-slate-400 mb-2">Desempenho Geral</p>
        <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full transition-all duration-1000"
            style={{ width: '88%' }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-slate-500">
          <span>0%</span>
          <span className="text-green-400 font-semibold">88%</span>
          <span>100%</span>
        </div>
      </div>
    </div>
  )
}
