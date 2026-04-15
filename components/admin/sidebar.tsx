'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { 
  LayoutDashboard, 
  Thermometer, 
  Snowflake, 
  Users, 
  LogOut,
  ChevronLeft,
  UserCog,
  Menu,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/compressores', label: 'Compressores', icon: Thermometer },
  { href: '/admin/tunel', label: 'Tunel', icon: Snowflake },
  { href: '/admin/usuarios', label: 'Usuarios', icon: Users },
  { href: '/admin/perfil', label: 'Meu Perfil', icon: UserCog },
]

export function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)

  // Fechar menu ao mudar de pagina
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  // Fechar ao clicar fora (mobile)
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="p-4 lg:p-6 border-b border-blue-500/20">
        <div className="flex items-center gap-3">
          <Image
            src="/images/logo.jpeg"
            alt="Logo"
            width={40}
            height={40}
            className="rounded-lg"
          />
          <div>
            <h1 className="font-bold text-white text-lg">Admin</h1>
            <p className="text-xs text-blue-300/70">Neuro Frigo Carga</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 lg:p-4 space-y-1 lg:space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 lg:px-4 py-2.5 lg:py-3 rounded-lg transition-all duration-200',
                isActive 
                  ? 'bg-blue-600/30 text-blue-300 border border-blue-500/40' 
                  : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
              )}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 lg:p-4 border-t border-blue-500/20 space-y-2 lg:space-y-3">
        <div className="px-3 lg:px-4 py-2">
          <p className="text-xs text-blue-300/70">Logado como:</p>
          <p className="text-sm text-white truncate">{email}</p>
        </div>
        
        <Link
          href="/"
          onClick={() => setIsOpen(false)}
          className="flex items-center gap-3 px-3 lg:px-4 py-2 text-slate-300 hover:text-white transition-colors"
        >
          <ChevronLeft className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">Voltar ao Dashboard</span>
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 lg:px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">Sair</span>
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Botao hamburguer - Mobile/Tablet */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900/90 border border-blue-500/30 rounded-lg backdrop-blur-sm"
        aria-label="Toggle menu"
      >
        {isOpen ? (
          <X className="w-6 h-6 text-blue-400" />
        ) : (
          <Menu className="w-6 h-6 text-blue-400" />
        )}
      </button>

      {/* Overlay - Mobile/Tablet */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-fade-in"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar - Desktop (sempre visivel) */}
      <aside className="hidden lg:flex w-64 min-h-screen bg-slate-900/80 border-r border-blue-500/20 backdrop-blur-sm flex-col">
        <SidebarContent />
      </aside>

      {/* Sidebar - Mobile/Tablet (drawer) */}
      <aside 
        className={cn(
          "lg:hidden fixed top-0 left-0 h-full w-72 max-w-[85vw] bg-slate-900/95 border-r border-blue-500/20 backdrop-blur-sm flex flex-col z-50 transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent />
      </aside>
    </>
  )
}
