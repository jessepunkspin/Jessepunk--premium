import { create } from "zustand";

interface MintState {
  isMinting: boolean;
  hasMinted: boolean;
  mintError: string | null;
  transactionHash: string | null;
  tokenId: string | null;
  wasFree: boolean;
  mint: (fid: number, walletAddress: string) => Promise<void>;
  postCast: (fid: number) => Promise<void>;
  reset: () => void;
}

export const useMint = create<MintState>((set, get) => ({
  isMinting: false,
  hasMinted: false,
  mintError: null,
  transactionHash: null,
  tokenId: null,
  wasFree: false,
  mint: async (fid: number, walletAddress: string) => {
    set({ isMinting: true, mintError: null });
    
    try {
      const response = await fetch("/api/mint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fid, walletAddress }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to mint");
      }

      const result = await response.json();

      set({ 
        isMinting: false, 
        hasMinted: true, 
        transactionHash: result.transactionHash,
        tokenId: result.tokenId,
        wasFree: result.wasFree,
      });

      await get().postCast(fid);
    } catch (error) {
      console.error("Mint error:", error);
      set({ 
        isMinting: false, 
        mintError: error instanceof Error ? error.message : "Failed to mint. Please try again." 
      });
    }
  },
  postCast: async (fid: number) => {
    try {
      await fetch("/api/cast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          fid, 
          message: "I minted an Angel NFT from Jessepunk." 
        }),
      });
    } catch (error) {
      console.error("Cast error:", error);
    }
  },
  reset: () => set({ 
    isMinting: false, 
    hasMinted: false, 
    mintError: null, 
    transactionHash: null, 
    tokenId: null,
    wasFree: false,
  }),
}));
