// src/models/Shipment.js
import mongoose from 'mongoose'

const timelineEntrySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    label: { type: String, required: true },
    timestamp: { type: String, default: () => new Date().toISOString() },
    note: { type: String, default: '' },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
)

const shipmentSchema = new mongoose.Schema(
  {
    trackingNumber: { type: String, required: [true, 'Tracking number is required'], unique: true, trim: true },
    receiverName: { type: String, required: [true, 'Receiver name is required'], trim: true },
    receiverCity: { type: String, required: [true, 'Receiver city is required'], trim: true },
    receiverAddress: { type: String, trim: true, default: '' },
    senderName: { type: String, required: [true, 'Sender name is required'], trim: true },
    senderCity: { type: String, required: [true, 'Sender city is required'], trim: true },
    carrier: {
      type: String,
      enum: ['BlueDart', 'DTDC', 'Delhivery', 'Ekart', 'FedEx', 'Shadowfax'],
      required: [true, 'Carrier is required'],
    },
    weight: { type: String, default: '' },
    priority: { type: String, enum: ['standard', 'express', 'overnight'], default: 'standard' },
    status: {
      type: String,
      enum: ['pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned'],
      default: 'pending',
    },
    estimatedDelivery: { type: String, default: null },
    deliveredAt: { type: String, default: null },
    timeline: [timelineEntrySchema],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
)

const Shipment = mongoose.model('Shipment', shipmentSchema)
export default Shipment
