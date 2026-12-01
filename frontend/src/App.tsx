/**
 * @file App.tsx
 * @description Main application routing configuration for Admin, Institution, and Employee portals.
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './features/auth/LoginPage';
import LicenseBlockedPage from './features/auth/LicenseBlockedPage';
import ProtectedRoute from './components/ProtectedRoute';
import { InstitutionsPage } from './features/institutions/InstitutionsPage';
import { InstitutionDashboard } from './features/institutions/InstitutionDashboard';
import { EmployeesPage } from './features/institutions/EmployeesPage';
import { PatientsPage } from './features/institutions/PatientsPage';
import { PatientDetailPage } from './features/institutions/PatientDetailPage';
import { TasksPage } from './features/institutions/TasksPage';
import { FinancialsPage } from './features/financials/FinancialsPage';
import { EmployeeDashboard } from './features/employee/EmployeeDashboard';
import { InstitutionMap } from './features/institutions/InstitutionMap';
import { EmployeeProfile } from './features/employee/EmployeeProfile';
import { EmployeeFinance } from './features/employee/EmployeeFinance';
import { EmployeeDetail } from './features/institutions/EmployeeDetail';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/license-blocked" element={<LicenseBlockedPage />} />

                {/* Admin Routes */}
                <Route path="/institutions" element={
                    <ProtectedRoute allowedRoles={['ADMIN']}><InstitutionsPage /></ProtectedRoute>
                } />

                {/* Institution Portal Routes */}
                <Route path="/institution-panel" element={
                    <ProtectedRoute allowedRoles={['INSTITUTION']}><InstitutionDashboard /></ProtectedRoute>
                } />
                <Route path="/institution-panel/employees" element={
                    <ProtectedRoute allowedRoles={['INSTITUTION']}><EmployeesPage /></ProtectedRoute>
                } />
                <Route path="/institution-panel/employees/:id" element={
                    <ProtectedRoute allowedRoles={['INSTITUTION']}><EmployeeDetail /></ProtectedRoute>
                } />
                <Route path="/institution-panel/patients" element={
                    <ProtectedRoute allowedRoles={['INSTITUTION']}><PatientsPage /></ProtectedRoute>
                } />
                <Route path="/institution-panel/patients/:id" element={
                    <ProtectedRoute allowedRoles={['INSTITUTION']}><PatientDetailPage /></ProtectedRoute>
                } />
                <Route path="/institution-panel/tasks" element={
                    <ProtectedRoute allowedRoles={['INSTITUTION']}><TasksPage /></ProtectedRoute>
                } />
                <Route path="/institution-panel/financials" element={
                    <ProtectedRoute allowedRoles={['INSTITUTION']}><FinancialsPage /></ProtectedRoute>
                } />
                <Route path="/institution-panel/map" element={
                    <ProtectedRoute allowedRoles={['INSTITUTION']}><InstitutionMap /></ProtectedRoute>
                } />

                {/* Employee Portal Routes */}
                <Route path="/employee-panel" element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}><EmployeeDashboard /></ProtectedRoute>
                } />
                <Route path="/employee-panel/profile" element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}><EmployeeProfile /></ProtectedRoute>
                } />
                <Route path="/employee-panel/finance" element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}><EmployeeFinance /></ProtectedRoute>
                } />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
