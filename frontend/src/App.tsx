/**
 * @file App.tsx
 * @description Main application routing configuration for Admin, Institution, and Employee portals.
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './features/auth/LoginPage';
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

                {/* Admin Routes */}
                <Route path="/institutions" element={<InstitutionsPage />} />

                {/* Institution Portal Routes */}
                <Route path="/institution-panel" element={<InstitutionDashboard />} />
                <Route path="/institution-panel/employees" element={<EmployeesPage />} />
                <Route path="/institution-panel/employees/:id" element={<EmployeeDetail />} />
                <Route path="/institution-panel/patients" element={<PatientsPage />} />
                <Route path="/institution-panel/patients/:id" element={<PatientDetailPage />} />
                <Route path="/institution-panel/tasks" element={<TasksPage />} />
                <Route path="/institution-panel/financials" element={<FinancialsPage />} />
                <Route path="/institution-panel/map" element={<InstitutionMap />} />

                {/* Employee Portal Routes */}
                <Route path="/employee-panel" element={<EmployeeDashboard />} />
                <Route path="/employee-panel/profile" element={<EmployeeProfile />} />
                <Route path="/employee-panel/finance" element={<EmployeeFinance />} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;