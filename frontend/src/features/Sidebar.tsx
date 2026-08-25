/**
 * @file Sidebar.tsx
 * @description Role-aware navigation sidebar providing links for institution admins and field employees.
 */

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

export const Sidebar: React.FC = () => {
    const navigate = useNavigate();

    const storedUser = typeof window !== 'undefined' ? localStorage.getItem('medisaha_user') : null;
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    const role = parsedUser?.role || 'EMPLOYEE';

    const handleLogout = () => {
        localStorage.removeItem('medisaha_token');
        localStorage.removeItem('token');
        localStorage.removeItem('medisaha_user');
        navigate('/login');
    };

    const isInstitution = role === 'INSTITUTION';

    const theme = {
        bg: isInstitution ? 'bg-slate-900' : 'bg-slate-800',
        border: isInstitution ? 'border-slate-800' : 'border-slate-700',
        title: isInstitution ? 'text-sky-400' : 'text-emerald-400',
        subtitle: 'text-slate-400',
        activeBg: isInstitution ? 'bg-sky-600' : 'bg-emerald-600',
        activeShadow: isInstitution ? '' : 'shadow-lg shadow-emerald-900/20',
        hoverBg: 'hover:bg-slate-800',
        textNormal: 'text-slate-300',
        textHover: 'hover:text-white',
    };

    const institutionLinks = [
        { to: '/institution-panel', label: '📊 Genel Durum', exact: true },
        { to: '/institution-panel/employees', label: '👥 Çalışan Yönetimi' },
        { to: '/institution-panel/patients', label: '🩺 Hasta Yönetimi' },
        { to: '/institution-panel/tasks', label: '📋 Görev Takibi' },
        { to: '/institution-panel/financials', label: '💰 Finans Yönetimi' },
    ];

    const employeeLinks = [
        { to: '/employee-panel', label: '📋 Görevlerim', exact: true },
        { to: '/employee-panel/profile', label: '👤 Profilim' },
        { to: '/employee-panel/finance', label: '💰 Finans & Kazanç' },
    ];

    const links = isInstitution ? institutionLinks : employeeLinks;

    return (
        <aside className={`w-64 text-white min-h-screen flex flex-col justify-between p-4 font-sans ${theme.bg}`}>
            <div className="space-y-6">
                <div className={`px-3 py-4 border-b ${theme.border}`}>
                    <h1 className={`text-xl font-bold tracking-wider ${theme.title}`}>MEDİSAHA</h1>
                    <span className={`text-xs ${theme.subtitle}`}>
                        {isInstitution ? 'Kurum Yönetim Paneli' : 'Çalışan Portalı'}
                    </span>
                </div>

                <nav className="space-y-2 flex flex-col">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.exact}
                            className={({ isActive }) =>
                                `px-4 py-3 rounded-xl text-sm font-medium transition-all flex items-center gap-3 cursor-pointer ${
                                    isActive
                                        ? `${theme.activeBg} text-white ${theme.activeShadow}`
                                        : `${theme.textNormal} ${theme.hoverBg} ${theme.textHover}`
                                }`
                            }
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </nav>
            </div>

            <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all w-full text-left cursor-pointer"
            >
                🚪 Sistemden Çıkış
            </button>
        </aside>
    );
};