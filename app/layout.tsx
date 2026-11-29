import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/sonner"
// import { RegistrarSW } from "@/components/pwa/registrar-sw"
// import { AvisoPopup } from "@/components/avisos/aviso-popup"
// import { ErrorBoundary } from "@/components/error-boundary"

// NOVO IMPORT AQUI:
import { CartProvider } from '@/lib/contexts/cart-context'

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  metadataBase: new URL("https://app.sostoyota.com.br"),
  title: {
    default: "Terreiro App",
    template: "%s · Terreiro",
  },
  description: "Gestão de terreiro de umbanda",
  applicationName: "Terreiro",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Terreiro",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: ["/icon-192.png"],
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://app.sostoyota.com.br",
    siteName: "Terreiro",
    title: "Terreiro App",
    description: "Gestão de terreiro de umbanda",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "Terreiro" }],
  },
  twitter: {
    card: "summary",
    title: "Terreiro App",
    description: "Gestão de terreiro de umbanda",
    images: ["/icon-512.png"],
  },
}

export const viewport: Viewport = {
  themeColor: "#B45309",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${inter.className} bg-amber-50`} suppressHydrationWarning>
        
        {/* ENVOLVENDO O APP COM O CARRINHO */}
        <CartProvider>
          {children}
        </CartProvider>

        {/* Toaster ativado para as notificações do carrinho */}
        <Toaster position="top-center" richColors />
        
        {/* 
          Componentes desativados temporariamente para teste:
          <RegistrarSW />
          <ErrorBoundary>
            <AvisoPopup />
          </ErrorBoundary> 
        */}
      </body>
    </html>
  )
}