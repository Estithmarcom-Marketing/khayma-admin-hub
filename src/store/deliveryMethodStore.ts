import { create } from 'zustand';
import { DeliveryMethod } from '@/types/api';

interface DeliveryMethodState {
  deliveryMethods: DeliveryMethod[];
  selectedDeliveryMethod: DeliveryMethod | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setDeliveryMethods: (deliveryMethods: DeliveryMethod[]) => void;
  addDeliveryMethod: (deliveryMethod: DeliveryMethod) => void;
  updateDeliveryMethod: (id: number, deliveryMethod: Partial<DeliveryMethod>) => void;
  removeDeliveryMethod: (id: number) => void;
  setSelectedDeliveryMethod: (deliveryMethod: DeliveryMethod | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  deliveryMethods: [],
  selectedDeliveryMethod: null,
  isLoading: false,
  error: null,
};

export const useDeliveryMethodStore = create<DeliveryMethodState>((set) => ({
  ...initialState,

  setDeliveryMethods: (deliveryMethods) => set({ deliveryMethods }),
  
  addDeliveryMethod: (deliveryMethod) => set((state) => ({ 
    deliveryMethods: [...state.deliveryMethods, deliveryMethod] 
  })),
  
  updateDeliveryMethod: (id, updatedDeliveryMethod) => set((state) => ({
    deliveryMethods: state.deliveryMethods.map((deliveryMethod) => 
      deliveryMethod.id === id ? { ...deliveryMethod, ...updatedDeliveryMethod } : deliveryMethod
    ),
  })),
  
  removeDeliveryMethod: (id) => set((state) => ({
    deliveryMethods: state.deliveryMethods.filter((deliveryMethod) => deliveryMethod.id !== id),
  })),
  
  setSelectedDeliveryMethod: (selectedDeliveryMethod) => set({ selectedDeliveryMethod }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
