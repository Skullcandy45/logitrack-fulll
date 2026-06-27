// src/app/store.js
import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice.js'
import shipmentsReducer from '../features/shipments/shipmentsSlice.js'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    shipments: shipmentsReducer,
  },
})
