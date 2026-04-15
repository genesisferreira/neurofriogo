import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

// Esta rota cria o usuario admin inicial usando a service_role key
export async function POST(request: Request) {
  try {
    const { email, password, nome, telefone } = await request.json()

    // Validacoes
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email e senha sao obrigatorios" },
        { status: 400 }
      )
    }

    // Criar cliente com service_role para bypassar RLS
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    )

    // Verificar se ja existe um admin
    const { data: existingAdmin } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("role", "admin")
      .limit(1)
      .single()

    if (existingAdmin) {
      return NextResponse.json(
        { error: "Ja existe um administrador cadastrado" },
        { status: 400 }
      )
    }

    // Criar usuario usando Admin API
    const { data: userData, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Confirma o email automaticamente
      user_metadata: {
        nome,
        telefone,
        is_admin: true,
        role: "admin",
      },
    })

    if (createError) {
      console.error("Erro ao criar usuario:", createError)
      return NextResponse.json(
        { error: createError.message },
        { status: 400 }
      )
    }

    // Atualizar o perfil com os dados adicionais
    if (userData.user) {
      await supabaseAdmin.from("profiles").upsert({
        id: userData.user.id,
        email,
        nome,
        telefone,
        is_admin: true,
        role: "admin",
      })
    }

    return NextResponse.json({
      success: true,
      message: "Administrador criado com sucesso!",
      user: {
        id: userData.user?.id,
        email: userData.user?.email,
      },
    })
  } catch (error) {
    console.error("Erro interno:", error)
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
