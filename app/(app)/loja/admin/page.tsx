import Link from 'next/link'
import { Tags, Package, ReceiptText, Store } from 'lucide-react'

export default function LojaAdminPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Cabeçalho acolhedor, no padrão do Dashboard */}
      <div className="text-center sm:text-left">
        <h1 className="text-3xl font-bold tracking-tight text-stone-800">
          Gestão da Loja 🌿
        </h1>
        <p className="mt-2 text-muted-foreground text-lg">
          Administre o comércio de artigos religiosos da sua casa.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* CARD: Categorias */}
        <Link 
          href="/loja/admin/categorias" 
          className="group flex flex-col items-center justify-center p-6 border border-orange-100 rounded-2xl bg-white shadow-sm hover:shadow-md hover:border-orange-200 hover:-translate-y-1 transition-all duration-200 text-center"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-orange-500 group-hover:scale-110 group-hover:bg-orange-200 transition-all duration-300 mb-4">
            <Tags className="h-8 w-8" />
          </div>
          <span className="font-semibold text-stone-800 text-lg">Categorias</span>
          <span className="text-sm text-stone-500 mt-1">Organize o catálogo</span>
        </Link>

        {/* CARD: Produtos */}
        <Link 
          href="/loja/admin/produtos" 
          className="group flex flex-col items-center justify-center p-6 border border-orange-100 rounded-2xl bg-white shadow-sm hover:shadow-md hover:border-orange-200 hover:-translate-y-1 transition-all duration-200 text-center"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-orange-500 group-hover:scale-110 group-hover:bg-orange-200 transition-all duration-300 mb-4">
            <Package className="h-8 w-8" />
          </div>
          <span className="font-semibold text-stone-800 text-lg">Produtos</span>
          <span className="text-sm text-stone-500 mt-1">Gerencie itens e estoque</span>
        </Link>

        {/* CARD: Pedidos */}
        <Link 
          href="/loja/admin/pedidos" 
          className="group flex flex-col items-center justify-center p-6 border border-orange-100 rounded-2xl bg-white shadow-sm hover:shadow-md hover:border-orange-200 hover:-translate-y-1 transition-all duration-200 text-center"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-orange-500 group-hover:scale-110 group-hover:bg-orange-200 transition-all duration-300 mb-4">
            <ReceiptText className="h-8 w-8" />
          </div>
          <span className="font-semibold text-stone-800 text-lg">Pedidos</span>
          <span className="text-sm text-stone-500 mt-1">Acompanhe as vendas</span>
        </Link>

        {/* CARD: Configurações */}
        <Link 
          href="/loja/admin/configuracoes" 
          className="group flex flex-col items-center justify-center p-6 border border-orange-100 rounded-2xl bg-white shadow-sm hover:shadow-md hover:border-orange-200 hover:-translate-y-1 transition-all duration-200 text-center"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-orange-500 group-hover:scale-110 group-hover:bg-orange-200 transition-all duration-300 mb-4">
            <Store className="h-8 w-8" />
          </div>
          <span className="font-semibold text-stone-800 text-lg">Configurações</span>
          <span className="text-sm text-stone-500 mt-1">PIX e regras de entrega</span>
        </Link>

      </div>
    </div>
  )
}