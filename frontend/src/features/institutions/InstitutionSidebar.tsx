import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

export const InstitutionSidebar: React.FC = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        // Kurumsal çıkış mantığı (Token ve Redux temizleme)
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col justify-between p-4">
            <div className="space-y-6">
                {/* Logo / Başlık */}
                <div className="px-3 py-4 border-b border-slate-800">
                    <h1 className="text-xl font-bold tracking-wider text-sky-400">MEDİSAHA</h1>
                    <span className="text-xs text-slate-400">Kurum Yönetim Paneli</span>
                </div>

                {/* Menü Linkleri */}
                <nav className="space-y-2 flex flex-col">
                    <NavLink
                        to="/institution-panel"
                        end
                        className={({ isActive }) =>
                            `px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${isActive ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        📊 Genel Durum (Dashboard)
                    </NavLink>

                    <NavLink
                        to="/institution-panel/employees"
                        className={({ isActive }) =>
                            `px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${isActive ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        👥 Çalışan Yönetimi
                    </NavLink>

                    {/* YENİ EKLENEN HASTA YÖNETİMİ BUTONU */}
                    <NavLink
                        to="/institution-panel/patients"
                        className={({ isActive }) =>
                            `px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${isActive ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        🩺 Hasta Yönetimi
                    </NavLink>

                    <NavLink
                        to="/institution-panel/tasks"
                        className={({ isActive }) =>
                            `px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${isActive ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        Görev Takibi
                    </NavLink>

                    {/* YENİ EKLENEN FİNANS YÖNETİMİ BUTONU */}
                    <NavLink
                        to="/institution-panel/financials"
                        className={({ isActive }) =>
                            `px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${isActive ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        💰 Finans Yönetimi
                    </NavLink>
                </nav>
            </div>

            {/* Çıkış Yap Butonu */}
            <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-colors cursor-pointer"
            >
                🚪 Sistemden Çıkış
            </button>
        </aside>
    );
};