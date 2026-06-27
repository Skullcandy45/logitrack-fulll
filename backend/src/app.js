// src/app.js
import express from 'express'
import cors from 'cors'
import authRoutes from './routes/authRoutes.js'
import shipmentRoutes from './routes/shipmentRoutes.js'
import reportRoutes from './routes/reportRoutes.js'
import seedRoutes from './routes/seedRoutes.js'
import { notFound, errorHandler } from './middleware/errorMiddleware.js'

const app = express()

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }))
app.use(express.json())

app.get('/api/health', (req, res) =>
  res.status(200).json({ success: true, message: 'LogiTrack API is running' })
)

app.use('/api/auth', authRoutes)
app.use('/api/shipments', shipmentRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/seed', seedRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
