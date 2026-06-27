// src/utils/helpers.js
export const formatDate = (d) => {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const formatDateTime = (d) => {
  if (!d) return '—'
  return new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export const getStatusLabel = (status) => ({
  pending: 'Pending', picked_up: 'Picked Up', in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery', delivered: 'Delivered',
  failed: 'Failed', returned: 'Returned',
}[status] || status)

export const getCarrierPrefix = (carrier) => ({
  BlueDart: 'BD', DTDC: 'DT', Delhivery: 'DL', Ekart: 'EK', FedEx: 'FX', Shadowfax: 'SF',
}[carrier] || 'XX')

export const getTodayString = () => new Date().toISOString().split('T')[0]

export const getNextStatuses = (current) => ({
  pending: ['picked_up'],
  picked_up: ['in_transit'],
  in_transit: ['out_for_delivery'],
  out_for_delivery: ['delivered', 'failed'],
  delivered: ['returned'],
  failed: ['returned'],
  returned: [],
}[current] || [])
