import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ListaErvas } from "@/components/ervas/lista-ervas"

export const metadata = {
  title: "Ervas e suas Funções",
}

export default function ErvasPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 p-4 sm:p-6">
      {/* Cabeçalho com botão de voltar */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-amber-800">
            Ervas e suas Funções
          </h1>
          <p className="text-muted-foreground mt-1">
            Consulte as ervas usadas nos banhos, defumações e oferendas do terreiro.
          </p>
        </div>
      </div>

      <ListaErvas />
    </div>
  )
}