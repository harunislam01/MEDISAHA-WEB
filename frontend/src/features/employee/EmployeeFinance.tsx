import React, { useEffect, useState } from 'react';
import { EmployeeSidebar } from './EmployeeSidebar';

export const EmployeeFinance: React.FC = () => {
    const [tasks, setTasks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchEmployeeFinanceData = async () => {
            try {
                const storedUser = localStorage.getItem('medisaha_user');
                if (!storedUser) {
                    setError("Oturum bilgisi bulunamadı.");
                    setLoading(false);
                    return;
                }

                const user = JSON.parse(storedUser);
                const token = localStorage.getItem('medisaha_token');

                const response = await fetch(`http://localhost:3000/tasks/employee/${user.id}`, {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    throw new Error('Hakediş verileri sunucudan alınamadı.');
                }

                const data = await response.json();
                const taskList = Array.isArray(data) ? data : (data.data || []);
                setTasks(taskList);
            } catch (err: any) {
                setError(err.message || "Bir hata oluştu.");
            } finally {
                setLoading(false);
            }
        };

        fetchEmployeeFinanceData();
    }, []);

    // Sadece veritabanında durumu COMPLETED veya TAMAMLANDI olanlar hakedişe yansır
    const completedTasks = tasks.filter((t: any) => {
        const status = (t.status || '').toUpperCase();
        return status === 'COMPLETED' || status === 'TAMAMLANDI';
    });

    const UNIT_PRICE = 250; // Standart görev başı prim (TL)
    const totalEarnings = completedTasks.length * UNIT_PRICE;

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <EmployeeSidebar />
            <main className="flex-1 p-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">Finans & Kazanç Tablosu</h2>
                    <p className="text-sm text-gray-500 mt-1">Veritabanı tabanlı anlık hakediş ve prim dökümünüz.</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
                        {error}
                    </div>
                )}

                {/* Özet Kartları */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Toplam Tamamlanan Görev</span>
                        <p className="text-3xl font-extrabold text-slate-800 mt-4">{completedTasks.length}</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm bg-emerald-50/20 flex flex-col justify-between">
                        <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Toplam Hakediş (Kazanç)</span>
                        <p className="text-3xl font-extrabold text-emerald-600 mt-4">{totalEarnings} TL</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Mali Durum</span>
                        <p className="text-sm font-bold text-emerald-600 mt-4 flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                            Kurumla Senkronize
                        </p>
                    </div>
                </div>

                {/* Tablo Bölümü */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900">Prim Hesaplama Dökümü</h3>
                    </div>
                    {loading ? (
                        <div className="p-8 text-center">
                            <p className="text-gray-500 text-sm animate-pulse">Veritabanından finansal veriler yükleniyor...</p>
                        </div>
                    ) : completedTasks.length === 0 ? (
                        <div className="p-8 text-center">
                            <p className="text-gray-500 text-sm">Veritabanında onaylanmış / tamamlanmış göreviniz bulunmuyor.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-sm">
                                <thead>
                                    <tr className="bg-gray-50 text-gray-400 uppercase text-[11px] tracking-wider">
                                        <th className="p-4 font-semibold">Görev Detayı</th>
                                        <th className="p-4 font-semibold">Tamamlanma Tarihi</th>
                                        <th className="p-4 font-semibold">Birim Tutar</th>
                                        <th className="p-4 font-semibold text-right">Durum</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {completedTasks.map((task: any) => (
                                        <tr key={task.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="p-4 font-medium text-gray-800">{task.description || task.title || 'Saha Operasyonu'}</td>
                                            <td className="p-4 text-gray-500">
                                                {new Date(task.updatedAt || task.createdAt).toLocaleDateString('tr-TR')}
                                            </td>
                                            <td className="p-4 text-emerald-600 font-bold">{UNIT_PRICE} TL</td>
                                            <td className="p-4 text-right">
                                                <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold">
                                                    Onaylandı
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};