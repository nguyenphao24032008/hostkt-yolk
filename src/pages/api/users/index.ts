import { prisma } from '../../../lib/prisma'
import { verifyAccessToken, signAccessToken } from '../../../lib/jwt'

export default async function handler(req: any, res: any) {
  // GET: list users (admin only). POST: assign role (admin only)
  const { token } = req.cookies || {}
  const payload = token ? verifyAccessToken(token) : null
  if (!payload) return res.status(401).json({ error: 'unauthorized' })
  // @ts-ignore
  if (payload.role !== 'ADMIN') return res.status(403).json({ error: 'forbidden' })

  if (req.method === 'GET') {
    const users = await prisma.user.findMany({ select: { id: true, email: true, role: true, emailVerified: true, name: true, createdAt: true } })
    return res.json(users)
  }
  if (req.method === 'POST') {
    const { userId, role } = req.body
    if (!userId || !role) return res.status(400).json({ error: 'userId and role required' })
    const u = await prisma.user.update({ where: { id: Number(userId) }, data: { role } })
    return res.json(u)
  }
  res.status(405).end()
}
