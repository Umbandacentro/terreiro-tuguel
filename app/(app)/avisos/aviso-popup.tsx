"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Megaphone } from "lucide-react"

const STORAGE_KEY = "avisos_vistos"

type Aviso = {
  id: string
  titulo: string
  mensagem: string | null
  imagem_url: string | null
  data_fim: string | null
}

function getVistos(): string[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function marcarVisto(id: string) {
  if (typeof window === "undefined") return
  const vistos = getVistos()
  if (!vistos.includes(id)) {
    vistos.push(id)
    // Limita a 50 IDs pra não crescer infinito
    const recentes = vistos.slice(-50)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recentes))
  }
}

export function AvisoPopup() {
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    async function buscar() {
      const supabase = createClient()
      const hoje = new Date().toISOString()

      const { data } = await supabase
        .from("avisos")
        .select("id, titulo, mensagem, imagem_url, data_fim")
        .eq("ativo", true)
        .lte("data_inicio", hoje)
        .order("data_inicio", { ascending: false })
        .limit(10)

      if (!data || data.length === 0) return

      const agora = new Date()
      const vistos = getVistos()

      // Filtra: não vistos + ainda dentro do prazo
      const naoVistos = data.filter((a) => {
        if (vistos.includes(a.id)) return false
        if (a.data_fim && new Date(a.data_fim) < agora) return false
        return true
      })

      if (naoVistos.length === 0) return

      setAviso(naoVistos[0])
      setAberto(true)
    }

    buscar()
  }, [])

  function handleFechar() {
    if (aviso) marcarVisto(aviso.id)
    setAberto(false)
    setAviso(null)
  }

  if (!aviso) return null

  return (
    <Dialog open={aberto} onOpenChange={(o) => !o && handleFechar()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto p-0">
        {aviso.imagem_url && (
          <div className="w-full bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={aviso.imagem_url}
              alt={aviso.titulo}
              className="w-full max-h-96 object-contain"
            />
          </div>
        )}

        <div className="p-6 space-y-4">
          <DialogHeader className="space-y-2">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Megaphone className="h-5 w-5 text-amber-600 shrink-0" />
              {aviso.titulo}
            </DialogTitle>
          </DialogHeader>

          {aviso.mensagem && (
            <p className="text-sm whitespace-pre-wrap text-muted-foreground leading-relaxed">
              {aviso.mensagem}
            </p>
          )}

          <DialogFooter>
            <Button onClick={handleFechar} className="w-full">
              Entendi
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}