import { lazy, Suspense } from 'react'
import { useAuth } from './providers/useAuth'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/Layout'
import { PrivateRoute } from './components/PrivateRoute'

const FeedPage = lazy(() => import('./pages/FeedPage').then(module => ({ default: module.FeedPage })))
const LoginPage = lazy(() => import('./pages/LoginPage').then(module => ({ default: module.LoginPage })))
const RegisterPage = lazy(() => import('./pages/RegisterPage').then(module => ({ default: module.RegisterPage })))
const CreateObjectPage = lazy(() => import('./pages/CreateObjectPage').then(module => ({ default: module.CreateObjectPage })))
const ObjectDetailPage = lazy(() => import('./pages/ObjectDetailPage').then(module => ({ default: module.ObjectDetailPage })))
const SearchPage = lazy(() => import('./pages/SearchPage').then(module => ({ default: module.SearchPage })))
const SavedListPage = lazy(() => import('./pages/SavedListPage').then(module => ({ default: module.SavedListPage })))
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(module => ({ default: module.ProfilePage })))
const SwapsPage = lazy(() => import('./pages/SwapsPage').then(module => ({ default: module.SwapsPage })))
const ImpactPage = lazy(() => import('./pages/ImpactPage').then(module => ({ default: module.ImpactPage })))
const CompanyPage = lazy(() => import('./pages/CompanyPage').then(module => ({ default: module.CompanyPage })))
const NotificationsPage = lazy(() => import('./pages/NotificationsPage').then(module => ({ default: module.NotificationsPage })))
const ModerationPage = lazy(() => import('./pages/ModerationPage').then(module => ({ default: module.ModerationPage })))

function PageLoading() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
    </div>
  )
}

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
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />} />

        <Route element={<Layout />}>
          <Route path="/" element={<FeedPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/saved" element={<PrivateRoute><SavedListPage /></PrivateRoute>} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/create" element={<PrivateRoute><CreateObjectPage /></PrivateRoute>} />
          <Route path="/object/:id" element={<ObjectDetailPage />} />
          <Route path="/profile/:username" element={<ProfilePage />} />
          <Route path="/swaps" element={<PrivateRoute><SwapsPage /></PrivateRoute>} />
          <Route path="/impact" element={<ImpactPage />} />
          <Route path="/company" element={<PrivateRoute><CompanyPage /></PrivateRoute>} />
          <Route path="/notifications" element={<PrivateRoute><NotificationsPage /></PrivateRoute>} />
          <Route path="/moderation" element={<PrivateRoute><ModerationPage /></PrivateRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default App