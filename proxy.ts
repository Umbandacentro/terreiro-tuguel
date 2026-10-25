import { type NextRequest, NextResponse } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 🆕 LIBERA A TV E A FILA (sem precisar de login)
  if (pathname.startsWith("/painel") || pathname.startsWith("/tv") || pathname.startsWith("/fila")) {
    return NextResponse.next()
  }

  const { supabaseResponse, user } = await updateSession(request)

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