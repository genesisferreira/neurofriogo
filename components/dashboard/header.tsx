"use client"

import Image from "next/image"
import Link from "next/link"
import { User, LayoutDashboard, Shield, LogOut, LogIn } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"

export function Header() {
  const { user, profile, isAdmin, signOut, loading } = useAuth()
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
    router.push("/")
  }

  return (
    <header className="w-full px-4 md:px-6 py-4 flex items-center justify-between border-b border-blue-500/20">
      <Link href="/" className="flex items-center gap-3">
        <Image
          src="/images/logo.jpeg"
          alt="Neuro Frigo Carga"
          width={48}
          height={48}
          className="rounded-full glow-blue"
        />
        <h1 className="text-xl md:text-2xl font-bold text-white text-glow">
          Neuro Frigo Carga
        </h1>
      </Link>
      
      <nav className="flex items-center gap-4 md:gap-6">
        <Link 
          href="/"
          className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="hidden md:inline text-sm">Dashboard</span>
        </Link>
        
        {/* Link Admin - apenas para admins */}
        {isAdmin && (
          <Link 
            href="/admin"
            className="flex items-center gap-2 text-orange-400 hover:text-orange-300 transition-colors"
          >
            <Shield className="w-5 h-5" />
            <span className="hidden md:inline text-sm">Admin</span>
          </Link>
        )}
        
        {/* Usuario logado ou botao de login */}
        {loading ? (
          <div className="w-8 h-8 rounded-full bg-slate-700 animate-pulse" />
        ) : user ? (
          <div className="flex items-center gap-3">
            {/* Info do usuario */}
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm text-white truncate max-w-[150px]">
                {profile?.email || user.email}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                isAdmin 
                  ? 'bg-orange-500/20 text-orange-400' 
                  : 'bg-blue-500/20 text-blue-400'
              }`}>
                {isAdmin ? 'Admin' : 'Usuario'}
              </span>
            </div>
            
            {/* Avatar e botao sair */}
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                isAdmin ? 'bg-orange-500/20' : 'bg-blue-500/20'
              }`}>
                {isAdmin ? (
                  <Shield className="w-4 h-4 text-orange-400" />
                ) : (
                  <User className="w-4 h-4 text-blue-400" />
                )}
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1 text-red-400 hover:text-red-300 transition-colors"
                title="Sair"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline text-sm">Sair</span>
              </button>
            </div>
          </div>
        ) : (
          <Link 
            href="/auth/login"
            className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
          >
            <LogIn className="w-5 h-5" />
            <span className="hidden md:inline text-sm">Entrar</span>
          </Link>
        )}
      </nav>
    </header>
  )
}
