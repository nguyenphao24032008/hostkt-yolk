import { prisma } from '../../../lib/prisma'
import bcrypt from 'bcrypt'
import { signAccessToken } from '../../../lib/jwt'
import { randomUUID } from 'crypto'

function setCookie(res: any, name: string, val: string, opts: any) {
  const pairs = [`${name}=${val}`]
  if (opts.httpOnly) pairs.push('HttpOnly')
  if (opts.path) pairs.push(`Path=${opts.path}`)
  if (opts.maxAge) pairs.push(`Max-Age=${opts.maxAge}`)
  if (opts.secure) pairs.push('Secure')
  res.setHeader('Set-Cookie', pairs.join('; '))
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).end()
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'email and password required' })
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.password) return res.status(401).json({ error: 'invalid credentials' })
  const ok = await bcrypt.compare(password, user.password)
  if (!ok) return res.status(401).json({ error: 'invalid credentials' })
  // issue access token
  const token = signAccessToken({ userId: user.id, role: user.role })
  // create refresh token record
  const refreshToken = randomUUID()
  const expiresAt = new Date(Date.now() + (parseInt(process.env.REFRESH_TOKEN_EXPIRES || '2592000', 10) * 1000))
  await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } })
  // set cookies
  setCookie(res, 'token', token, { httpOnly: true, path: '/', maxAge: parseInt(process.env.ACCESS_TOKEN_EXPIRES || '900', 10) })
  setCookie(res, 'refreshToken', refreshToken, { httpOnly: true, path: '/', maxAge: parseInt(process.env.REFRESH_TOKEN_EXPIRES || '2592000', 10) })
  res.json({ ok: true })
}
