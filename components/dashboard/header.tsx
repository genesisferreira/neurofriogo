"use client"

import Image from "next/image"
import Link from "next/link"
import { User, LayoutDashboard, Shield } from "lucide-react"

export function Header() {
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
        <Link 
          href="/admin"
          className="flex items-center gap-2 text-orange-400 hover:text-orange-300 transition-colors"
        >
          <Shield className="w-5 h-5" />
          <span className="hidden md:inline text-sm">Admin</span>
        </Link>
        <Link 
          href="/auth/login"
          className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
        >
          <User className="w-5 h-5" />
          <span className="hidden md:inline text-sm">Entrar</span>
        </Link>
      </nav>
    </header>
  )
}
