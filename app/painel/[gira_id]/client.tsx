"use client"

import { useState, useEffect } from "react"
import { buscarFilaDaGira, type FilaCompleta } from "@/lib/actions/fila"
import { Flame, Star } from "lucide-react"

export function PainelTVClient({ giraId, filaInicial, logoUrl }: { giraId: string; filaInicial: FilaCompleta; logoUrl: string | null }) {
  const [fila, setFila] = useState(filaInicial)
  const [horaAtual, setHoraAtual] = useState("")
  const [indexAtual, setIndexAtual] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setHoraAtual(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await buscarFilaDaGira(giraId)
      if (res.ok && res.dados) setFila(res.dados)
    }, 3000)
    return () => clearInterval(interval)
  }, [giraId])

  useEffect(() => {
    if (!fila.atendendoAgora || fila.atendendoAgora.length <= 1) {
      setIndexAtual(0)
      return
    }
    const timer = setInterval(() => {
      setIndexAtual((prev) => (prev + 1) % fila.atendendoAgora.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [fila.atendendoAgora])

  const { atendendoAgora, saguao, gira } = fila
  const consulenteAtual = atendendoAgora && atendendoAgora.length > 0 ? atendendoAgora[indexAtual] : null

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col font-sans overflow-hidden">
      
      {/* HEADER */}
      <header className="flex items-center justify-between p-6 border-b border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center gap-4">
          {/* 🆕 Logo no lugar da chama */}
          <div className="bg-amber-500 p-2 rounded-full overflow-hidden h-16 w-16 flex items-center justify-center border-2 border-amber-400">
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" className="h-full w-full object-contain" />
            ) : (
              <Flame className="h-8 w-8 text-white" />
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-amber-500">TERREIRO SÓ TOYOTA</h1>
            <p className="text-zinc-400 text-lg">{gira.titulo}</p>
          </div>
        </div>
        <div className="text-5xl font-mono font-bold text-zinc-300">
          {horaAtual}
        </div>
      </header>

      {/* CONTEÚDO CENTRAL */}
      <main className="flex-1 flex flex-col items-center justify-center p-8 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900/20 via-zinc-950 to-zinc-950">
        {consulenteAtual ? (
          <div key={consulenteAtual.id} className="text-center animate-in zoom-in duration-500 fade-in slide-in-from-bottom-8">
            <p className="text-3xl text-amber-500 font-semibold tracking-widest uppercase mb-4 animate-pulse">
              Chamando agora
            </p>
            <div className="text-[12rem] leading-none font-black text-white drop-shadow-[0_0_30px_rgba(245,158,11,0.5)]">
              {String(consulenteAtual.numero).padStart(3, "0")}
            </div>
            <div className="text-5xl font-bold mt-6 flex items-center justify-center gap-4 text-zinc-100">
              {consulenteAtual.consulente_nome.split(' ')[0]}
              {consulenteAtual.prioridade && <Star className="h-10 w-10 text-amber-500 fill-amber-500" />}
            </div>
            <p className="text-xl text-zinc-500 mt-8">
              Médium: <span className="text-zinc-300">{consulenteAtual.membro_nome || "Não informado"}</span>
            </p>
            
            {atendendoAgora.length > 1 && (
              <div className="flex justify-center gap-2 mt-12">
                {atendendoAgora.map((_, i) => (
                  <div key={i} className={`h-2 w-2 rounded-full ${i === indexAtual ? 'bg-amber-500' : 'bg-zinc-800'}`} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center">
            <div className="text-6xl font-bold text-zinc-700 mb-4">Aguarde</div>
            <p className="text-2xl text-zinc-500">O próximo atendimento será chamado em breve.</p>
          </div>
        )}
      </main>

      {/* RODAPÉ SAGUÃO */}
      <footer className="bg-zinc-900 border-t border-zinc-800 p-6 h-64 flex flex-col">
        <h2 className="text-amber-500 font-bold text-xl uppercase tracking-wider mb-4 border-b border-zinc-800 pb-2 flex justify-between items-center">
          <span>Aguardando na Porta</span>
          <span className="text-zinc-500 text-sm">{saguao.length} chamados</span>
        </h2>
        <div className="flex-1 flex flex-wrap gap-4 content-start overflow-hidden">
          {saguao.slice(0, 10).map((p: any) => (
            <div key={p.id} className="flex items-center gap-3 bg-zinc-800/80 rounded-xl px-5 py-3 border border-zinc-700/50">
              <span className="text-amber-500 font-mono text-2xl font-bold">{String(p.numero).padStart(3, "0")}</span>
              <span className="text-zinc-200 font-medium text-lg truncate max-w-[150px]">{p.consulente_nome.split(' ')[0]}</span>
              {p.prioridade && <Star className="h-4 w-4 text-amber-500 fill-amber-500" />}
            </div>
          ))}
          {saguao.length === 0 && <p className="text-zinc-600 text-lg">Ninguém aguardando no momento.</p>}
        </div>
      </footer>
    </div>
  )
}