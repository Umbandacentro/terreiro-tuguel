"use client"

import { useState } from "react"
import { buscarCEP, formatarCEP } from "@/lib/cep"
import { salvarEnderecoTerreiro } from "@/lib/actions/configuracoes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, Search, Save, MapPin } from "lucide-react"

export function FormEnderecoTerreiro({
  inicial,
}: {
  inicial: {
    cep: string
    logradouro: string
    numero: string
    bairro: string
    cidade: string
    estado: string
  }
}) {
  const [cep, setCep] = useState(inicial.cep)
  const [logradouro, setLogradouro] = useState(inicial.logradouro)
  const [numero, setNumero] = useState(inicial.numero)
  const [bairro, setBairro] = useState(inicial.bairro)
  const [cidade, setCidade] = useState(inicial.cidade)
  const [estado, setEstado] = useState(inicial.estado)
  const [buscandoCep, setBuscandoCep] = useState(false)
  const [salvando, setSalvando] = useState(false)

  async function buscarEnderecoPorCep(cepValor: string) {
    const cepLimpo = cepValor.replace(/\D/g, "")
    if (cepLimpo.length !== 8) return
    setBuscandoCep(true)
    const endereco = await buscarCEP(cepLimpo)
    setBuscandoCep(false)
    if (!endereco) {
      toast.error("CEP não encontrado")
      return
    }
    setLogradouro(endereco.logradouro)
    setBairro(endereco.bairro)
    setCidade(endereco.cidade)
    setEstado(endereco.estado)
    toast.success("Endereço preenchido!")
  }

  function handleCepChange(valor: string) {
    const formatado = formatarCEP(valor)
    setCep(formatado)
    if (formatado.replace(/\D/g, "").length === 8) {
      buscarEnderecoPorCep(formatado)
    }
  }

  async function handleSalvar() {
    setSalvando(true)
    const res = await salvarEnderecoTerreiro({
      logradouro,
      numero,
      bairro,
      cidade,
      estado,
      cep,
    })
    setSalvando(false)
    if (res.ok) toast.success("Endereço salvo com sucesso!")
    else toast.error(res.erro ?? "Erro ao salvar")
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 mb-4">
        <div className="rounded-full bg-amber-100 p-2 shrink-0">
          <MapPin className="h-5 w-5 text-amber-700" />
        </div>
        <div>
          <Label className="font-semibold">Endereço do Terreiro</Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            Usado para abrir o Google Maps quando o consulente clicar no local da gira.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2 space-y-1.5">
          <Label>CEP</Label>
          <div className="flex gap-2">
            <Input 
              value={cep} 
              onChange={(e) => handleCepChange(e.target.value)} 
              placeholder="00000-000" 
              maxLength={9}
              className="h-11"
            />
            <Button 
              variant="outline" 
              size="icon" 
              onClick={() => buscarEnderecoPorCep(cep)}
              disabled={buscandoCep}
              className="h-11 w-11 shrink-0"
            >
              {buscandoCep ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Número</Label>
          <Input value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="123" className="h-11" />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Logradouro (rua/avenida)</Label>
        <Input value={logradouro} onChange={(e) => setLogradouro(e.target.value)} className="h-11" />
      </div>

      <div className="space-y-1.5">
        <Label>Bairro</Label>
        <Input value={bairro} onChange={(e) => setBairro(e.target.value)} className="h-11" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2 space-y-1.5">
          <Label>Cidade</Label>
          <Input value={cidade} onChange={(e) => setCidade(e.target.value)} className="h-11" />
        </div>
        <div className="space-y-1.5">
          <Label>UF</Label>
          <Input value={estado} onChange={(e) => setEstado(e.target.value.toUpperCase())} maxLength={2} placeholder="SP" className="h-11" />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button onClick={handleSalvar} disabled={salvando} className="bg-amber-600 hover:bg-amber-700">
          {salvando ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Salvar Endereço
        </Button>
      </div>
    </div>
  )
}