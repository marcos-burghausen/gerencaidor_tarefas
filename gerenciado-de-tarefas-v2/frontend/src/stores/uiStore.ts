import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_KEYS } from "../config/constants";

type Theme = "light" | "dark";

interface UIStore {
  theme: Theme;
  sidebarOpen: boolean;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      theme: "dark",
      sidebarOpen: true,
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () =>
        set((state) => ({
          sidebarOpen: !state.sidebarOpen,
        })),
    }),
    {
      name: STORAGE_KEYS.ui,
    },
  ),
);
