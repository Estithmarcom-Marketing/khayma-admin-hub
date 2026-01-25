import { create } from 'zustand';
import { Category } from '@/types/api';

interface CategoryState {
  categories: Category[];
  selectedCategory: Category | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setCategories: (categories: Category[]) => void;
  addCategory: (category: Category) => void;
  updateCategory: (id: number, category: Partial<Category>) => void;
  removeCategory: (id: number) => void;
  setSelectedCategory: (category: Category | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  categories: [],
  selectedCategory: null,
  isLoading: false,
  error: null,
};

export const useCategoryStore = create<CategoryState>((set) => ({
  ...initialState,

  setCategories: (categories) => set({ categories }),
  
  addCategory: (category) => set((state) => ({ 
    categories: [...state.categories, category] 
  })),
  
  updateCategory: (id, updatedCategory) => set((state) => ({
    categories: state.categories.map((category) => 
      category.id === id ? { ...category, ...updatedCategory } : category
    ),
  })),
  
  removeCategory: (id) => set((state) => ({
    categories: state.categories.filter((category) => category.id !== id),
  })),
  
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
