"use client"

import { useState, useMemo } from "react"
import { Thermometer, Zap, Plus, X, AlertTriangle, Save, Loader2 } from "lucide-react"
import { useHistory } from "@/contexts/history-context"
import { useCompressores } from "@/hooks/use-compressores"
import { useToast } from "@/components/ui/toast-notification"

type CompressorType = "resfriado" | "congelado"

export function CompressorCard() {
  const [type, setType] = useState<CompressorType>("resfriado")
  const [selectedCompressors, setSelectedCompressors] = useState<string[]>([])
  const [currentSelection, setCurrentSelection] = useState<string>("")
  const [isSaving, setIsSaving] = useState(false)
  const [justAdded, setJustAdded] = useState<string | null>(null)
  const { addRecord } = useHistory()
  const { compressores, isLoading } = useCompressores()
  const { showToast } = useToast()

  const handleSave = async () => {
    if (selectedCompressors.length === 0 || totals.totalKcal === 0) {
      showToast("Selecione pelo menos um compressor", "error")
      return
    }

    setIsSaving(true)
    const success = await addRecord({
      type: "compressor",
      label: `${selectedCompressors.length} Compressor(es)`,
      value: totals.totalKcal.toLocaleString("pt-BR"),
      unit: "kcal/h",
      details: `${type === "resfriado" ? "Resfriado" : "Congelado"} | ${totals.totalKw.toFixed(2)} kW`,
    })
    setIsSaving(false)

    if (success) {
      showToast("Configuração salva no histórico!", "success")
    } else {
      showToast("Erro ao salvar. Faça login para persistir dados.", "error")
    }
  }

  const addCompressor = () => {
    if (currentSelection && selectedCompressors.length < 6 && !selectedCompressors.includes(currentSelection)) {
      setSelectedCompressors([...selectedCompressors, currentSelection])
      setJustAdded(currentSelection)
      setTimeout(() => setJustAdded(null), 500)
      setCurrentSelection("")
      showToast(`${currentSelection} adicionado`, "info")
    }
  }

  const removeCompressor = (model: string) => {
    setSelectedCompressors(selectedCompressors.filter(c => c !== model))
    showToast(`${model} removido`, "info")
  }

  const totals = useMemo(() => {
    let totalKcal = 0
    let totalKw = 0
    let warnings: string[] = []

    selectedCompressors.forEach(model => {
      const compressor = compressores.find(c => c.modelo === model)
      if (compressor) {
        const kcal = type === "resfriado" ? compressor.capacidade_resfriado : compressor.capacidade_congelado
        const kw = type === "resfriado" ? compressor.potencia_resfriado : compressor.potencia_congelado

        if (kcal && kw) {
          totalKcal += kcal
          totalKw += kw
        } else {
          warnings.push(model)
        }
      }
    })

    return { totalKcal, totalKw, warnings }
  }, [selectedCompressors, type, compressores])

  const getCompressorInfo = (model: string) => {
    const comp = compressores.find(c => c.modelo === model)
    if (!comp) return null
    return {
      kcal: type === "resfriado" ? comp.capacidade_resfriado : comp.capacidade_congelado,
      kw: type === "resfriado" ? comp.potencia_resfriado : comp.potencia_congelado
    }
  }

  if (isLoading) {
    return (
      <div className="card-glass rounded-xl p-5 glow-border animate-border-glow flex items-center justify-center min-h-[300px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
          <span className="text-blue-300 text-sm">Carregando compressores...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="card-glass rounded-xl p-5 glow-border animate-border-glow card-interactive">
      <div className="flex items-center gap-2 mb-4">
        <Thermometer className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-white leading-tight">Compressores semi hermeticos BITZER todas as 4 geracoes</h3>
      </div>
      
      <div className="space-y-4">
        {/* Tipo de Operacao */}
        <div className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <label className="block text-sm text-blue-300 mb-2">
            Tipo de Operação
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setType("resfriado")}
              className={`py-2 px-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                type === "resfriado"
                  ? "bg-blue-600 text-white glow-blue"
                  : "bg-slate-800/50 text-blue-300 border border-blue-500/30 hover:border-blue-400/50 hover:bg-slate-700/50"
              }`}
            >
              Resfriado (-10°C)
            </button>
            <button
              onClick={() => setType("congelado")}
              className={`py-2 px-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                type === "congelado"
                  ? "bg-cyan-600 text-white"
                  : "bg-slate-800/50 text-blue-300 border border-blue-500/30 hover:border-blue-400/50 hover:bg-slate-700/50"
              }`}
              style={{ boxShadow: type === "congelado" ? "0 0 20px rgba(6, 182, 212, 0.5)" : "none" }}
            >
              Congelado (-30°C)
            </button>
          </div>
        </div>

        {/* Seletor de Compressor */}
        <div className="animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <label className="block text-sm text-blue-300 mb-2">
            Adicionar Compressor 
            <span className={`ml-1 ${selectedCompressors.length >= 6 ? "text-orange-400" : ""}`}>
              ({selectedCompressors.length}/6)
            </span>
          </label>
          <div className="flex gap-2">
            <select
              value={currentSelection}
              onChange={(e) => setCurrentSelection(e.target.value)}
              disabled={selectedCompressors.length >= 6}
              className="flex-1 px-3 py-2 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400/50 transition-all duration-300 appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:border-blue-400/50"
            >
              <option value="">Selecione um modelo...</option>
              {compressores.filter(c => !selectedCompressors.includes(c.modelo)).map(comp => (
                <option key={comp.id} value={comp.modelo}>
                  {comp.modelo} - {type === "resfriado" ? comp.capacidade_resfriado : comp.capacidade_congelado} kcal/h
                </option>
              ))}
            </select>
            <button
              onClick={addCompressor}
              disabled={!currentSelection || selectedCompressors.length >= 6}
              className="p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <Plus className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Lista de Compressores Selecionados */}
        {selectedCompressors.length > 0 && (
          <div className="space-y-2 animate-fade-in">
            <label className="block text-sm text-blue-300">Compressores Selecionados</label>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {selectedCompressors.map((model, index) => {
                const info = getCompressorInfo(model)
                return (
                  <div
                    key={model}
                    className={`flex items-center justify-between p-2 bg-slate-800/50 rounded-lg border border-blue-500/20 transition-all duration-300 hover:border-blue-400/40 ${
                      justAdded === model ? "animate-bounce-in" : ""
                    }`}
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="flex-1">
                      <span className="text-white text-sm font-medium">{model}</span>
                      {info && (
                        <span className="text-blue-300 text-xs ml-2">
                          {info.kcal?.toLocaleString()} kcal/h | {info.kw} kW
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => removeCompressor(model)}
                      className="p-1 hover:bg-red-500/20 rounded transition-all duration-200 hover:scale-110 active:scale-90"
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
          <div className="flex items-start gap-2 p-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg animate-fade-in">
            <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
            <span className="text-yellow-300 text-xs">
              Modelos ignorados (sem potência para este tipo): {totals.warnings.join(", ")}
            </span>
          </div>
        )}

        {/* Totais */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-blue-500/20">
          <div className="text-center p-3 bg-slate-900/50 rounded-lg transition-all duration-300 hover:bg-slate-900/70">
            <div className="text-xs text-blue-300 mb-1">Total kcal/h</div>
            <div className={`text-2xl font-bold text-cyan-400 font-mono ${totals.totalKcal > 0 ? "animate-number-pop" : ""}`}>
              {totals.totalKcal.toLocaleString()}
            </div>
          </div>
          <div className="text-center p-3 bg-slate-900/50 rounded-lg transition-all duration-300 hover:bg-slate-900/70">
            <div className="text-xs text-blue-300 mb-1">Total kW</div>
            <div className={`text-2xl font-bold text-orange-400 font-mono flex items-center justify-center gap-1 ${totals.totalKw > 0 ? "animate-number-pop" : ""}`}>
              <Zap className="w-5 h-5" />
              {totals.totalKw.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Botao Salvar */}
        {selectedCompressors.length > 0 && (
          <button
            onClick={handleSave}
            disabled={isSaving || totals.totalKcal === 0}
            className={`w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 animate-fade-in ${
              isSaving ? "opacity-60 cursor-not-allowed" : "hover:scale-[1.02] active:scale-[0.98]"
            }`}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Salvar no Histórico
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
