import jwt from 'jsonwebtoken'

export function createToken(userId) {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET is not set. Add it to backend/.env.')
  return jwt.sign({sub: userId}, secret, {expiresIn: process.env.JWT_EXPIRES_IN || '7d'})
}
