"use client"

import { useState } from "react"
import { Calculator, CheckCircle, AlertCircle, Save } from "lucide-react"
import { useHistory } from "@/contexts/history-context"

// Tabelas de carga térmica por tipo e área (m²)
const THERMAL_TABLES: Record<string, Record<number, number>> = {
  carnes: {
    5: 1000,
    10: 2000,
    20: 3800,
    30: 5500,
    50: 9000,
    75: 13500,
    100: 18000,
  },
  congelados: {
    5: 1500,
    10: 3000,
    20: 5500,
    30: 8000,
    50: 13000,
    75: 19000,
    100: 25000,
  },
  laticinios: {
    5: 800,
    10: 1500,
    20: 2800,
    30: 4000,
    50: 7000,
    75: 10500,
    100: 15000,
  },
  frios: {
    5: 700,
    10: 1400,
    20: 2600,
    30: 3800,
    50: 6500,
    75: 9800,
    100: 14000,
  },
  preparo_carnes: {
    5: 1200,
    10: 2400,
    20: 4600,
    30: 6800,
    50: 11000,
    75: 16500,
    100: 22000,
  },
  preparo_diversos: {
    5: 1000,
    10: 2000,
    20: 3600,
    30: 5200,
    50: 8500,
    75: 13000,
    100: 17000,
  },
}

const TIPO_LABELS: Record<string, string> = {
  carnes: "Carnes",
  congelados: "Congelados",
  laticinios: "Laticínios",
  frios: "Frios",
  preparo_carnes: "Preparo de Carnes",
  preparo_diversos: "Preparo Diversos",
}

// Função de interpolação linear
function calcularCargaTermica(area: number, tipo: string): { kcal: number; isValid: boolean; message: string } {
  const tabela = THERMAL_TABLES[tipo]
  if (!tabela) {
    return { kcal: 0, isValid: false, message: "Tipo inválido" }
  }

  const pontos = Object.keys(tabela).map(Number).sort((a, b) => a - b)
  const minArea = pontos[0]
  const maxArea = pontos[pontos.length - 1]

  // Validação de área
  if (area < minArea) {
    return { kcal: 0, isValid: false, message: `Área mínima: ${minArea} m²` }
  }
  
  if (area > maxArea) {
    return { kcal: 0, isValid: false, message: `Área máxima: ${maxArea} m²` }
  }

  // Verifica se é um ponto exato da tabela
  if (tabela[area] !== undefined) {
    return { kcal: tabela[area], isValid: true, message: "Valor exato da tabela" }
  }

  // Interpolação linear
  let x1 = minArea
  let x2 = maxArea

  for (let i = 0; i < pontos.length - 1; i++) {
    if (area >= pontos[i] && area <= pontos[i + 1]) {
      x1 = pontos[i]
      x2 = pontos[i + 1]
      break
    }
  }

  const y1 = tabela[x1]
  const y2 = tabela[x2]

  // Fórmula: kcal = y1 + ((area - x1) * (y2 - y1) / (x2 - x1))
  const kcal = y1 + ((area - x1) * (y2 - y1) / (x2 - x1))

  return { kcal: Math.round(kcal), isValid: true, message: "Calculado por interpolação" }
}

export function ThermalCard() {
  const [area, setArea] = useState("")
  const [tipo, setTipo] = useState("carnes")
  const [result, setResult] = useState<{ kcal: number; isValid: boolean; message: string } | null>(null)
  const { addRecord } = useHistory()

  const handleCalculate = () => {
    const areaNum = parseFloat(area) || 0
    if (areaNum <= 0) {
      setResult({ kcal: 0, isValid: false, message: "Digite uma área válida" })
      return
    }
    const calculo = calcularCargaTermica(areaNum, tipo)
    setResult(calculo)
  }

  const handleSave = () => {
    if (result && result.isValid) {
      addRecord({
        type: "camara",
        label: TIPO_LABELS[tipo],
        value: result.kcal.toLocaleString("pt-BR"),
        unit: "kcal/h",
        details: `Area: ${area} m²`,
      })
    }
  }

  return (
    <div className="card-glass rounded-xl p-5 glow-border animate-border-glow">
      <div className="flex items-center gap-2 mb-4">
        <Calculator className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-white">Cálculo de Carga Térmica</h3>
      </div>
      
      <div className="space-y-4">
        {/* Seleção de Tipo */}
        <div>
          <label className="block text-sm text-blue-300 mb-2">
            Tipo de Câmara
          </label>
          <select
            value={tipo}
            onChange={(e) => {
              setTipo(e.target.value)
              setResult(null)
            }}
            className="w-full px-4 py-3 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white text-base focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400/50 transition-all appearance-none cursor-pointer"
          >
            {Object.entries(TIPO_LABELS).map(([value, label]) => (
              <option key={value} value={value} className="bg-slate-900">
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Input de Área */}
        <div>
          <label className="block text-sm text-blue-300 mb-2">
            Área (m²)
          </label>
          <input
            type="number"
            value={area}
            onChange={(e) => {
              setArea(e.target.value)
              setResult(null)
            }}
            className="w-full px-4 py-3 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white text-lg font-mono focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400/50 transition-all"
            placeholder="Ex: 25"
            min="5"
            max="100"
          />
          <p className="text-xs text-slate-400 mt-1">Faixa permitida: 5 a 100 m²</p>
        </div>

        {/* Resultado */}
        {result !== null && (
          <div className={`text-center py-4 rounded-lg border ${
            result.isValid 
              ? "bg-slate-900/50 border-blue-500/20" 
              : "bg-red-900/20 border-red-500/30"
          }`}>
            {result.isValid ? (
              <>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <p className="text-sm text-emerald-400">{result.message}</p>
                </div>
                <p className="text-4xl font-bold text-blue-400 text-glow font-mono">
                  {result.kcal.toLocaleString('pt-BR')}
                </p>
                <p className="text-lg text-blue-300 mt-1">kcal/h</p>
              </>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <p className="text-red-400">{result.message}</p>
              </div>
            )}
          </div>
        )}
        
        <div className="flex gap-2">
          <button
            onClick={handleCalculate}
            className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold rounded-lg transition-all duration-300 glow-blue"
          >
            Calcular
          </button>
          {result && result.isValid && (
            <button
              onClick={handleSave}
              className="px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-all duration-300 flex items-center gap-2"
              title="Salvar no historico"
            >
              <Save className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
