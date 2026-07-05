import { prisma } from '../../../lib/prisma'

function clearCookies(res: any) {
  res.setHeader('Set-Cookie', [
    'token=; HttpOnly; Path=/; Max-Age=0',
    'refreshToken=; HttpOnly; Path=/; Max-Age=0',
  ])
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).end()
  const { refreshToken } = req.cookies || {}
  if (!refreshToken) {
    clearCookies(res)
    return res.status(200).json({ ok: true })
  }
  await prisma.refreshToken.deleteMany({ where: { token: refreshToken } })
  clearCookies(res)
  res.json({ ok: true })
}
