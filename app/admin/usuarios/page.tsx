'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, User, Shield, Clock } from 'lucide-react'

interface Profile {
  id: string
  email: string | null
  is_admin: boolean
  created_at: string
}

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    loadUsuarios()
  }, [])

  const loadUsuarios = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) {
      setError('Erro ao carregar usuarios')
    } else {
      setUsuarios(data || [])
    }
    setLoading(false)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Usuarios</h1>
        <p className="text-blue-200/70">Visualize os usuarios cadastrados</p>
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
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Usuario</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Email</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Tipo</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Cadastrado em</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-500/10">
                  {usuarios.map((usuario) => (
                    <tr key={usuario.id} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${usuario.is_admin ? 'bg-orange-500/20' : 'bg-blue-500/20'}`}>
                            {usuario.is_admin ? (
                              <Shield className="w-4 h-4 text-orange-400" />
                            ) : (
                              <User className="w-4 h-4 text-blue-400" />
                            )}
                          </div>
                          <span className="text-white font-mono text-sm truncate max-w-[200px]">
                            {usuario.id.slice(0, 8)}...
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-white">
                        {usuario.email || '-'}
                      </td>
                      <td className="px-4 py-3">
                        {usuario.is_admin ? (
                          <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/50">
                            Admin
                          </Badge>
                        ) : (
                          <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/50">
                            Usuario
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 text-slate-400 text-sm">
                          <Clock className="w-4 h-4" />
                          {formatDate(usuario.created_at)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {usuarios.length === 0 && (
                <div className="text-center py-12 text-blue-200/50">
                  Nenhum usuario cadastrado
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="text-sm text-blue-200/50">
        Total: {usuarios.length} usuario(s) | {usuarios.filter(u => u.is_admin).length} admin(s)
      </div>
    </div>
  )
}
