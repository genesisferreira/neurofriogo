'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Pencil, Trash2, X, Save, Loader2 } from 'lucide-react'

interface Compressor {
  id: string
  modelo: string
  capacidade_resfriado: number
  capacidade_congelado: number
  potencia_resfriado: number | null
  potencia_congelado: number | null
}

const emptyCompressor: Omit<Compressor, 'id'> = {
  modelo: '',
  capacidade_resfriado: 0,
  capacidade_congelado: 0,
  potencia_resfriado: null,
  potencia_congelado: null,
}

export default function CompressoresPage() {
  const [compressores, setCompressores] = useState<Compressor[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [formData, setFormData] = useState<Omit<Compressor, 'id'>>(emptyCompressor)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    loadCompressores()
  }, [])

  const loadCompressores = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('compressores')
      .select('*')
      .order('modelo')
    
    if (error) {
      setError('Erro ao carregar compressores')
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
      capacidade_resfriado: compressor.capacidade_resfriado,
      capacidade_congelado: compressor.capacidade_congelado,
      potencia_resfriado: compressor.potencia_resfriado,
      potencia_congelado: compressor.potencia_congelado,
    })
  }

  const handleCancel = () => {
    setIsAdding(false)
    setEditingId(null)
    setFormData(emptyCompressor)
  }

  const handleSave = async () => {
    if (!formData.modelo) {
      setError('Modelo e obrigatorio')
      return
    }

    setSaving(true)
    setError(null)

    const dataToSave = {
      modelo: formData.modelo,
      capacidade_resfriado: formData.capacidade_resfriado || 0,
      capacidade_congelado: formData.capacidade_congelado || 0,
      potencia_resfriado: formData.potencia_resfriado || null,
      potencia_congelado: formData.potencia_congelado || null,
    }

    if (isAdding) {
      const { error } = await supabase.from('compressores').insert(dataToSave)
      if (error) {
        setError('Erro ao adicionar: ' + error.message)
      } else {
        setIsAdding(false)
        loadCompressores()
      }
    } else if (editingId) {
      const { error } = await supabase
        .from('compressores')
        .update(dataToSave)
        .eq('id', editingId)
      
      if (error) {
        setError('Erro ao atualizar: ' + error.message)
      } else {
        setEditingId(null)
        loadCompressores()
      }
    }

    setSaving(false)
    setFormData(emptyCompressor)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este compressor?')) return

    const { error } = await supabase.from('compressores').delete().eq('id', id)
    if (error) {
      setError('Erro ao excluir: ' + error.message)
    } else {
      loadCompressores()
    }
  }

  const FormRow = () => (
    <tr className="bg-slate-800/50">
      <td className="px-4 py-3">
        <Input
          value={formData.modelo}
          onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
          placeholder="Modelo"
          className="bg-slate-700/50 border-blue-500/30 text-white"
        />
      </td>
      <td className="px-4 py-3">
        <Input
          type="number"
          value={formData.capacidade_resfriado || ''}
          onChange={(e) => setFormData({ ...formData, capacidade_resfriado: parseInt(e.target.value) || 0 })}
          placeholder="0"
          className="bg-slate-700/50 border-blue-500/30 text-white"
        />
      </td>
      <td className="px-4 py-3">
        <Input
          type="number"
          value={formData.capacidade_congelado || ''}
          onChange={(e) => setFormData({ ...formData, capacidade_congelado: parseInt(e.target.value) || 0 })}
          placeholder="0"
          className="bg-slate-700/50 border-blue-500/30 text-white"
        />
      </td>
      <td className="px-4 py-3">
        <Input
          type="number"
          step="0.01"
          value={formData.potencia_resfriado || ''}
          onChange={(e) => setFormData({ ...formData, potencia_resfriado: parseFloat(e.target.value) || null })}
          placeholder="Opcional"
          className="bg-slate-700/50 border-blue-500/30 text-white"
        />
      </td>
      <td className="px-4 py-3">
        <Input
          type="number"
          step="0.01"
          value={formData.potencia_congelado || ''}
          onChange={(e) => setFormData({ ...formData, potencia_congelado: parseFloat(e.target.value) || null })}
          placeholder="Opcional"
          className="bg-slate-700/50 border-blue-500/30 text-white"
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
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Compressores</h1>
          <p className="text-blue-200/70">Gerencie os modelos de compressores</p>
        </div>
        <Button onClick={handleAdd} disabled={isAdding || !!editingId} className="bg-blue-600 hover:bg-blue-500">
          <Plus className="w-4 h-4 mr-2" />
          Adicionar
        </Button>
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
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Modelo</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Cap. Resfriado (kcal/h)</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Cap. Congelado (kcal/h)</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Pot. Resfriado (kW)</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Pot. Congelado (kW)</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Acoes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-500/10">
                  {isAdding && <FormRow />}
                  {compressores.map((compressor) => (
                    editingId === compressor.id ? (
                      <FormRow key={compressor.id} />
                    ) : (
                      <tr key={compressor.id} className="hover:bg-slate-800/30">
                        <td className="px-4 py-3 text-white font-medium">{compressor.modelo}</td>
                        <td className="px-4 py-3 text-cyan-400 font-mono">{compressor.capacidade_resfriado.toLocaleString()}</td>
                        <td className="px-4 py-3 text-purple-400 font-mono">{compressor.capacidade_congelado.toLocaleString()}</td>
                        <td className="px-4 py-3 text-orange-400 font-mono">{compressor.potencia_resfriado ?? '-'}</td>
                        <td className="px-4 py-3 text-orange-400 font-mono">{compressor.potencia_congelado ?? '-'}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => handleEdit(compressor)}
                              className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/20"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => handleDelete(compressor.id)}
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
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
              {compressores.length === 0 && !isAdding && (
                <div className="text-center py-12 text-blue-200/50">
                  Nenhum compressor cadastrado
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
