import { type NextRequest, NextResponse } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"

export async function proxy(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request)

  const { pathname } = request.nextUrl

  // Rotas totalmente públicas (sem login)
  const publicRoutes = [
    "/",
    "/login",
    "/auth",
    "/gira",
    "/esqueci-senha",
    "/ajuda",
    "/ajuda/consulente",
    "/ajuda/lgpd",
    "/sobre",
    "/cadastro",
  ]
  const isPublic = publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  )

  // Bloqueia rotas não-públicas se não logado
  if (!user && !isPublic) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    // Guarda pra onde o usuário queria ir (volta depois do login)
    url.searchParams.set("next", pathname)
    return NextResponse.redirect(url)
  }

  // Se logado e tenta ir pra /login, redireciona pra home
  if (user && pathname === "/login") {
    const url = request.nextUrl.clone()
    url.pathname = "/"
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.json|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
}