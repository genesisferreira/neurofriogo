"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/components/ui/toast-notification"
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Save, 
  X, 
  ChevronDown, 
  ChevronRight,
  Snowflake,
  Power,
  PowerOff,
  Loader2
} from "lucide-react"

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

export default function TunelAdminPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [expandedCategoria, setExpandedCategoria] = useState<string | null>(null)
  const [editingCategoria, setEditingCategoria] = useState<string | null>(null)
  const [editingSubitem, setEditingSubitem] = useState<string | null>(null)
  const [newCategoria, setNewCategoria] = useState(false)
  const [newSubitem, setNewSubitem] = useState<string | null>(null)
  const [formData, setFormData] = useState<Partial<Categoria>>({})
  const [subitemFormData, setSubitemFormData] = useState<Partial<Subitem>>({})
  const { showToast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    fetchCategorias()
  }, [])

  const fetchCategorias = async () => {
    setLoading(true)
    const { data: cats, error: catError } = await supabase
      .from("categorias_tunel")
      .select("*")
      .order("nome")

    if (catError) {
      showToast("Erro ao carregar categorias", "error")
      setLoading(false)
      return
    }

    const { data: subs, error: subError } = await supabase
      .from("subitens_tunel")
      .select("*")
      .order("nome")

    if (subError) {
      showToast("Erro ao carregar subitens", "error")
      setLoading(false)
      return
    }

    const categoriasComSubitens = (cats || []).map((cat: Categoria) => ({
      ...cat,
      ativo: cat.ativo !== false,
      subitens: (subs || []).filter((sub: Subitem) => sub.categoria_id === cat.id)
    }))

    setCategorias(categoriasComSubitens)
    setLoading(false)
  }

  // CRUD Categorias
  const handleSaveCategoria = async () => {
    if (!formData.nome || !formData.chave) {
      showToast("Nome e chave sao obrigatorios", "error")
      return
    }

    setSaving(true)

    if (editingCategoria) {
      const { error } = await supabase
        .from("categorias_tunel")
        .update({
          nome: formData.nome,
          chave: formData.chave,
          tempo_base: formData.tempo_base || 45,
          fator: formData.fator || 0.15
        })
        .eq("id", editingCategoria)

      if (error) {
        showToast("Erro ao atualizar categoria", "error")
        setSaving(false)
        return
      }
      showToast("Categoria atualizada!", "success")
    } else {
      const { error } = await supabase
        .from("categorias_tunel")
        .insert({
          nome: formData.nome,
          chave: formData.chave,
          tempo_base: formData.tempo_base || 45,
          fator: formData.fator || 0.15,
          ativo: true
        })

      if (error) {
        showToast("Erro ao criar categoria: " + error.message, "error")
        setSaving(false)
        return
      }
      showToast("Categoria criada!", "success")
    }

    setEditingCategoria(null)
    setNewCategoria(false)
    setFormData({})
    setSaving(false)
    fetchCategorias()
  }

  const handleToggleCategoria = async (id: string, ativo: boolean) => {
    const { error } = await supabase
      .from("categorias_tunel")
      .update({ ativo: !ativo })
      .eq("id", id)

    if (error) {
      showToast("Erro ao alterar status", "error")
      return
    }
    showToast(ativo ? "Categoria desativada" : "Categoria ativada", "success")
    fetchCategorias()
  }

  const handleDeleteCategoria = async (id: string) => {
    if (!confirm("Excluir categoria e todos os subitens?")) return

    const { error } = await supabase
      .from("categorias_tunel")
      .delete()
      .eq("id", id)

    if (error) {
      showToast("Erro ao excluir categoria", "error")
      return
    }
    showToast("Categoria excluida!", "success")
    fetchCategorias()
  }

  // CRUD Subitens
  const handleSaveSubitem = async (categoriaId: string) => {
    if (!subitemFormData.nome) {
      showToast("Nome e obrigatorio", "error")
      return
    }

    setSaving(true)

    if (editingSubitem) {
      const { error } = await supabase
        .from("subitens_tunel")
        .update({
          nome: subitemFormData.nome,
          tempo_congelamento: subitemFormData.tempo_congelamento || 45,
          consumo_kwh_kg: subitemFormData.consumo_kwh_kg || 0.15
        })
        .eq("id", editingSubitem)

      if (error) {
        showToast("Erro ao atualizar subitem", "error")
        setSaving(false)
        return
      }
      showToast("Subitem atualizado!", "success")
    } else {
      const { error } = await supabase
        .from("subitens_tunel")
        .insert({
          categoria_id: categoriaId,
          nome: subitemFormData.nome,
          tempo_congelamento: subitemFormData.tempo_congelamento || 45,
          consumo_kwh_kg: subitemFormData.consumo_kwh_kg || 0.15,
          ativo: true
        })

      if (error) {
        showToast("Erro ao criar subitem: " + error.message, "error")
        setSaving(false)
        return
      }
      showToast("Subitem criado!", "success")
    }

    setEditingSubitem(null)
    setNewSubitem(null)
    setSubitemFormData({})
    setSaving(false)
    fetchCategorias()
  }

  const handleToggleSubitem = async (id: string, ativo: boolean) => {
    const { error } = await supabase
      .from("subitens_tunel")
      .update({ ativo: !ativo })
      .eq("id", id)

    if (error) {
      showToast("Erro ao alterar status", "error")
      return
    }
    showToast(ativo ? "Subitem desativado" : "Subitem ativado", "success")
    fetchCategorias()
  }

  const handleDeleteSubitem = async (id: string) => {
    if (!confirm("Excluir este subitem?")) return

    const { error } = await supabase
      .from("subitens_tunel")
      .delete()
      .eq("id", id)

    if (error) {
      showToast("Erro ao excluir subitem", "error")
      return
    }
    showToast("Subitem excluido!", "success")
    fetchCategorias()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
      </div>
    )
  }

  return (
    <div className="space-y-4 lg:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-white flex items-center gap-2">
            <Snowflake className="w-6 lg:w-7 h-6 lg:h-7 text-cyan-400" />
            <span className="hidden sm:inline">Gerenciar Tunel de congelamento estatico para multi uso com IA</span>
            <span className="sm:hidden">Tunel Estatico</span>
          </h1>
          <p className="text-sm lg:text-base text-blue-200/70 mt-1">
            Gerencie categorias e subitens
          </p>
        </div>
        <button
          onClick={() => {
            setNewCategoria(true)
            setFormData({ tempo_base: 45, fator: 0.15 })
          }}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          Nova Categoria
        </button>
      </div>

      {/* Form Nova Categoria */}
      {newCategoria && (
        <div className="bg-slate-800/50 border border-blue-500/30 rounded-lg p-3 lg:p-4 animate-fade-in">
          <h3 className="text-base lg:text-lg font-semibold text-white mb-3 lg:mb-4">Nova Categoria</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            <input
              type="text"
              placeholder="Chave (ex: carnes)"
              value={formData.chave || ""}
              onChange={(e) => setFormData({ ...formData, chave: e.target.value.toLowerCase().replace(/\s/g, "_") })}
              className="px-3 py-2 bg-slate-900/50 border border-blue-500/30 rounded-lg text-white placeholder:text-slate-500 text-sm"
            />
            <input
              type="text"
              placeholder="Nome (ex: Carnes)"
              value={formData.nome || ""}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              className="px-3 py-2 bg-slate-900/50 border border-blue-500/30 rounded-lg text-white placeholder:text-slate-500 text-sm"
            />
            <input
              type="number"
              placeholder="Tempo Base (min)"
              value={formData.tempo_base || ""}
              onChange={(e) => setFormData({ ...formData, tempo_base: parseInt(e.target.value) })}
              className="px-3 py-2 bg-slate-900/50 border border-blue-500/30 rounded-lg text-white placeholder:text-slate-500 text-sm"
            />
            <input
              type="number"
              step="0.01"
              placeholder="Fator Consumo"
              value={formData.fator || ""}
              onChange={(e) => setFormData({ ...formData, fator: parseFloat(e.target.value) })}
              className="px-3 py-2 bg-slate-900/50 border border-blue-500/30 rounded-lg text-white placeholder:text-slate-500 text-sm"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2 mt-3 lg:mt-4">
            <button
              onClick={handleSaveCategoria}
              disabled={saving}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg disabled:opacity-50 w-full sm:w-auto"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Salvar
            </button>
            <button
              onClick={() => { setNewCategoria(false); setFormData({}) }}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg w-full sm:w-auto"
            >
              <X className="w-4 h-4" />
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Lista de Categorias */}
      <div className="space-y-4">
        {categorias.map((categoria) => (
          <div 
            key={categoria.id} 
            className={`bg-slate-800/50 border rounded-lg overflow-hidden transition-all ${
              categoria.ativo ? "border-blue-500/30" : "border-red-500/30 opacity-60"
            }`}
          >
            {/* Header da Categoria */}
            <div className="p-3 lg:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                onClick={() => setExpandedCategoria(expandedCategoria === categoria.id ? null : categoria.id)}
                className="flex items-center gap-2 lg:gap-3 text-left flex-1 min-w-0"
              >
                {expandedCategoria === categoria.id ? (
                  <ChevronDown className="w-5 h-5 text-blue-400 flex-shrink-0" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-blue-400 flex-shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-base lg:text-lg font-semibold text-white">{categoria.nome}</span>
                    <span className="text-xs lg:text-sm text-blue-300">({categoria.chave})</span>
                  </div>
                  <div className="text-xs text-blue-200/60 truncate">
                    {categoria.subitens?.filter(s => s.ativo).length || 0} subitens | {categoria.tempo_base}min | {categoria.fator} kWh/kg
                  </div>
                </div>
              </button>

              {editingCategoria === categoria.id ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={formData.nome || ""}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="px-2 py-1 bg-slate-900/50 border border-blue-500/30 rounded text-white text-sm w-32"
                    placeholder="Nome"
                  />
                  <input
                    type="number"
                    value={formData.tempo_base || ""}
                    onChange={(e) => setFormData({ ...formData, tempo_base: parseInt(e.target.value) })}
                    className="px-2 py-1 bg-slate-900/50 border border-blue-500/30 rounded text-white text-sm w-20"
                    placeholder="Tempo"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={formData.fator || ""}
                    onChange={(e) => setFormData({ ...formData, fator: parseFloat(e.target.value) })}
                    className="px-2 py-1 bg-slate-900/50 border border-blue-500/30 rounded text-white text-sm w-20"
                    placeholder="Fator"
                  />
                  <button 
                    onClick={handleSaveCategoria} 
                    disabled={saving}
                    className="p-2 text-emerald-400 hover:bg-emerald-500/20 rounded disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  </button>
                  <button onClick={() => { setEditingCategoria(null); setFormData({}) }} className="p-2 text-slate-400 hover:bg-slate-500/20 rounded">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleCategoria(categoria.id, categoria.ativo)}
                    className={`p-2 rounded transition-colors ${
                      categoria.ativo 
                        ? "text-emerald-400 hover:bg-emerald-500/20" 
                        : "text-red-400 hover:bg-red-500/20"
                    }`}
                    title={categoria.ativo ? "Desativar" : "Ativar"}
                  >
                    {categoria.ativo ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => {
                      setEditingCategoria(categoria.id)
                      setFormData(categoria)
                    }}
                    className="p-2 text-blue-400 hover:bg-blue-500/20 rounded"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteCategoria(categoria.id)}
                    className="p-2 text-red-400 hover:bg-red-500/20 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Subitens */}
            {expandedCategoria === categoria.id && (
              <div className="border-t border-blue-500/20 bg-slate-900/30 p-4 animate-fade-in">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-blue-300">Subitens</h4>
                  <button
                    onClick={() => {
                      setNewSubitem(categoria.id)
                      setSubitemFormData({ tempo_congelamento: categoria.tempo_base, consumo_kwh_kg: categoria.fator })
                    }}
                    className="flex items-center gap-1 px-3 py-1 bg-emerald-600/50 hover:bg-emerald-500/50 text-white text-sm rounded"
                  >
                    <Plus className="w-3 h-3" />
                    Adicionar Subitem
                  </button>
                </div>

                {/* Form Novo Subitem */}
                {newSubitem === categoria.id && (
                  <div className="flex items-center gap-2 mb-3 p-3 bg-slate-800/50 rounded-lg">
                    <input
                      type="text"
                      placeholder="Nome do subitem"
                      value={subitemFormData.nome || ""}
                      onChange={(e) => setSubitemFormData({ ...subitemFormData, nome: e.target.value })}
                      className="flex-1 px-2 py-1 bg-slate-900/50 border border-blue-500/30 rounded text-white text-sm placeholder:text-slate-500"
                    />
                    <input
                      type="number"
                      placeholder="Tempo (min)"
                      value={subitemFormData.tempo_congelamento || ""}
                      onChange={(e) => setSubitemFormData({ ...subitemFormData, tempo_congelamento: parseInt(e.target.value) })}
                      className="w-24 px-2 py-1 bg-slate-900/50 border border-blue-500/30 rounded text-white text-sm"
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="kWh/kg"
                      value={subitemFormData.consumo_kwh_kg || ""}
                      onChange={(e) => setSubitemFormData({ ...subitemFormData, consumo_kwh_kg: parseFloat(e.target.value) })}
                      className="w-24 px-2 py-1 bg-slate-900/50 border border-blue-500/30 rounded text-white text-sm"
                    />
                    <button
                      onClick={() => handleSaveSubitem(categoria.id)}
                      disabled={saving}
                      className="p-2 text-emerald-400 hover:bg-emerald-500/20 rounded disabled:opacity-50"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => { setNewSubitem(null); setSubitemFormData({}) }}
                      className="p-2 text-slate-400 hover:bg-slate-500/20 rounded"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Lista de Subitens */}
                {categoria.subitens && categoria.subitens.length > 0 ? (
                  <div className="space-y-2">
                    {categoria.subitens.map((subitem) => (
                      <div 
                        key={subitem.id} 
                        className={`flex items-center justify-between p-3 rounded-lg transition-all ${
                          subitem.ativo 
                            ? "bg-slate-800/30 border border-blue-500/20" 
                            : "bg-slate-800/20 border border-red-500/20 opacity-50"
                        }`}
                      >
                        {editingSubitem === subitem.id ? (
                          <>
                            <div className="flex items-center gap-2 flex-1">
                              <input
                                type="text"
                                value={subitemFormData.nome || ""}
                                onChange={(e) => setSubitemFormData({ ...subitemFormData, nome: e.target.value })}
                                className="flex-1 px-2 py-1 bg-slate-900/50 border border-blue-500/30 rounded text-white text-sm"
                              />
                              <input
                                type="number"
                                value={subitemFormData.tempo_congelamento || ""}
                                onChange={(e) => setSubitemFormData({ ...subitemFormData, tempo_congelamento: parseInt(e.target.value) })}
                                className="w-20 px-2 py-1 bg-slate-900/50 border border-blue-500/30 rounded text-white text-sm"
                              />
                              <input
                                type="number"
                                step="0.01"
                                value={subitemFormData.consumo_kwh_kg || ""}
                                onChange={(e) => setSubitemFormData({ ...subitemFormData, consumo_kwh_kg: parseFloat(e.target.value) })}
                                className="w-20 px-2 py-1 bg-slate-900/50 border border-blue-500/30 rounded text-white text-sm"
                              />
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleSaveSubitem(categoria.id)}
                                disabled={saving}
                                className="p-2 text-emerald-400 hover:bg-emerald-500/20 rounded disabled:opacity-50"
                              >
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                              </button>
                              <button
                                onClick={() => { setEditingSubitem(null); setSubitemFormData({}) }}
                                className="p-2 text-slate-400 hover:bg-slate-500/20 rounded"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <span className="text-white font-medium">{subitem.nome}</span>
                              <span className="text-blue-300 text-sm ml-3">
                                {subitem.tempo_congelamento}min | {subitem.consumo_kwh_kg} kWh/kg
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleToggleSubitem(subitem.id, subitem.ativo)}
                                className={`p-2 rounded transition-colors ${
                                  subitem.ativo 
                                    ? "text-emerald-400 hover:bg-emerald-500/20" 
                                    : "text-red-400 hover:bg-red-500/20"
                                }`}
                              >
                                {subitem.ativo ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
                              </button>
                              <button
                                onClick={() => {
                                  setEditingSubitem(subitem.id)
                                  setSubitemFormData(subitem)
                                }}
                                className="p-2 text-blue-400 hover:bg-blue-500/20 rounded"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteSubitem(subitem.id)}
                                className="p-2 text-red-400 hover:bg-red-500/20 rounded"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-blue-200/50 text-sm italic">
                    Nenhum subitem cadastrado. Clique em &quot;Adicionar Subitem&quot; para criar.
                  </p>
                )}
              </div>
            )}
          </div>
        ))}

        {categorias.length === 0 && (
          <div className="text-center py-12 text-blue-200/50 bg-slate-800/30 rounded-lg border border-blue-500/20">
            Nenhuma categoria cadastrada. Clique em &quot;Nova Categoria&quot; para criar.
          </div>
        )}
      </div>
    </div>
  )
}
