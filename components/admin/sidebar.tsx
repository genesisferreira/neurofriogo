'use client'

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
  UserCog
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

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <aside className="w-64 min-h-screen bg-slate-900/80 border-r border-blue-500/20 backdrop-blur-sm flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-blue-500/20">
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
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                isActive 
                  ? 'bg-blue-600/30 text-blue-300 border border-blue-500/40' 
                  : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
              )}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-blue-500/20 space-y-3">
        <div className="px-4 py-2">
          <p className="text-xs text-blue-300/70">Logado como:</p>
          <p className="text-sm text-white truncate">{email}</p>
        </div>
        
        <Link
          href="/"
          className="flex items-center gap-3 px-4 py-2 text-slate-300 hover:text-white transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="text-sm">Voltar ao Dashboard</span>
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-sm">Sair</span>
        </button>
      </div>
    </aside>
  )
}
