import { updateSession } from "@/lib/supabase/middleware"
import { type NextRequest, NextResponse } from "next/server"

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 🔓 Libera arquivos estáticos do PWA (ESSENCIAL)
  if (
    pathname === "/manifest.json" ||
    pathname === "/sw.js" ||
    pathname === "/favicon.ico" ||
    pathname.startsWith("/icons/")
  ) {
    return NextResponse.next()
  }

  // 🔐 Mantém lógica de autenticação do Supabase
  return await updateSession(request)
}

// ⚙️ Matcher global (aplica em tudo, exceto arquivos internos do Next)
export const config = {
  matcher: [
    "/((?!_next/static|_next/image).*)",
  ],
}
