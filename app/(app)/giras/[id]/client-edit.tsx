"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Edit } from "lucide-react"
import { FormGira } from "@/components/giras/form-gira"

export function BotaoEditarGira({ gira, orixas }: { gira: any, orixas: any[] }) {
  const [aberto, setAberto] = useState(false)
  const router = useRouter()

  return (
    <>
      <Button variant="outline" onClick={() => setAberto(true)}>
        <Edit className="mr-2 h-4 w-4" /> Editar
      </Button>

      <FormGira 
        aberto={aberto} 
        onFechar={() => setAberto(false)} 
        giraParaEditar={gira} 
        orixas={orixas} 
        onSalvo={() => {
          setAberto(false)
          router.refresh() // Atualiza a tela de detalhes com os dados novos
        }}
      />
    </>
  )
}