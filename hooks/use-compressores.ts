"use client"

import useSWR from "swr"
import { createClient } from "@/lib/supabase/client"

export type Compressor = {
  id: string
  modelo: string
  capacidade_resfriado: number
  capacidade_congelado: number
  potencia_resfriado: number | null
  potencia_congelado: number | null
}

const fetcher = async () => {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("compressores")
    .select("*")
    .order("modelo")
  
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
