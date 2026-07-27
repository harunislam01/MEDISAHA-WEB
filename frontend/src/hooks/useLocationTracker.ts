import { useEffect } from 'react';

export const useLocationTracker = (
    userId: string | undefined,
    isOnShift: boolean | undefined,
    updateEmployee: any
) => {
    useEffect(() => {
        // HATA ÇÖZÜMÜ: NodeJS.Timeout yerine standart tarayıcı tipi olan 'number' kullandık.
        let intervalId: number;

        const sendLocation = () => {
            if (!navigator.geolocation) {
                console.warn('Tarayıcınız veya cihazınız konum servisini desteklemiyor.');
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;

                    // Backend'e sessizce konumu gönderiyoruz
                    updateEmployee({
                        id: userId,
                        data: {
                            lastLatitude: latitude,
                            lastLongitude: longitude,
                            lastLocationAt: new Date().toISOString()
                        }
                    }).catch((err: any) => console.error('Konum güncellenemedi:', err));
                },
                (error) => {
                    console.error('Konum alınırken hata oluştu:', error.message);
                },
                {
                    enableHighAccuracy: true, // Doğru sonuç için GPS kullan
                    timeout: 10000,           // 10 saniyede bulamazsa vazgeç
                    maximumAge: 0             // Önbellekten değil, canlı konumu al
                }
            );
        };

        // Eğer kullanıcı varsa ve mesaideyse (isOnShift === true) takibi başlat
        if (userId && isOnShift) {
            sendLocation(); // Butona basılır basılmaz ilk konumu hemen al

            // NodeJS karmaşasını önlemek için doğrudan tarayıcının 'window' objesini çağırıyoruz
            intervalId = window.setInterval(sendLocation, 180000);
        }

        // Bileşen ekrandan kalkarsa veya mesai biterse sayacı temizle
        return () => {
            if (intervalId) {
                window.clearInterval(intervalId);
            }
        };
    }, [userId, isOnShift, updateEmployee]);
};