// src/pages/DashboardPage.jsx
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { Package, PackageCheck, Truck, Clock, PackageX, ArrowRight, TrendingUp } from 'lucide-react'
import { fetchShipments, fetchDashboardStats, selectAllShipments, selectDashboardStats, selectLoading } from '../features/shipments/shipmentsSlice.js'
import StatCard from '../components/StatCard.jsx'
import ShipmentRow from '../components/ShipmentRow.jsx'

const STATUS_CONFIG = [
  { key: 'delivered', label: 'Delivered', color: '#10B981' },
  { key: 'in_transit', label: 'In Transit', color: '#F59E0B' },
  { key: 'out_for_delivery', label: 'Out for Delivery', color: '#F97316' },
  { key: 'pending', label: 'Pending', color: '#94A3B8' },
  { key: 'failed', label: 'Failed', color: '#EF4444' },
  { key: 'returned', label: 'Returned', color: '#A855F7' },
]

export default function DashboardPage() {
  const dispatch = useDispatch()
  const stats = useSelector(selectDashboardStats)
  const shipments = useSelector(selectAllShipments)
  const loading = useSelector(selectLoading)

  useEffect(() => {
    dispatch(fetchShipments())
    dispatch(fetchDashboardStats())
  }, [dispatch])

  const recent = shipments.slice(0, 5)
  const rateNum = parseInt(stats?.deliveryRate || '0')

  const carrierCounts = shipments.reduce((acc, s) => { acc[s.carrier] = (acc[s.carrier] || 0) + 1; return acc }, {})
  const carrierEntries = Object.entries(carrierCounts).sort((a, b) => b[1] - a[1])
  const maxCarrier = carrierEntries[0]?.[1] || 1

  const statusCounts = shipments.reduce((acc, s) => { acc[s.status] = (acc[s.status] || 0) + 1; return acc }, {})
  const total = stats?.total || 0

  return (
    <div className="w-full max-w-[1400px] mx-auto px-10 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Overview of your shipment operations</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-5 mb-8">
        <StatCard title="Total Shipments" value={stats?.total ?? '—'} icon={Package} color="blue" />
        <StatCard title="Delivered" value={stats?.delivered ?? '—'} icon={PackageCheck} color="green" />
        <StatCard title="In Transit" value={stats?.inTransit ?? '—'} icon={Truck} color="amber" />
        <StatCard title="Pending" value={stats?.pending ?? '—'} icon={Clock} color="slate" />
        <StatCard title="Failed" value={stats?.failed ?? '—'} icon={PackageX} color="red" />
      </div>

      {/* Rate + Breakdown + Carriers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Delivery Rate */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp size={16} className="text-green-500" />
            <h2 className="text-base font-bold text-slate-800">Delivery Rate</h2>
          </div>
          <div className="flex flex-col items-center justify-center flex-1">
            <div className="w-36 h-36 rounded-full relative flex items-center justify-center" style={{ background: `conic-gradient(#10B981 ${rateNum * 3.6}deg, #F1F5F9 0deg)` }}>
              <div className="w-24 h-24 absolute bg-white rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-slate-800">{stats?.deliveryRate || '0%'}</span>
              </div>
            </div>
            <p className="text-sm text-slate-500 mt-4">Delivery Success Rate</p>
            <p className="text-xs text-slate-400 mt-1">{stats?.delivered || 0} of {total} shipments</p>
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <h2 className="text-base font-bold text-slate-800 mb-5">Status Breakdown</h2>
          <div className="space-y-3">
            {STATUS_CONFIG.map(({ key, label, color }) => {
              const count = statusCounts[key] || 0
              const pct = total > 0 ? Math.round((count / total) * 100) : 0
              return (
                <div key={key}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-slate-600 font-medium">{label}</span>
                    <span className="text-sm font-bold text-slate-800">{count}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Carrier Performance */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <h2 className="text-base font-bold text-slate-800 mb-5">Carrier Performance</h2>
          <div className="space-y-3">
            {carrierEntries.map(([carrier, count]) => (
              <div key={carrier}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-slate-600 font-medium">{carrier}</span>
                  <span className="text-sm font-bold text-slate-800">{count}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="h-2 rounded-full bg-blue-400" style={{ width: `${(count / maxCarrier) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Shipments */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-800">Recent Shipments</h2>
          <Link to="/shipments" className="flex items-center gap-1 text-sm text-blue-600 font-semibold hover:text-blue-700">View All <ArrowRight size={14} /></Link>
        </div>
        {loading ? (
          <div className="text-center py-12 text-slate-400 text-sm">Loading shipments...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b-2 border-slate-200">
                  {['Tracking No', 'Receiver', 'Carrier', 'Status', 'Priority', 'Est. Delivery', 'Created', 'Actions'].map((h) => (
                    <th key={h} className="text-left px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map((s) => <ShipmentRow key={s._id} shipment={s} />)}
              </tbody>
            </table>
            {recent.length === 0 && (
              <div className="text-center py-12 text-slate-400 text-sm">No shipments yet. <Link to="/add" className="text-blue-600 font-semibold">Add one</Link> or seed the database.</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
