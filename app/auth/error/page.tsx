import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { AlertCircle } from 'lucide-react'

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex items-center justify-center p-6">
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <AlertCircle className="w-16 h-16 text-red-400" />
        </div>
        <h1 className="text-2xl font-bold text-white">Erro de Autenticacao</h1>
        <p className="text-blue-200/70">Ocorreu um erro durante a autenticacao. Tente novamente.</p>
        <Button asChild className="bg-blue-600 hover:bg-blue-500">
          <Link href="/auth/login">Voltar ao Login</Link>
        </Button>
      </div>
    </div>
  )
}
