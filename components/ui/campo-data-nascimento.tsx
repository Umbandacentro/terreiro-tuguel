"use client"

import { useRef, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function CampoDataNascimento({
  dia,
  mes,
  ano,
  onChangeDia,
  onChangeMes,
  onChangeAno,
  erro,
  disabled,
  obrigatorio = true,
}: {
  dia: string
  mes: string
  ano: string
  onChangeDia: (v: string) => void
  onChangeMes: (v: string) => void
  onChangeAno: (v: string) => void
  erro?: string
  disabled?: boolean
  obrigatorio?: boolean
}) {
  const diaRef = useRef<HTMLInputElement>(null)
  const mesRef = useRef<HTMLInputElement>(null)
  const anoRef = useRef<HTMLInputElement>(null)

  function handleDia(v: string) {
    const limpo = v.replace(/\D/g, "").slice(0, 2)
    onChangeDia(limpo)
    if (limpo.length === 2) {
      mesRef.current?.focus()
    }
  }

  function handleMes(v: string) {
    const limpo = v.replace(/\D/g, "").slice(0, 2)
    onChangeMes(limpo)
    if (limpo.length === 2) {
      anoRef.current?.focus()
    }
  }

  function handleAno(v: string) {
    const limpo = v.replace(/\D/g, "").slice(0, 4)
    onChangeAno(limpo)
  }

  // Voltar com backspace: se apagar dia/mês vazio, foca no anterior
  function handleDiaKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !dia) {
      // já tá vazio, não faz nada
    }
  }

  function handleMesKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !mes) {
      diaRef.current?.focus()
    }
  }

  function handleAnoKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !ano) {
      mesRef.current?.focus()
    }
  }

  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">
        Data de nascimento
        {obrigatorio && <span className="text-red-500 ml-0.5">*</span>}
      </Label>

      <div className="grid grid-cols-[72px_72px_1fr] gap-2">
        <Input
          ref={diaRef}
          value={dia}
          onChange={(e) => handleDia(e.target.value)}
          onKeyDown={handleDiaKeyDown}
          placeholder="DD"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={2}
          disabled={disabled}
          className="h-11 text-base text-center"
          aria-label="Dia"
        />
        <Input
          ref={mesRef}
          value={mes}
          onChange={(e) => handleMes(e.target.value)}
          onKeyDown={handleMesKeyDown}
          placeholder="MM"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={2}
          disabled={disabled}
          className="h-11 text-base text-center"
          aria-label="Mês"
        />
        <Input
          ref={anoRef}
          value={ano}
          onChange={(e) => handleAno(e.target.value)}
          onKeyDown={handleAnoKeyDown}
          placeholder="AAAA"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          disabled={disabled}
          className="h-11 text-base text-center"
          aria-label="Ano"
        />
      </div>

      {erro ? (
        <p className="text-xs text-red-500">{erro}</p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Digite: dia / mês / ano — ex: <strong>03 / 07 / 1965</strong>
        </p>
      )}
    </div>
  )
}