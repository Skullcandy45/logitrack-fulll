// src/routes/authRoutes.js
import express from 'express'
import { protect } from '../middleware/authMiddleware.js'
import User from '../models/User.js'
import generateToken from '../utils/generateToken.js'

const router = express.Router()

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body
    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'Name, email and password are required' })

    const exists = await User.findOne({ email: email.toLowerCase() })
    if (exists)
      return res.status(409).json({ success: false, message: 'An account with this email already exists' })

    const user = await User.create({ name, email, password, role: role || 'staff' })
    const token = generateToken(user._id)

    return res.status(201).json({
      success: true,
      data: { user: { id: user._id, name: user.name, email: user.email, role: user.role }, token },
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Registration failed' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required' })

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' })

    const token = generateToken(user._id)

    return res.status(200).json({
      success: true,
      data: { user: { id: user._id, name: user.name, email: user.email, role: user.role }, token },
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Login failed' })
  }
})

router.get('/me', protect, async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role },
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
})

export default router
