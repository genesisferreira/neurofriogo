"use client"

import useSWR from "swr"
import { createClient } from "@/lib/supabase/client"

export type Compressor = {
  id: string
  modelo: string
  capacidade_kcal: number
  potencia_kw: number
  geracao: string
  modo: string
  temperatura: number
  ativo: boolean
}

const fetcher = async () => {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("compressores")
    .select("*")
    .eq("ativo", true)
    .order("geracao", { ascending: true })
    .order("modelo", { ascending: true })
  
  if (error) throw error
  return data as Compressor[]
}

export function useCompressores() {
  const { data, error, isLoading, mutate } = useSWR("compressores", fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  })

  return {
    compressores: data || [],
    isLoading,
    isError: error,
    mutate,
  }
}
