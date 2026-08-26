/**
 * @file useLocationTracker.ts
 * @description Hook to periodically broadcast GPS coordinates to the server when an employee is on shift.
 */

import { useEffect } from 'react';
import type { UpdateEmployeeInput } from '../features/institutions/schemas/employee.schema';
import { LOCATION_TRACK_INTERVAL_MS } from '../constants/app.constants';

type UpdateEmployeeFn = (variables: { id: string; data: UpdateEmployeeInput }) => Promise<unknown>;

export const useLocationTracker = (
    userId: string | undefined,
    isOnShift: boolean | undefined,
    updateEmployee: UpdateEmployeeFn,
) => {
    useEffect(() => {
        let intervalId: number;

        const sendLocation = () => {
            if (!navigator.geolocation || !userId) {
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;

                    updateEmployee({
                        id: userId,
                        data: {
                            lastLatitude: latitude,
                            lastLongitude: longitude,
                            lastLocationAt: new Date().toISOString(),
                        },
                    }).catch(() => {
                        // Silent catch for background telemetry broadcast
                    });
                },
                () => {
                    // Position lookup silently ignored in background tracker
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0,
                },
            );
        };

        if (userId && isOnShift) {
            sendLocation();
            intervalId = window.setInterval(sendLocation, LOCATION_TRACK_INTERVAL_MS);
        }

        return () => {
            if (intervalId) {
                window.clearInterval(intervalId);
            }
        };
    }, [userId, isOnShift, updateEmployee]);
};