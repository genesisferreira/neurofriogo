"use client"

import Image from "next/image"
import { Monitor, Snowflake, Thermometer, AlertCircle, CheckCircle } from "lucide-react"

const balcoes = [
  { id: 1, name: "Carnes", status: "ok", icon: Snowflake },
  { id: 2, name: "Frios", status: "ok", icon: Snowflake },
  { id: 3, name: "Congelados", status: "alert", icon: AlertCircle },
  { id: 4, name: "Bebidas", status: "ok", icon: Thermometer },
]

export function MonitoringCard() {
  return (
    <div className="card-glass rounded-xl p-5 glow-border animate-border-glow">
      <div className="flex items-center gap-2 mb-4">
        <Monitor className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-white">Monitoramento de Balcões</h3>
      </div>
      
      <div className="space-y-4">
        {/* KPIs */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-900/50 rounded-lg p-3 border border-blue-500/20 text-center">
            <p className="text-xs text-blue-300 mb-1">Consumo</p>
            <p className="text-2xl font-bold text-blue-400 font-mono">325 <span className="text-sm">kWh</span></p>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3 border border-blue-500/20 text-center">
            <p className="text-xs text-blue-300 mb-1">Desempenho</p>
            <p className="text-2xl font-bold text-green-400 font-mono">88<span className="text-sm">%</span></p>
          </div>
        </div>

        {/* Food Image */}
        <div className="relative h-24 rounded-lg overflow-hidden border border-blue-500/20">
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-transparent to-slate-900/90 z-10" />
          <Image
            src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=200&fit=crop"
            alt="Alimentos refrigerados"
            fill
            className="object-cover"
          />
        </div>

        {/* Status dos Balcões */}
        <div>
          <p className="text-sm text-blue-300 mb-2">Status dos Balcões</p>
          <div className="grid grid-cols-4 gap-2">
            {balcoes.map((balcao) => (
              <div
                key={balcao.id}
                className={`flex flex-col items-center p-2 rounded-lg border ${
                  balcao.status === "ok"
                    ? "border-green-500/30 bg-green-500/10"
                    : "border-orange-500/30 bg-orange-500/10"
                }`}
              >
                {balcao.status === "ok" ? (
                  <CheckCircle className="w-5 h-5 text-green-400 mb-1" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-orange-400 mb-1" />
                )}
                <span className="text-xs text-center text-slate-300">{balcao.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
