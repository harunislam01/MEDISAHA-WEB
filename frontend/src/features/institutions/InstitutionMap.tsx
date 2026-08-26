/**
 * @file InstitutionMap.tsx
 * @description Interactive Leaflet map displaying real-time GPS locations of active field personnel with skeleton loader.
 */

import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Sidebar } from '../Sidebar';
import { useGetEmployees } from '../../hooks/useEmployees';
import { DEFAULT_MAP_CENTER } from '../../constants/app.constants';
import { Skeleton } from '../../components/Skeleton';

// Configure standard Leaflet marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapEmployeeItem {
    id: string;
    name?: string;
    title?: string;
    phone?: string;
    isOnShift?: boolean;
    lastLatitude?: number;
    lastLongitude?: number;
    lastLocationAt?: string;
}

export const InstitutionMap: React.FC = () => {
    const { data: employees, isLoading } = useGetEmployees();

    const employeeList: MapEmployeeItem[] = Array.isArray(employees)
        ? (employees as MapEmployeeItem[])
        : ((employees as any)?.data || []);

    const activeEmployees = employeeList.filter(
        (emp) => emp.isOnShift && emp.lastLatitude && emp.lastLongitude,
    );

    const mapCenter: [number, number] = activeEmployees.length > 0
        ? [activeEmployees[0].lastLatitude as number, activeEmployees[0].lastLongitude as number]
        : DEFAULT_MAP_CENTER;

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-6 md:p-8 flex flex-col h-screen overflow-hidden">
                <div className="mb-6">
                    <h2 className="text-2xl font-extrabold text-slate-900">Saha Haritası</h2>
                    <p className="text-sm text-slate-500 mt-1">
                        Şu anda sahada aktif olan ({activeEmployees.length}) personelin anlık konumlarını takip ediyorsunuz.
                    </p>
                </div>

                <div className="flex-1 bg-white rounded-3xl shadow-xs border border-slate-100 overflow-hidden relative z-0">
                    {isLoading ? (
                        <div className="h-full w-full p-4 flex flex-col justify-center items-center">
                            <Skeleton className="h-full w-full rounded-2xl" ariaLabel="Saha haritası yükleniyor..." />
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

                            {activeEmployees.map((emp) => (
                                <Marker
                                    key={emp.id}
                                    position={[emp.lastLatitude as number, emp.lastLongitude as number]}
                                >
                                    <Popup>
                                        <div className="font-sans min-w-[160px]">
                                            <h4 className="font-bold text-slate-900 m-0 mb-1">{emp.name || 'İsimsiz Çalışan'}</h4>
                                            <p className="text-xs text-sky-600 font-semibold m-0 mb-2">{emp.title || 'Unvan Yok'}</p>

                                            <div className="space-y-1 mb-2">
                                                <p className="text-xs text-slate-600 m-0 flex items-center gap-1">
                                                    <span>📞</span> {emp.phone || 'Tel yok'}
                                                </p>
                                            </div>

                                            <div className="pt-2 border-t border-slate-100">
                                                <p className="text-[10px] font-medium text-slate-400 m-0">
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