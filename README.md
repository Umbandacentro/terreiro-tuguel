# Terreiro App 🌿 (SaaS)

O **Terreiro App** é um sistema completo (SaaS - Software as a Service) de gestão para terreiros de Umbanda e Candomblé. O objetivo é tirar a gestão do papel, organizar a casa e oferecer uma experiência digital moderna e isolada para cada terreiro (Multi-Tenant).

## ✨ Principais Funcionalidades

*   **Multi-Tenant (SaaS):** Cada terreiro tem os seus dados completamente isolados (LGPD e RLS no Supabase). Um terreiro não vê os dados do outro.
*   **White-Label (Personalização):** O administrador pode escolher a cor principal, a cor do menu lateral, a cor de fundo e o logotipo, deixando o sistema com a identidade visual do terreiro.
*   **Gestão de Giras:** Criação de giras, definição de tipos e montagem de escala.
*   **Fila de Atendimento:** Emissão de senhas pelos consulentes e gestão de chamadas.
*   **Prontuário Espiritual:** Tela mobile para o cambone registrar o atendimento.
*   **Módulo de Banhos:** Biblioteca completa de receitas de banhos, com ingredientes, modo de preparo, contraindicações e categorização. (Admins criam, consulentes leem).
*   **Loja Virtual:** Vitrine pública com carrinho, gestão de produtos, categorias e pagamento via PIX.
*   **Gestão de Membros e Consulentes:** Cadastro completo com prioridades (Idosos, Gestantes, PCD).

## 🚀 Tecnologias Utilizadas

*   **Frontend:** [Next.js 16](https://nextjs.org/) (App Router), React, Tailwind CSS, shadcn/ui.
*   **Backend:** [Supabase](https://supabase.com/) (PostgreSQL, Auth, Storage, RLS).
*   **Formulários e Validação:** React Hook Form + Zod.
*   **Deploy:** [Vercel](https://vercel.com/).

## 🏛️ Arquitetura Super Admin (Onboarding)

O sistema possui uma rota secreta (`/xptzyw`) que só pode ser acessada pelo e-mail configurado como Super Admin no `.env`.
Nela, o dono da plataforma pode criar novos terreiros, definindo:
1. O nome e slug do Terreiro.
2. O e-mail e senha do Administrador do cliente.
3. As cores iniciais da identidade visual.
4. Importação automática de dados base (Orixás, Entidades, Ervas, Tipos de Banho e Loja).

## 💻 Como rodar o projeto localmente

1. Clone o repositório:
   ```bash
   git clone https://github.com/Umbandacentro/terreiro-app.git