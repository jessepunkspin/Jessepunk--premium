import { create } from "zustand";

interface FarcasterState {
  isAuthenticated: boolean;
  fid: number | null;
  username: string | null;
  pfpUrl: string | null;
  isPremium: boolean;
  login: () => Promise<void>;
  logout: () => void;
}

export const useFarcaster = create<FarcasterState>((set) => ({
  isAuthenticated: false,
  fid: null,
  username: null,
  pfpUrl: null,
  isPremium: false,
  login: async () => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock successful login
    set({
      isAuthenticated: true,
      fid: 1337,
      username: "mock_user",
      pfpUrl: "https://github.com/shadcn.png",
      isPremium: true, // Default to premium for demo, can toggle later
    });
  },
  logout: () => set({ isAuthenticated: false, fid: null, username: null, pfpUrl: null, isPremium: false }),
}));
