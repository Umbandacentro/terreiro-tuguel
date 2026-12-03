# Terreiro App 🌿

O **Terreiro App** é um sistema completo (SaaS) de gestão para terreiros de Umbanda e Candomblé. O objetivo é tirar a gestão do papel, organizar a fila de atendimento, gerenciar a escala de médiuns/cambones, registrar o prontuário espiritual e oferecer uma loja virtual integrada para artigos religiosos.

## ✨ Principais Funcionalidades

- **Gestão de Giras:** Criação de giras, definição de tipos e montagem de escala (médiuns, cambones, ogãs, etc.).
- **Fila de Atendimento:** Emissão de senhas pelos consulentes e gestão de chamadas pelo porteiro.
- **Prontuário Espiritual:** Tela mobile para o cambone registrar o atendimento e as orientações da entidade.
- **Painel de TV:** Tela pública para exibir as senhas chamadas no saguão em tempo real.
- **Agenda de Atendimentos:** Agendamento de consultas e tratamentos espirituais.
- **Loja Virtual (E-commerce):** Vitrine pública com carrinho, gestão de produtos, categorias e pagamento via PIX (manual).
- **Gestão de Membros e Consulentes:** Cadastro completo com regras de LGPD e prioridades.

## 🚀 Tecnologias Utilizadas

- **Frontend:** [Next.js 16](https://nextjs.org/) (App Router), React, Tailwind CSS, shadcn/ui.
- **Backend:** [Supabase](https://supabase.com/) (PostgreSQL, Auth, Storage).
- **Formulários e Validação:** React Hook Form + Zod.
- **Deploy:** [Vercel](https://vercel.com/).

## 📚 Documentação e Manuais

A documentação completa do sistema, arquitetura de banco de dados e os manuais de uso estão disponíveis na pasta [`docs`](./docs).

- [Guia de Arquitetura](./docs/01-arquitetura.md)
- [Manual do Administrador](./docs/manual-admin.md)
- [Manual do Consulente](./docs/manual-consulente.md)
- [Manual do Cambone](./docs/manual-cambone.md)

## 💻 Como rodar o projeto localmente

1. Clone o repositório:
   ```bash
   git clone https://github.com/Umbandacentro/terreiro-app.git