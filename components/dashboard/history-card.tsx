"use client"

import { useHistory, CalculationType } from "@/contexts/history-context"
import { Trash2, Snowflake, Thermometer, Wind, Clock } from "lucide-react"

const typeConfig: Record<CalculationType, { label: string; icon: typeof Snowflake; color: string }> = {
  camara: { label: "Camara", icon: Thermometer, color: "text-cyan-400" },
  compressor: { label: "Compressor", icon: Snowflake, color: "text-blue-400" },
  tunel: { label: "Tunel", icon: Wind, color: "text-purple-400" },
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
  const { records, clearHistory, removeRecord } = useHistory()

  return (
    <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-6 backdrop-blur-sm shadow-[0_0_15px_rgba(0,255,255,0.1)]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Clock className="h-5 w-5 text-cyan-400" />
          Historico de Calculos
        </h2>
        {records.length > 0 && (
          <button
            onClick={clearHistory}
            className="text-xs text-slate-400 hover:text-red-400 transition-colors flex items-center gap-1"
          >
            <Trash2 className="h-3 w-3" />
            Limpar
          </button>
        )}
      </div>

      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-cyan-500/30 scrollbar-track-transparent">
        {records.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhum calculo realizado</p>
          </div>
        ) : (
          records.map((record) => {
            const config = typeConfig[record.type]
            const Icon = config.icon

            return (
              <div
                key={record.id}
                className="group flex items-center justify-between rounded-lg border border-slate-700/50 bg-slate-800/50 p-3 hover:border-cyan-500/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg bg-slate-700/50 p-2 ${config.color}`}>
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
                    onClick={() => removeRecord(record.id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {records.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-700/50 text-xs text-slate-500 text-center">
          {records.length} {records.length === 1 ? "registro" : "registros"} salvos
        </div>
      )}
    </div>
  )
}
