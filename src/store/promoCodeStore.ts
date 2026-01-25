import { create } from 'zustand';
import { PromoCode } from '@/types/api';

interface PromoCodeState {
  promoCodes: PromoCode[];
  selectedPromoCode: PromoCode | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setPromoCodes: (promoCodes: PromoCode[]) => void;
  addPromoCode: (promoCode: PromoCode) => void;
  updatePromoCode: (id: number, promoCode: Partial<PromoCode>) => void;
  removePromoCode: (id: number) => void;
  setSelectedPromoCode: (promoCode: PromoCode | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  promoCodes: [],
  selectedPromoCode: null,
  isLoading: false,
  error: null,
};

export const usePromoCodeStore = create<PromoCodeState>((set) => ({
  ...initialState,

  setPromoCodes: (promoCodes) => set({ promoCodes }),
  
  addPromoCode: (promoCode) => set((state) => ({ 
    promoCodes: [...state.promoCodes, promoCode] 
  })),
  
  updatePromoCode: (id, updatedPromoCode) => set((state) => ({
    promoCodes: state.promoCodes.map((promoCode) => 
      promoCode.id === id ? { ...promoCode, ...updatedPromoCode } : promoCode
    ),
  })),
  
  removePromoCode: (id) => set((state) => ({
    promoCodes: state.promoCodes.filter((promoCode) => promoCode.id !== id),
  })),
  
  setSelectedPromoCode: (selectedPromoCode) => set({ selectedPromoCode }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
