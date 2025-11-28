import { useFarcaster } from "@/lib/farcaster";
import { useMint } from "@/lib/thirdweb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles, CheckCircle2, ExternalLink, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect } from "react";

export default function Home() {
  const { isAuthenticated, fid, username, pfpUrl, isPremium, isLoading, login } = useFarcaster();
  const { isMinting, hasMinted, mint, transactionHash, wasFree, tokenId, reset } = useMint();

  useEffect(() => {
    if (!isAuthenticated && !isLoading) {
      login();
    }
  }, [isAuthenticated, isLoading, login]);

  const handleMint = async () => {
    if (!fid) return;
    const mockWalletAddress = `0x${fid.toString(16).padStart(40, '0')}`;
    await mint(fid, mockWalletAddress);
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-6 text-center max-w-xs"
        >
          <div className="w-16 h-16 rounded-xl bg-primary/20 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground mb-2">JessePunk Legends</h1>
            <p className="text-muted-foreground text-sm">Connecting to Farcaster...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (hasMinted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md space-y-6 text-center"
        >
          <div className="mx-auto w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 className="w-12 h-12 text-green-500" />
          </div>
          
          <h2 className="text-3xl font-display font-bold text-foreground">Mint Successful!</h2>
          <p className="text-muted-foreground">You are now a JessePunk Legend.</p>
          
          {wasFree && (
            <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 border-amber-500/20">
              ✨ Free mint via Farcaster Premium
            </Badge>
          )}

          <Card className="p-4 bg-card/50 border-primary/20 mt-6">
            <div className="space-y-3">
              {tokenId && (
                <div className="flex items-center justify-between pb-3 border-b border-border/30">
                  <span className="text-sm text-muted-foreground">Token ID</span>
                  <span className="text-sm font-mono text-foreground">#{tokenId}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Transaction Hash</span>
                <a 
                  href={`https://basescan.org/tx/${transactionHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary flex items-center gap-1 hover:underline"
                  data-testid="link-basescan"
                >
                  View <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="font-mono text-xs bg-background/50 p-2 rounded text-muted-foreground break-all">
                {transactionHash}
              </div>
            </div>
          </Card>

          <div className="pt-6 space-y-3">
            <p className="text-sm text-green-500 flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Cast posted to Farcaster
            </p>
            <Button 
              onClick={() => reset()}
              variant="outline" 
              className="w-full"
              data-testid="button-mint-another"
            >
              Mint Another
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="p-4 flex justify-between items-center border-b border-border/40 bg-background/80 backdrop-blur sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#855DCD] rounded-lg flex items-center justify-center">
            <span className="font-bold text-white text-sm">JP</span>
          </div>
          <span className="font-display font-bold text-lg hidden sm:inline">JessePunk</span>
        </div>
        
        <div className="flex items-center gap-3">
          {isPremium && (
            <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border-amber-500/20 gap-1" data-testid="badge-premium">
              <ShieldCheck className="w-3 h-3" /> Premium
            </Badge>
          )}
          <div className="flex items-center gap-2 bg-card rounded-full pl-1 pr-3 py-1 border border-border" data-testid="user-info">
            <img src={pfpUrl || ""} alt={username || ""} className="w-6 h-6 rounded-full bg-muted" />
            <span className="text-sm font-medium">@{username}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col p-4 max-w-md mx-auto w-full gap-6 pt-8">
        <Card className="overflow-hidden border-0 shadow-2xl bg-[#1a1b26] relative group">
          <div className="aspect-square relative overflow-hidden">
            <img 
              src="https://d391b93f5f62d9c15f67142e43841acc.ipfscdn.io/ipfs/QmZWe632bsbtXN33xcFr11UEFppWsViX9G8Ppo4CnCnkep/0.png" 
              alt="JessePunk Angel"
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
              data-testid="img-nft"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-6 pt-20">
              <h2 className="text-2xl font-display font-bold text-white mb-1">JessePunk Angel 😇</h2>
              <div className="flex justify-between items-end">
                <span className="text-gray-300">Base Chain</span>
                <div className="text-right">
                  <p className="text-xs text-gray-400 uppercase tracking-wider">Price</p>
                  <p className="text-lg font-bold text-white" data-testid="text-price">
                    {isPremium ? "FREE" : "0.0003 ETH"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground px-1">
            <span>Total Supply</span>
            <span className="text-foreground font-mono" data-testid="text-supply">3,000 NFTs</span>
          </div>
          
          <Button 
            size="lg"
            onClick={handleMint}
            disabled={isMinting}
            className={`w-full h-14 text-lg font-bold relative overflow-hidden transition-all ${
              isMinting ? "bg-muted text-muted-foreground" : "bg-primary hover:bg-primary/90 text-white shadow-[0_0_20px_rgba(133,93,205,0.3)] hover:shadow-[0_0_30px_rgba(133,93,205,0.5)]"
            }`}
            data-testid="button-mint"
          >
            {isMinting ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                Minting on Base...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                {isPremium ? "Mint for Free" : "Mint (0.0003 ETH)"}
              </div>
            )}
          </Button>

          <p className="text-center text-xs text-muted-foreground" data-testid="text-premium-info">
            {isPremium 
              ? "✨ Free mint unlocked via Farcaster Premium"
              : "ℹ️ Get Farcaster Premium to mint for free"}
          </p>
        </div>

        <div className="mt-auto pt-8 border-t border-border/30">
          <p className="text-center text-xs text-muted-foreground">
            Powered by Thirdweb on Base • Connected via Farcaster
          </p>
        </div>
      </main>
    </div>
  );
}
