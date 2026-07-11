import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./features/auth/LoginPage";
import RegisterPage from "./features/auth/RegisterPage";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Doğrudan test edebilmek için rotaları yalın halde açıyoruz */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Test başarılı olursa yönleneceğimiz geçici bir alan */}
                <Route path="/dashboard" element={
                    <div className="p-8">
                        <h1 className="text-2xl font-bold text-green-600">Başarılı!</h1>
                        <p>TanStack Query ve Redux başarıyla çalıştı, Dashboard'a ulaştın.</p>
                    </div>
                } />

                {/* Varsayılan olarak login'e yönlendir */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;