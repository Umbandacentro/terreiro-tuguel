"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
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
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function marcarVisto(id: string) {
  if (typeof window === "undefined") return
  try {
    const vistos = getVistos()
    if (!vistos.includes(id)) {
      vistos.push(id)
      const recentes = vistos.slice(-50)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recentes))
    }
  } catch {
    // ignora
  }
}

export function AvisoPopup() {
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const [aberto, setAberto] = useState(false)
  const [imagemErro, setImagemErro] = useState(false)
  const [montado, setMontado] = useState(false)

  // Garante que só renderiza no cliente (createPortal precisa do document)
  useEffect(() => {
    setMontado(true)
  }, [])

  useEffect(() => {
    let cancelado = false

    async function buscar() {
      try {
        const supabase = createClient()
        const hoje = new Date().toISOString()

        const { data, error } = await supabase
          .from("avisos")
          .select("id, titulo, mensagem, imagem_url, data_fim")
          .eq("ativo", true)
          .lte("data_inicio", hoje)
          .order("data_inicio", { ascending: false })
          .limit(10)

        if (cancelado) return
        if (error || !data || data.length === 0) return

        const agora = new Date()
        const vistos = getVistos()

        const naoVistos = data.filter((a) => {
          if (vistos.includes(a.id)) return false
          if (a.data_fim && new Date(a.data_fim) < agora) return false
          return true
        })

        if (naoVistos.length === 0) return

        setAviso(naoVistos[0])
        setAberto(true)
      } catch (err) {
        console.warn("[AvisoPopup] falha ao buscar avisos:", err)
      }
    }

    buscar()

    return () => {
      cancelado = true
    }
  }, [])

  function handleFechar() {
    try {
      if (aviso) marcarVisto(aviso.id)
    } catch {
      // ignora
    }
    setAberto(false)
    setAviso(null)
  }

  // Bloqueia scroll do body quando popup tá aberto
  useEffect(() => {
    if (!aberto) return
    const original = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = original
    }
  }, [aberto])

  if (!montado) return null
  if (!aviso || !aberto) return null

  const conteudo = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="aviso-titulo"
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 2147483647,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        backdropFilter: "blur(2px)",
        WebkitBackdropFilter: "blur(2px)",
      }}
      onClick={handleFechar}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#fff",
          borderRadius: "12px",
          maxWidth: "520px",
          width: "100%",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.3)",
          position: "relative",
        }}
      >
        {aviso.imagem_url && !imagemErro && (
          <div style={{ width: "100%", backgroundColor: "#F3F4F6" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={aviso.imagem_url}
              alt={aviso.titulo}
              onError={() => setImagemErro(true)}
              style={{
                width: "100%",
                maxHeight: "360px",
                objectFit: "contain",
                display: "block",
                borderTopLeftRadius: "12px",
                borderTopRightRadius: "12px",
              }}
            />
          </div>
        )}

        <div style={{ padding: "24px" }}>
          <h2
            id="aviso-titulo"
            style={{
              fontSize: "18px",
              fontWeight: 600,
              color: "#1F2937",
              margin: "0 0 16px 0",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <Megaphone
              style={{
                width: "20px",
                height: "20px",
                color: "#D97706",
                flexShrink: 0,
              }}
            />
            {aviso.titulo}
          </h2>

          {aviso.mensagem && (
            <p
              style={{
                fontSize: "14px",
                color: "#4B5563",
                lineHeight: 1.6,
                margin: "0 0 24px 0",
                whiteSpace: "pre-wrap",
              }}
            >
              {aviso.mensagem}
            </p>
          )}

          <Button onClick={handleFechar} style={{ width: "100%" }}>
            Entendi
          </Button>
        </div>
      </div>
    </div>
  )

  // 🆕 Renderiza FORA da árvore normal, direto no <body>
  return createPortal(conteudo, document.body)
}