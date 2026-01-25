import { create } from 'zustand';
import { Size } from '@/types/api';

interface SizeState {
  sizes: Size[];
  selectedSize: Size | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setSizes: (sizes: Size[]) => void;
  addSize: (size: Size) => void;
  updateSize: (id: number, size: Partial<Size>) => void;
  removeSize: (id: number) => void;
  setSelectedSize: (size: Size | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  sizes: [],
  selectedSize: null,
  isLoading: false,
  error: null,
};

export const useSizeStore = create<SizeState>((set) => ({
  ...initialState,

  setSizes: (sizes) => set({ sizes }),
  
  addSize: (size) => set((state) => ({ 
    sizes: [...state.sizes, size] 
  })),
  
  updateSize: (id, updatedSize) => set((state) => ({
    sizes: state.sizes.map((size) => 
      size.id === id ? { ...size, ...updatedSize } : size
    ),
  })),
  
  removeSize: (id) => set((state) => ({
    sizes: state.sizes.filter((size) => size.id !== id),
  })),
  
  setSelectedSize: (selectedSize) => set({ selectedSize }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
