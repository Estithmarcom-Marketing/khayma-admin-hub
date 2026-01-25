import { create } from 'zustand';
import { Brand } from '@/types/api';

interface BrandState {
  brands: Brand[];
  selectedBrand: Brand | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setBrands: (brands: Brand[]) => void;
  addBrand: (brand: Brand) => void;
  updateBrand: (id: number, brand: Partial<Brand>) => void;
  removeBrand: (id: number) => void;
  setSelectedBrand: (brand: Brand | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  brands: [],
  selectedBrand: null,
  isLoading: false,
  error: null,
};

export const useBrandStore = create<BrandState>((set) => ({
  ...initialState,

  setBrands: (brands) => set({ brands }),
  
  addBrand: (brand) => set((state) => ({ 
    brands: [...state.brands, brand] 
  })),
  
  updateBrand: (id, updatedBrand) => set((state) => ({
    brands: state.brands.map((brand) => 
      brand.id === id ? { ...brand, ...updatedBrand } : brand
    ),
  })),
  
  removeBrand: (id) => set((state) => ({
    brands: state.brands.filter((brand) => brand.id !== id),
  })),
  
  setSelectedBrand: (selectedBrand) => set({ selectedBrand }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
