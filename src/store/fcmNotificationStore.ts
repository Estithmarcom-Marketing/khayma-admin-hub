import { create } from "zustand";
import {
  SendToAllRequest,
  SendToUsersRequest,
  FCMNotificationType,
} from "@/types/api";

interface FCMNotificationState {
  notificationType: FCMNotificationType;
  title: string;
  body: string;
  topic: string;
  selectedUserIds: number[];
  isLoading: boolean;
  error: string | null;

  // Actions
  setNotificationType: (type: FCMNotificationType) => void;
  setTitle: (title: string) => void;
  setBody: (body: string) => void;
  setTopic: (topic: string) => void;
  setSelectedUserIds: (ids: number[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  notificationType: "all" as FCMNotificationType,
  title: "",
  body: "",
  topic: "offers",
  selectedUserIds: [],
  isLoading: false,
  error: null,
};

export const useFCMNotificationStore = create<FCMNotificationState>((set) => ({
  ...initialState,

  setNotificationType: (notificationType) => set({ notificationType }),
  setTitle: (title) => set({ title }),
  setBody: (body) => set({ body }),
  setTopic: (topic) => set({ topic }),
  setSelectedUserIds: (selectedUserIds) => set({ selectedUserIds }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
