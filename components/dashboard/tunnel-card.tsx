"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Snowflake, Clock, Zap, Save, Loader2, AlertCircle, CheckCircle, ChevronRight } from "lucide-react"
import { useHistory } from "@/contexts/history-context"
import { useToast } from "@/components/ui/toast-notification"
import { createClient } from "@/lib/supabase/client"

interface Subitem {
  id: string
  categoria_id: string
  nome: string
  tempo_congelamento: number
  consumo_kwh_kg: number
  ativo: boolean
}

interface Categoria {
  id: string
  chave: string
  nome: string
  tempo_base: number
  fator: number
  ativo: boolean
  subitens?: Subitem[]
}

export function TunnelCard() {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [categoriaId, setCategoriaId] = useState<string>("")
  const [subitemId, setSubitemId] = useState<string>("")
  const [item, setItem] = useState("")
  const [quantidade, setQuantidade] = useState<string>("")
  const [resultado, setResultado] = useState<{ tempo: number; consumo: number } | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [errors, setErrors] = useState<{ quantidade?: string }>({})
  const { addRecord } = useHistory()
  const { showToast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    
    const { data: cats } = await supabase
      .from("categorias_tunel")
      .select("*")
      .eq("ativo", true)
      .order("nome")

    const { data: subs } = await supabase
      .from("subitens_tunel")
      .select("*")
      .eq("ativo", true)
      .order("nome")

    if (cats) {
      const categoriasComSubitens = cats.map((cat: Categoria) => ({
        ...cat,
        subitens: (subs || []).filter((sub: Subitem) => sub.categoria_id === cat.id)
      }))
      setCategorias(categoriasComSubitens)
    }
    
    setIsLoading(false)
  }

  const categoriaAtual = useMemo(() => {
    return categorias.find(c => c.id === categoriaId)
  }, [categorias, categoriaId])

  const subitensDisponiveis = useMemo(() => {
    return categoriaAtual?.subitens || []
  }, [categoriaAtual])

  const subitemAtual = useMemo(() => {
    return subitensDisponiveis.find(s => s.id === subitemId)
  }, [subitensDisponiveis, subitemId])

  const validateInputs = (): boolean => {
    const newErrors: { quantidade?: string } = {}
    const qtd = parseFloat(quantidade)

    if (!categoriaId) {
      showToast("Selecione uma categoria", "error")
      return false
    }

    if (!quantidade || isNaN(qtd)) {
      newErrors.quantidade = "Informe a quantidade"
    } else if (qtd < 100) {
      newErrors.quantidade = "Quantidade minima: 100 kg"
    } else if (qtd > 500) {
      newErrors.quantidade = "Quantidade maxima: 500 kg"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!resultado || !categoriaAtual) return

    setIsSaving(true)
    
    const label = subitemAtual 
      ? `${categoriaAtual.nome} - ${subitemAtual.nome}`
      : categoriaAtual.nome

    const success = await addRecord({
      type: "tunel",
      label,
      value: resultado.consumo.toString(),
      unit: "kWh",
      details: `${item || "Item"} (${quantidade} kg) | ${resultado.tempo} min`,
    })
    setIsSaving(false)

    if (success) {
      showToast("Calculo salvo no historico!", "success")
    } else {
      showToast("Erro ao salvar. Faca login para persistir dados.", "error")
    }
  }

  const calcular = async () => {
    if (!validateInputs()) return
    if (!categoriaAtual) return

    setIsCalculating(true)
    setShowResult(false)

    await new Promise(resolve => setTimeout(resolve, 300))

    const qtd = parseFloat(quantidade)
    let consumoKwhKg: number

    // Usa valores do subitem se selecionado, senao usa da categoria
    if (subitemAtual) {
      consumoKwhKg = subitemAtual.consumo_kwh_kg
    } else {
      consumoKwhKg = categoriaAtual.fator
    }

    // Calculo do tempo por interpolacao linear
    // Para 100 kg = 35 min, para 500 kg = 60 min
    const tempo = Math.round(35 + ((qtd - 100) * (60 - 35) / (500 - 100)))

    const consumo = consumoKwhKg * qtd

    setResultado({
      tempo,
      consumo: parseFloat(consumo.toFixed(4)),
    })
    setShowResult(true)
    setIsCalculating(false)

    showToast(`Consumo calculado: ${consumo.toFixed(2)} kWh`, "success")
  }

  const handleCategoriaChange = (value: string) => {
    setCategoriaId(value)
    setSubitemId("") // Reset subitem ao trocar categoria
    setResultado(null)
    setShowResult(false)
  }

  const handleQuantidadeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setQuantidade(value)
    setResultado(null)
    setShowResult(false)
    setErrors({})
  }

  const getInputClass = (hasError: boolean) => {
    const base = "bg-background/50 border-white/10 transition-all duration-300"
    if (hasError) {
      return `${base} border-red-500/60 focus:border-red-400 animate-shake`
    }
    if (quantidade && !hasError && parseFloat(quantidade) > 0) {
      return `${base} border-emerald-500/60 focus:border-emerald-400`
    }
    return base
  }

  if (isLoading) {
    return (
      <Card className="glass-card border-glow flex items-center justify-center min-h-[300px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
          <span className="text-cyan-300 text-sm">Carregando categorias...</span>
        </div>
      </Card>
    )
  }

  return (
    <Card className="glass-card border-glow card-interactive">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base lg:text-lg font-semibold text-foreground leading-tight">
          <Snowflake className="h-5 w-5 text-cyan-400 flex-shrink-0" />
          <span>Tunel de congelamento estatico para multi uso com IA</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Seletor de Categoria */}
        <div className="space-y-2 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <label className="text-sm text-muted-foreground">Categoria</label>
          {categorias.length === 0 ? (
            <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <p className="text-sm text-yellow-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Nenhuma categoria disponivel no momento
              </p>
            </div>
          ) : (
            <Select 
              value={categoriaId} 
              onValueChange={handleCategoriaChange}
            >
              <SelectTrigger className="bg-background/50 border-white/10 transition-all duration-300 hover:border-cyan-500/50">
                <SelectValue placeholder="Selecione a categoria" />
              </SelectTrigger>
              <SelectContent>
                {categorias.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.nome} {cat.subitens && cat.subitens.length > 0 && `(${cat.subitens.length} itens)`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Seletor de Subitem - aparece se a categoria tem subitens */}
        {subitensDisponiveis.length > 0 && (
          <div className="space-y-2 animate-fade-in" style={{ animationDelay: "0.15s" }}>
            <label className="text-sm text-muted-foreground">
              Item especifico <span className="text-cyan-400/60">(calculo mais preciso)</span>
            </label>
            <Select 
              value={subitemId || "default"} 
              onValueChange={(val) => {
                setSubitemId(val === "default" ? "" : val)
                setResultado(null)
                setShowResult(false)
              }}
            >
              <SelectTrigger className="bg-background/50 border-white/10 transition-all duration-300 hover:border-cyan-500/50">
                <SelectValue placeholder="Usar valores padrao da categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Usar valores padrao da categoria</SelectItem>
                {subitensDisponiveis.map((sub) => (
                  <SelectItem key={sub.id} value={sub.id}>
                    {sub.nome} ({sub.tempo_congelamento}min | {sub.consumo_kwh_kg} kWh/kg)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Input de Item (descricao livre) */}
        <div className="space-y-2 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <label className="text-sm text-muted-foreground">Descricao (opcional)</label>
          <Input
            type="text"
            placeholder="Ex: Lote 123"
            value={item}
            onChange={(e) => setItem(e.target.value)}
            className="bg-background/50 border-white/10 transition-all duration-300 hover:border-cyan-500/50"
          />
        </div>

        {/* Input de Quantidade */}
        <div className="space-y-2 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <label className="text-sm text-muted-foreground">Quantidade (kg)</label>
          <Input
            type="number"
            placeholder="100"
            min={100}
            max={500}
            value={quantidade}
            onChange={handleQuantidadeChange}
            onKeyDown={(e) => e.key === "Enter" && calcular()}
            className={getInputClass(!!errors.quantidade)}
          />
          {errors.quantidade ? (
            <p className="text-xs text-red-400 flex items-center gap-1 animate-fade-in">
              <AlertCircle className="w-3 h-3" />
              {errors.quantidade}
            </p>
          ) : (
            <p className="text-xs text-slate-500">Minimo de 100 kg e maximo de 500 kg</p>
          )}
        </div>

        {/* Info dos valores que serao usados */}
        {categoriaAtual && !showResult && (
          <div className="p-3 bg-slate-800/30 rounded-lg border border-cyan-500/20 animate-fade-in">
            <div className="flex items-center gap-2 text-sm text-cyan-200/70">
              <ChevronRight className="w-4 h-4 text-cyan-400" />
              <span>
                {subitemAtual ? (
                  <>
                    <span className="text-white font-medium">{subitemAtual.nome}</span>
                    {" - "}
                    {subitemAtual.tempo_congelamento}min | {subitemAtual.consumo_kwh_kg} kWh/kg
                  </>
                ) : (
                  <>
                    <span className="text-white font-medium">{categoriaAtual.nome}</span>
                    {" (padrao) - "}
                    {categoriaAtual.tempo_base}min | {categoriaAtual.fator} kWh/kg
                  </>
                )}
              </span>
            </div>
          </div>
        )}

        {/* Botao Calcular */}
        <Button
          onClick={calcular}
          disabled={!categoriaId || !quantidade || isCalculating}
          className={`w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold transition-all duration-300 ${
            isCalculating ? "opacity-60" : "hover:scale-[1.02] active:scale-[0.98]"
          }`}
        >
          {isCalculating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Calculando...
            </>
          ) : (
            "Calcular"
          )}
        </Button>

        {/* Resultado */}
        {showResult && resultado && (
          <div className="mt-4 p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 space-y-3 animate-bounce-in">
            <div className="flex items-center gap-2 text-emerald-400 text-sm mb-2">
              <CheckCircle className="w-4 h-4" />
              Calculo realizado com sucesso
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4 text-cyan-400" />
                <span className="text-sm">Tempo de Congelamento</span>
              </div>
              <span className="text-2xl font-bold text-cyan-400 animate-number-pop">
                {resultado.tempo} <span className="text-sm font-normal">min</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Zap className="h-4 w-4 text-orange-400" />
                <span className="text-sm">Consumo Estimado</span>
              </div>
              <span className="text-2xl font-bold text-orange-400 animate-number-pop">
                {resultado.consumo} <span className="text-sm font-normal">kWh</span>
              </span>
            </div>
            <div className="pt-2 border-t border-white/10 text-sm text-muted-foreground">
              <span className="text-foreground font-medium">
                {subitemAtual ? `${categoriaAtual?.nome} - ${subitemAtual.nome}` : categoriaAtual?.nome}
              </span>
              {item && ` | ${item}`} | {quantidade} kg
            </div>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className={`w-full mt-3 bg-emerald-600 hover:bg-emerald-500 text-white transition-all duration-300 ${
                isSaving ? "opacity-60" : "hover:scale-[1.02] active:scale-[0.98]"
              }`}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Salvar no Historico
                </>
              )}
            </Button>
            
            {/* Mensagem sobre IA */}
            <div className="mt-4 p-3 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 rounded-lg border border-blue-500/30 animate-fade-in">
              <p className="text-sm text-cyan-200 text-center">
                <span className="text-cyan-400 font-semibold">Tunel de congelamento com IA</span> reduz em ate{" "}
                <span className="text-orange-400 font-bold">30%</span> o tempo de congelamento
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
