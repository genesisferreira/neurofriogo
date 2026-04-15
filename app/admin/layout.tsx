import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/sidebar'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Verificar se e admin usando user_metadata do JWT (evita recursao RLS)
  const userMetadata = user.user_metadata || {}
  const isAdmin = userMetadata.is_admin === true || userMetadata.role === 'admin'
  
  if (!isAdmin) {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      <div className="flex">
        <AdminSidebar email={user.email || ''} />
        <main className="flex-1 min-w-0 p-4 pt-16 lg:pt-6 lg:p-8 overflow-x-hidden">
          <div className="max-w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
