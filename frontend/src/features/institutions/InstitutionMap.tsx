import React, { useEffect } from 'react';
// @ts-ignore
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
// @ts-ignore
import 'leaflet/dist/leaflet.css';
// @ts-ignore
import L from 'leaflet';

import { InstitutionSidebar } from './InstitutionSidebar';
import { useGetEmployees } from '../../hooks/useEmployees';

// React-Leaflet ikon hatası çözümü
// @ts-ignore
delete (L.Icon.Default.prototype as any)._getIconUrl;
// @ts-ignore
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export const InstitutionMap: React.FC = () => {
    const { data: employees, isLoading } = useGetEmployees();

    // ÇÖZÜM: Gelen veri doğrudan dizi mi yoksa obje içinde mi (employees.data) kontrol edip güvenle çıkartıyoruz
    const employeeList = Array.isArray(employees)
        ? employees
        : ((employees as any)?.data || []);

    const activeEmployees = employeeList.filter(
        (emp: any) => emp.isOnShift && emp.lastLatitude && emp.lastLongitude
    );

    // HATA AYIKLAMA (F12 Konsoluna yazdırır, sorunu anında buluruz)
    useEffect(() => {
        if (!isLoading) {
            console.log("📡 BACKEND'DEN GELEN TÜM VERİ:", employees);
            console.log("🕵️ ÇIKARILAN ÇALIŞAN LİSTESİ:", employeeList);
            console.log("✅ HARİTAYA BASILACAK AKTİF ÇALIŞANLAR:", activeEmployees);
        }
    }, [employees, isLoading]);

    const defaultCenter: [number, number] = [39.92077, 32.85411];

    const mapCenter: [number, number] = activeEmployees.length > 0
        ? [activeEmployees[0].lastLatitude as number, activeEmployees[0].lastLongitude as number]
        : defaultCenter;

    return (
        <div className="flex min-h-screen bg-gray-50">
            <InstitutionSidebar />
            <main className="flex-1 p-8 flex flex-col h-screen overflow-hidden">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Saha Haritası</h2>
                    <p className="text-sm text-gray-500">
                        Şu anda sahada aktif olan ({activeEmployees.length}) personelin anlık konumlarını takip ediyorsunuz.
                    </p>
                </div>

                <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative z-0">
                    {isLoading ? (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-gray-500 font-medium animate-pulse">Harita yükleniyor...</p>
                        </div>
                    ) : (
                        <MapContainer
                            center={mapCenter}
                            zoom={7}
                            style={{ height: '100%', width: '100%' }}
                        >
                            <TileLayer
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            />

                            {activeEmployees.map((emp: any) => (
                                <Marker
                                    key={emp.id}
                                    position={[emp.lastLatitude as number, emp.lastLongitude as number]}
                                >
                                    <Popup>
                                        <div className="font-sans min-w-[150px]">
                                            <h4 className="font-bold text-gray-900 m-0 mb-1">{emp.name || 'İsimsiz Çalışan'}</h4>
                                            <p className="text-xs text-sky-600 font-semibold m-0 mb-3">{emp.title || 'Unvan Yok'}</p>

                                            <div className="space-y-1 mb-3">
                                                <p className="text-xs text-gray-600 m-0 flex items-center gap-1">
                                                    <span>📞</span> {emp.phone || 'Tel yok'}
                                                </p>
                                            </div>

                                            <div className="pt-2 border-t border-gray-100">
                                                <p className="text-[10px] font-medium text-gray-400 m-0">
                                                    Son Sinyal: {emp.lastLocationAt ? new Date(emp.lastLocationAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : 'Bilinmiyor'}
                                                </p>
                                            </div>
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    )}
                </div>
            </main>
        </div>
    );
};