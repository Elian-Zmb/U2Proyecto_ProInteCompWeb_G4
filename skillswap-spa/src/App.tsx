import { Navigate, Route, Routes } from 'react-router-dom'
import { Footer } from './components/layout/Footer'
import { Navbar } from './components/layout/Navbar'
import { Toast } from './components/layout/Toast'
import { SkillSwapProvider } from './context/SkillSwapContext'
import { ExplorePage } from './pages/ExplorePage'
import { MySkillsPage } from './pages/MySkillsPage'
import { ProposalsPage } from './pages/ProposalsPage'
import { ProfilePage } from './pages/ProfilePage'
import './App.css'

function App() {
  return (
    <SkillSwapProvider>
      <div className="app-shell">
        <a className="skip-link" href="#contenido-principal">
          Saltar al contenido principal
        </a>
        <Navbar />
        <main id="contenido-principal">
          <Routes>
            <Route path="/" element={<Navigate to="/explorar" replace />} />
            <Route path="/explorar" element={<ExplorePage />} />
            <Route path="/mis-habilidades" element={<MySkillsPage />} />
            <Route path="/propuestas" element={<ProposalsPage />} />
            <Route path="/perfil" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/explorar" replace />} />
          </Routes>
        </main>
        <Footer />
        <Toast />
      </div>
    </SkillSwapProvider>
  )
}

export default App
