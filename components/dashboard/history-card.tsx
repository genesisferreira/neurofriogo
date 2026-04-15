"use client"

import { useHistory, CalculationType } from "@/contexts/history-context"
import { Trash2, Snowflake, Thermometer, Wind, Clock, Loader2, RefreshCw } from "lucide-react"
import { useToast } from "@/components/ui/toast-notification"
import { useState } from "react"

const typeConfig: Record<CalculationType, { label: string; icon: typeof Snowflake; color: string; bgColor: string }> = {
  camara: { label: "Câmara", icon: Thermometer, color: "text-cyan-400", bgColor: "bg-cyan-500/10" },
  compressor: { label: "Compressor", icon: Snowflake, color: "text-blue-400", bgColor: "bg-blue-500/10" },
  tunel: { label: "Túnel", icon: Wind, color: "text-purple-400", bgColor: "bg-purple-500/10" },
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

export function HistoryCard() {
  const { records, clearHistory, removeRecord, isLoading, refreshHistory } = useHistory()
  const { showToast } = useToast()
  const [isClearing, setIsClearing] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)

  const handleClear = async () => {
    if (records.length === 0) return
    
    const confirm = window.confirm("Tem certeza que deseja limpar todo o histórico?")
    if (!confirm) return

    setIsClearing(true)
    const success = await clearHistory()
    setIsClearing(false)

    if (success) {
      showToast("Histórico limpo com sucesso", "success")
    } else {
      showToast("Erro ao limpar histórico", "error")
    }
  }

  const handleRemove = async (id: string) => {
    setRemovingId(id)
    const success = await removeRecord(id)
    setRemovingId(null)

    if (success) {
      showToast("Registro removido", "info")
    } else {
      showToast("Erro ao remover registro", "error")
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await refreshHistory()
    setIsRefreshing(false)
    showToast("Histórico atualizado", "info")
  }

  return (
    <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-6 backdrop-blur-sm shadow-[0_0_15px_rgba(0,255,255,0.1)] card-interactive">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Clock className="h-5 w-5 text-cyan-400" />
          Histórico de Cálculos
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="text-xs text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-1 disabled:opacity-50"
            title="Atualizar histórico"
          >
            <RefreshCw className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`} />
          </button>
          {records.length > 0 && (
            <button
              onClick={handleClear}
              disabled={isClearing}
              className="text-xs text-slate-400 hover:text-red-400 transition-colors flex items-center gap-1 disabled:opacity-50"
            >
              {isClearing ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Trash2 className="h-3 w-3" />
              )}
              Limpar
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-cyan-500/30 scrollbar-track-transparent">
        {isLoading ? (
          <div className="text-center py-8">
            <Loader2 className="h-8 w-8 mx-auto mb-2 text-cyan-400 animate-spin" />
            <p className="text-sm text-slate-400">Carregando histórico...</p>
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-8 text-slate-500 animate-fade-in">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhum cálculo realizado</p>
            <p className="text-xs mt-1 text-slate-600">Os cálculos salvos aparecerão aqui</p>
          </div>
        ) : (
          records.map((record, index) => {
            const config = typeConfig[record.type]
            const Icon = config.icon
            const isRemoving = removingId === record.id

            return (
              <div
                key={record.id}
                className={`group flex items-center justify-between rounded-lg border border-slate-700/50 bg-slate-800/50 p-3 hover:border-cyan-500/30 transition-all duration-300 animate-fade-in ${
                  isRemoving ? "opacity-50 scale-95" : ""
                }`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg ${config.bgColor} p-2 ${config.color} transition-transform duration-200 group-hover:scale-110`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium ${config.color}`}>
                        {config.label}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatDate(record.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-white font-medium">
                      {record.label}
                    </p>
                    {record.details && (
                      <p className="text-xs text-slate-400">{record.details}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-lg font-bold text-cyan-400">
                      {record.value}
                    </span>
                    <span className="text-xs text-slate-400 ml-1">
                      {record.unit}
                    </span>
                  </div>
                  <button
                    onClick={() => handleRemove(record.id)}
                    disabled={isRemoving}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all duration-200 hover:scale-110 active:scale-90 disabled:opacity-50"
                  >
                    {isRemoving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {records.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-700/50 text-xs text-slate-500 text-center animate-fade-in">
          {records.length} {records.length === 1 ? "registro" : "registros"} salvos
        </div>
      )}
    </div>
  )
}
