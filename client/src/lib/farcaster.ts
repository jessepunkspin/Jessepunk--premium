import { create } from "zustand";

interface FarcasterState {
  isAuthenticated: boolean;
  fid: number | null;
  username: string | null;
  pfpUrl: string | null;
  isPremium: boolean;
  isLoading: boolean;
  initializeFarcaster: () => Promise<void>;
  logout: () => void;
}

export const useFarcaster = create<FarcasterState>((set) => ({
  isAuthenticated: false,
  fid: null,
  username: null,
  pfpUrl: null,
  isPremium: false,
  isLoading: false,
  initializeFarcaster: async () => {
    set({ isLoading: true });
    
    try {
      // Try to get Farcaster context from window object (injected by Mini-App SDK)
      const context = (window as any).__FARCASTER_CONTEXT__;
      
      if (context && context.user) {
        // Real Farcaster Mini-App context
        const fid = context.user.fid;
        const username = context.user.username || `user_${fid}`;
        const pfpUrl = context.user.pfpUrl;

        // Verify with backend and get premium status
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
      } else {
        // Fallback for local development
        const fid = 1337;
        const username = "dev_user";
        const pfpUrl = "https://github.com/shadcn.png";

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
      }
    } catch (error) {
      console.error("Farcaster init error:", error);
      set({ isLoading: false, isAuthenticated: false });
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
