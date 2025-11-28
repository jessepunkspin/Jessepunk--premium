import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

const NFT_CONTRACT_ADDRESS = "0x6a0DbB7e447B8f681afbe5ec8b1573e6FaFf7ba2";
const CHAIN_ID = 8453; // Base

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Farcaster Mini-App Webhook Handler
  app.post("/api/webhook", async (req, res) => {
    try {
      const event = req.body.event;
      const fid = req.body.fid || 0;

      switch (event) {
        case "miniapp_added":
          if (req.body.notificationDetails) {
            await storage.saveNotificationToken({
              fid,
              token: req.body.notificationDetails.token,
              url: req.body.notificationDetails.url,
            });
          }
          break;

        case "miniapp_removed":
        case "notifications_disabled":
          await storage.deleteNotificationToken(fid);
          break;

        case "notifications_enabled":
          await storage.saveNotificationToken({
            fid,
            token: req.body.notificationDetails.token,
            url: req.body.notificationDetails.url,
          });
          break;
      }

      res.status(200).json({ success: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Verify user authentication and get user data
  app.post("/api/auth/verify", async (req, res) => {
    try {
      const { fid, username, pfpUrl } = req.body;

      if (!fid) {
        return res.status(400).json({ error: "FID is required" });
      }

      const isPremium = await checkFarcasterPremium(fid);
      
      const user = await storage.upsertUser({
        fid,
        username: username || `user_${fid}`,
        pfpUrl: pfpUrl || null,
        isPremium,
      });

      res.json({
        fid: user.fid,
        username: user.username,
        pfpUrl: user.pfpUrl,
        isPremium: user.isPremium,
      });
    } catch (error) {
      console.error("Auth error:", error);
      res.status(500).json({ error: "Failed to verify user" });
    }
  });

  // Mint NFT endpoint
  app.post("/api/mint", async (req, res) => {
    try {
      const { fid, walletAddress } = req.body;

      if (!fid || !walletAddress) {
        return res.status(400).json({ error: "FID and wallet address are required" });
      }

      const user = await storage.getUserByFid(fid);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const wasFree = user.isPremium;

      const mintResult = await mintNFT(walletAddress, wasFree);

      const mint = await storage.saveMint({
        fid,
        walletAddress,
        transactionHash: mintResult.transactionHash,
        tokenId: mintResult.tokenId || null,
        wasFree,
      });

      res.json({
        success: true,
        transactionHash: mint.transactionHash,
        tokenId: mint.tokenId,
        wasFree: mint.wasFree,
      });
    } catch (error) {
      console.error("Mint error:", error);
      res.status(500).json({ error: "Failed to mint NFT" });
    }
  });

  // Post cast to Farcaster
  app.post("/api/cast", async (req, res) => {
    try {
      const { fid, message } = req.body;

      if (!fid || !message) {
        return res.status(400).json({ error: "FID and message are required" });
      }

      const castResult = await postCast(fid, message);

      res.json({
        success: true,
        castHash: castResult.hash,
      });
    } catch (error) {
      console.error("Cast error:", error);
      res.status(500).json({ error: "Failed to post cast" });
    }
  });

  return httpServer;
}

async function checkFarcasterPremium(fid: number): Promise<boolean> {
  return Math.random() > 0.5;
}

async function mintNFT(walletAddress: string, wasFree: boolean): Promise<{ transactionHash: string; tokenId?: string }> {
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  return {
    transactionHash: `0x${Math.random().toString(16).substring(2, 66)}`,
    tokenId: Math.floor(Math.random() * 1000).toString(),
  };
}

async function postCast(fid: number, message: string): Promise<{ hash: string }> {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    hash: `0x${Math.random().toString(16).substring(2, 42)}`,
  };
}
