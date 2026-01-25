import { create } from 'zustand';
import { Review } from '@/types/api';

interface ReviewState {
  reviews: Review[];
  selectedReview: Review | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setReviews: (reviews: Review[]) => void;
  addReview: (review: Review) => void;
  updateReview: (id: number, review: Partial<Review>) => void;
  removeReview: (id: number) => void;
  setSelectedReview: (review: Review | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  reviews: [],
  selectedReview: null,
  isLoading: false,
  error: null,
};

export const useReviewStore = create<ReviewState>((set) => ({
  ...initialState,

  setReviews: (reviews) => set({ reviews }),
  
  addReview: (review) => set((state) => ({ 
    reviews: [...state.reviews, review] 
  })),
  
  updateReview: (id, updatedReview) => set((state) => ({
    reviews: state.reviews.map((review) => 
      review.id === id ? { ...review, ...updatedReview } : review
    ),
  })),
  
  removeReview: (id) => set((state) => ({
    reviews: state.reviews.filter((review) => review.id !== id),
  })),
  
  setSelectedReview: (selectedReview) => set({ selectedReview }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
