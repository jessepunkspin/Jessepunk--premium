import { create } from "zustand";

interface MintState {
  isMinting: boolean;
  hasMinted: boolean;
  mintError: string | null;
  transactionHash: string | null;
  mint: (isPremium: boolean) => Promise<void>;
  reset: () => void;
}

export const useMint = create<MintState>((set) => ({
  isMinting: false,
  hasMinted: false,
  mintError: null,
  transactionHash: null,
  mint: async (isPremium: boolean) => {
    set({ isMinting: true, mintError: null });
    
    try {
      // Simulate transaction time
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // In a real app, we would use Thirdweb SDK here:
      // const contract = await getContract(...);
      // await claimTo(wallet, ...);
      
      set({ 
        isMinting: false, 
        hasMinted: true, 
        transactionHash: "0x7f9...3a1" 
      });
    } catch (error) {
      set({ isMinting: false, mintError: "Failed to mint. Please try again." });
    }
  },
  reset: () => set({ isMinting: false, hasMinted: false, mintError: null, transactionHash: null }),
}));
