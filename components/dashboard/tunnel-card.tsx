"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Snowflake, Clock, Zap, Save, Loader2 } from "lucide-react"
import { useHistory } from "@/contexts/history-context"
import { useCategoriasTunel, type CategoriaTunel } from "@/hooks/use-categorias-tunel"

export function TunnelCard() {
  const [categoriaId, setCategoriaId] = useState<string>("")
  const [item, setItem] = useState("")
  const [quantidade, setQuantidade] = useState<number>(0)
  const [resultado, setResultado] = useState<{ tempo: number; consumo: number } | null>(null)
  const { addRecord } = useHistory()
  const { categorias, isLoading } = useCategoriasTunel()

  const categoriaAtual = categorias.find(c => c.id === categoriaId)

  const handleSave = () => {
    if (resultado && categoriaAtual) {
      addRecord({
        type: "tunel",
        label: categoriaAtual.nome,
        value: resultado.consumo.toString(),
        unit: "kWh",
        details: `${item || "Item"} (${quantidade} kg) | ${resultado.tempo} min`,
      })
    }
  }

  const calcular = () => {
    if (!categoriaAtual || quantidade <= 0) return

    const consumo = categoriaAtual.fator * quantidade

    setResultado({
      tempo: categoriaAtual.tempo_base,
      consumo: parseFloat(consumo.toFixed(4)),
    })
  }

  if (isLoading) {
    return (
      <Card className="glass-card border-glow flex items-center justify-center min-h-[300px]">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </Card>
    )
  }

  return (
    <Card className="glass-card border-glow">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <Snowflake className="h-5 w-5 text-cyan-400" />
          Tunel de Congelamento
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Seletor de Categoria */}
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Categoria</label>
          <Select value={categoriaId} onValueChange={setCategoriaId}>
            <SelectTrigger className="bg-background/50 border-white/10">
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
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Item (descricao)</label>
          <Input
            type="text"
            placeholder="Ex: File de frango"
            value={item}
            onChange={(e) => setItem(e.target.value)}
            className="bg-background/50 border-white/10"
          />
        </div>

        {/* Input de Quantidade */}
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Quantidade (kg)</label>
          <Input
            type="number"
            placeholder="0"
            min={0}
            value={quantidade || ""}
            onChange={(e) => setQuantidade(parseFloat(e.target.value) || 0)}
            className="bg-background/50 border-white/10"
          />
        </div>

        {/* Botao Calcular */}
        <Button
          onClick={calcular}
          disabled={!categoriaId || quantidade <= 0}
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold"
        >
          Calcular
        </Button>

        {/* Resultado */}
        {resultado && (
          <div className="mt-4 p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4 text-cyan-400" />
                <span className="text-sm">Tempo de Congelamento</span>
              </div>
              <span className="text-2xl font-bold text-cyan-400">
                {resultado.tempo} <span className="text-sm font-normal">min</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Zap className="h-4 w-4 text-orange-400" />
                <span className="text-sm">Consumo Estimado</span>
              </div>
              <span className="text-2xl font-bold text-orange-400">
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
              className="w-full mt-3 bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              <Save className="w-4 h-4 mr-2" />
              Salvar no Historico
            </Button>
          </div>
        )}

        {/* Info da categoria selecionada */}
        {categoriaAtual && !resultado && (
          <div className="text-xs text-muted-foreground flex justify-between">
            <span>Tempo base: {categoriaAtual.tempo_base} min</span>
            <span>Fator: {categoriaAtual.fator}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
