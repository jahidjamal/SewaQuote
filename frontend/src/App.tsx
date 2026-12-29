import { Navigate, Route, Routes } from 'react-router-dom'
import GuestRoute from './components/GuestRoute'
import RoleRoute from './components/RoleRoute'
import AdminHome from './pages/admin/Home'
import CompleteProfile from './pages/auth/CompleteProfile'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import CustomerHome from './pages/customer/Home'
import NewRequest from './pages/customer/NewRequest'
import ManagementHome from './pages/management/Home'
import ProviderHome from './pages/provider/Home'

export default function App() {
  return (
    <Routes>
      {/* People who are not signed in */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/complete-profile" element={<CompleteProfile />} />
      </Route>

      {/* Each role has its own pages */}
      <Route element={<RoleRoute role="customer" />}>
        <Route path="/customer" element={<CustomerHome />} />
        <Route path="/customer/new-request" element={<NewRequest />} />
      </Route>
      <Route element={<RoleRoute role="provider" />}>
        <Route path="/provider" element={<ProviderHome />} />
      </Route>
      <Route element={<RoleRoute role="admin" />}>
        <Route path="/admin" element={<AdminHome />} />
      </Route>
      <Route element={<RoleRoute role="management" />}>
        <Route path="/management" element={<ManagementHome />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
