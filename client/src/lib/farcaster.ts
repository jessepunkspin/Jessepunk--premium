import { create } from "zustand";

interface FarcasterState {
  isAuthenticated: boolean;
  fid: number | null;
  username: string | null;
  pfpUrl: string | null;
  isPremium: boolean;
  isLoading: boolean;
  login: (mockData?: { fid: number; username: string; pfpUrl: string }) => Promise<void>;
  logout: () => void;
}

export const useFarcaster = create<FarcasterState>((set) => ({
  isAuthenticated: false,
  fid: null,
  username: null,
  pfpUrl: null,
  isPremium: false,
  isLoading: false,
  login: async (mockData) => {
    set({ isLoading: true });
    
    try {
      const fid = mockData?.fid || 1337;
      const username = mockData?.username || "mock_user";
      const pfpUrl = mockData?.pfpUrl || "https://github.com/shadcn.png";

      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fid, username, pfpUrl }),
      });

      if (!response.ok) throw new Error("Failed to authenticate");

      const userData = await response.json();

      set({
        isAuthenticated: true,
        fid: userData.fid,
        username: userData.username,
        pfpUrl: userData.pfpUrl,
        isPremium: userData.isPremium,
        isLoading: false,
      });
    } catch (error) {
      console.error("Login error:", error);
      set({ isLoading: false });
    }
  },
  logout: () => set({ 
    isAuthenticated: false, 
    fid: null, 
    username: null, 
    pfpUrl: null, 
    isPremium: false 
  }),
}));
