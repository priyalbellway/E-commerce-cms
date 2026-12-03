
import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function AdminRoute({ allowedRoles = [] }) {

    const { isAuthenticated, hasRole } = useAuth()

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    if (!hasRole(allowedRoles)) {
        return <Navigate to="/" replace />
    }

    return <Outlet />
}

export default AdminRoute
