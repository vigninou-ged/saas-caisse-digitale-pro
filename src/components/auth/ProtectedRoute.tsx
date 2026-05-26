import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/useAuthStore'
import { usePermissions } from '../../hooks/usePermissions'
import { LoadingSpinner } from '../ui/LoadingSpinner'

type PermissionKey = keyof ReturnType<typeof usePermissions>

interface Props {
  children: React.ReactNode
  permission?: PermissionKey   // Si fourni, vérifie la permission
  redirectTo?: string
}

export const ProtectedRoute: React.FC<Props> = ({
  children, permission, redirectTo = '/caisse'
}) => {
  const { isAuthenticated, isLoading } = useAuthStore()
  const permissions = usePermissions()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!isAuthenticated) return <Navigate to="/auth/login" replace />

  // Vérification permission si demandée
  if (permission && !permissions[permission]) {
    return <Navigate to={redirectTo} replace />
  }

  return <>{children}</>
}

// Guard générique utilisé dans App.tsx
export const RequirePermission: React.FC<{
  permission: PermissionKey
  children: React.ReactNode
}> = ({ permission, children }) => {
  const permissions = usePermissions()
  if (!permissions[permission]) return <Navigate to="/caisse" replace />
  return <>{children}</>
}

// Guard caisse active pour les caissiers
export const RequireCaisseActive: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const { estCaissier } = usePermissions()
  // Importer dynamiquement pour éviter les dépendances circulaires
  const { useCaissesStore } = require('../../stores/useCaissesStore')
  const { caisseActive } = useCaissesStore()
  if (estCaissier && !caisseActive) return <Navigate to="/selection-caisse" replace />
  return <>{children}</>
}

export default ProtectedRoute
