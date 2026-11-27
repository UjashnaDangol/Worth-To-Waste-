import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import api from './routes/api.js'
import {errorHandler} from './utils/errors.js'
import {notFound} from './middleware/errors.js'

const app = express()
app.disable('x-powered-by')
app.use(helmet())
app.use(cors({
  origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',').map(x => x.trim()) : 'http://localhost:5173',
  credentials: true
}))
app.use(express.json({limit: '1mb'}))
app.get('/health', (req, res) => res.json({status: 'ok'}))
app.use('/api/auth', rateLimit({windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false}))
app.use('/api', api)
app.use(notFound)
app.use(errorHandler)

export default app
