'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Pencil, X, Save, Loader2 } from 'lucide-react'

interface Categoria {
  id: string
  chave: string
  nome: string
  tempo_base: number
  fator: number
}

export default function TunelPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<Partial<Categoria>>({})
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    loadCategorias()
  }, [])

  const loadCategorias = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('categorias_tunel')
      .select('*')
      .order('nome')
    
    if (error) {
      setError('Erro ao carregar categorias')
    } else {
      setCategorias(data || [])
    }
    setLoading(false)
  }

  const handleEdit = (categoria: Categoria) => {
    setEditingId(categoria.id)
    setFormData({
      nome: categoria.nome,
      tempo_base: categoria.tempo_base,
      fator: categoria.fator,
    })
  }

  const handleCancel = () => {
    setEditingId(null)
    setFormData({})
  }

  const handleSave = async () => {
    if (!editingId) return

    setSaving(true)
    setError(null)

    const { error } = await supabase
      .from('categorias_tunel')
      .update({
        nome: formData.nome,
        tempo_base: formData.tempo_base,
        fator: formData.fator,
      })
      .eq('id', editingId)

    if (error) {
      setError('Erro ao atualizar: ' + error.message)
    } else {
      setEditingId(null)
      loadCategorias()
    }

    setSaving(false)
    setFormData({})
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Categorias do Tunel</h1>
        <p className="text-blue-200/70">Edite as categorias de congelamento</p>
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <Card className="bg-slate-900/80 border-blue-500/30">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-blue-500/20">
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Chave</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Nome</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Tempo Base (min)</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Fator Consumo</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Acoes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-500/10">
                  {categorias.map((categoria) => (
                    editingId === categoria.id ? (
                      <tr key={categoria.id} className="bg-slate-800/50">
                        <td className="px-4 py-3 text-slate-400 font-mono text-sm">
                          {categoria.chave}
                        </td>
                        <td className="px-4 py-3">
                          <Input
                            value={formData.nome || ''}
                            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                            className="bg-slate-700/50 border-blue-500/30 text-white"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Input
                            type="number"
                            value={formData.tempo_base || ''}
                            onChange={(e) => setFormData({ ...formData, tempo_base: parseInt(e.target.value) || 0 })}
                            className="bg-slate-700/50 border-blue-500/30 text-white w-24"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Input
                            type="number"
                            step="0.01"
                            value={formData.fator || ''}
                            onChange={(e) => setFormData({ ...formData, fator: parseFloat(e.target.value) || 0 })}
                            className="bg-slate-700/50 border-blue-500/30 text-white w-24"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <Button size="sm" onClick={handleSave} disabled={saving} className="bg-green-600 hover:bg-green-500">
                              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            </Button>
                            <Button size="sm" variant="ghost" onClick={handleCancel} className="text-slate-400 hover:text-white">
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      <tr key={categoria.id} className="hover:bg-slate-800/30">
                        <td className="px-4 py-3 text-slate-400 font-mono text-sm">{categoria.chave}</td>
                        <td className="px-4 py-3 text-white font-medium">{categoria.nome}</td>
                        <td className="px-4 py-3 text-cyan-400 font-mono">{categoria.tempo_base} min</td>
                        <td className="px-4 py-3 text-orange-400 font-mono">{categoria.fator}</td>
                        <td className="px-4 py-3">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            onClick={() => handleEdit(categoria)}
                            className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/20"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    )
                  ))}
                </tbody>
              </table>
              {categorias.length === 0 && (
                <div className="text-center py-12 text-blue-200/50">
                  Nenhuma categoria cadastrada
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
