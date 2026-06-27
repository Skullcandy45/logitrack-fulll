// src/components/ShipmentForm.jsx
import { useState } from 'react'
import { getCarrierPrefix, getTodayString } from '../utils/helpers.js'

const CARRIERS = ['BlueDart', 'DTDC', 'Delhivery', 'Ekart', 'FedEx', 'Shadowfax']
const PRIORITIES = ['standard', 'express', 'overnight']
const empty = { receiverName: '', receiverCity: '', receiverAddress: '', senderName: '', senderCity: '', carrier: 'BlueDart', weight: '', priority: 'standard', estimatedDelivery: '' }

export default function ShipmentForm({ onSubmit, initialData = null, submitLabel = 'Create Shipment', loading = false }) {
  const [form, setForm] = useState(() => initialData ? {
    receiverName: initialData.receiverName || '', receiverCity: initialData.receiverCity || '',
    receiverAddress: initialData.receiverAddress || '', senderName: initialData.senderName || '',
    senderCity: initialData.senderCity || '', carrier: initialData.carrier || 'BlueDart',
    weight: initialData.weight || '', priority: initialData.priority || 'standard',
    estimatedDelivery: initialData.estimatedDelivery || '',
  } : empty)
  const [errors, setErrors] = useState({})

  const isEdit = !!initialData

  const validate = () => {
    const e = {}
    if (!form.receiverName.trim()) e.receiverName = 'Required'
    if (!form.receiverCity.trim()) e.receiverCity = 'Required'
    if (!form.receiverAddress.trim()) e.receiverAddress = 'Required'
    if (!form.senderName.trim()) e.senderName = 'Required'
    if (!form.senderCity.trim()) e.senderCity = 'Required'
    if (!form.estimatedDelivery) e.estimatedDelivery = 'Required'
    return e
  }

  const set = (key, value) => { setForm((p) => ({ ...p, [key]: value })); if (errors[key]) setErrors((p) => ({ ...p, [key]: '' })) }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    if (isEdit) { onSubmit({ ...form }); return }
    onSubmit({ ...form, trackingNumber: getCarrierPrefix(form.carrier) + Date.now(), status: 'pending', deliveredAt: null,
      timeline: [{ status: 'pending', label: 'Order Placed', timestamp: new Date().toISOString(), note: 'Shipment created', completed: true }] })
  }

  const ic = (f) => `border ${errors[f] ? 'border-red-400 focus:ring-red-400' : 'border-slate-200 focus:ring-blue-500 focus:border-blue-500'} rounded-xl px-4 py-3 text-sm w-full focus:outline-none focus:ring-2 bg-white text-slate-800 placeholder-slate-400`

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Receiver Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[['receiverName','Receiver Name','e.g. Rahul Sharma'],['receiverCity','Receiver City','e.g. Mumbai']].map(([key, label, ph]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{label} <span className="text-red-500">*</span></label>
              <input type="text" value={form[key]} onChange={(e) => set(key, e.target.value)} placeholder={ph} className={ic(key)} />
              {errors[key] && <p className="text-xs text-red-500 mt-1">{errors[key]}</p>}
            </div>
          ))}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Receiver Address <span className="text-red-500">*</span></label>
            <textarea rows={2} value={form.receiverAddress} onChange={(e) => set('receiverAddress', e.target.value)} placeholder="Full address with PIN code" className={ic('receiverAddress') + ' resize-none'} />
            {errors.receiverAddress && <p className="text-xs text-red-500 mt-1">{errors.receiverAddress}</p>}
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Sender Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[['senderName','Sender Name','e.g. TechMart Pvt Ltd'],['senderCity','Sender City','e.g. Delhi']].map(([key, label, ph]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{label} <span className="text-red-500">*</span></label>
              <input type="text" value={form[key]} onChange={(e) => set(key, e.target.value)} placeholder={ph} className={ic(key)} />
              {errors[key] && <p className="text-xs text-red-500 mt-1">{errors[key]}</p>}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Shipment Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Carrier</label>
            <select value={form.carrier} onChange={(e) => set('carrier', e.target.value)} className={ic('carrier')}>
              {CARRIERS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Weight</label>
            <input type="text" value={form.weight} onChange={(e) => set('weight', e.target.value)} placeholder="e.g. 2.5 kg" className={ic('weight')} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Est. Delivery <span className="text-red-500">*</span></label>
            <input type="date" value={form.estimatedDelivery} onChange={(e) => set('estimatedDelivery', e.target.value)} min={isEdit ? undefined : getTodayString()} className={ic('estimatedDelivery')} />
            {errors.estimatedDelivery && <p className="text-xs text-red-500 mt-1">{errors.estimatedDelivery}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Priority</label>
            <div className="flex gap-2">
              {PRIORITIES.map((p) => (
                <button key={p} type="button" onClick={() => set('priority', p)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize border transition-colors ${form.priority === p ? (p === 'overnight' ? 'bg-red-50 border-red-400 text-red-600' : p === 'express' ? 'bg-amber-50 border-amber-400 text-amber-600' : 'bg-blue-50 border-blue-400 text-blue-600') : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isEdit && <p className="text-xs text-slate-400 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3">Status and timeline are updated from the shipment detail page.</p>}

      <button type="submit" disabled={loading} className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl font-semibold text-sm transition-colors" style={{ boxShadow: '0 4px 14px rgba(37,99,235,0.3)' }}>
        {loading ? 'Saving...' : submitLabel}
      </button>
    </form>
  )
}
