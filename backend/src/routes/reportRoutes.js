// src/routes/reportRoutes.js
import express from 'express'
import { protect } from '../middleware/authMiddleware.js'
import Shipment from '../models/Shipment.js'

const router = express.Router()

router.get('/dashboard-stats', protect, async (req, res) => {
  try {
    const [counts] = await Shipment.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          picked_up: { $sum: { $cond: [{ $eq: ['$status', 'picked_up'] }, 1, 0] } },
          in_transit: { $sum: { $cond: [{ $eq: ['$status', 'in_transit'] }, 1, 0] } },
          out_for_delivery: { $sum: { $cond: [{ $eq: ['$status', 'out_for_delivery'] }, 1, 0] } },
          delivered: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
          returned: { $sum: { $cond: [{ $eq: ['$status', 'returned'] }, 1, 0] } },
        },
      },
    ])

    const s = counts || { total: 0, pending: 0, picked_up: 0, in_transit: 0, out_for_delivery: 0, delivered: 0, failed: 0, returned: 0 }
    const deliveryRate = s.total > 0 ? Math.round((s.delivered / s.total) * 100) + '%' : '0%'

    return res.status(200).json({
      success: true,
      data: {
        total: s.total, pending: s.pending, pickedUp: s.picked_up,
        inTransit: s.in_transit, outForDelivery: s.out_for_delivery,
        delivered: s.delivered, failed: s.failed, returned: s.returned, deliveryRate,
      },
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
})

router.get('/status-breakdown', protect, async (req, res) => {
  try {
    const breakdown = await Shipment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, status: '$_id', count: 1 } },
    ])
    return res.status(200).json({ success: true, data: breakdown })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
})

router.get('/by-date-range', protect, async (req, res) => {
  try {
    const { from, to } = req.query
    if (!from || !to)
      return res.status(400).json({ success: false, message: 'from and to query params are required (YYYY-MM-DD)' })

    const fromDate = new Date(from)
    const toDate = new Date(new Date(to).setHours(23, 59, 59, 999))

    if (isNaN(fromDate) || isNaN(toDate))
      return res.status(400).json({ success: false, message: 'Invalid date format. Use YYYY-MM-DD' })

    const shipments = await Shipment.find({ createdAt: { $gte: fromDate, $lte: toDate } })
      .sort({ createdAt: -1 }).populate('createdBy', 'name email')

    return res.status(200).json({ success: true, data: { count: shipments.length, from, to, shipments } })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
})

export default router
