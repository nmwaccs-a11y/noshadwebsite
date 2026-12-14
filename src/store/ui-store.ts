import { create } from "zustand";

type UiState = {
  menuOpen: boolean;
  toggleMenu: () => void;
  closeMenu: () => void;
};

export const useUiStore = create<UiState>()((set) => ({
  menuOpen: false,
  toggleMenu: () => set((s) => ({ menuOpen: !s.menuOpen })),
  closeMenu: () => set({ menuOpen: false }),
}));
