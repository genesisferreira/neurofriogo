"use client"

import { useState, useMemo } from "react"
import { Thermometer, Zap, Plus, X, Save, Loader2, Settings2, Search, ChevronDown } from "lucide-react"
import { useHistory } from "@/contexts/history-context"
import { useCompressores, Compressor } from "@/hooks/use-compressores"
import { useToast } from "@/components/ui/toast-notification"

export function CompressorCard() {
  const [selectedCompressors, setSelectedCompressors] = useState<string[]>([])
  const [currentSelection, setCurrentSelection] = useState<string>("")
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [filterGeracao, setFilterGeracao] = useState<string>("all")
  const [filterModo, setFilterModo] = useState<string>("all")
  const [isSaving, setIsSaving] = useState(false)
  const [justAdded, setJustAdded] = useState<string | null>(null)
  const { addRecord } = useHistory()
  const { compressores, isLoading } = useCompressores()
  const { showToast } = useToast()

  // Filtrar compressores baseado nos filtros selecionados
  const filteredCompressores = useMemo(() => {
    return compressores.filter(comp => {
      const matchGeracao = filterGeracao === "all" || comp.geracao === filterGeracao
      const matchModo = filterModo === "all" || comp.modo === filterModo
      const notSelected = !selectedCompressors.includes(comp.modelo)
      const matchSearch = !searchTerm || comp.modelo.toLowerCase().includes(searchTerm.toLowerCase())
      return matchGeracao && matchModo && notSelected && matchSearch
    })
  }, [compressores, filterGeracao, filterModo, selectedCompressors, searchTerm])

  // Geracoes fixas conforme especificacao
  const GERACOES = ["Primeira geracao", "Segunda geracao", "Terceira geracao", "Geracao atual"]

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
      details: `${totals.totalKw.toFixed(2)} kW`,
    })
    setIsSaving(false)

    if (success) {
      showToast("Configuracao salva no historico!", "success")
    } else {
      showToast("Erro ao salvar. Faca login para persistir dados.", "error")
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

    selectedCompressors.forEach(model => {
      const compressor = compressores.find(c => c.modelo === model)
      if (compressor) {
        totalKcal += compressor.capacidade_kcal || 0
        totalKw += compressor.potencia_kw || 0
      }
    })

    return { totalKcal, totalKw }
  }, [selectedCompressors, compressores])

  const getCompressorInfo = (model: string): Compressor | undefined => {
    return compressores.find(c => c.modelo === model)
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
        <Thermometer className="w-5 h-5 text-orange-400" />
        <h3 className="text-lg font-semibold text-white leading-tight">Compressores semi hermeticos BITZER todas as 4 geracoes</h3>
      </div>
      
      <div className="space-y-4">
        {/* Filtros */}
        <div className="animate-fade-in grid grid-cols-2 gap-2" style={{ animationDelay: "0.1s" }}>
          <div>
            <label className="block text-xs text-blue-300 mb-1">
              <Settings2 className="w-3 h-3 inline mr-1" />
              Geracao
            </label>
            <select
              value={filterGeracao}
              onChange={(e) => setFilterGeracao(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white text-sm focus:border-blue-400 focus:outline-none transition-all"
            >
              <option value="all">Todas</option>
              {GERACOES.map(gen => (
                <option key={gen} value={gen}>{gen}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-blue-300 mb-1">Modo</label>
            <select
              value={filterModo}
              onChange={(e) => setFilterModo(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white text-sm focus:border-blue-400 focus:outline-none transition-all"
            >
              <option value="all">Todos</option>
              <option value="resfriamento">Resfriamento</option>
              <option value="congelamento">Congelamento</option>
            </select>
          </div>
        </div>

        {/* Seletor de Compressor - Combobox Pesquisavel */}
        <div className="animate-fade-in relative" style={{ animationDelay: "0.2s" }}>
          <label className="block text-sm text-blue-300 mb-2">
            Adicionar Compressor 
            <span className={`ml-1 ${selectedCompressors.length >= 6 ? "text-orange-400" : ""}`}>
              ({selectedCompressors.length}/6)
            </span>
          </label>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value)
                    setIsDropdownOpen(true)
                    setCurrentSelection("")
                  }}
                  onFocus={() => setIsDropdownOpen(true)}
                  disabled={selectedCompressors.length >= 6}
                  placeholder="Digite ou selecione o modelo do compressor"
                  className="w-full pl-10 pr-10 py-2 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400/50 transition-all duration-300 placeholder:text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  disabled={selectedCompressors.length >= 6}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-blue-400 hover:text-blue-300 disabled:opacity-50"
                >
                  <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
                </button>
              </div>
              
              {/* Dropdown de opcoes */}
              {isDropdownOpen && selectedCompressors.length < 6 && (
                <div className="absolute z-50 w-full mt-1 max-h-48 overflow-y-auto bg-slate-900 border border-blue-500/30 rounded-lg shadow-lg">
                  {filteredCompressores.length === 0 ? (
                    <div className="px-3 py-2 text-sm text-slate-400">
                      {searchTerm ? "Nenhum modelo encontrado" : "Nenhum disponivel com esses filtros"}
                    </div>
                  ) : (
                    filteredCompressores.map(comp => (
                      <button
                        key={comp.id}
                        type="button"
                        onClick={() => {
                          setCurrentSelection(comp.modelo)
                          setSearchTerm(comp.modelo)
                          setIsDropdownOpen(false)
                        }}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-blue-500/20 transition-colors flex items-center justify-between"
                      >
                        <div>
                          <span className="text-white font-medium">{comp.modelo}</span>
                          <span className="text-blue-300 ml-2 text-xs">({comp.geracao})</span>
                        </div>
                        <span className="text-cyan-400 text-xs font-mono">{comp.capacidade_kcal?.toLocaleString()} kcal/h</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            <button
              onClick={() => {
                addCompressor()
                setSearchTerm("")
                setIsDropdownOpen(false)
              }}
              disabled={!currentSelection || selectedCompressors.length >= 6}
              className="p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <Plus className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
        
        {/* Overlay para fechar dropdown ao clicar fora */}
        {isDropdownOpen && (
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsDropdownOpen(false)}
          />
        )}

        {/* Lista de Compressores Selecionados */}
        {selectedCompressors.length > 0 && (
          <div className="space-y-2 animate-fade-in">
            <label className="block text-sm text-blue-300">Compressores Selecionados</label>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {selectedCompressors.map((model, index) => {
                const comp = getCompressorInfo(model)
                return (
                  <div
                    key={model}
                    className={`flex items-center justify-between p-2 bg-slate-800/50 rounded-lg border border-blue-500/20 transition-all duration-300 hover:border-blue-400/40 ${
                      justAdded === model ? "animate-bounce-in" : ""
                    }`}
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-white text-sm font-medium">{model}</span>
                        <span className="text-xs px-1.5 py-0.5 bg-blue-500/20 text-blue-300 rounded">{comp?.geracao}</span>
                      </div>
                      {comp && (
                        <div className="text-blue-300 text-xs mt-0.5">
                          {comp.capacidade_kcal?.toLocaleString()} kcal/h | {comp.potencia_kw} kW | {comp.temperatura}°C
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => removeCompressor(model)}
                      className="p-1 hover:bg-red-500/20 rounded transition-all duration-200 hover:scale-110 active:scale-90 flex-shrink-0"
                    >
                      <X className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                )
              })}
            </div>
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
                Salvar no Historico
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
