"use client";

import { create } from "zustand";

interface UIState {
  mobileMenuOpen: boolean;
  megaMenuOpen: string | null;
  searchOpen: boolean;
  setMobileMenu: (open: boolean) => void;
  setMegaMenu: (category: string | null) => void;
  setSearch: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  mobileMenuOpen: false,
  megaMenuOpen: null,
  searchOpen: false,
  setMobileMenu: (open) => set({ mobileMenuOpen: open }),
  setMegaMenu: (category) => set({ megaMenuOpen: category }),
  setSearch: (open) => set({ searchOpen: open }),
}));
