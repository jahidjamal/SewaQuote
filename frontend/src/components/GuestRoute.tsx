import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

// Login and register are only for people who are not signed in.
// After login, this sends each user to the home page of their role.
export default function GuestRoute() {
  const { user } = useAuth()
  return user ? <Navigate to={`/${user.role}`} replace /> : <Outlet />
}
