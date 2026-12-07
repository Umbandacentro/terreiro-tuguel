"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Users, CheckCircle2, UserCheck } from "lucide-react"

export function GiraStatsClient({ 
  totalReservas, 
  totalAtendidos, 
  capacidade, 
  mediuns, 
  reservasFeitas, 
  atendidos 
}: any) {
  const [modalAberto, setModalAberto] = useState<"reservas" | "atendidos" | "mediuns" | null>(null)

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* CARD RESERVAS */}
        <Card 
          className="bg-amber-50 border-amber-200 cursor-pointer hover:border-amber-400 hover:shadow-md transition-all"
          onClick={() => setModalAberto("reservas")}
        >
          <CardContent className="p-3 flex flex-col items-center justify-center text-center">
            <Users className="h-5 w-5 text-amber-600 mb-1" />
            <p className="text-2xl font-bold text-amber-800">{totalReservas}</p>
            <p className="text-[10px] text-amber-700 font-medium uppercase tracking-wide">
              Reservas Feitas
            </p>
          </CardContent>
        </Card>

        {/* CARD ATENDIDOS */}
        <Card 
          className="bg-green-50 border-green-200 cursor-pointer hover:border-green-400 hover:shadow-md transition-all"
          onClick={() => setModalAberto("atendidos")}
        >
          <CardContent className="p-3 flex flex-col items-center justify-center text-center">
            <CheckCircle2 className="h-5 w-5 text-green-600 mb-1" />
            <p className="text-2xl font-bold text-green-800">{totalAtendidos}</p>
            <p className="text-[10px] text-green-700 font-medium uppercase tracking-wide">
              Atendidos
            </p>
          </CardContent>
        </Card>

        {/* CARD MÉDIUNS */}
        <Card 
          className="bg-blue-50 border-blue-200 cursor-pointer hover:border-blue-400 hover:shadow-md transition-all"
          onClick={() => setModalAberto("mediuns")}
        >
          <CardContent className="p-3 flex flex-col items-center justify-center text-center">
            <UserCheck className="h-5 w-5 text-blue-600 mb-1" />
            <p className="text-2xl font-bold text-blue-800">{mediuns.length}</p>
            <p className="text-[10px] text-blue-700 font-medium uppercase tracking-wide">
              Médiuns
            </p>
          </CardContent>
        </Card>

        {/* CARD CAPACIDADE (Não clicável) */}
        <Card className="bg-zinc-50 border-zinc-200">
          <CardContent className="p-3 flex flex-col items-center justify-center text-center">
            <Users className="h-5 w-5 text-zinc-400 mb-1" />
            <p className="text-2xl font-bold text-zinc-800">{capacidade || "∞"}</p>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">
              Limite
            </p>
          </CardContent>
        </Card>
      </div>

      {/* MODAIS DE DETALHES */}
      
      {/* 1. MODAL DE RESERVAS */}
      <Dialog open={modalAberto === "reservas"} onOpenChange={() => setModalAberto(null)}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Quem já reservou ({reservasFeitas.length})</DialogTitle>
          </DialogHeader>
          <div className="space-y-1 mt-4">
            {reservasFeitas.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhuma reserva confirmada ainda.</p>
            ) : (
              reservasFeitas.map((r: any) => (
                <div key={r.id} className="flex justify-between items-center p-2 rounded hover:bg-muted border-b text-sm">
                  <span className="font-mono text-muted-foreground w-10">{String(r.numero).padStart(3, "0")}</span>
                  <span className="font-medium flex-1">{r.consulentes?.nome}</span>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* 2. MODAL DE ATENDIDOS */}
      <Dialog open={modalAberto === "atendidos"} onOpenChange={() => setModalAberto(null)}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Quem já foi atendido ({atendidos.length})</DialogTitle>
          </DialogHeader>
          <div className="space-y-1 mt-4">
            {atendidos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum atendimento concluído ainda.</p>
            ) : (
              atendidos.map((r: any) => (
                <div key={r.id} className="flex justify-between items-center p-2 rounded hover:bg-muted border-b text-sm">
                  <span className="font-mono text-muted-foreground w-10">{String(r.numero).padStart(3, "0")}</span>
                  <span className="font-medium flex-1">{r.consulentes?.nome}</span>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* 3. MODAL DE MÉDIUNS */}
      <Dialog open={modalAberto === "mediuns"} onOpenChange={() => setModalAberto(null)}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Médiuns prontos para atender ({mediuns.length})</DialogTitle>
          </DialogHeader>
          <div className="space-y-1 mt-4">
            {mediuns.map((m: any) => (
              <div key={m.id} className="p-2 rounded hover:bg-muted border-b text-sm font-medium">
                {m.nome}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}