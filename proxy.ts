import { type NextRequest, NextResponse } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 🆕 LIBERA A TV, PAINEL, FILA E CAMBONE (Telas sem login)
  if (
    pathname.startsWith("/painel") || 
    pathname.startsWith("/painel-tv") || 
    pathname.startsWith("/tv") || 
    pathname.startsWith("/fila") ||
    pathname.startsWith("/cambone")
  ) {
    return NextResponse.next()
  }

  // Atualiza a sessão do Supabase
  const { supabaseResponse, user } = await updateSession(request)

  // Rotas públicas (que não exigem login)
  const publicRoutes = [
    "/",
    "/login",
    "/auth",
    "/esqueci-senha",
    "/ajuda",
    "/ajuda/consulente",
    "/ajuda/lgpd",
    "/sobre",
    "/cadastro",
    // 🆕 Removemos o "/gira" daqui! Agora ele exige login.
  ]
  
  const isPublic = publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  )

  // Se não está logado e tenta acessar uma rota privada (como a gira)
  if (!user && !isPublic) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    // Guarda a URL que ele tentou acessar para voltar depois do login
    url.searchParams.set("next", pathname)
    return NextResponse.redirect(url)
  }

  // Se está logado e tenta ir para a tela de login, manda para a home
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