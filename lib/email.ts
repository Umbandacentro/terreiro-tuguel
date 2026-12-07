import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY ?? "re_placeholder")

export async function enviarEmail({
  to,
  subject,
  html,
}: {
  to: string
  subject: string
  html: string
}) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[email] RESEND_API_KEY ausente, e-mail não enviado:", subject)
    return
  }

  try {
    await resend.emails.send({
      from: "Terreiro Só Toyota <noreply@mail.sostoyota.com.br>",
      to,
      subject,
      html,
    })
  } catch (err) {
    // Nunca deixa o fluxo principal falhar por causa do e-mail
    console.error("[email] Falha ao enviar:", err)
  }
}