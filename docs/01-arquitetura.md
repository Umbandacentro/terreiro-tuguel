# 🏗️ Arquitetura do Sistema

Esta é a documentação técnica do Terreiro App, voltada para desenvolvedores e para o planejamento de novas funcionalidades.

## Stack Tecnológica
- **Frontend:** Next.js 16 (App Router, Turbopack), React, TypeScript, Tailwind CSS + shadcn/ui.
- **Backend/DB:** Supabase (PostgreSQL).
- **Auth:** Supabase Auth.
- **Storage:** Supabase Storage (Bucket `produtos` para a Loja).
- **Deploy:** Vercel.

## Regras de Negócio Críticas
1. **Fila de Reservas:** A `reservas.numero` é a ORDEM da fila, não um horário. O sistema não bloqueia horário, apenas gera a sequência.
2. **Escala:** Existem 9 funções na escala. Apenas a função `cambone` exige o vínculo com um médium (`cambone_de_membro_id`).
3. **Loja (Multi-tenant):** A loja é uma vitrine global, mas cada produto pertence a um `terreiro_id`. Se um cliente comprar de dois terreiros, o sistema de checkout deve separar em dois pedidos (PIX individuais).
4. **Criação de Usuários:** Ao criar um membro pelo painel do Admin, uma chamada de API (`/api/admin/criar-usuario`) cria a conta de autenticação no Supabase via `service_role` sem deslogar o Admin.

## Estrutura de Pastas Importantes
- `app/loja/`: Páginas públicas da Loja (Vitrine, Produto, Carrinho).
- `app/cambone/`: Tela mobile-first para registro de atendimento.
- `app/painel-tv/`: Rota pública de TV, sem sidebar.
- `lib/contexts/cart-context.tsx`: Estado global do carrinho usando `localStorage`.
- `lib/actions/loja/`: Server Actions responsáveis pelo CRUD de produtos, categorias, carrinho e pedidos.

## Fluxo de Pagamento (PIX Manual)
O cliente finaliza o carrinho. O sistema gera um pedido aguardando pagamento. O app exibe a chave PIX do terreiro e o cliente faz o upload do comprovante. O administrador do terreiro aprova o comprovante, o estoque é decrementado e o pedido é marcado como "pago".