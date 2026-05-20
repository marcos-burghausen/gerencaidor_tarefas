import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_KEYS } from "../config/constants";
import type { User } from "../types";

interface AuthStore {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isReady: boolean;
  login: (user: User, accessToken: string) => void;
  restoreSession: (user: User, accessToken: string | null) => void;
  markReady: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isReady: false,
      login: (user, accessToken) => {
        localStorage.setItem(STORAGE_KEYS.accessToken, accessToken);
        set({
          user,
          accessToken,
          isAuthenticated: true,
          isReady: true,
        });
      },
      restoreSession: (user, accessToken) =>
        set({
          user,
          accessToken,
          isAuthenticated: Boolean(accessToken),
          isReady: true,
        }),
      markReady: () => set({ isReady: true }),
      logout: () => {
        localStorage.removeItem(STORAGE_KEYS.accessToken);
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isReady: true,
        });
      },
    }),
    {
      name: STORAGE_KEYS.user,
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
