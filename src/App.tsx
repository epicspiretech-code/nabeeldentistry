import { lazy, Suspense } from 'react'
import { Route, Routes, Navigate } from 'react-router-dom'
import GlobalToast from './components/ui/GlobalToast'
import ErrorBoundary from './components/ErrorBoundary'

// Eagerly load critical pages (Login page) - no loading flash
import Dental_Login from './pages/dental_Login'

// Lazy load all other pages for faster startup
const Dental_Layout = lazy(() => import('./pages/dental_Layout'))
const Dental_UserManagement = lazy(() => import('./pages/dental_UserManagement'))
const Dental_AuditLogs = lazy(() => import('./pages/dental_AuditLogs'))
const Dental_Settings = lazy(() => import('./pages/dental_Settings'))
const Dental_Backup = lazy(() => import('./pages/dental_Backup'))
const Dental_SidebarPermissions = lazy(() => import('./pages/dental_SidebarPermissions'))

// Dental module pages
const Dental_Dashboard = lazy(() => import('./pages/dental_Dashboard'))
const Dental_TokenGenerator = lazy(() => import('./pages/dental_TokenGenerator'))
const Dental_TokenHistory = lazy(() => import('./pages/dental_TokenHistory'))
const Dental_Appointments = lazy(() => import('./pages/dental_Appointments'))
const Dental_PatientList = lazy(() => import('./pages/dental_PatientList'))
const Dental_PatientProfile = lazy(() => import('./pages/dental_PatientProfile'))
const Dental_Doctors = lazy(() => import('./pages/dental_Doctors'))
const Dental_Departments = lazy(() => import('./pages/dental_Departments'))
const Dental_Expenses = lazy(() => import('./pages/dental_Expenses'))

// Gynecology module pages
const Gyne_Dashboard = lazy(() => import('./pages/gyne_Dashboard'))
const Gyne_TokenGenerator = lazy(() => import('./pages/gyne_TokenGenerator'))
const Gyne_TokenHistory = lazy(() => import('./pages/gyne_TokenHistory'))
const Gyne_Appointments = lazy(() => import('./pages/gyne_Appointments'))
const Gyne_PatientList = lazy(() => import('./pages/gyne_PatientList'))
const Gyne_PatientProfile = lazy(() => import('./pages/gyne_PatientProfile'))
const Gyne_Doctors = lazy(() => import('./pages/gyne_Doctors'))
const Gyne_Departments = lazy(() => import('./pages/gyne_Departments'))
const Gyne_Expenses = lazy(() => import('./pages/gyne_Expenses'))

// Loading fallback component
const LoadingFallback = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0f172a' }}>
    <div style={{ color: '#94a3b8', fontSize: '18px' }}>Loading...</div>
  </div>
)

export default function App() {
  return (
    <ErrorBoundary>
    <Suspense fallback={<LoadingFallback />}>
      <GlobalToast />
      <Routes>
        <Route path="/" element={<Navigate to="/hospital/login" replace />} />
        <Route path="/hospital/login" element={<Dental_Login />} />
        <Route path="/hospital" element={<Dental_Layout />}>
          <Route index element={<Dental_Dashboard />} />
          
          {/* Dental Module */}
          <Route path="dental" element={<Dental_Dashboard />} />
          <Route path="dental/tokens" element={<Dental_TokenGenerator />} />
          <Route path="dental/token-history" element={<Dental_TokenHistory />} />
          <Route path="dental/appointments" element={<Dental_Appointments />} />
          <Route path="dental/patients" element={<Dental_PatientList />} />
          <Route path="dental/patients/:id" element={<Dental_PatientProfile />} />
          <Route path="dental/doctors" element={<Dental_Doctors />} />
          <Route path="dental/departments" element={<Dental_Departments />} />
          <Route path="dental/expenses" element={<Dental_Expenses />} />

          {/* Gynecology Module */}
          <Route path="gynecology" element={<Gyne_Dashboard />} />
          <Route path="gynecology/tokens" element={<Gyne_TokenGenerator />} />
          <Route path="gynecology/token-history" element={<Gyne_TokenHistory />} />
          <Route path="gynecology/appointments" element={<Gyne_Appointments />} />
          <Route path="gynecology/patients" element={<Gyne_PatientList />} />
          <Route path="gynecology/patients/:id" element={<Gyne_PatientProfile />} />
          <Route path="gynecology/doctors" element={<Gyne_Doctors />} />
          <Route path="gynecology/departments" element={<Gyne_Departments />} />
          <Route path="gynecology/expenses" element={<Gyne_Expenses />} />

          {/* Admin */}
          <Route path="user-management" element={<Dental_UserManagement />} />
          <Route path="sidebar-permissions" element={<Dental_SidebarPermissions />} />
          <Route path="audit" element={<Dental_AuditLogs />} />
          <Route path="settings" element={<Dental_Settings />} />
          <Route path="backup" element={<Dental_Backup />} />
        </Route>
      </Routes>
    </Suspense>
    </ErrorBoundary>
  )
}
