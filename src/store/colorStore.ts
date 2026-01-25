import { create } from 'zustand';
import { Color } from '@/types/api';

interface ColorState {
  colors: Color[];
  selectedColor: Color | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setColors: (colors: Color[]) => void;
  addColor: (color: Color) => void;
  updateColor: (id: number, color: Partial<Color>) => void;
  removeColor: (id: number) => void;
  setSelectedColor: (color: Color | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  colors: [],
  selectedColor: null,
  isLoading: false,
  error: null,
};

export const useColorStore = create<ColorState>((set) => ({
  ...initialState,

  setColors: (colors) => set({ colors }),
  
  addColor: (color) => set((state) => ({ 
    colors: [...state.colors, color] 
  })),
  
  updateColor: (id, updatedColor) => set((state) => ({
    colors: state.colors.map((color) => 
      color.id === id ? { ...color, ...updatedColor } : color
    ),
  })),
  
  removeColor: (id) => set((state) => ({
    colors: state.colors.filter((color) => color.id !== id),
  })),
  
  setSelectedColor: (selectedColor) => set({ selectedColor }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
