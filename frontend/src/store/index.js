// Global state management using Zustand

import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem("token"),

  setAuth: (user, token) => {
    localStorage.setItem("token", token);
    set({ user, token });
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null });
  },
}));

export const useDatasetStore = create((set) => ({
  datasets: [],
  loading: false,

  setDatasets: (datasets) => set({ datasets }),
  setLoading: (loading) => set({ loading }),
}));

export const useUIStore = create((set) => ({
  sidebarOpen: true,
  theme: "light",

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}));
