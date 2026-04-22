import { create } from "zustand";
import { ContactMessage } from "@/types/api";

interface ContactUsState {
  contact_us: ContactMessage[];
  selectedMessage: ContactMessage | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setMessages: (messages: ContactMessage[]) => void;
  removeMessage: (id: string) => void;
  updateMessage: (id: string, message: Partial<ContactMessage>) => void;
  setSelectedMessage: (message: ContactMessage | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  contact_us: [],
  selectedMessage: null,
  isLoading: false,
  error: null,
};

export const useContactUsStore = create<ContactUsState>((set) => ({
  ...initialState,

  setMessages: (contact_us) => set({ contact_us }),

  removeMessage: (id) =>
    set((state) => ({
      contact_us: state.contact_us.filter((msg) => msg.id !== id),
    })),

  updateMessage: (id, updatedMessage) =>
    set((state) => ({
      contact_us: state.contact_us.map((msg) =>
        msg.id === id ? { ...msg, ...updatedMessage } : msg,
      ),
    })),

  setSelectedMessage: (selectedMessage) => set({ selectedMessage }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
