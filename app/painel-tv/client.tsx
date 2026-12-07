"use client"

import { useState, useEffect } from "react"
import { buscarFilaDaGira, type FilaCompleta } from "@/lib/actions/fila"
import { Flame, Star } from "lucide-react"

export function PainelTVClient({ 
  giraId, 
  filaInicial, 
  logoUrl,
  nomeTerreiro 
}: { 
  giraId: string; 
  filaInicial: FilaCompleta; 
  logoUrl: string | null;
  nomeTerreiro: string;
}) {
  const [fila, setFila] = useState(filaInicial)
  const [horaAtual, setHoraAtual] = useState("")

  // Relógio
  useEffect(() => {
    const timer = setInterval(() => {
      setHoraAtual(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Polling (Atualiza a fila a cada 3s)
  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await buscarFilaDaGira(giraId)
      if (res.ok && res.dados) setFila(res.dados)
    }, 3000)
    return () => clearInterval(interval)
  }, [giraId])

  const { saguao, gira } = fila

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col font-sans overflow-hidden">
      
      {/* HEADER */}
      <header className="flex items-center justify-between p-6 border-b border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center gap-4">
          <div className="bg-amber-500 p-2 rounded-full overflow-hidden h-16 w-16 flex items-center justify-center border-2 border-amber-400">
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" className="h-full w-full object-contain" />
            ) : (
              <Flame className="h-8 w-8 text-white" />
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-amber-500">{nomeTerreiro}</h1>
            <p className="text-zinc-400 text-lg">{gira.titulo}</p>
          </div>
        </div>
        <div className="text-5xl font-mono font-bold text-zinc-300">
          {horaAtual}
        </div>
      </header>

      {/* CONTEÚDO CENTRAL (SAGUÃO) */}
      <main className="flex-1 flex flex-col items-center justify-center p-8 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900/20 via-zinc-950 to-zinc-950">
        {saguao && saguao.length > 0 ? (
          <div className="w-full max-w-6xl">
            <p className="text-4xl text-amber-500 font-semibold tracking-widest uppercase mb-12 text-center animate-pulse">
              Senhas Chamadas
            </p>
            
            <div className="flex flex-wrap justify-center gap-6">
              {saguao.map((consulente) => (
                <div 
                  key={consulente.id} 
                  className="bg-zinc-900 border-4 border-amber-500/50 rounded-3xl p-6 flex flex-col items-center justify-center min-w-[280px] shadow-[0_0_40px_rgba(245,158,11,0.2)] animate-in zoom-in duration-500"
                >
                  <div className="text-[8rem] leading-none font-black text-white drop-shadow-[0_0_20px_rgba(245,158,11,0.5)]">
                    {String(consulente.numero).padStart(3, "0")}
                  </div>
                  <div className="text-3xl font-bold mt-4 flex items-center gap-3 text-zinc-100 text-center">
                    {consulente.consulente_nome.split(' ')[0]}
                    {consulente.prioridade && <Star className="h-8 w-8 text-amber-500 fill-amber-500 shrink-0" />}
                  </div>
                </div>
              ))}
            </div>
            
            <p className="text-center text-zinc-500 mt-12 text-xl">
              Por favor, dirijam-se ao salão.
            </p>
          </div>
        ) : (
          <div className="text-center">
            <div className="text-6xl font-bold text-zinc-700 mb-4">Aguarde</div>
            <p className="text-2xl text-zinc-500">O próximo atendimento será chamado em breve.</p>
          </div>
        )}
      </main>

      {/* RODAPÉ (ASSINATURA) */}
      <footer className="bg-zinc-900 border-t border-zinc-800 p-6 h-32 flex flex-col justify-center">
        <div className="flex items-center justify-center gap-4">
          {logoUrl ? (
            <img src={logoUrl} alt="Logo" className="h-10 w-10 object-contain opacity-90" />
          ) : (
            <Flame className="h-6 w-6 text-amber-500 opacity-90" />
          )}
          {/* 🆕 Texto dourado e com o nome do banco */}
          <p className="text-lg font-bold text-amber-500 tracking-wide">{nomeTerreiro}</p>
        </div>
      </footer>
    </div>
  )
}