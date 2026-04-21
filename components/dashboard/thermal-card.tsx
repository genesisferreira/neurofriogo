"use client"

import { useState } from "react"
import { Calculator, CheckCircle, AlertCircle, Save, Loader2 } from "lucide-react"
import { useHistory } from "@/contexts/history-context"
import { useToast } from "@/components/ui/toast-notification"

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
  carnes: "Camara de carnes",
  congelados: "Camara de congelados",
  laticinios: "Camara de laticinios",
  frios: "Camara de frios",
  preparo_carnes: "Area de preparo para carnes",
  preparo_diversos: "Area de preparo para diversos",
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
  const [isCalculating, setIsCalculating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [inputError, setInputError] = useState("")
  const [showResult, setShowResult] = useState(false)
  const { addRecord } = useHistory()
  const { showToast } = useToast()

  const validateInput = (value: string): boolean => {
    const num = parseFloat(value)
    if (!value.trim()) {
      setInputError("Campo obrigatório")
      return false
    }
    if (isNaN(num)) {
      setInputError("Digite um número válido")
      return false
    }
    if (num < 5) {
      setInputError("Área mínima: 5 m²")
      return false
    }
    if (num > 100) {
      setInputError("Área máxima: 100 m²")
      return false
    }
    setInputError("")
    return true
  }

  const handleAreaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setArea(value)
    setResult(null)
    setShowResult(false)
    if (value) {
      validateInput(value)
    } else {
      setInputError("")
    }
  }

  const handleCalculate = async () => {
    if (!validateInput(area)) {
      showToast("Verifique os dados informados", "error")
      return
    }

    setIsCalculating(true)
    setShowResult(false)

    // Simula processamento para feedback visual
    await new Promise(resolve => setTimeout(resolve, 300))

    const areaNum = parseFloat(area)
    const calculo = calcularCargaTermica(areaNum, tipo)
    setResult(calculo)
    setShowResult(true)
    setIsCalculating(false)

    if (calculo.isValid) {
      showToast(`Carga térmica calculada: ${calculo.kcal.toLocaleString('pt-BR')} kcal/h`, "success")
    } else {
      showToast(calculo.message, "error")
    }
  }

  const handleSave = async () => {
    if (!result || !result.isValid) return

    setIsSaving(true)
    const success = await addRecord({
      type: "camara",
      label: TIPO_LABELS[tipo],
      value: result.kcal.toLocaleString("pt-BR"),
      unit: "kcal/h",
      details: `Área: ${area} m²`,
    })
    setIsSaving(false)

    if (success) {
      showToast("Cálculo salvo no histórico!", "success")
    } else {
      showToast("Erro ao salvar. Faça login para persistir dados.", "error")
    }
  }

  const getInputClass = () => {
    let base = "w-full px-4 py-3 bg-slate-900/80 border rounded-lg text-white text-lg font-mono focus:outline-none transition-all duration-300"
    if (inputError) {
      return `${base} border-red-500/60 focus:border-red-400 focus:ring-1 focus:ring-red-400/50 input-invalid animate-shake`
    }
    if (area && !inputError) {
      return `${base} border-emerald-500/60 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/50 input-valid`
    }
    return `${base} border-blue-500/30 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/50`
  }

  return (
    <div className="card-glass rounded-xl p-5 glow-border animate-border-glow card-interactive">
      <div className="flex items-center gap-2 mb-4">
        <Calculator className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-white leading-tight">Calculo de carga termica para camara frigorifica</h3>
      </div>
      
      <div className="space-y-4">
        {/* Seleção de Tipo */}
        <div className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <label className="block text-sm text-blue-300 mb-2">
            Tipo de Câmara
          </label>
          <select
            value={tipo}
            onChange={(e) => {
              setTipo(e.target.value)
              setResult(null)
              setShowResult(false)
            }}
            className="w-full px-4 py-3 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white text-base focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400/50 transition-all duration-300 appearance-none cursor-pointer hover:border-blue-400/50"
          >
            {Object.entries(TIPO_LABELS).map(([value, label]) => (
              <option key={value} value={value} className="bg-slate-900">
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Input de Área */}
        <div className="animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <label className="block text-sm text-blue-300 mb-2">
            Área (m²)
          </label>
          <input
            type="number"
            value={area}
            onChange={handleAreaChange}
            onKeyDown={(e) => e.key === "Enter" && handleCalculate()}
            className={getInputClass()}
            placeholder="Ex: 25"
            min="5"
            max="100"
          />
          {inputError ? (
            <p className="text-xs text-red-400 mt-1 animate-fade-in">{inputError}</p>
          ) : (
            <p className="text-xs text-slate-400 mt-1">Faixa permitida: 5 a 100 m²</p>
          )}
        </div>

        {/* Resultado */}
        {showResult && result !== null && (
          <div 
            className={`text-center py-4 rounded-lg border animate-bounce-in ${
              result.isValid 
                ? "bg-slate-900/50 border-blue-500/20" 
                : "bg-red-900/20 border-red-500/30"
            }`}
          >
            {result.isValid ? (
              <>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <p className="text-sm text-emerald-400">{result.message}</p>
                </div>
                <p className="text-4xl font-bold text-blue-400 text-glow font-mono animate-number-pop">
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
        
        <div className="flex gap-2 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <button
            onClick={handleCalculate}
            disabled={isCalculating || !area}
            className={`flex-1 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold rounded-lg transition-all duration-300 glow-blue flex items-center justify-center gap-2 ${
              isCalculating || !area ? "opacity-60 cursor-not-allowed" : ""
            }`}
          >
            {isCalculating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Calculando...
              </>
            ) : (
              "Calcular"
            )}
          </button>
          {showResult && result?.isValid && (
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={`px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-all duration-300 flex items-center gap-2 animate-fade-in ${
                isSaving ? "opacity-60 cursor-not-allowed" : ""
              }`}
              title="Salvar no histórico"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
