/**
 * @file ProtectedRoute.tsx
 * @description Client-side route guard. Önceden App.tsx'teki hiçbir rota giriş/rol kontrolü
 * yapmıyordu — backend verileri zaten korusa da (401/403), sayfa kabuğu ve istenmeyen roller
 * için yanlış panel görünümleri yine de render edilebiliyordu. Bu bileşen, gerçek hastane
 * kullanımında net bir erişim sınırı çizer: girişsiz kullanıcı /login'e, yanlış rol kendi
 * paneline yönlendirilir.
 */

import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import type { RootState } from '../store';

const ROLE_HOME: Record<string, string> = {
    ADMIN: '/institutions',
    INSTITUTION: '/institution-panel',
    EMPLOYEE: '/employee-panel',
    PATIENT: '/',
};

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRoles?: Array<'ADMIN' | 'INSTITUTION' | 'EMPLOYEE' | 'PATIENT'>;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
    const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role as any)) {
        return <Navigate to={ROLE_HOME[user.role] || '/login'} replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
