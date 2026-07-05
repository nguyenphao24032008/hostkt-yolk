import { randomUUID } from 'crypto'
import { prisma } from '../../lib/prisma'
import bcrypt from 'bcrypt'
import { sendMail } from '../../lib/mailer'

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).end()
  const { email, password, name } = req.body
  if (!email || !password) return res.status(400).json({ error: 'email and password required' })
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return res.status(409).json({ error: 'email already in use' })
  const hashed = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({ data: { email, password: hashed, name } })
  // create email verification token
  const token = randomUUID()
  const expiresAt = new Date(Date.now() + (parseInt(process.env.EMAIL_VERIFICATION_EXPIRES || '86400', 10) * 1000))
  await prisma.emailVerification.create({ data: { token, userId: user.id, expiresAt } })
  const base = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  const verifyUrl = `${base}/api/auth/verify-email?token=${token}`
  try {
    await sendMail(email, 'Verify your email', `Click <a href="${verifyUrl}">here</a> to verify your email.`)
  } catch (e) {
    console.error('mail error', e)
  }
  res.status(201).json({ ok: true })
}
