import { create } from "zustand";

export const useUiStore = create((set) => ({
  isSidebarOpen: false,
  globalToast: null, // { message: string, type: 'success' | 'error' }
  language: localStorage.getItem("libraryLanguage") || "en",

  toggleSidebar: () =>
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebar: (isOpen) => set({ isSidebarOpen: isOpen }),

  showToast: (message, type = "success") => {
    set({ globalToast: { message, type } });
    // Auto clear after 3 seconds
    setTimeout(() => set({ globalToast: null }), 3000);
  },
  hideToast: () => set({ globalToast: null }),

  setLanguage: (lang) => {
    localStorage.setItem("libraryLanguage", lang);
    set({ language: lang });
  },
}));
