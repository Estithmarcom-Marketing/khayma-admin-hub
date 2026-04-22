import { create } from "zustand";
import { StaticPage } from "@/types/api";

interface StaticPageState {
  pages: StaticPage[];
  selectedPage: StaticPage | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setPages: (pages: StaticPage[]) => void;
  addPage: (page: StaticPage) => void;
  updatePage: (id: number, page: Partial<StaticPage>) => void;
  removePage: (id: number) => void;
  setSelectedPage: (page: StaticPage | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  pages: [],
  selectedPage: null,
  isLoading: false,
  error: null,
};

export const useStaticPageStore = create<StaticPageState>((set) => ({
  ...initialState,

  setPages: (pages) => set({ pages }),

  addPage: (page) =>
    set((state) => ({
      pages: [...state.pages, page],
    })),

  updatePage: (id, updatedPage) =>
    set((state) => ({
      pages: state.pages.map((page) =>
        page.id === id ? { ...page, ...updatedPage } : page,
      ),
    })),

  removePage: (id) =>
    set((state) => ({
      pages: state.pages.filter((page) => page.id !== id),
    })),

  setSelectedPage: (selectedPage) => set({ selectedPage }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
