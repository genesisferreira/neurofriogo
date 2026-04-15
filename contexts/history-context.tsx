"use client"

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"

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
  isLoading: boolean
  isSaving: boolean
  addRecord: (record: Omit<CalculationRecord, "id" | "timestamp">) => Promise<boolean>
  clearHistory: () => Promise<boolean>
  removeRecord: (id: string) => Promise<boolean>
  refreshHistory: () => Promise<void>
}

const HistoryContext = createContext<HistoryContextType | undefined>(undefined)

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<CalculationRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const supabase = createClient()

  // Check auth state
  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUserId(user?.id || null)
    }
    checkUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUserId(session?.user?.id || null)
    })

    return () => subscription.unsubscribe()
  }, [supabase])

  const refreshHistory = useCallback(async () => {
    if (!userId) {
      setRecords([])
      return
    }

    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from("historico_calculos")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50)

      if (error) throw error

      setRecords(
        (data || []).map((item) => ({
          id: item.id,
          type: item.type as CalculationType,
          label: item.label,
          value: item.value,
          unit: item.unit,
          details: item.details,
          timestamp: new Date(item.created_at),
        }))
      )
    } catch (error) {
      console.error("Erro ao carregar historico:", error)
    } finally {
      setIsLoading(false)
    }
  }, [userId, supabase])

  useEffect(() => {
    if (userId) {
      refreshHistory()
    }
  }, [userId, refreshHistory])

  const addRecord = useCallback(
    async (record: Omit<CalculationRecord, "id" | "timestamp">): Promise<boolean> => {
      setIsSaving(true)
      
      if (!userId) {
        // Se nao estiver logado, salva apenas localmente
        const newRecord: CalculationRecord = {
          ...record,
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date(),
        }
        setRecords((prev) => [newRecord, ...prev].slice(0, 50))
        setIsSaving(false)
        return true
      }

      try {
        const { data, error } = await supabase
          .from("historico_calculos")
          .insert({
            user_id: userId,
            type: record.type,
            label: record.label,
            value: record.value,
            unit: record.unit,
            details: record.details,
          })
          .select()
          .single()

        if (error) throw error

        const newRecord: CalculationRecord = {
          id: data.id,
          type: data.type as CalculationType,
          label: data.label,
          value: data.value,
          unit: data.unit,
          details: data.details,
          timestamp: new Date(data.created_at),
        }

        setRecords((prev) => [newRecord, ...prev].slice(0, 50))
        return true
      } catch (error) {
        console.error("Erro ao salvar registro:", error)
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [userId, supabase]
  )

  const removeRecord = useCallback(
    async (id: string): Promise<boolean> => {
      if (!userId) {
        setRecords((prev) => prev.filter((r) => r.id !== id))
        return true
      }

      try {
        const { error } = await supabase
          .from("historico_calculos")
          .delete()
          .eq("id", id)

        if (error) throw error

        setRecords((prev) => prev.filter((r) => r.id !== id))
        return true
      } catch (error) {
        console.error("Erro ao remover registro:", error)
        return false
      }
    },
    [userId, supabase]
  )

  const clearHistory = useCallback(async (): Promise<boolean> => {
    if (!userId) {
      setRecords([])
      return true
    }

    try {
      const { error } = await supabase
        .from("historico_calculos")
        .delete()
        .eq("user_id", userId)

      if (error) throw error

      setRecords([])
      return true
    } catch (error) {
      console.error("Erro ao limpar historico:", error)
      return false
    }
  }, [userId, supabase])

  return (
    <HistoryContext.Provider
      value={{
        records,
        isLoading,
        isSaving,
        addRecord,
        clearHistory,
        removeRecord,
        refreshHistory,
      }}
    >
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
