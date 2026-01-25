import { create } from 'zustand';
import { Banner, CommonQuestion } from '@/types/api';

interface ContentState {
  banners: Banner[];
  commonQuestions: CommonQuestion[];
  selectedBanner: Banner | null;
  selectedQuestion: CommonQuestion | null;
  isLoading: boolean;
  error: string | null;

  // Banners Actions
  setBanners: (banners: Banner[]) => void;
  addBanner: (banner: Banner) => void;
  updateBanner: (id: number, banner: Partial<Banner>) => void;
  removeBanner: (id: number) => void;
  setSelectedBanner: (banner: Banner | null) => void;

  // Common Questions Actions
  setCommonQuestions: (questions: CommonQuestion[]) => void;
  addCommonQuestion: (question: CommonQuestion) => void;
  updateCommonQuestion: (id: number, question: Partial<CommonQuestion>) => void;
  removeCommonQuestion: (id: number) => void;
  setSelectedQuestion: (question: CommonQuestion | null) => void;

  // Common Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  banners: [],
  commonQuestions: [],
  selectedBanner: null,
  selectedQuestion: null,
  isLoading: false,
  error: null,
};

export const useContentStore = create<ContentState>((set) => ({
  ...initialState,

  // Banners
  setBanners: (banners) => set({ banners }),
  
  addBanner: (banner) => set((state) => ({ 
    banners: [...state.banners, banner] 
  })),
  
  updateBanner: (id, updatedBanner) => set((state) => ({
    banners: state.banners.map((banner) => 
      banner.id === id ? { ...banner, ...updatedBanner } : banner
    ),
  })),
  
  removeBanner: (id) => set((state) => ({
    banners: state.banners.filter((banner) => banner.id !== id),
  })),
  
  setSelectedBanner: (selectedBanner) => set({ selectedBanner }),

  // Common Questions
  setCommonQuestions: (commonQuestions) => set({ commonQuestions }),
  
  addCommonQuestion: (question) => set((state) => ({ 
    commonQuestions: [...state.commonQuestions, question] 
  })),
  
  updateCommonQuestion: (id, updatedQuestion) => set((state) => ({
    commonQuestions: state.commonQuestions.map((question) => 
      question.id === id ? { ...question, ...updatedQuestion } : question
    ),
  })),
  
  removeCommonQuestion: (id) => set((state) => ({
    commonQuestions: state.commonQuestions.filter((question) => question.id !== id),
  })),
  
  setSelectedQuestion: (selectedQuestion) => set({ selectedQuestion }),

  // Common
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
