'use client'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useState } from 'react'
import Image from 'next/image'
import { Mail, ArrowLeft, CheckCircle, Loader2 } from 'lucide-react'

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return regex.test(email)
  }

  const handleRecuperarSenha = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!email.trim()) {
      setError('Digite seu email')
      return
    }

    if (!validateEmail(email)) {
      setError('Digite um email valido')
      return
    }

    setIsLoading(true)

    const supabase = createClient()

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/redefinir-senha`,
      })

      if (error) throw error

      setSuccess(true)
    } catch (error: unknown) {
      // Nao revelar se o email existe ou nao por seguranca
      setSuccess(true)
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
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
            
            <Card className="w-full bg-slate-900/80 border-emerald-500/30 backdrop-blur-sm">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Email enviado!</h2>
                  <p className="text-blue-200/70">
                    Se o email informado existir em nossa base, voce recebera um link para redefinir sua senha.
                  </p>
                  <p className="text-sm text-slate-400">
                    Verifique tambem sua caixa de spam.
                  </p>
                  <Link href="/auth/login" className="mt-4">
                    <Button className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400">
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Voltar ao Login
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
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
                <Mail className="w-6 h-6 text-blue-400" />
                Recuperar Senha
              </CardTitle>
              <CardDescription className="text-blue-200/70">
                Digite seu email para receber um link de recuperacao
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRecuperarSenha}>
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
                  {error && (
                    <p className="text-sm text-red-400 bg-red-500/10 p-2 rounded">{error}</p>
                  )}
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      'Enviar link de recuperacao'
                    )}
                  </Button>
                </div>
                
                <div className="mt-4 text-center text-sm text-blue-200/70">
                  <Link href="/auth/login" className="underline underline-offset-4 hover:text-blue-300 flex items-center justify-center gap-1">
                    <ArrowLeft className="w-4 h-4" />
                    Voltar ao Login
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
