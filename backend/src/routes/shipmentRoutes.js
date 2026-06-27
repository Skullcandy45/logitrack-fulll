// src/routes/shipmentRoutes.js
import express from 'express'
import mongoose from 'mongoose'
import Shipment from '../models/Shipment.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

const STATUS_LABELS = {
  pending: 'Order Placed',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  failed: 'Delivery Failed',
  returned: 'Returned to Sender',
}

const isOwnerOrAdmin = (shipment, user) =>
  shipment.createdBy.toString() === user._id.toString() || user.role === 'admin'

router.route('/')
  .get(protect, async (req, res) => {
    try {
      const { search, status, carrier, dateFrom, dateTo, sortBy = 'createdAt', order = 'desc' } = req.query
      const query = {}

      if (search) {
        query.$or = [
          { trackingNumber: { $regex: search, $options: 'i' } },
          { receiverName: { $regex: search, $options: 'i' } },
        ]
      }
      if (status) query.status = status
      if (carrier) query.carrier = carrier
      if (dateFrom || dateTo) {
        query.createdAt = {}
        if (dateFrom) query.createdAt.$gte = new Date(dateFrom)
        if (dateTo) query.createdAt.$lte = new Date(new Date(dateTo).setHours(23, 59, 59, 999))
      }

      const shipments = await Shipment.find(query)
        .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
        .populate('createdBy', 'name email')

      return res.status(200).json({ success: true, data: shipments })
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message || 'Failed to fetch shipments' })
    }
  })
  .post(protect, async (req, res) => {
    try {
      const { trackingNumber, receiverName, receiverCity, receiverAddress, senderName, senderCity, carrier, weight, priority, estimatedDelivery } = req.body

      if (!trackingNumber || !receiverName || !receiverCity || !senderName || !senderCity || !carrier)
        return res.status(400).json({ success: false, message: 'trackingNumber, receiverName, receiverCity, senderName, senderCity, and carrier are required' })

      const shipment = await Shipment.create({
        trackingNumber, receiverName, receiverCity,
        receiverAddress: receiverAddress || '',
        senderName, senderCity, carrier,
        weight: weight || '',
        priority: priority || 'standard',
        status: 'pending',
        estimatedDelivery: estimatedDelivery || null,
        deliveredAt: null,
        timeline: [{
          status: 'pending',
          label: 'Order Placed',
          timestamp: new Date().toISOString(),
          note: 'Shipment created',
          completed: true,
        }],
        createdBy: req.user._id,
      })

      return res.status(201).json({ success: true, data: shipment })
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message || 'Failed to create shipment' })
    }
  })

router.route('/:id')
  .get(protect, async (req, res) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id))
        return res.status(400).json({ success: false, message: 'Invalid shipment ID' })

      const shipment = await Shipment.findById(req.params.id).populate('createdBy', 'name email')
      if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' })

      return res.status(200).json({ success: true, data: shipment })
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message })
    }
  })
  .put(protect, async (req, res) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id))
        return res.status(400).json({ success: false, message: 'Invalid shipment ID' })

      const shipment = await Shipment.findById(req.params.id)
      if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' })
      if (!isOwnerOrAdmin(shipment, req.user))
        return res.status(403).json({ success: false, message: 'Not authorised to update this shipment' })

      const allowed = ['receiverName', 'receiverCity', 'receiverAddress', 'senderName', 'senderCity', 'carrier', 'weight', 'priority', 'estimatedDelivery']
      allowed.forEach((key) => { if (req.body[key] !== undefined) shipment[key] = req.body[key] })

      const updated = await shipment.save()
      return res.status(200).json({ success: true, data: updated })
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message })
    }
  })
  .delete(protect, async (req, res) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id))
        return res.status(400).json({ success: false, message: 'Invalid shipment ID' })

      const shipment = await Shipment.findById(req.params.id)
      if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' })
      if (!isOwnerOrAdmin(shipment, req.user))
        return res.status(403).json({ success: false, message: 'Not authorised to delete this shipment' })

      await shipment.deleteOne()
      return res.status(200).json({ success: true, data: { id: req.params.id } })
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message })
    }
  })

router.patch('/:id/status', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid shipment ID' })

    const { newStatus, note } = req.body
    const validStatuses = ['pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned']
    if (!newStatus || !validStatuses.includes(newStatus))
      return res.status(400).json({ success: false, message: `newStatus must be one of: ${validStatuses.join(', ')}` })

    const shipment = await Shipment.findById(req.params.id)
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' })
    if (!isOwnerOrAdmin(shipment, req.user))
      return res.status(403).json({ success: false, message: 'Not authorised to update this shipment' })

    shipment.status = newStatus
    if (newStatus === 'delivered') shipment.deliveredAt = new Date().toISOString().split('T')[0]

    const existingEntry = shipment.timeline.find((t) => t.status === newStatus)
    if (existingEntry) {
      existingEntry.completed = true
      existingEntry.timestamp = new Date().toISOString()
      if (note) existingEntry.note = note
    } else {
      shipment.timeline.push({
        status: newStatus,
        label: STATUS_LABELS[newStatus] || newStatus,
        timestamp: new Date().toISOString(),
        note: note || '',
        completed: true,
      })
    }

    await shipment.save()
    return res.status(200).json({ success: true, data: shipment })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
})

export default router
