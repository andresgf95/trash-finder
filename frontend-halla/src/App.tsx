import { useAuth } from './providers/AuthProvider'
import { Routes, Route, Navigate } from 'react-router-dom'
import { FeedPage } from './pages/FeedPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { CreateObjectPage } from './pages/CreateObjectPage'
import { ObjectDetailPage } from './pages/ObjectDetailPage'
import { SearchPage } from './pages/SearchPage'
import { SavedListPage } from './pages/SavedListPage'
import { ProfilePage } from './pages/ProfilePage'
import { Layout } from './components/Layout'
import { PrivateRoute } from './components/PrivateRoute'
import { SwapsPage } from './pages/SwapsPage'
import { ImpactPage } from './pages/ImpactPage'
import { CompanyPage } from './pages/CompanyPage'
import { NotificationsPage } from './pages/NotificationsPage'

function App() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent"></div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />} />
      
      <Route element={<Layout />}>
        <Route path="/" element={<FeedPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/saved" element={<SavedListPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/create" element={<PrivateRoute><CreateObjectPage /></PrivateRoute>} />
        <Route path="/object/:id" element={<ObjectDetailPage />} />
        <Route path="/profile/:username" element={<ProfilePage />} />
        <Route path="/swaps" element={<PrivateRoute><SwapsPage /></PrivateRoute>} />
        <Route path="/impact" element={<ImpactPage />} />
        <Route path="/company" element={<PrivateRoute><CompanyPage /></PrivateRoute>} />
        <Route path="/notifications" element={<PrivateRoute><NotificationsPage /></PrivateRoute>} />
      </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App