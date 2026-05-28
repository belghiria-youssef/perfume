import { AdminDashboardStep } from './components/AdminDashboardStep'
import { useNavigate } from 'react-router-dom'

export default function AdminPage() {
  const navigate = useNavigate()

  return (
    <div className="h-screen w-screen bg-white text-gray-900 font-inter overflow-hidden" data-theme="light">
      <AdminDashboardStep onBack={() => navigate('/')} />
    </div>
  )
}
