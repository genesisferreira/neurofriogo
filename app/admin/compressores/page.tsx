"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Save, 
  X, 
  Loader2, 
  Thermometer,
  AlertCircle,
  Check,
  Power
} from "lucide-react"

interface Compressor {
  id: string
  modelo: string
  capacidade_kcal: number
  potencia_kw: number
  geracao: string
  modo: string
  temperatura: number
  ativo: boolean
}

const GERACOES = ["Primeira geracao", "Segunda geracao", "Terceira geracao", "Geracao atual"]
const MODOS = [
  { value: "resfriamento", label: "Resfriamento" },
  { value: "congelamento", label: "Congelamento" }
]

const emptyCompressor = {
  modelo: "",
  capacidade_kcal: 0,
  potencia_kw: 0,
  geracao: "Geracao atual",
  modo: "resfriamento",
  temperatura: -10,
  ativo: true
}

export default function CompressoresPage() {
  const [compressores, setCompressores] = useState<Compressor[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [formData, setFormData] = useState(emptyCompressor)
  const [error, setError] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    loadCompressores()
  }, [])

  const loadCompressores = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from("compressores")
      .select("*")
      .order("geracao", { ascending: true })
      .order("modelo", { ascending: true })
    
    if (error) {
      setError("Erro ao carregar compressores")
      console.error(error)
    } else {
      setCompressores(data || [])
    }
    setLoading(false)
  }

  const handleAdd = () => {
    setIsAdding(true)
    setEditingId(null)
    setFormData(emptyCompressor)
  }

  const handleEdit = (compressor: Compressor) => {
    setEditingId(compressor.id)
    setIsAdding(false)
    setFormData({
      modelo: compressor.modelo,
      capacidade_kcal: compressor.capacidade_kcal,
      potencia_kw: compressor.potencia_kw,
      geracao: compressor.geracao,
      modo: compressor.modo,
      temperatura: compressor.temperatura,
      ativo: compressor.ativo
    })
  }

  const handleCancel = () => {
    setIsAdding(false)
    setEditingId(null)
    setFormData(emptyCompressor)
    setError(null)
  }

  const handleSave = async () => {
    if (!formData.modelo || !formData.geracao || !formData.modo) {
      setError("Preencha todos os campos obrigatorios")
      return
    }

    setSaving(true)
    setError(null)

    const dataToSave = {
      modelo: formData.modelo,
      capacidade_kcal: formData.capacidade_kcal || 0,
      potencia_kw: formData.potencia_kw || 0,
      geracao: formData.geracao,
      modo: formData.modo,
      temperatura: formData.temperatura || -10,
      ativo: formData.ativo
    }

    if (isAdding) {
      const { error } = await supabase.from("compressores").insert(dataToSave)
      if (error) {
        setError("Erro ao adicionar: " + error.message)
      } else {
        setIsAdding(false)
        loadCompressores()
      }
    } else if (editingId) {
      const { error } = await supabase
        .from("compressores")
        .update(dataToSave)
        .eq("id", editingId)
      
      if (error) {
        setError("Erro ao atualizar: " + error.message)
      } else {
        setEditingId(null)
        loadCompressores()
      }
    }

    setSaving(false)
    setFormData(emptyCompressor)
  }

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("compressores").delete().eq("id", id)
    if (error) {
      setError("Erro ao excluir: " + error.message)
    } else {
      loadCompressores()
    }
    setDeleteConfirm(null)
  }

  const handleToggleAtivo = async (compressor: Compressor) => {
    const { error } = await supabase
      .from("compressores")
      .update({ ativo: !compressor.ativo })
      .eq("id", compressor.id)

    if (error) {
      setError("Erro ao atualizar status")
    } else {
      loadCompressores()
    }
  }

  const FormFields = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 p-4 bg-slate-800/50 rounded-lg border border-blue-500/30">
      <div>
        <Label className="text-blue-300 text-xs">Modelo *</Label>
        <Input
          value={formData.modelo}
          onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
          placeholder="Ex: 4FES-3Y"
          className="bg-slate-700/50 border-blue-500/30 text-white text-sm mt-1"
        />
      </div>
      <div>
        <Label className="text-blue-300 text-xs">Geracao *</Label>
        <select
          value={formData.geracao}
          onChange={(e) => setFormData({ ...formData, geracao: e.target.value })}
          className="w-full h-10 px-3 mt-1 bg-slate-700/50 border border-blue-500/30 rounded-md text-white text-sm"
        >
          {GERACOES.map((gen) => (
            <option key={gen} value={gen}>{gen}</option>
          ))}
        </select>
      </div>
      <div>
        <Label className="text-blue-300 text-xs">Modo *</Label>
        <select
          value={formData.modo}
          onChange={(e) => setFormData({ ...formData, modo: e.target.value })}
          className="w-full h-10 px-3 mt-1 bg-slate-700/50 border border-blue-500/30 rounded-md text-white text-sm"
        >
          {MODOS.map((modo) => (
            <option key={modo.value} value={modo.value}>{modo.label}</option>
          ))}
        </select>
      </div>
      <div>
        <Label className="text-blue-300 text-xs">Temperatura (C)</Label>
        <Input
          type="number"
          value={formData.temperatura}
          onChange={(e) => setFormData({ ...formData, temperatura: parseInt(e.target.value) || -10 })}
          placeholder="-10"
          className="bg-slate-700/50 border-blue-500/30 text-white text-sm mt-1"
        />
      </div>
      <div>
        <Label className="text-blue-300 text-xs">Capacidade (kcal/h) *</Label>
        <Input
          type="number"
          value={formData.capacidade_kcal || ""}
          onChange={(e) => setFormData({ ...formData, capacidade_kcal: parseFloat(e.target.value) || 0 })}
          placeholder="Ex: 5000"
          className="bg-slate-700/50 border-blue-500/30 text-white text-sm mt-1"
        />
      </div>
      <div>
        <Label className="text-blue-300 text-xs">Potencia (kW) *</Label>
        <Input
          type="number"
          step="0.1"
          value={formData.potencia_kw || ""}
          onChange={(e) => setFormData({ ...formData, potencia_kw: parseFloat(e.target.value) || 0 })}
          placeholder="Ex: 2.5"
          className="bg-slate-700/50 border-blue-500/30 text-white text-sm mt-1"
        />
      </div>
      <div className="flex items-end">
        <label className="flex items-center gap-2 cursor-pointer h-10">
          <input
            type="checkbox"
            checked={formData.ativo}
            onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
            className="w-4 h-4 rounded border-blue-500/30 bg-slate-900/50 text-emerald-500"
          />
          <span className="text-sm text-blue-200">Ativo</span>
        </label>
      </div>
      <div className="flex items-end gap-2">
        <Button onClick={handleSave} disabled={saving} className="flex-1 bg-green-600 hover:bg-green-500">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
          Salvar
        </Button>
        <Button variant="ghost" onClick={handleCancel} className="text-slate-400 hover:text-white">
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )

  return (
    <div className="space-y-4 lg:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-white flex items-center gap-2">
            <Thermometer className="w-6 lg:w-7 h-6 lg:h-7 text-orange-400" />
            <span className="hidden sm:inline">Compressores BITZER</span>
            <span className="sm:hidden">Compressores</span>
          </h1>
          <p className="text-sm lg:text-base text-blue-200/70">Semi hermeticos - todas as 4 geracoes</p>
        </div>
        <Button onClick={handleAdd} disabled={isAdding || !!editingId} className="bg-emerald-600 hover:bg-emerald-500 w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          Novo Compressor
        </Button>
      </div>

      {error && (
        <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg flex items-center gap-2 text-red-300">
          <AlertCircle className="w-4 h-4" />
          {error}
          <button onClick={() => setError(null)} className="ml-auto">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {isAdding && <FormFields />}

      <Card className="bg-slate-900/80 border-blue-500/30">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
            </div>
          ) : (
            <>
              {/* Desktop: Tabela */}
              <div className="hidden xl:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-blue-500/20">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-blue-300 uppercase">Modelo</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-blue-300 uppercase">Geracao</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-blue-300 uppercase">Modo</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-blue-300 uppercase">Temp</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-blue-300 uppercase">Capacidade</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-blue-300 uppercase">Potencia</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-blue-300 uppercase">Status</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-blue-300 uppercase">Acoes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-500/10">
                    {compressores.map((comp) => (
                      editingId === comp.id ? (
                        <tr key={comp.id}>
                          <td colSpan={8} className="p-4">
                            <FormFields />
                          </td>
                        </tr>
                      ) : (
                        <tr key={comp.id} className={`hover:bg-slate-800/30 ${!comp.ativo && "opacity-50"}`}>
                          <td className="px-4 py-3 text-white font-medium">{comp.modelo}</td>
                          <td className="px-4 py-3 text-blue-200">{comp.geracao}</td>
                          <td className="px-4 py-3 text-blue-200 capitalize">{comp.modo}</td>
                          <td className="px-4 py-3 text-blue-200">{comp.temperatura}°C</td>
                          <td className="px-4 py-3 text-cyan-400 font-mono">{comp.capacidade_kcal?.toLocaleString() || 0} kcal/h</td>
                          <td className="px-4 py-3 text-orange-400 font-mono">{comp.potencia_kw || 0} kW</td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => handleToggleAtivo(comp)}
                              className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium transition-colors ${
                                comp.ativo
                                  ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                                  : "bg-slate-500/20 text-slate-400 hover:bg-slate-500/30"
                              }`}
                            >
                              {comp.ativo ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                              {comp.ativo ? "Ativo" : "Inativo"}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-2">
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                onClick={() => handleEdit(comp)}
                                className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 p-1.5"
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                onClick={() => setDeleteConfirm(comp.id)}
                                className="text-red-400 hover:text-red-300 hover:bg-red-500/20 p-1.5"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile/Tablet: Cards */}
              <div className="xl:hidden divide-y divide-blue-500/10">
                {compressores.map((comp) => (
                  editingId === comp.id ? (
                    <div key={comp.id} className="p-4">
                      <FormFields />
                    </div>
                  ) : (
                    <div key={comp.id} className={`p-4 space-y-3 ${!comp.ativo && "opacity-60"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-full bg-orange-500/20 flex-shrink-0">
                            <Thermometer className="w-4 h-4 text-orange-400" />
                          </div>
                          <div>
                            <span className="text-white font-medium">{comp.modelo}</span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs text-blue-300">{comp.geracao}</span>
                              <span className={`text-xs px-1.5 py-0.5 rounded ${
                                comp.ativo ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-500/20 text-slate-400"
                              }`}>
                                {comp.ativo ? "Ativo" : "Inativo"}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          <button
                            onClick={() => handleToggleAtivo(comp)}
                            className={`p-2 rounded-lg transition-colors ${
                              comp.ativo 
                                ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30" 
                                : "bg-slate-500/20 text-slate-400 hover:bg-slate-500/30"
                            }`}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => handleEdit(comp)}
                            className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 p-2"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => setDeleteConfirm(comp.id)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/20 p-2"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="bg-slate-800/30 rounded p-2">
                          <span className="text-blue-300/70 text-xs block">Modo</span>
                          <span className="text-white capitalize">{comp.modo}</span>
                        </div>
                        <div className="bg-slate-800/30 rounded p-2">
                          <span className="text-blue-300/70 text-xs block">Temperatura</span>
                          <span className="text-white">{comp.temperatura}°C</span>
                        </div>
                        <div className="bg-slate-800/30 rounded p-2">
                          <span className="text-blue-300/70 text-xs block">Capacidade</span>
                          <span className="text-cyan-400 font-mono">{comp.capacidade_kcal?.toLocaleString() || 0} kcal/h</span>
                        </div>
                        <div className="bg-slate-800/30 rounded p-2">
                          <span className="text-blue-300/70 text-xs block">Potencia</span>
                          <span className="text-orange-400 font-mono">{comp.potencia_kw || 0} kW</span>
                        </div>
                      </div>
                    </div>
                  )
                ))}
              </div>

              {compressores.length === 0 && !isAdding && (
                <div className="text-center py-12 text-blue-200/50">
                  Nenhum compressor cadastrado. Clique em "Novo Compressor" para adicionar.
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <div className="text-xs lg:text-sm text-blue-200/50">
        Total: {compressores.length} compressor(es) | Ativos: {compressores.filter(c => c.ativo).length}
      </div>

      {/* Modal de Confirmacao de Exclusao */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-red-500/30 rounded-lg p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-white mb-2">Confirmar exclusao</h3>
            <p className="text-blue-200/70 mb-4">
              Tem certeza que deseja excluir este compressor? Esta acao nao pode ser desfeita.
            </p>
            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 bg-slate-600 hover:bg-slate-500 text-white"
              >
                Cancelar
              </Button>
              <Button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white"
              >
                Excluir
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
