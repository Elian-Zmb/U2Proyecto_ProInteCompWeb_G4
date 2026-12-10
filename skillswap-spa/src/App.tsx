import { AlertTriangle, RotateCcw, X } from 'lucide-react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { BrandLogo } from './components/layout/BrandLogo'
import { Footer } from './components/layout/Footer'
import { Navbar } from './components/layout/Navbar'
import { Toast } from './components/layout/Toast'
import { Button } from './components/ui/Button'
import { SkillSwapProvider } from './context/SkillSwapContext'
import { useSkillSwap } from './context/useSkillSwap'
import { AdminPage } from './pages/AdminPage'
import { ExplorePage } from './pages/ExplorePage'
import { LoginPage } from './pages/LoginPage'
import { MySkillsPage } from './pages/MySkillsPage'
import { ProposalsPage } from './pages/ProposalsPage'
import { ProfilePage } from './pages/ProfilePage'
import { SessionsPage } from './pages/SessionsPage'
import './App.css'

function ErrorBanner() {
  const { error, clearError, reloadData } = useSkillSwap()

  if (!error) return null

  return (
    <div className="app-error" role="alert">
      <AlertTriangle size={18} aria-hidden="true" />
      <p>{error}</p>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => void reloadData()}
      >
        <RotateCcw size={15} aria-hidden="true" /> Reintentar
      </Button>
      <button
        type="button"
        className="app-error__close"
        onClick={clearError}
        aria-label="Cerrar mensaje de error"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}

function PublicHeader() {
  return (
    <header className="site-header">
      <div className="nav-inner">
        <span className="brand">
          <BrandLogo />
        </span>
      </div>
    </header>
  )
}

function AppContent() {
  const { isAuthenticated, isAdmin, student } = useSkillSwap()

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenido-principal">
        Saltar al contenido principal
      </a>
      {isAuthenticated ? <Navbar /> : <PublicHeader />}
      <ErrorBanner />
      <main id="contenido-principal">
        {isAuthenticated ? (
          <Routes>
            <Route path="/" element={<Navigate to="/explorar" replace />} />
            <Route
              path="/login"
              element={<Navigate to="/explorar" replace />}
            />
            <Route path="/explorar" element={<ExplorePage />} />
            <Route path="/mis-habilidades" element={<MySkillsPage />} />
            <Route path="/propuestas" element={<ProposalsPage />} />
            <Route path="/sesiones" element={<SessionsPage />} />
            <Route
              path="/admin"
              element={
                isAdmin ? <AdminPage /> : <Navigate to="/explorar" replace />
              }
            />
            <Route
              path="/perfil"
              element={<ProfilePage key={student.id} />}
            />
            <Route path="*" element={<Navigate to="/explorar" replace />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        )}
      </main>
      <Footer />
      <Toast />
    </div>
  )
}

function App() {
  return (
    <SkillSwapProvider>
      <AppContent />
    </SkillSwapProvider>
  )
}

export default App
