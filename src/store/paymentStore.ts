import { create } from 'zustand';
import { PaymentMethod, PaymentGateway } from '@/types/api';

interface PaymentState {
  paymentMethods: PaymentMethod[];
  paymentGateways: PaymentGateway[];
  selectedPaymentMethod: PaymentMethod | null;
  selectedPaymentGateway: PaymentGateway | null;
  isLoading: boolean;
  error: string | null;

  // Payment Methods Actions
  setPaymentMethods: (paymentMethods: PaymentMethod[]) => void;
  addPaymentMethod: (paymentMethod: PaymentMethod) => void;
  updatePaymentMethod: (id: number, paymentMethod: Partial<PaymentMethod>) => void;
  removePaymentMethod: (id: number) => void;
  setSelectedPaymentMethod: (paymentMethod: PaymentMethod | null) => void;

  // Payment Gateways Actions
  setPaymentGateways: (paymentGateways: PaymentGateway[]) => void;
  addPaymentGateway: (paymentGateway: PaymentGateway) => void;
  updatePaymentGateway: (id: number, paymentGateway: Partial<PaymentGateway>) => void;
  removePaymentGateway: (id: number) => void;
  setSelectedPaymentGateway: (paymentGateway: PaymentGateway | null) => void;

  // Common Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  paymentMethods: [],
  paymentGateways: [],
  selectedPaymentMethod: null,
  selectedPaymentGateway: null,
  isLoading: false,
  error: null,
};

export const usePaymentStore = create<PaymentState>((set) => ({
  ...initialState,

  // Payment Methods
  setPaymentMethods: (paymentMethods) => set({ paymentMethods }),
  
  addPaymentMethod: (paymentMethod) => set((state) => ({ 
    paymentMethods: [...state.paymentMethods, paymentMethod] 
  })),
  
  updatePaymentMethod: (id, updatedPaymentMethod) => set((state) => ({
    paymentMethods: state.paymentMethods.map((paymentMethod) => 
      paymentMethod.id === id ? { ...paymentMethod, ...updatedPaymentMethod } : paymentMethod
    ),
  })),
  
  removePaymentMethod: (id) => set((state) => ({
    paymentMethods: state.paymentMethods.filter((paymentMethod) => paymentMethod.id !== id),
  })),
  
  setSelectedPaymentMethod: (selectedPaymentMethod) => set({ selectedPaymentMethod }),

  // Payment Gateways
  setPaymentGateways: (paymentGateways) => set({ paymentGateways }),
  
  addPaymentGateway: (paymentGateway) => set((state) => ({ 
    paymentGateways: [...state.paymentGateways, paymentGateway] 
  })),
  
  updatePaymentGateway: (id, updatedPaymentGateway) => set((state) => ({
    paymentGateways: state.paymentGateways.map((paymentGateway) => 
      paymentGateway.id === id ? { ...paymentGateway, ...updatedPaymentGateway } : paymentGateway
    ),
  })),
  
  removePaymentGateway: (id) => set((state) => ({
    paymentGateways: state.paymentGateways.filter((paymentGateway) => paymentGateway.id !== id),
  })),
  
  setSelectedPaymentGateway: (selectedPaymentGateway) => set({ selectedPaymentGateway }),

  // Common
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
