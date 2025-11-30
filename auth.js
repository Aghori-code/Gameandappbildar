import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production'

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ 
      message: 'Access token required है',
      code: 'NO_TOKEN' 
    })
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.error('Token verification error:', err)
      return res.status(403).json({ 
        message: 'Invalid या expired token',
        code: 'INVALID_TOKEN' 
      })
    }
    
    req.user = user
    next()
  })
}

export const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email, 
      name: user.name 
    },
    JWT_SECRET,
    { 
      expiresIn: '7d',
      issuer: 'app-game-platform',
      audience: 'app-game-users'
    }
  )
}

export const generateRefreshToken = (user) => {
  return jwt.sign(
    { 
      id: user.id, 
      type: 'refresh'
    },
    JWT_SECRET,
    { 
      expiresIn: '30d',
      issuer: 'app-game-platform',
      audience: 'app-game-users'
    }
  )
}