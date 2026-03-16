import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { PublicLocation } from '@starter/types';
import { storage } from '@/lib/storage/storage';
import { listLocations } from '../api/location';
import { setCurrentLocation } from '@/lib/api-client';

const LOCATION_STORAGE_KEY = 'selected_location';

type LocationState = {
    location: PublicLocation | null;
    locations: PublicLocation[];
    isLoading: boolean;
    isInitialized: boolean;
    error: string | null;
};

type LocationContextValue = LocationState & {
    selectLocation: (location: PublicLocation) => Promise<void>;
    clearLocation: () => Promise<void>;
    refreshLocations: () => Promise<void>;
};

const LocationContext = createContext<LocationContextValue | null>(null);

type LocationProviderProps = {
    children: React.ReactNode;
};

export function LocationProvider({ children }: LocationProviderProps) {
    const [state, setState] = useState<LocationState>({
        location: null,
        locations: [],
        isLoading: true,
        isInitialized: false,
        error: null,
    });

    // Initialize: load stored location and fetch available locations
    useEffect(() => {
        const init = async () => {
            try {
                // First, try to load stored location
                const storedLocation = await storage.getItem<PublicLocation>(LOCATION_STORAGE_KEY);

                // Fetch available locations from server
                const result = await listLocations();

                if (!result.ok) {
                    setState(prev => ({
                        ...prev,
                        isLoading: false,
                        isInitialized: true,
                        error: result.error.message || 'Failed to load locations',
                    }));
                    return;
                }

                const locations = result.data.locations;
                let selectedLocation: PublicLocation | null = null;

                // Check if stored location still exists in available locations
                if (storedLocation) {
                    const found = locations.find(l => l.id === storedLocation.id);
                    if (found) {
                        selectedLocation = found;
                    }
                }

                // Auto-select if only one location available
                if (!selectedLocation && locations.length === 1) {
                    selectedLocation = locations[0];
                    await storage.setItem(LOCATION_STORAGE_KEY, selectedLocation);
                }

                // Update API client with selected location
                if (selectedLocation) {
                    setCurrentLocation(selectedLocation.id);
                }

                setState({
                    location: selectedLocation,
                    locations,
                    isLoading: false,
                    isInitialized: true,
                    error: null,
                });
            } catch (error) {
                console.error('Failed to initialize location:', error);
                setState(prev => ({
                    ...prev,
                    isLoading: false,
                    isInitialized: true,
                    error: 'Failed to initialize location',
                }));
            }
        };

        init();
    }, []);

    const selectLocation = useCallback(async (location: PublicLocation) => {
        await storage.setItem(LOCATION_STORAGE_KEY, location);
        setCurrentLocation(location.id);
        setState(prev => ({
            ...prev,
            location,
        }));
    }, []);

    const clearLocation = useCallback(async () => {
        await storage.removeItem(LOCATION_STORAGE_KEY);
        setCurrentLocation(null);
        setState(prev => ({
            ...prev,
            location: null,
        }));
    }, []);

    const refreshLocations = useCallback(async () => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));

        try {
            const result = await listLocations();

            if (!result.ok) {
                setState(prev => ({
                    ...prev,
                    isLoading: false,
                    error: result.error.message || 'Failed to load locations',
                }));
                return;
            }

            const locations = result.data.locations;

            // Check if current location still exists
            let currentLocation = state.location;
            if (currentLocation) {
                const found = locations.find(l => l.id === currentLocation!.id);
                if (!found) {
                    currentLocation = null;
                    await storage.removeItem(LOCATION_STORAGE_KEY);
                    setCurrentLocation(null);
                }
            }

            setState(prev => ({
                ...prev,
                locations,
                location: currentLocation,
                isLoading: false,
            }));
        } catch (error) {
            setState(prev => ({
                ...prev,
                isLoading: false,
                error: 'Failed to refresh locations',
            }));
        }
    }, [state.location]);

    const value: LocationContextValue = {
        ...state,
        selectLocation,
        clearLocation,
        refreshLocations,
    };

    return (
        <LocationContext.Provider value={value}>
            {children}
        </LocationContext.Provider>
    );
}

export function useLocation() {
    const context = useContext(LocationContext);
    if (!context) {
        throw new Error('useLocation must be used within a LocationProvider');
    }
    return context;
}
