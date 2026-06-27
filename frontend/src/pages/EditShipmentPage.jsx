// src/pages/EditShipmentPage.jsx
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { ArrowLeft, Package } from 'lucide-react'
import {
  fetchShipmentById, updateShipment,
  selectCurrentShipment, selectDetailLoading, clearCurrentShipment,
} from '../features/shipments/shipmentsSlice.js'
import ShipmentForm from '../components/ShipmentForm.jsx'
import StatusBadge from '../components/StatusBadge.jsx'

export default function EditShipmentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const shipment = useSelector(selectCurrentShipment)
  const loading = useSelector(selectDetailLoading)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    dispatch(fetchShipmentById(id))
    return () => dispatch(clearCurrentShipment())
  }, [id, dispatch])

  if (loading) return <div className="w-full max-w-[1400px] mx-auto px-10 py-16 text-center text-slate-400">Loading...</div>

  if (!shipment) return (
    <div className="w-full max-w-[1400px] mx-auto px-10 py-8">
      <button onClick={() => navigate('/shipments')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 mb-8 font-medium"><ArrowLeft size={16} /> Back</button>
      <div className="flex flex-col items-center justify-center py-32 text-slate-400"><Package size={56} strokeWidth={1.2} /><p className="mt-4 text-lg font-semibold text-slate-600">Shipment not found</p></div>
    </div>
  )

  const handleSubmit = async (changes) => {
    setSaving(true); setError('')
    const result = await dispatch(updateShipment({ id: shipment._id, changes }))
    setSaving(false)
    if (updateShipment.fulfilled.match(result)) {
      navigate(`/shipments/${shipment._id}`)
    } else {
      setError(result.payload || 'Failed to save changes')
    }
  }

  return (
    <div className="w-full max-w-[1400px] mx-auto px-10 py-8">
      <button onClick={() => navigate(`/shipments/${id}`)} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 mb-6 font-medium transition-colors">
        <ArrowLeft size={16} /> Back to Shipment
      </button>
      <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Edit Shipment</h1>
          <p className="text-slate-500 mt-1 font-mono text-sm">{shipment.trackingNumber}</p>
        </div>
        <StatusBadge status={shipment.status} />
      </div>
      <div className="max-w-3xl">
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-6 font-medium">{error}</div>}
        <div className="bg-white rounded-2xl border border-slate-100 p-8" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <ShipmentForm initialData={shipment} submitLabel="Save Changes" onSubmit={handleSubmit} loading={saving} />
        </div>
      </div>
    </div>
  )
}
