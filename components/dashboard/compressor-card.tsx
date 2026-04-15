"use client"

import { useState, useMemo } from "react"
import { Thermometer, Zap, Plus, X, AlertTriangle, Save } from "lucide-react"
import { useHistory } from "@/contexts/history-context"

// Base de dados dos compressores
// Formato: modelo (kcal_resfriado / kcal_congelado / kW_resfriado / kW_congelado)
const COMPRESSORS_DATA = [
  { model: "2KES-05Y", kcalResfriado: 2012, kcalCongelado: 670, kwResfriado: 1.01, kwCongelado: 0.68 },
  { model: "2JES-07Y", kcalResfriado: 2752, kcalCongelado: 997, kwResfriado: 1.38, kwCongelado: 0.92 },
  { model: "2HES-2Y", kcalResfriado: 3465, kcalCongelado: 1290, kwResfriado: 1.77, kwCongelado: 1.13 },
  { model: "2GES-2Y", kcalResfriado: 4085, kcalCongelado: 1573, kwResfriado: 2.07, kwCongelado: 1.37 },
  { model: "2FES-3Y", kcalResfriado: 5074, kcalCongelado: 1926, kwResfriado: 2.57, kwCongelado: 1.68 },
  { model: "2EES-3Y", kcalResfriado: 6536, kcalCongelado: 2511, kwResfriado: 2.93, kwCongelado: 1.84 },
  { model: "2DES-3Y", kcalResfriado: 7585, kcalCongelado: 2967, kwResfriado: 3.41, kwCongelado: 2.20 },
  { model: "2CES-4Y", kcalResfriado: 9666, kcalCongelado: 3870, kwResfriado: 4.33, kwCongelado: 2.84 },
  { model: "4FES-5Y", kcalResfriado: 10423, kcalCongelado: 4136, kwResfriado: 4.70, kwCongelado: 3.15 },
  { model: "4EES-6Y", kcalResfriado: 13063, kcalCongelado: 5246, kwResfriado: 5.91, kwCongelado: 3.92 },
  { model: "4DES-7Y", kcalResfriado: 15299, kcalCongelado: 6071, kwResfriado: 6.85, kwCongelado: 4.52 },
  { model: "4CES-9Y", kcalResfriado: 19006, kcalCongelado: 7447, kwResfriado: 8.62, kwCongelado: 5.48 },
  { model: "4BES-9Y", kcalResfriado: 20898, kcalCongelado: 8170, kwResfriado: 9.58, kwCongelado: 6.09 },
  { model: "4VES-10Y", kcalResfriado: 19780, kcalCongelado: 7249, kwResfriado: 8.46, kwCongelado: 5.08 },
  { model: "4TES-12Y", kcalResfriado: 23994, kcalCongelado: 9090, kwResfriado: 10.39, kwCongelado: 6.40 },
  { model: "4PES-15Y", kcalResfriado: 27348, kcalCongelado: 9976, kwResfriado: 11.77, kwCongelado: 6.95 },
  { model: "4NES-20Y", kcalResfriado: 32766, kcalCongelado: 14380, kwResfriado: 14.05, kwCongelado: 8.72 },
  { model: "4JE-22Y", kcalResfriado: 36894, kcalCongelado: 14843, kwResfriado: 15.71, kwCongelado: 10.33 },
  { model: "4HE-25Y", kcalResfriado: 43516, kcalCongelado: 17716, kwResfriado: 18.67, kwCongelado: 12.31 },
  { model: "4GE-30Y", kcalResfriado: 49966, kcalCongelado: 20984, kwResfriado: 21.6, kwCongelado: 14.59 },
  { model: "4FE-35Y", kcalResfriado: 60028, kcalCongelado: 25112, kwResfriado: 26.9, kwCongelado: 17.6 },
  { model: "6JE-33Y", kcalResfriado: 54524, kcalCongelado: 22102, kwResfriado: 23.2, kwCongelado: 15.16 },
  { model: "6HE-35Y", kcalResfriado: 63898, kcalCongelado: 26144, kwResfriado: 27.8, kwCongelado: 18.07 },
  { model: "6GE-40Y", kcalResfriado: 72842, kcalCongelado: 31734, kwResfriado: 32.3, kwCongelado: 22.3 },
  { model: "6FE-50Y", kcalResfriado: 88924, kcalCongelado: 37668, kwResfriado: 40, kwCongelado: 27 },
  { model: "8GE-60Y", kcalResfriado: 103802, kcalCongelado: 40678, kwResfriado: 49.8, kwCongelado: 30.2 },
  { model: "8FE-70Y", kcalResfriado: 122894, kcalCongelado: 48160, kwResfriado: 60.7, kwCongelado: 36.8 },
]

type CompressorType = "resfriado" | "congelado"

export function CompressorCard() {
  const [type, setType] = useState<CompressorType>("resfriado")
  const [selectedCompressors, setSelectedCompressors] = useState<string[]>([])
  const [currentSelection, setCurrentSelection] = useState<string>("")
  const { addRecord } = useHistory()

  const handleSave = () => {
    if (selectedCompressors.length > 0 && totals.totalKcal > 0) {
      addRecord({
        type: "compressor",
        label: `${selectedCompressors.length} Compressor(es)`,
        value: totals.totalKcal.toLocaleString("pt-BR"),
        unit: "kcal/h",
        details: `${type === "resfriado" ? "Resfriado" : "Congelado"} | ${totals.totalKw.toFixed(2)} kW`,
      })
    }
  }

  const addCompressor = () => {
    if (currentSelection && selectedCompressors.length < 6 && !selectedCompressors.includes(currentSelection)) {
      setSelectedCompressors([...selectedCompressors, currentSelection])
      setCurrentSelection("")
    }
  }

  const removeCompressor = (model: string) => {
    setSelectedCompressors(selectedCompressors.filter(c => c !== model))
  }

  const totals = useMemo(() => {
    let totalKcal = 0
    let totalKw = 0
    let warnings: string[] = []

    selectedCompressors.forEach(model => {
      const compressor = COMPRESSORS_DATA.find(c => c.model === model)
      if (compressor) {
        const kcal = type === "resfriado" ? compressor.kcalResfriado : compressor.kcalCongelado
        const kw = type === "resfriado" ? compressor.kwResfriado : compressor.kwCongelado

        if (kcal && kw) {
          totalKcal += kcal
          totalKw += kw
        } else {
          warnings.push(model)
        }
      }
    })

    return { totalKcal, totalKw, warnings }
  }, [selectedCompressors, type])

  const getCompressorInfo = (model: string) => {
    const comp = COMPRESSORS_DATA.find(c => c.model === model)
    if (!comp) return null
    return {
      kcal: type === "resfriado" ? comp.kcalResfriado : comp.kcalCongelado,
      kw: type === "resfriado" ? comp.kwResfriado : comp.kwCongelado
    }
  }

  return (
    <div className="card-glass rounded-xl p-5 glow-border animate-border-glow">
      <div className="flex items-center gap-2 mb-4">
        <Thermometer className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-white">Compressores</h3>
      </div>
      
      <div className="space-y-4">
        {/* Tipo de Operacao */}
        <div>
          <label className="block text-sm text-blue-300 mb-2">
            Tipo de Operacao
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setType("resfriado")}
              className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                type === "resfriado"
                  ? "bg-blue-600 text-white glow-blue"
                  : "bg-slate-800/50 text-blue-300 border border-blue-500/30 hover:border-blue-400/50"
              }`}
            >
              Resfriado (-10°C)
            </button>
            <button
              onClick={() => setType("congelado")}
              className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                type === "congelado"
                  ? "bg-cyan-600 text-white glow-cyan"
                  : "bg-slate-800/50 text-blue-300 border border-blue-500/30 hover:border-blue-400/50"
              }`}
            >
              Congelado (-30°C)
            </button>
          </div>
        </div>

        {/* Seletor de Compressor */}
        <div>
          <label className="block text-sm text-blue-300 mb-2">
            Adicionar Compressor ({selectedCompressors.length}/6)
          </label>
          <div className="flex gap-2">
            <select
              value={currentSelection}
              onChange={(e) => setCurrentSelection(e.target.value)}
              disabled={selectedCompressors.length >= 6}
              className="flex-1 px-3 py-2 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400/50 transition-all appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">Selecione um modelo...</option>
              {COMPRESSORS_DATA.filter(c => !selectedCompressors.includes(c.model)).map(comp => (
                <option key={comp.model} value={comp.model}>
                  {comp.model} - {type === "resfriado" ? comp.kcalResfriado : comp.kcalCongelado} kcal/h
                </option>
              ))}
            </select>
            <button
              onClick={addCompressor}
              disabled={!currentSelection || selectedCompressors.length >= 6}
              className="p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg transition-all"
            >
              <Plus className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Lista de Compressores Selecionados */}
        {selectedCompressors.length > 0 && (
          <div className="space-y-2">
            <label className="block text-sm text-blue-300">Compressores Selecionados</label>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {selectedCompressors.map(model => {
                const info = getCompressorInfo(model)
                return (
                  <div
                    key={model}
                    className="flex items-center justify-between p-2 bg-slate-800/50 rounded-lg border border-blue-500/20"
                  >
                    <div className="flex-1">
                      <span className="text-white text-sm font-medium">{model}</span>
                      {info && (
                        <span className="text-blue-300 text-xs ml-2">
                          {info.kcal.toLocaleString()} kcal/h | {info.kw} kW
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => removeCompressor(model)}
                      className="p-1 hover:bg-red-500/20 rounded transition-all"
                    >
                      <X className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Avisos */}
        {totals.warnings.length > 0 && (
          <div className="flex items-start gap-2 p-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
            <span className="text-yellow-300 text-xs">
              Modelos ignorados (sem potencia para este tipo): {totals.warnings.join(", ")}
            </span>
          </div>
        )}

        {/* Totais */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-blue-500/20">
          <div className="text-center p-3 bg-slate-900/50 rounded-lg">
            <div className="text-xs text-blue-300 mb-1">Total kcal/h</div>
            <div className="text-2xl font-bold text-cyan-400 font-mono">
              {totals.totalKcal.toLocaleString()}
            </div>
          </div>
          <div className="text-center p-3 bg-slate-900/50 rounded-lg">
            <div className="text-xs text-blue-300 mb-1">Total kW</div>
            <div className="text-2xl font-bold text-orange-400 font-mono flex items-center justify-center gap-1">
              <Zap className="w-5 h-5" />
              {totals.totalKw.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Botao Salvar */}
        {selectedCompressors.length > 0 && (
          <button
            onClick={handleSave}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            Salvar no Historico
          </button>
        )}
      </div>
    </div>
  )
}
