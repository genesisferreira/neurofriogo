'use client'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Image from 'next/image'
import { Shield, User, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showRecovery, setShowRecovery] = useState(false)
  const [recoveryEmail, setRecoveryEmail] = useState('')
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null)
  const [isRecovering, setIsRecovering] = useState(false)
  const router = useRouter()

  const handleRecoverPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setRecoveryMessage(null)

    if (!recoveryEmail || !/\S+@\S+\.\S+/.test(recoveryEmail)) {
      setRecoveryMessage('Informe um email valido')
      return
    }

    setIsRecovering(true)
    const supabase = createClient()

    try {
      await supabase.auth.resetPasswordForEmail(recoveryEmail, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      })
      setRecoveryMessage('Se o email informado existir em nossa base, voce recebera um link para redefinir sua senha.')
      setRecoveryEmail('')
    } catch {
      setRecoveryMessage('Erro ao enviar email de recuperacao. Tente novamente.')
    } finally {
      setIsRecovering(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      
      // Verificar role do usuario
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_admin, role')
          .eq('id', user.id)
          .single()
        
        if (profile?.is_admin || profile?.role === 'admin') {
          router.push('/admin')
        } else {
          router.push('/')
        }
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('Invalid login credentials')) {
          setError('Email ou senha incorretos')
        } else if (error.message.includes('Email not confirmed')) {
          setError('Por favor, confirme seu email antes de fazer login')
        } else {
          setError(error.message)
        }
      } else {
        setError('Erro ao fazer login')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-3">
            <Image
              src="/images/logo.jpeg"
              alt="Neuro Frigo Carga"
              width={60}
              height={60}
              className="rounded-lg"
            />
            <span className="text-2xl font-bold text-white">Neuro Frigo Carga</span>
          </div>
          
          <Card className="w-full bg-slate-900/80 border-blue-500/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-2xl text-white flex items-center gap-2">
                <Shield className="w-6 h-6 text-blue-400" />
                Login
              </CardTitle>
              <CardDescription className="text-blue-200/70">
                Entre com suas credenciais para acessar o sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin}>
                <div className="flex flex-col gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="email" className="text-blue-100">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-slate-800/50 border-blue-500/30 text-white placeholder:text-slate-400"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password" className="text-blue-100">Senha</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="bg-slate-800/50 border-blue-500/30 text-white pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-300 transition-colors"
                        aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => setShowRecovery(true)}
                      className="text-sm text-blue-300 hover:text-blue-200 underline underline-offset-4 transition-colors"
                    >
                      Esqueceu sua senha?
                    </button>
                  </div>
                  {error && (
                    <p className="text-sm text-red-400 bg-red-500/10 p-2 rounded">{error}</p>
                  )}
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400" 
                    disabled={isLoading}
                  >
                    {isLoading ? 'Entrando...' : 'Entrar'}
                  </Button>
                </div>
                
                {/* Info sobre roles */}
                <div className="mt-6 p-4 bg-slate-800/50 rounded-lg border border-blue-500/20">
                  <h4 className="text-sm font-medium text-blue-200 mb-2">Niveis de Acesso:</h4>
                  <div className="space-y-2 text-sm text-slate-300">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-orange-400" />
                      <span><strong className="text-orange-400">Admin:</strong> Acesso total ao sistema</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-400" />
                      <span><strong className="text-blue-400">Usuario:</strong> Apenas calculos</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 text-center text-sm text-blue-200/70">
                  Nao tem uma conta?{' '}
                  <Link href="/auth/cadastro" className="underline underline-offset-4 hover:text-blue-300">
                    Criar nova conta
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal de Recuperacao de Senha */}
      {showRecovery && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md bg-slate-900/95 border-blue-500/30">
            <CardHeader>
              <CardTitle className="text-xl text-white">Recuperar Senha</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRecoverPassword} className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="recovery-email" className="text-blue-100">Email</Label>
                  <Input
                    id="recovery-email"
                    type="email"
                    placeholder="seu@email.com"
                    required
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    className="bg-slate-800/50 border-blue-500/30 text-white placeholder:text-slate-400"
                  />
                </div>
                {recoveryMessage && (
                  <p className={`text-sm p-2 rounded ${
                    recoveryMessage.includes('recebera') 
                      ? 'text-emerald-400 bg-emerald-500/10' 
                      : 'text-red-400 bg-red-500/10'
                  }`}>
                    {recoveryMessage}
                  </p>
                )}
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowRecovery(false)
                      setRecoveryEmail('')
                      setRecoveryMessage(null)
                    }}
                    className="flex-1 border-blue-500/30 text-blue-200 hover:bg-blue-500/10"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={isRecovering}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400"
                  >
                    {isRecovering ? 'Enviando...' : 'Enviar link'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
