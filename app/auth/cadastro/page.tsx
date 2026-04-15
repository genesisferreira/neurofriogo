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
import { UserPlus, Shield, User, CheckCircle, Phone } from 'lucide-react'

export default function CadastroPage() {
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  // Formatar telefone
  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 2) return numbers
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`
    if (numbers.length <= 11) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTelefone(formatPhone(e.target.value))
  }

  const handleCadastro = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    // Validacao de nome
    if (nome.trim().length < 3) {
      setError('Nome deve ter pelo menos 3 caracteres')
      setIsLoading(false)
      return
    }

    // Validacao de telefone
    if (telefone.replace(/\D/g, "").length < 10) {
      setError('Telefone invalido')
      setIsLoading(false)
      return
    }

    // Validacao de senha
    if (password !== confirmPassword) {
      setError('As senhas nao coincidem')
      setIsLoading(false)
      return
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres')
      setIsLoading(false)
      return
    }

    try {
      // Determinar role baseado no email
      const isAdminEmail = email.toLowerCase() === 'admin@neurofrigo.com'
      
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? 
            `${window.location.origin}/auth/callback`,
          data: {
            nome: nome.trim(),
            telefone: telefone.replace(/\D/g, ""),
            is_admin: isAdminEmail,
            role: isAdminEmail ? 'admin' : 'usuario',
          },
        },
      })
      
      if (error) throw error
      
      setSuccess(true)
    } catch (error: unknown) {
      if (error instanceof Error) {
        if (error.message.includes('already registered')) {
          setError('Este email ja esta cadastrado')
        } else {
          setError(error.message)
        }
      } else {
        setError('Erro ao criar conta')
      }
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Card className="w-full bg-slate-900/80 border-emerald-500/30 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-emerald-400" />
                </div>
                <h2 className="text-xl font-bold text-white">Conta Criada!</h2>
                <p className="text-slate-300">
                  Enviamos um link de confirmacao para <strong className="text-blue-400">{email}</strong>
                </p>
                <p className="text-sm text-slate-400">
                  Por favor, verifique seu email e clique no link para ativar sua conta.
                </p>
                <div className="flex gap-3 mt-4">
                  <Button asChild className="bg-blue-600 hover:bg-blue-500">
                    <Link href="/auth/login">Ir para Login</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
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
                <UserPlus className="w-6 h-6 text-blue-400" />
                Criar Conta
              </CardTitle>
              <CardDescription className="text-blue-200/70">
                Preencha os dados para criar sua conta
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCadastro}>
                <div className="flex flex-col gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="nome" className="text-blue-100">Nome completo</Label>
                    <Input
                      id="nome"
                      type="text"
                      placeholder="Seu nome completo"
                      required
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      className="bg-slate-800/50 border-blue-500/30 text-white placeholder:text-slate-400"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="telefone" className="text-blue-100">Telefone</Label>
                    <Input
                      id="telefone"
                      type="tel"
                      placeholder="(00) 00000-0000"
                      required
                      value={telefone}
                      onChange={handlePhoneChange}
                      maxLength={15}
                      className="bg-slate-800/50 border-blue-500/30 text-white placeholder:text-slate-400"
                    />
                  </div>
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
                    <Input
                      id="password"
                      type="password"
                      placeholder="Minimo 6 caracteres"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-slate-800/50 border-blue-500/30 text-white placeholder:text-slate-400"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="confirmPassword" className="text-blue-100">Confirmar Senha</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Digite a senha novamente"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="bg-slate-800/50 border-blue-500/30 text-white placeholder:text-slate-400"
                    />
                  </div>
                  
                  {error && (
                    <p className="text-sm text-red-400 bg-red-500/10 p-2 rounded">{error}</p>
                  )}
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400" 
                    disabled={isLoading}
                  >
                    {isLoading ? 'Criando...' : 'Criar Conta'}
                  </Button>
                </div>
                
                {/* Info sobre roles */}
                <div className="mt-6 p-4 bg-slate-800/50 rounded-lg border border-blue-500/20">
                  <h4 className="text-sm font-medium text-blue-200 mb-2">Niveis de Acesso:</h4>
                  <div className="space-y-2 text-sm text-slate-300">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-orange-400" />
                      <span><strong className="text-orange-400">Admin:</strong> admin@neurofrigo.com</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-400" />
                      <span><strong className="text-blue-400">Usuario:</strong> Qualquer outro email</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 text-center text-sm text-blue-200/70">
                  Ja tem uma conta?{' '}
                  <Link href="/auth/login" className="underline underline-offset-4 hover:text-blue-300">
                    Fazer login
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
