"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Snowflake, Clock, Zap, Save, Loader2, AlertCircle, CheckCircle } from "lucide-react"
import { useHistory } from "@/contexts/history-context"
import { useCategoriasTunel } from "@/hooks/use-categorias-tunel"
import { useToast } from "@/components/ui/toast-notification"

export function TunnelCard() {
  const [categoriaId, setCategoriaId] = useState<string>("")
  const [item, setItem] = useState("")
  const [quantidade, setQuantidade] = useState<string>("")
  const [resultado, setResultado] = useState<{ tempo: number; consumo: number } | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [errors, setErrors] = useState<{ quantidade?: string }>({})
  const { addRecord } = useHistory()
  const { categorias, isLoading } = useCategoriasTunel()
  const { showToast } = useToast()

  const categoriaAtual = categorias.find(c => c.id === categoriaId)

  const validateInputs = (): boolean => {
    const newErrors: { quantidade?: string } = {}
    const qtd = parseFloat(quantidade)

    if (!categoriaId) {
      showToast("Selecione uma categoria", "error")
      return false
    }

    if (!quantidade || isNaN(qtd)) {
      newErrors.quantidade = "Informe a quantidade"
    } else if (qtd <= 0) {
      newErrors.quantidade = "Quantidade deve ser maior que 0"
    } else if (qtd > 10000) {
      newErrors.quantidade = "Quantidade máxima: 10.000 kg"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!resultado || !categoriaAtual) return

    setIsSaving(true)
    const success = await addRecord({
      type: "tunel",
      label: categoriaAtual.nome,
      value: resultado.consumo.toString(),
      unit: "kWh",
      details: `${item || "Item"} (${quantidade} kg) | ${resultado.tempo} min`,
    })
    setIsSaving(false)

    if (success) {
      showToast("Cálculo salvo no histórico!", "success")
    } else {
      showToast("Erro ao salvar. Faça login para persistir dados.", "error")
    }
  }

  const calcular = async () => {
    if (!validateInputs()) return
    if (!categoriaAtual) return

    setIsCalculating(true)
    setShowResult(false)

    // Simula processamento
    await new Promise(resolve => setTimeout(resolve, 300))

    const qtd = parseFloat(quantidade)
    const consumo = categoriaAtual.fator * qtd

    setResultado({
      tempo: categoriaAtual.tempo_base,
      consumo: parseFloat(consumo.toFixed(4)),
    })
    setShowResult(true)
    setIsCalculating(false)

    showToast(`Consumo calculado: ${consumo.toFixed(4)} kWh`, "success")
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
        <CardTitle className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <Snowflake className="h-5 w-5 text-cyan-400" />
          Túnel de Congelamento
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Seletor de Categoria */}
        <div className="space-y-2 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <label className="text-sm text-muted-foreground">Categoria</label>
          <Select 
            value={categoriaId} 
            onValueChange={(val) => {
              setCategoriaId(val)
              setResultado(null)
              setShowResult(false)
            }}
          >
            <SelectTrigger className="bg-background/50 border-white/10 transition-all duration-300 hover:border-cyan-500/50">
              <SelectValue placeholder="Selecione a categoria" />
            </SelectTrigger>
            <SelectContent>
              {categorias.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Input de Item */}
        <div className="space-y-2 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <label className="text-sm text-muted-foreground">Item (descrição)</label>
          <Input
            type="text"
            placeholder="Ex: Filé de frango"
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
            placeholder="0"
            min={0}
            max={10000}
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
            <p className="text-xs text-slate-500">Máximo: 10.000 kg</p>
          )}
        </div>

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
              Cálculo realizado com sucesso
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
            {item && (
              <div className="pt-2 border-t border-white/10 text-sm text-muted-foreground">
                Item: <span className="text-foreground">{item}</span> ({quantidade} kg)
              </div>
            )}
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
                  Salvar no Histórico
                </>
              )}
            </Button>
          </div>
        )}

        {/* Info da categoria selecionada */}
        {categoriaAtual && !showResult && (
          <div className="text-xs text-muted-foreground flex justify-between animate-fade-in">
            <span>Tempo base: {categoriaAtual.tempo_base} min</span>
            <span>Fator: {categoriaAtual.fator}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
