import { create } from 'zustand';

type AppState = {
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
};

export const useAppStore = create<AppState>((set) => ({
  isSidebarOpen: false,
  setSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),
}));
