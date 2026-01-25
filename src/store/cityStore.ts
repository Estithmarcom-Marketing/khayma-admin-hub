import { create } from 'zustand';
import { City } from '@/types/api';

interface CityState {
  cities: City[];
  selectedCity: City | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setCities: (cities: City[]) => void;
  addCity: (city: City) => void;
  updateCity: (id: number, city: Partial<City>) => void;
  removeCity: (id: number) => void;
  setSelectedCity: (city: City | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  cities: [],
  selectedCity: null,
  isLoading: false,
  error: null,
};

export const useCityStore = create<CityState>((set) => ({
  ...initialState,

  setCities: (cities) => set({ cities }),
  
  addCity: (city) => set((state) => ({ 
    cities: [...state.cities, city] 
  })),
  
  updateCity: (id, updatedCity) => set((state) => ({
    cities: state.cities.map((city) => 
      city.id === id ? { ...city, ...updatedCity } : city
    ),
  })),
  
  removeCity: (id) => set((state) => ({
    cities: state.cities.filter((city) => city.id !== id),
  })),
  
  setSelectedCity: (selectedCity) => set({ selectedCity }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
