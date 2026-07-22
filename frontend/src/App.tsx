import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./features/auth/LoginPage";
import RegisterPage from "./features/auth/RegisterPage";
import { InstitutionsPage } from "./features/institutions/InstitutionsPage";
import { InstitutionDashboard } from "./features/institutions/InstitutionDashboard";
import { EmployeesPage } from "./features/institutions/EmployeesPage";
import { PatientsPage } from "./features/institutions/PatientsPage";
import { PatientDetailPage } from "./features/institutions/PatientDetailPage";
import { TasksPage } from "./features/institutions/TasksPage";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Admin Rotası */}
                <Route path="/institutions" element={<InstitutionsPage />} />

                {/* Kurum (Institution) Rotaları */}
                <Route path="/institution-panel" element={<InstitutionDashboard />} />
                <Route path="/institution-panel/employees" element={<EmployeesPage />} />
                <Route path="/institution-panel/patients" element={<PatientsPage />} />
                <Route path="/institution-panel/patients/:id" element={<PatientDetailPage />} />
                <Route path="/institution-panel/tasks" element={<TasksPage />} />


                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;