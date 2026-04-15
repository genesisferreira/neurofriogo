"use client"

import { createContext, useContext, useState, ReactNode } from "react"

export type CalculationType = "camara" | "compressor" | "tunel"

export interface CalculationRecord {
  id: string
  type: CalculationType
  label: string
  value: string
  unit: string
  details?: string
  timestamp: Date
}

interface HistoryContextType {
  records: CalculationRecord[]
  addRecord: (record: Omit<CalculationRecord, "id" | "timestamp">) => void
  clearHistory: () => void
  removeRecord: (id: string) => void
}

const HistoryContext = createContext<HistoryContextType | undefined>(undefined)

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<CalculationRecord[]>([])

  const addRecord = (record: Omit<CalculationRecord, "id" | "timestamp">) => {
    const newRecord: CalculationRecord = {
      ...record,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    }
    setRecords((prev) => [newRecord, ...prev].slice(0, 50)) // Limita a 50 registros
  }

  const clearHistory = () => {
    setRecords([])
  }

  const removeRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id))
  }

  return (
    <HistoryContext.Provider value={{ records, addRecord, clearHistory, removeRecord }}>
      {children}
    </HistoryContext.Provider>
  )
}

export function useHistory() {
  const context = useContext(HistoryContext)
  if (!context) {
    throw new Error("useHistory must be used within a HistoryProvider")
  }
  return context
}
