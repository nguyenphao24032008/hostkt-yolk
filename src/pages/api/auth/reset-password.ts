import { prisma } from '../../../lib/prisma'
import bcrypt from 'bcrypt'

export default async function handler(req: any, res: any) {
  if (req.method === 'GET') {
    const { token } = req.query
    if (!token) return res.status(400).json({ error: 'token required' })
    const record = await prisma.passwordReset.findUnique({ where: { token } })
    if (!record) return res.status(400).json({ error: 'invalid token' })
    if (record.expiresAt < new Date()) return res.status(400).json({ error: 'token expired' })
    return res.json({ ok: true })
  }
  if (req.method === 'POST') {
    const { token, password } = req.body
    if (!token || !password) return res.status(400).json({ error: 'token and password required' })
    const record = await prisma.passwordReset.findUnique({ where: { token } })
    if (!record) return res.status(400).json({ error: 'invalid token' })
    if (record.expiresAt < new Date()) return res.status(400).json({ error: 'token expired' })
    const hashed = await bcrypt.hash(password, 10)
    await prisma.user.update({ where: { id: record.userId }, data: { password: hashed } })
    await prisma.passwordReset.delete({ where: { id: record.id } })
    return res.json({ ok: true })
  }
  res.status(405).end()
}
