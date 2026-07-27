import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

export const EmployeeSidebar: React.FC = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <aside className="w-64 bg-slate-800 text-white min-h-screen flex flex-col justify-between p-4">
            <div className="space-y-6">
                <div className="px-3 py-4 border-b border-slate-700">
                    <h1 className="text-xl font-bold tracking-wider text-emerald-400">MEDİSAHA</h1>
                    <span className="text-xs text-slate-400">Çalışan Portalı</span>
                </div>

                <nav className="space-y-2 flex flex-col">
                    <NavLink
                        to="/employee-panel"
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${isActive
                                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20'
                                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                            }`
                        }
                    >
                        <span>📋</span> Görevlerim
                    </NavLink>

                    {/* YENİ: Profil Sekmesi */}
                    <NavLink
                        to="/employee-panel/profile"
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${isActive
                                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20'
                                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                            }`
                        }
                    >
                        <span>👤</span> Profilim
                    </NavLink>

                    {/* YENİ: Finans / Kazanç Sekmesi */}
                    <NavLink
                        to="/employee-panel/finance"
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${isActive
                                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20'
                                : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                            }`
                        }
                    >
                        <span>💰</span> Finans & Kazanç
                    </NavLink>


                </nav>
            </div>

            {/* Çıkış Yap Butonu */}
            <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm text-red-400 hover:bg-red-500/10 transition-all w-full text-left"
            >
                <span>🚪</span> Çıkış Yap
            </button>
        </aside>
    );
};