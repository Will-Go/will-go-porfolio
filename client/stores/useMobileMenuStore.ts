import { create } from "zustand";

interface IMobileMenuStore {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const useMobileMenuStore = create<IMobileMenuStore>((set) => ({
  isOpen: false,
  setIsOpen: (isOpen) => set({ isOpen }),
}));
