import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { useAuthStore } from './stores/useAuthStore'
import { useCaissesStore } from './stores/useCaissesStore'
import { usePermissions } from './hooks/usePermissions'
import { LoadingSpinner } from './components/ui/LoadingSpinner'

// Pages Auth
import { Login }    from './pages/auth/Login'
import { Register } from './pages/auth/Register'

// Pages App
import { SelectionCaisse } from './pages/SelectionCaisse'
import { Caisse }          from './pages/Caisse'
import { Stocks }          from './pages/Stocks'
import { Clients }         from './pages/Clients'
import { Rapports }        from './pages/Rapports'
import { Factures }        from './pages/Factures'
import { GestionCaisses }  from './pages/GestionCaisses'
import { Parametres }      from './pages/Parametres'

// ── Guards ────────────────────────────────────────────────────────────────────

const ProtectedRoute: React.FC<{children: React.ReactNode; roles?: string[]}> = ({ children, roles }) => {
  const { isAuthenticated, isLoading, utilisateur } = useAuthStore()
  if (isLoading) return <div className="flex items-center justify-center h-screen"><LoadingSpinner size="lg"/></div>
  if (!isAuthenticated) return <Navigate to="/auth/login" replace/>
  if (roles && utilisateur && !roles.includes(utilisateur.role)) return <Navigate to="/caisse" replace/>
  return <>{children}</>
}

const RequireCaisseActive: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const { caisseActive } = useCaissesStore()
  const { estCaissier } = usePermissions()
  // Propriétaire/gestionnaire/comptable naviguent sans caisse active
  if (!estCaissier) return <>{children}</>
  if (!caisseActive) return <Navigate to="/selection-caisse" replace/>
  return <>{children}</>
}

const RequirePermission: React.FC<{children: React.ReactNode; permission: keyof ReturnType<typeof usePermissions>}> = ({ children, permission }) => {
  const perms = usePermissions()
  if (!perms[permission]) return <Navigate to="/caisse" replace/>
  return <>{children}</>
}

// ── App ───────────────────────────────────────────────────────────────────────

export const App: React.FC = () => (
  <BrowserRouter>
    <Routes>
      {/* Public */}
      <Route path="/auth/login"    element={<Login/>}/>
      <Route path="/auth/register" element={<Register/>}/>

      {/* Sélection caisse */}
      <Route path="/selection-caisse" element={
        <ProtectedRoute><SelectionCaisse/></ProtectedRoute>
      }/>

      {/* App principale */}
      <Route path="/" element={
        <ProtectedRoute>
          <RequireCaisseActive>
            <AppLayout/>
          </RequireCaisseActive>
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/caisse" replace/>}/>
        <Route path="caisse"     element={<Caisse/>}/>
        <Route path="stocks"     element={<Stocks/>}/>
        <Route path="clients"    element={<Clients/>}/>
        <Route path="factures"   element={<Factures/>}/>
        <Route path="rapports"   element={
          <RequirePermission permission="peutVoirRapports"><Rapports/></RequirePermission>
        }/>
        <Route path="caisses"    element={
          <RequirePermission permission="peutVoirGestionCaisses"><GestionCaisses/></RequirePermission>
        }/>
        <Route path="parametres" element={
          <RequirePermission permission="peutVoirParametres"><Parametres/></RequirePermission>
        }/>
      </Route>

      <Route path="*" element={<Navigate to="/caisse" replace/>}/>
    </Routes>
  </BrowserRouter>
)

export default App
