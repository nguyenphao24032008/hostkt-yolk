import { randomUUID } from 'crypto'
import { prisma } from '../../../lib/prisma'
import { sendMail } from '../../../lib/mailer'

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).end()
  const { email } = req.body
  if (!email) return res.status(400).json({ error: 'email required' })
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return res.status(200).json({ ok: true })
  const token = randomUUID()
  const expiresAt = new Date(Date.now() + (parseInt(process.env.PASSWORD_RESET_EXPIRES || '3600', 10) * 1000))
  await prisma.passwordReset.create({ data: { token, userId: user.id, expiresAt } })
  const base = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  const url = `${base}/api/auth/reset-password?token=${token}`
  try {
    await sendMail(email, 'Password reset', `Click <a href="${url}">here</a> to reset your password.`)
  } catch (e) {
    console.error('mail error', e)
  }
  res.json({ ok: true })
}
