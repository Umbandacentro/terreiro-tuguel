export function templateBoasVindas(nome: string) {
  const primeiroNome = nome.split(" ")[0]

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #FFFBEB; padding: 32px 24px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #B45309; margin: 0; font-size: 24px;">Terreiro Só Toyota</h1>
        <p style="color: #92400E; margin: 4px 0 0; font-size: 14px;">Umbanda com respeito e caridade</p>
      </div>

      <div style="background: white; border-radius: 12px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
        <h2 style="color: #1F2937; margin: 0 0 16px;">Olá, ${primeiroNome}! 🌿</h2>

        <p style="color: #374151; line-height: 1.6; margin: 0 0 16px;">
          Que alegria ter você com a gente. Sua conta no app do terreiro foi criada
          com sucesso, e agora você tem acesso a:
        </p>

        <ul style="color: #374151; line-height: 1.8; padding-left: 20px; margin: 0 0 24px;">
          <li>📅 <strong>Ver e reservar giras</strong> — sem precisar ligar ou mandar mensagem</li>
          <li>🔔 <strong>Acompanhar seus atendimentos</strong> — histórico sempre à mão</li>
          <li>🎵 <strong>Ouvir pontos cantados</strong> — repertório do terreiro</li>
          <li>👤 <strong>Atualizar seus dados</strong> — telefone, endereço e mais</li>
        </ul>

        <div style="text-align: center; margin: 32px 0;">
          <a href="https://app.sostoyota.com.br"
             style="display: inline-block; background: #B45309; color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600;">
            Abrir o app
          </a>
        </div>

        <p style="color: #6B7280; font-size: 14px; line-height: 1.6; margin: 24px 0 0; padding-top: 24px; border-top: 1px solid #F3F4F6;">
          <strong>Dica:</strong> no celular, você pode "Adicionar à tela inicial"
          pra acessar mais rápido — é só abrir o app no navegador e escolher essa opção no menu.
        </p>
      </div>

      <p style="color: #92400E; text-align: center; font-size: 12px; margin: 24px 0 0; line-height: 1.6;">
        Terreiro de Umbanda Só Toyota<br>
        Este e-mail foi enviado porque você se cadastrou no nosso app.<br>
        Seus dados estão protegidos conforme a LGPD.
      </p>
    </div>
  `
}