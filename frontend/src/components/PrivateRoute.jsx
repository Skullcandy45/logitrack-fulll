// src/components/PrivateRoute.jsx
import { useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router-dom'
import { selectAuth } from '../features/auth/authSlice.js'

export default function PrivateRoute() {
  const { token } = useSelector(selectAuth)
  return token ? <Outlet /> : <Navigate to="/login" replace />
}
