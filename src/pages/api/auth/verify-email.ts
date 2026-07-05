import { prisma } from '../../../lib/prisma'

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') return res.status(405).end()
  const { token } = req.query
  if (!token) return res.status(400).json({ error: 'token required' })
  const record = await prisma.emailVerification.findUnique({ where: { token } })
  if (!record) return res.status(400).json({ error: 'invalid token' })
  if (record.expiresAt < new Date()) return res.status(400).json({ error: 'token expired' })
  await prisma.user.update({ where: { id: record.userId }, data: { emailVerified: true } })
  await prisma.emailVerification.delete({ where: { id: record.id } })
  res.json({ ok: true })
}
