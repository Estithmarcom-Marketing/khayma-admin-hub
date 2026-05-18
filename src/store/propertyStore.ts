import { create } from 'zustand';
import { Property } from '@/types/api';

interface PropertyState {
  properties: Property[];
  selectedProperty: Property | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setProperties: (properties: Property[]) => void;
  addProperty: (property: Property) => void;
  updateProperty: (id: number, property: Partial<Property>) => void;
  removeProperty: (id: number) => void;
  setSelectedProperty: (property: Property | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  properties: [],
  selectedProperty: null,
  isLoading: false,
  error: null,
};

export const usePropertyStore = create<PropertyState>((set) => ({
  ...initialState,

  setProperties: (properties) => set({ properties }),
  
  addProperty: (property) => set((state) => ({ 
    properties: [...state.properties, property] 
  })),
  
  updateProperty: (id, updatedProperty) => set((state) => ({
    properties: state.properties.map((property) => 
      property.id === id ? { ...property, ...updatedProperty } : property
    ),
  })),
  
  removeProperty: (id) => set((state) => ({
    properties: state.properties.filter((property) => property.id !== id),
  })),
  
  setSelectedProperty: (selectedProperty) => set({ selectedProperty }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
