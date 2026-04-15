"use client"

import { useState } from "react"
import { Calculator } from "lucide-react"

export function ThermalCard() {
  const [area, setArea] = useState("2000")
  const [result, setResult] = useState<number | null>(null)

  const handleCalculate = () => {
    // Cálculo básico de carga térmica (será expandido nas próximas fases)
    const areaNum = parseFloat(area) || 0
    const cargaTermica = areaNum * 2.25 // kcal/h por m²
    setResult(cargaTermica)
  }

  return (
    <div className="card-glass rounded-xl p-5 glow-border animate-border-glow">
      <div className="flex items-center gap-2 mb-4">
        <Calculator className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-white">Cálculo de Carga Térmica</h3>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm text-blue-300 mb-2">
            Área (m²)
          </label>
          <input
            type="number"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="w-full px-4 py-3 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white text-lg font-mono focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400/50 transition-all"
            placeholder="Digite a área"
          />
        </div>

        {result !== null && (
          <div className="text-center py-3 bg-slate-900/50 rounded-lg border border-blue-500/20">
            <p className="text-sm text-blue-300 mb-1">Resultado</p>
            <p className="text-3xl font-bold text-blue-400 text-glow font-mono">
              {result.toLocaleString('pt-BR')} <span className="text-lg">kcal/h</span>
            </p>
          </div>
        )}
        
        <button
          onClick={handleCalculate}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold rounded-lg transition-all duration-300 glow-blue"
        >
          Calcular
        </button>
      </div>
    </div>
  )
}
