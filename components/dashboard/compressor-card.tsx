"use client"

import { useState } from "react"
import { Thermometer, Zap } from "lucide-react"

export function CompressorCard() {
  const [pattern, setPattern] = useState("Residencial")
  const [temperature, setTemperature] = useState("-32")

  return (
    <div className="card-glass rounded-xl p-5 glow-border animate-border-glow">
      <div className="flex items-center gap-2 mb-4">
        <Thermometer className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-white">Configuração Congelamento</h3>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm text-blue-300 mb-2">
            Padrão
          </label>
          <select
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            className="w-full px-4 py-3 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400/50 transition-all appearance-none cursor-pointer"
          >
            <option value="Residencial">Residencial</option>
            <option value="Comercial">Comercial</option>
            <option value="Industrial">Industrial</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-blue-300 mb-2">
            Temperatura Recomendada
          </label>
          <div className="flex items-center justify-center py-4 bg-slate-900/50 rounded-lg border border-blue-500/20">
            <span className="text-5xl font-bold text-cyan-400 text-glow font-mono">
              {temperature}°C
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-blue-300">
          <Zap className="w-4 h-4 text-yellow-400" />
          <span>Eficiência energética: Alta</span>
        </div>
        
        <button className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold rounded-lg transition-all duration-300 glow-blue">
          Calcular
        </button>
      </div>
    </div>
  )
}
