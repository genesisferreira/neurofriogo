"use client"

import useSWR from "swr"
import { createClient } from "@/lib/supabase/client"

export type CategoriaTunel = {
  id: string
  chave: string
  nome: string
  tempo_base: number
  fator: number
}

const fetcher = async () => {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("categorias_tunel")
    .select("*")
    .order("nome")
  
  if (error) throw error
  return data as CategoriaTunel[]
}

export function useCategoriasTunel() {
  const { data, error, isLoading, mutate } = useSWR("categorias_tunel", fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  })

  return {
    categorias: data || [],
    isLoading,
    isError: error,
    mutate,
  }
}
