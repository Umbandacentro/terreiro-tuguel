import { type NextRequest, NextResponse } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 🆕 MÁGICA AQUI: Se for a tela da TV (/painel), deixa passar sem nem checar login
  if (pathname.startsWith("/painel")) {
    return NextResponse.next()
  }

  const { supabaseResponse, user } = await updateSession(request)

  const publicRoutes = [
    "/",
    "/login",
    "/auth",
    "/gira",
    "/fila",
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

  if (!user && !isPublic) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    url.searchParams.set("next", pathname)
    return NextResponse.redirect(url)
  }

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