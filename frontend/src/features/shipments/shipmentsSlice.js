// src/features/shipments/shipmentsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '../../utils/api.js'

// ─── Thunks ──────────────────────────────────────────────────────────────────

export const fetchShipments = createAsyncThunk('shipments/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => { if (v) query.append(k, v) })
    const res = await api.get(`/shipments?${query.toString()}`)
    return res.data
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

export const fetchShipmentById = createAsyncThunk('shipments/fetchById', async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`/shipments/${id}`)
    return res.data
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

export const createShipment = createAsyncThunk('shipments/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/shipments', data)
    return res.data
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

export const updateShipment = createAsyncThunk('shipments/update', async ({ id, changes }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/shipments/${id}`, changes)
    return res.data
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

export const deleteShipment = createAsyncThunk('shipments/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/shipments/${id}`)
    return id
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

export const updateShipmentStatus = createAsyncThunk('shipments/updateStatus', async ({ id, newStatus, note }, { rejectWithValue }) => {
  try {
    const res = await api.patch(`/shipments/${id}/status`, { newStatus, note })
    return res.data
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

export const fetchDashboardStats = createAsyncThunk('shipments/dashboardStats', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/reports/dashboard-stats')
    return res.data
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

// ─── Slice ────────────────────────────────────────────────────────────────────

const shipmentsSlice = createSlice({
  name: 'shipments',
  initialState: {
    shipments: [],
    currentShipment: null,
    dashboardStats: null,
    filters: { search: '', status: '', carrier: '', dateFrom: '', dateTo: '' },
    sort: { field: 'createdAt', direction: 'desc' },
    currentPage: 1,
    itemsPerPage: 8,
    loading: false,
    detailLoading: false,
    error: null,
  },
  reducers: {
    setFilter(state, action) {
      const { key, value } = action.payload
      state.filters[key] = value
      state.currentPage = 1
    },
    clearFilters(state) {
      state.filters = { search: '', status: '', carrier: '', dateFrom: '', dateTo: '' }
      state.currentPage = 1
    },
    setSort(state, action) {
      state.sort = action.payload
    },
    setPage(state, action) {
      state.currentPage = action.payload
    },
    clearCurrentShipment(state) {
      state.currentShipment = null
    },
    clearError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchAll
      .addCase(fetchShipments.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchShipments.fulfilled, (state, action) => { state.loading = false; state.shipments = action.payload })
      .addCase(fetchShipments.rejected, (state, action) => { state.loading = false; state.error = action.payload })
      // fetchById
      .addCase(fetchShipmentById.pending, (state) => { state.detailLoading = true; state.error = null })
      .addCase(fetchShipmentById.fulfilled, (state, action) => { state.detailLoading = false; state.currentShipment = action.payload })
      .addCase(fetchShipmentById.rejected, (state, action) => { state.detailLoading = false; state.error = action.payload })
      // create
      .addCase(createShipment.fulfilled, (state, action) => { state.shipments.unshift(action.payload) })
      // update
      .addCase(updateShipment.fulfilled, (state, action) => {
        const idx = state.shipments.findIndex((s) => s._id === action.payload._id)
        if (idx !== -1) state.shipments[idx] = action.payload
        if (state.currentShipment?._id === action.payload._id) state.currentShipment = action.payload
      })
      // delete
      .addCase(deleteShipment.fulfilled, (state, action) => {
        state.shipments = state.shipments.filter((s) => s._id !== action.payload)
      })
      // updateStatus
      .addCase(updateShipmentStatus.fulfilled, (state, action) => {
        const idx = state.shipments.findIndex((s) => s._id === action.payload._id)
        if (idx !== -1) state.shipments[idx] = action.payload
        if (state.currentShipment?._id === action.payload._id) state.currentShipment = action.payload
      })
      // dashboardStats
      .addCase(fetchDashboardStats.fulfilled, (state, action) => { state.dashboardStats = action.payload })
  },
})

export const { setFilter, clearFilters, setSort, setPage, clearCurrentShipment, clearError } = shipmentsSlice.actions

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectAllShipments = (state) => state.shipments.shipments
export const selectCurrentShipment = (state) => state.shipments.currentShipment
export const selectDashboardStats = (state) => state.shipments.dashboardStats
export const selectFilters = (state) => state.shipments.filters
export const selectSort = (state) => state.shipments.sort
export const selectCurrentPage = (state) => state.shipments.currentPage
export const selectItemsPerPage = (state) => state.shipments.itemsPerPage
export const selectLoading = (state) => state.shipments.loading
export const selectDetailLoading = (state) => state.shipments.detailLoading
export const selectError = (state) => state.shipments.error

export const selectFilteredShipments = (state) => {
  const { shipments, filters, sort } = state.shipments
  const { search, status, carrier, dateFrom, dateTo } = filters
  let result = [...shipments]

  if (search) {
    const q = search.toLowerCase()
    result = result.filter((s) =>
      s.trackingNumber?.toLowerCase().includes(q) || s.receiverName?.toLowerCase().includes(q)
    )
  }
  if (status) result = result.filter((s) => s.status === status)
  if (carrier) result = result.filter((s) => s.carrier === carrier)
  if (dateFrom) result = result.filter((s) => (s.createdAt || '').slice(0, 10) >= dateFrom)
  if (dateTo) result = result.filter((s) => (s.createdAt || '').slice(0, 10) <= dateTo)

  result.sort((a, b) => {
    const av = a[sort.field] || ''
    const bv = b[sort.field] || ''
    if (av < bv) return sort.direction === 'asc' ? -1 : 1
    if (av > bv) return sort.direction === 'asc' ? 1 : -1
    return 0
  })
  return result
}

export const selectPaginatedShipments = (state) => {
  const filtered = selectFilteredShipments(state)
  const { currentPage, itemsPerPage } = state.shipments
  const start = (currentPage - 1) * itemsPerPage
  return filtered.slice(start, start + itemsPerPage)
}

export const selectTotalPages = (state) => {
  const filtered = selectFilteredShipments(state)
  return Math.ceil(filtered.length / state.shipments.itemsPerPage) || 1
}

export default shipmentsSlice.reducer
