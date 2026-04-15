'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, User, Shield, Clock, UserPlus, X, Phone, Mail, Check, AlertCircle } from 'lucide-react'

interface Profile {
  id: string
  email: string | null
  nome: string | null
  telefone: string | null
  is_admin: boolean
  role: string | null
  created_at: string
}

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showAddAdmin, setShowAddAdmin] = useState(false)
  const [addLoading, setAddLoading] = useState(false)
  
  // Form fields for new admin
  const [newNome, setNewNome] = useState('')
  const [newTelefone, setNewTelefone] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')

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

  // Formatar telefone
  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 2) return numbers
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`
    if (numbers.length <= 11) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewTelefone(formatPhone(e.target.value))
  }

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAddLoading(true)
    setError(null)
    setSuccess(null)

    // Validacoes
    if (newNome.trim().length < 3) {
      setError('Nome deve ter pelo menos 3 caracteres')
      setAddLoading(false)
      return
    }

    if (newTelefone.replace(/\D/g, "").length < 10) {
      setError('Telefone invalido')
      setAddLoading(false)
      return
    }

    if (newPassword.length < 6) {
      setError('Senha deve ter pelo menos 6 caracteres')
      setAddLoading(false)
      return
    }

    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email: newEmail,
        password: newPassword,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? 
            `${window.location.origin}/auth/callback`,
          data: {
            nome: newNome.trim(),
            telefone: newTelefone.replace(/\D/g, ""),
            is_admin: true,
            role: 'admin',
          },
        },
      })

      if (signUpError) {
        if (signUpError.message.includes('already registered')) {
          setError('Este email ja esta cadastrado')
        } else {
          setError(signUpError.message)
        }
        setAddLoading(false)
        return
      }

      setSuccess(`Admin ${newEmail} criado com sucesso! Email de confirmacao enviado.`)
      setShowAddAdmin(false)
      setNewNome('')
      setNewTelefone('')
      setNewEmail('')
      setNewPassword('')
      
      // Reload lista
      setTimeout(() => loadUsuarios(), 1000)
    } catch (err) {
      setError('Erro ao criar admin')
    } finally {
      setAddLoading(false)
    }
  }

  const handleToggleAdmin = async (userId: string, currentIsAdmin: boolean) => {
    const { error } = await supabase
      .from('profiles')
      .update({ 
        is_admin: !currentIsAdmin,
        role: !currentIsAdmin ? 'admin' : 'usuario'
      })
      .eq('id', userId)
    
    if (error) {
      setError('Erro ao atualizar usuario')
    } else {
      setSuccess(`Usuario ${currentIsAdmin ? 'removido como' : 'promovido a'} admin`)
      loadUsuarios()
    }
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

  const formatPhoneDisplay = (phone: string | null) => {
    if (!phone) return '-'
    const numbers = phone.replace(/\D/g, "")
    if (numbers.length === 11) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`
    }
    if (numbers.length === 10) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`
    }
    return phone
  }

  const isAdmin = (usuario: Profile) => usuario.is_admin || usuario.role === 'admin'

  return (
    <div className="space-y-4 lg:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-white">Usuarios</h1>
          <p className="text-sm lg:text-base text-blue-200/70">Gerencie usuarios e permissoes</p>
        </div>
        <Button
          onClick={() => setShowAddAdmin(!showAddAdmin)}
          className="bg-orange-600 hover:bg-orange-500 w-full sm:w-auto"
        >
          {showAddAdmin ? <X className="w-4 h-4 mr-2" /> : <UserPlus className="w-4 h-4 mr-2" />}
          {showAddAdmin ? 'Cancelar' : 'Criar Admin'}
        </Button>
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg flex items-center gap-2 animate-fade-in text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 px-4 py-3 rounded-lg flex items-center gap-2 animate-fade-in text-sm">
          <Check className="w-5 h-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Form para criar novo admin */}
      {showAddAdmin && (
        <Card className="bg-slate-900/80 border-orange-500/30 animate-fade-in-up">
          <CardContent className="p-4 lg:p-6">
            <h3 className="text-base lg:text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-orange-400" />
              Criar Novo Administrador
            </h3>
            <form onSubmit={handleAddAdmin} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-blue-100 text-sm">Nome completo</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                    <Input
                      type="text"
                      placeholder="Nome do administrador"
                      value={newNome}
                      onChange={(e) => setNewNome(e.target.value)}
                      required
                      className="pl-10 bg-slate-800/50 border-blue-500/30 text-white text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-blue-100 text-sm">Telefone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                    <Input
                      type="tel"
                      placeholder="(00) 00000-0000"
                      value={newTelefone}
                      onChange={handlePhoneChange}
                      maxLength={15}
                      required
                      className="pl-10 bg-slate-800/50 border-blue-500/30 text-white text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-blue-100 text-sm">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                    <Input
                      type="email"
                      placeholder="email@exemplo.com"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      required
                      className="pl-10 bg-slate-800/50 border-blue-500/30 text-white text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-blue-100 text-sm">Senha</Label>
                  <Input
                    type="password"
                    placeholder="Minimo 6 caracteres"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className="bg-slate-800/50 border-blue-500/30 text-white text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={addLoading}
                  className="bg-orange-600 hover:bg-orange-500 w-full sm:w-auto"
                >
                  {addLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Criando...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-2" />
                      Criar Admin
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Lista de usuarios */}
      <Card className="bg-slate-900/80 border-blue-500/30">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
            </div>
          ) : (
            <>
              {/* Desktop: Tabela */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-blue-500/20">
                      <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Nome</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Email</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Telefone</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Tipo</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Cadastrado em</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-blue-300">Acoes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-500/10">
                    {usuarios.map((usuario) => (
                      <tr key={usuario.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-full ${isAdmin(usuario) ? 'bg-orange-500/20' : 'bg-blue-500/20'}`}>
                              {isAdmin(usuario) ? (
                                <Shield className="w-4 h-4 text-orange-400" />
                              ) : (
                                <User className="w-4 h-4 text-blue-400" />
                              )}
                            </div>
                            <span className="text-white">
                              {usuario.nome || 'Sem nome'}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-white">
                          {usuario.email || '-'}
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {formatPhoneDisplay(usuario.telefone)}
                        </td>
                        <td className="px-4 py-3">
                          {isAdmin(usuario) ? (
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
                        <td className="px-4 py-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleAdmin(usuario.id, isAdmin(usuario))}
                            className={`text-xs ${
                              isAdmin(usuario)
                                ? 'border-red-500/30 text-red-300 hover:bg-red-500/10'
                                : 'border-orange-500/30 text-orange-300 hover:bg-orange-500/10'
                            }`}
                          >
                            {isAdmin(usuario) ? 'Remover Admin' : 'Tornar Admin'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile/Tablet: Cards */}
              <div className="lg:hidden divide-y divide-blue-500/10">
                {usuarios.map((usuario) => (
                  <div key={usuario.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`p-2 rounded-full flex-shrink-0 ${isAdmin(usuario) ? 'bg-orange-500/20' : 'bg-blue-500/20'}`}>
                          {isAdmin(usuario) ? (
                            <Shield className="w-4 h-4 text-orange-400" />
                          ) : (
                            <User className="w-4 h-4 text-blue-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-white font-medium truncate">
                            {usuario.nome || 'Sem nome'}
                          </p>
                          <p className="text-sm text-slate-400 truncate">
                            {usuario.email || '-'}
                          </p>
                        </div>
                      </div>
                      {isAdmin(usuario) ? (
                        <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/50 flex-shrink-0">
                          Admin
                        </Badge>
                      ) : (
                        <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/50 flex-shrink-0">
                          Usuario
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-400">
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {formatPhoneDisplay(usuario.telefone)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(usuario.created_at)}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggleAdmin(usuario.id, isAdmin(usuario))}
                      className={`w-full text-xs ${
                        isAdmin(usuario)
                          ? 'border-red-500/30 text-red-300 hover:bg-red-500/10'
                          : 'border-orange-500/30 text-orange-300 hover:bg-orange-500/10'
                      }`}
                    >
                      {isAdmin(usuario) ? 'Remover Admin' : 'Tornar Admin'}
                    </Button>
                  </div>
                ))}
              </div>

              {usuarios.length === 0 && (
                <div className="text-center py-12 text-blue-200/50">
                  Nenhum usuario cadastrado
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <div className="text-xs lg:text-sm text-blue-200/50">
        Total: {usuarios.length} usuario(s) | {usuarios.filter(u => isAdmin(u)).length} admin(s)
      </div>
    </div>
  )
}
