"use client"

import { useState, useMemo } from "react"
import {
  Thermometer,
  Zap,
  Plus,
  X,
  Save,
  Loader2,
  Settings2,
  Search,
  ChevronDown,
} from "lucide-react"
import { useHistory } from "@/contexts/history-context"
import { useCompressores, Compressor } from "@/hooks/use-compressores"
import { useToast } from "@/components/ui/toast-notification"

type ModoFiltro = "all" | "resfriamento" | "congelamento"
type GeracaoFiltro =
  | "all"
  | "Primeira geração"
  | "Segunda geração"
  | "Terceira geração"
  | "Geração atual"

function normalizeText(text?: string | null) {
  return (text || "")
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
}

function normalizeGeracao(geracao?: string | null) {
  const value = normalizeText(geracao)

  if (value.includes("primeira")) return "Primeira geração"
  if (value.includes("segunda")) return "Segunda geração"
  if (value.includes("terceira")) return "Terceira geração"
  if (value.includes("atual")) return "Geração atual"

  return geracao || ""
}

function normalizeModo(modo?: string | null): "resfriamento" | "congelamento" | "" {
  const value = normalizeText(modo)

  if (value.includes("resfr")) return "resfriamento"
  if (value.includes("cong")) return "congelamento"

  return ""
}

function formatModoLabel(modo?: string | null) {
  const normalized = normalizeModo(modo)
  if (normalized === "resfriamento") return "Resfriamento"
  if (normalized === "congelamento") return "Congelamento"
  return modo || "-"
}

function formatGeracaoLabel(geracao?: string | null) {
  const normalized = normalizeGeracao(geracao)
  return normalized || "-"
}

type CompressorNormalizado = Compressor & {
  geracao_normalizada: string
  modo_normalizado: string
}

export function CompressorCard() {
  const [selectedCompressors, setSelectedCompressors] = useState<string[]>([])
  const [currentSelection, setCurrentSelection] = useState<string>("")
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [filterGeracao, setFilterGeracao] = useState<GeracaoFiltro>("all")
  const [filterModo, setFilterModo] = useState<ModoFiltro>("all")
  const [isSaving, setIsSaving] = useState(false)
  const [justAdded, setJustAdded] = useState<string | null>(null)

  const { addRecord } = useHistory()
  const { compressores, isLoading } = useCompressores()
  const { showToast } = useToast()

  const normalizedCompressores = useMemo<CompressorNormalizado[]>(() => {
    return (compressores || []).map((comp) => ({
      ...comp,
      geracao_normalizada: normalizeGeracao(comp.geracao),
      modo_normalizado: normalizeModo(comp.modo),
    }))
  }, [compressores])

  const filteredCompressores = useMemo(() => {
    return normalizedCompressores.filter((comp) => {
      const matchGeracao =
        filterGeracao === "all" || comp.geracao_normalizada === filterGeracao

      const matchModo =
        filterModo === "all" || comp.modo_normalizado === filterModo

      const notSelected = !selectedCompressors.includes(String(comp.id))

      const search = normalizeText(searchTerm)
      const matchSearch =
        !search ||
        normalizeText(comp.modelo).includes(search) ||
        normalizeText(comp.geracao_normalizada).includes(search) ||
        normalizeText(comp.modo_normalizado).includes(search)

      return matchGeracao && matchModo && notSelected && matchSearch
    })
  }, [normalizedCompressores, filterGeracao, filterModo, selectedCompressors, searchTerm])

  const selectedCompressorObjects = useMemo(() => {
    return selectedCompressors
      .map((id) => normalizedCompressores.find((c) => String(c.id) === id))
      .filter(Boolean) as CompressorNormalizado[]
  }, [selectedCompressors, normalizedCompressores])

  const totals = useMemo(() => {
    let totalKcal = 0
    let totalKw = 0

    selectedCompressorObjects.forEach((compressor) => {
      totalKcal += Number(compressor.capacidade_kcal || 0)
      totalKw += Number(compressor.potencia_kw || 0)
    })

    return { totalKcal, totalKw }
  }, [selectedCompressorObjects])

  const findCompressorBySearch = () => {
    const search = normalizeText(searchTerm)
    if (!search) return null

    const exactMatch = filteredCompressores.find(
      (comp) => normalizeText(comp.modelo) === search
    )
    if (exactMatch) return exactMatch

    if (filteredCompressores.length === 1) return filteredCompressores[0]

    return null
  }

  const addCompressor = () => {
    if (selectedCompressors.length >= 6) {
      showToast("Você pode selecionar no máximo 6 compressores", "error")
      return
    }

    let compressor: CompressorNormalizado | undefined

    if (currentSelection) {
      compressor = normalizedCompressores.find(
        (c) => String(c.id) === currentSelection
      )
    }

    if (!compressor) {
      compressor = findCompressorBySearch() || undefined
    }

    if (!compressor) {
      showToast("Selecione ou digite um compressor válido", "error")
      return
    }

    const compressorId = String(compressor.id)

    if (selectedCompressors.includes(compressorId)) {
      showToast("Esse compressor já foi adicionado", "info")
      return
    }

    setSelectedCompressors((prev) => [...prev, compressorId])
    setJustAdded(compressorId)
    setTimeout(() => setJustAdded(null), 500)

    setCurrentSelection("")
    setSearchTerm("")
    setIsDropdownOpen(false)

    showToast(`${compressor.modelo} adicionado`, "success")
  }

  const removeCompressor = (id: string) => {
    const compressor = normalizedCompressores.find((c) => String(c.id) === id)
    setSelectedCompressors((prev) => prev.filter((c) => c !== id))
    showToast(`${compressor?.modelo || "Compressor"} removido`, "info")
  }

  const handleSave = async () => {
    if (selectedCompressorObjects.length === 0 || totals.totalKcal === 0) {
      showToast("Selecione pelo menos um compressor", "error")
      return
    }

    setIsSaving(true)

    const success = await addRecord({
      type: "compressor",
      label: `${selectedCompressorObjects.length} Compressor(es)`,
      value: totals.totalKcal.toLocaleString("pt-BR"),
      unit: "kcal/h",
      details: `${totals.totalKw.toFixed(2)} kW`,
    })

    setIsSaving(false)

    if (success) {
      showToast("Configuração salva no histórico!", "success")
    } else {
      showToast("Erro ao salvar. Faça login para persistir dados.", "error")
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
        <Thermometer className="w-5 h-5 text-orange-400" />
        <h3 className="text-lg font-semibold text-white leading-tight">
          Compressores semi herméticos BITZER todas as 4 gerações
        </h3>
      </div>

      <div className="space-y-4">
        <div className="animate-fade-in grid grid-cols-2 gap-2" style={{ animationDelay: "0.1s" }}>
          <div>
            <label className="block text-xs text-blue-300 mb-1">
              <Settings2 className="w-3 h-3 inline mr-1" />
              Geração
            </label>
            <select
              value={filterGeracao}
              onChange={(e) => setFilterGeracao(e.target.value as GeracaoFiltro)}
              className="w-full px-3 py-2 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white text-sm focus:border-blue-400 focus:outline-none transition-all"
            >
              <option value="all">Todas</option>
              <option value="Primeira geração">Primeira geração</option>
              <option value="Segunda geração">Segunda geração</option>
              <option value="Terceira geração">Terceira geração</option>
              <option value="Geração atual">Geração atual</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-blue-300 mb-1">Modo</label>
            <select
              value={filterModo}
              onChange={(e) => setFilterModo(e.target.value as ModoFiltro)}
              className="w-full px-3 py-2 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white text-sm focus:border-blue-400 focus:outline-none transition-all"
            >
              <option value="all">Todos</option>
              <option value="resfriamento">Resfriamento</option>
              <option value="congelamento">Congelamento</option>
            </select>
          </div>
        </div>

        {/* Overlay para fechar dropdown - DEVE vir ANTES do dropdown */}
        {isDropdownOpen && (
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsDropdownOpen(false)} 
          />
        )}

        <div className="animate-fade-in relative z-50" style={{ animationDelay: "0.2s" }}>
          <label className="block text-sm text-blue-300 mb-2">
            Adicionar Compressor
            <span className={`ml-1 ${selectedCompressors.length >= 6 ? "text-orange-400" : ""}`}>
              ({selectedCompressors.length}/6)
            </span>
          </label>

           <div className="flex-1 relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400 pointer-events-none z-10" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value)
                    setIsDropdownOpen(true)
                    setCurrentSelection("")
                  }}
                  onFocus={() => setIsDropdownOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      // Se tem selecao, adiciona
                      if (currentSelection) {
                        addCompressor()
                      } 
                      // Se digitou e so tem 1 resultado, seleciona e adiciona
                      else if (filteredCompressores.length === 1) {
                        const comp = filteredCompressores[0]
                        setCurrentSelection(comp.id)
                        setSearchTerm(comp.modelo)
                        setIsDropdownOpen(false)
                        // Adiciona apos setar o estado
                        setTimeout(() => {
                          if (selectedCompressors.length < 6 && !selectedCompressors.includes(comp.id)) {
                            setSelectedCompressors((prev) => [...prev, comp.id])
                            setJustAdded(comp.id)
                            setTimeout(() => setJustAdded(null), 500)
                            setCurrentSelection("")
                            setSearchTerm("")
                            showToast(`${comp.modelo} adicionado`, "info")
                          }
                        }, 0)
                      }
                    }
                    if (e.key === "Escape") {
                      setIsDropdownOpen(false)
                    }
                  }}
                  disabled={selectedCompressors.length >= 6}
                  placeholder="Digite ou selecione o modelo do compressor"
                  className="w-full pl-10 pr-10 py-2 bg-slate-900/80 border border-blue-500/30 rounded-lg text-white text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400/50 transition-all duration-300 placeholder:text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed relative z-10"
                />

                <button
                  type="button"
                  onClick={() => setIsDropdownOpen((prev) => !prev)}
                  disabled={selectedCompressors.length >= 6}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-blue-400 hover:text-blue-300 disabled:opacity-50 z-10"
                >
                  <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
                </button>
              </div>

              {isDropdownOpen && selectedCompressors.length < 6 && (
                <div className="absolute left-0 right-0 z-[60] w-full mt-1 max-h-56 overflow-y-auto bg-slate-900 border border-blue-500/30 rounded-lg shadow-xl">
                  {filteredCompressores.length === 0 ? (
                    <div className="px-3 py-2 text-sm text-slate-400">
                      {searchTerm ? "Nenhum modelo encontrado" : "Nenhum disponível com esses filtros"}
                    </div>
                  ) : (
                    filteredCompressores.map((comp) => (
                      <button
                        key={comp.id}
                        type="button"
                        onMouseDown={(e) => {
                          // Usar onMouseDown em vez de onClick para evitar blur do input
                          e.preventDefault()
                          e.stopPropagation()
                          setCurrentSelection(comp.id)
                          setSearchTerm(comp.modelo)
                          setIsDropdownOpen(false)
                        }}
                        className="w-full px-3 py-2.5 text-left text-sm hover:bg-blue-500/30 active:bg-blue-500/40 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-white font-medium truncate">{comp.modelo}</div>
                          <div className="text-blue-300 text-xs">
                            {formatGeracaoLabel(comp.geracao)} • {formatModoLabel(comp.modo)}
                          </div>
                        </div>
                        <span className="text-cyan-400 text-xs font-mono whitespace-nowrap">
                          {Number(comp.capacidade_kcal || 0).toLocaleString("pt-BR")} kcal/h
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                // Se nao tem selecao mas tem 1 resultado na busca, usa ele
                if (!currentSelection && filteredCompressores.length === 1) {
                  const comp = filteredCompressores[0]
                  if (selectedCompressors.length < 6 && !selectedCompressors.includes(comp.id)) {
                    setSelectedCompressors((prev) => [...prev, comp.id])
                    setJustAdded(comp.id)
                    setTimeout(() => setJustAdded(null), 500)
                    setCurrentSelection("")
                    setSearchTerm("")
                    setIsDropdownOpen(false)
                    showToast(`${comp.modelo} adicionado`, "info")
                  }
                } else {
                  addCompressor()
                }
              }}
              disabled={(!currentSelection && filteredCompressores.length !== 1) || selectedCompressors.length >= 6}
              className="p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <Plus className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {selectedCompressorObjects.length > 0 && (
          <div className="space-y-2 animate-fade-in">
            <label className="block text-sm text-blue-300">Compressores selecionados</label>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {selectedCompressorObjects.map((comp, index) => (
                <div
                  key={comp.id}
                  className={`flex items-center justify-between p-2 bg-slate-800/50 rounded-lg border border-blue-500/20 transition-all duration-300 hover:border-blue-400/40 ${
                    justAdded === String(comp.id) ? "animate-bounce-in" : ""
                  }`}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-white text-sm font-medium">{comp.modelo}</span>
                      <span className="text-xs px-1.5 py-0.5 bg-blue-500/20 text-blue-300 rounded">
                        {formatGeracaoLabel(comp.geracao)}
                      </span>
                      <span className="text-xs px-1.5 py-0.5 bg-cyan-500/20 text-cyan-300 rounded">
                        {formatModoLabel(comp.modo)}
                      </span>
                    </div>
                    <div className="text-blue-300 text-xs mt-0.5">
                      {Number(comp.capacidade_kcal || 0).toLocaleString("pt-BR")} kcal/h |{" "}
                      {Number(comp.potencia_kw || 0).toFixed(2)} kW | {comp.temperatura ?? "-"}°C
                    </div>
                  </div>

                  <button
                    onClick={() => removeCompressor(String(comp.id))}
                    className="p-1 hover:bg-red-500/20 rounded transition-all duration-200 hover:scale-110 active:scale-90 flex-shrink-0"
                  >
                    <X className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-blue-500/20">
          <div className="text-center p-3 bg-slate-900/50 rounded-lg transition-all duration-300 hover:bg-slate-900/70">
            <div className="text-xs text-blue-300 mb-1">Total kcal/h</div>
            <div className={`text-2xl font-bold text-cyan-400 font-mono ${totals.totalKcal > 0 ? "animate-number-pop" : ""}`}>
              {totals.totalKcal.toLocaleString("pt-BR")}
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

        {selectedCompressorObjects.length > 0 && (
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
                Salvar no histórico
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
