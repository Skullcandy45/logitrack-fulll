// src/pages/AddShipmentPage.jsx
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { createShipment } from '../features/shipments/shipmentsSlice.js'
import ShipmentForm from '../components/ShipmentForm.jsx'

export default function AddShipmentPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (data) => {
    setLoading(true)
    setError('')
    const result = await dispatch(createShipment(data))
    setLoading(false)
    if (createShipment.fulfilled.match(result)) {
      navigate('/shipments')
    } else {
      setError(result.payload || 'Failed to create shipment')
    }
  }

  return (
    <div className="w-full max-w-[1400px] mx-auto px-10 py-8">
      <button onClick={() => navigate('/shipments')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 mb-6 font-medium transition-colors">
        <ArrowLeft size={16} /> Back to Shipments
      </button>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Add New Shipment</h1>
        <p className="text-slate-500 mt-1">Fill in the details to create a new shipment</p>
      </div>
      <div className="max-w-3xl">
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-6 font-medium">{error}</div>}
        <div className="bg-white rounded-2xl border border-slate-100 p-8" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <ShipmentForm onSubmit={handleSubmit} loading={loading} />
        </div>
      </div>
    </div>
  )
}
