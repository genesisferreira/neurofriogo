import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Thermometer, Snowflake, Users } from 'lucide-react'
import Link from 'next/link'

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [compressores, categorias, usuarios] = await Promise.all([
    supabase.from('compressores').select('id', { count: 'exact' }),
    supabase.from('categorias_tunel').select('id', { count: 'exact' }),
    supabase.from('profiles').select('id', { count: 'exact' }),
  ])

  const stats = [
    { 
      label: 'Compressores', 
      value: compressores.count || 0, 
      icon: Thermometer, 
      href: '/admin/compressores',
      color: 'from-blue-600 to-cyan-500'
    },
    { 
      label: 'Categorias Tunel', 
      value: categorias.count || 0, 
      icon: Snowflake, 
      href: '/admin/tunel',
      color: 'from-purple-600 to-pink-500'
    },
    { 
      label: 'Usuarios', 
      value: usuarios.count || 0, 
      icon: Users, 
      href: '/admin/usuarios',
      color: 'from-orange-600 to-amber-500'
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Painel Administrativo</h1>
        <p className="text-blue-200/70 mt-2">Gerencie compressores, categorias e usuarios</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="bg-slate-900/80 border-blue-500/30 hover:border-blue-400/50 transition-all duration-300 cursor-pointer group">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-blue-200/70">
                  {stat.label}
                </CardTitle>
                <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.color}`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-white group-hover:text-blue-300 transition-colors">
                  {stat.value}
                </div>
                <p className="text-xs text-blue-300/50 mt-1">Clique para gerenciar</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
