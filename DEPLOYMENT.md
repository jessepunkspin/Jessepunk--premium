# JessePunk Legends - Farcaster Mini-App Deployment Guide

This guide explains how to deploy your Farcaster Mini-App for production.

## Prerequisites

1. **Thirdweb Account**
   - Sign up at https://thirdweb.com
   - Create an API key/Client ID
   - You'll need this to interact with the NFT contract on Base

2. **Farcaster Account**
   - Must have a Farcaster account
   - Optional: Neynar API key for webhook verification (https://neynar.com)

3. **Domain**
   - Your app will be deployed on `your-repl-name.replit.app`
   - Or configure a custom domain in Replit

## Step 1: Update Environment Variables

Add these secrets in Replit (Tools → Secrets):

```
THIRDWEB_CLIENT_ID=your_thirdweb_client_id
NEYNAR_API_KEY=your_neynar_api_key (optional)
```

## Step 2: Update Farcaster Manifest

Edit `client/public/farcaster.json`:

1. Replace the `accountAssociation` section with your own:
   - Use the Farcaster Frame validator tool
   - Generate signature for your domain

2. Update URLs to match your deployment:
   ```json
   {
     "homeUrl": "https://your-app.replit.app",
     "webhookUrl": "https://your-app.replit.app/api/webhook"
   }
   ```

## Step 3: Update Backend Integration

### Implement Real Thirdweb Minting

In `server/routes.ts`, replace the `mintNFT` function:

```typescript
import { createThirdwebClient, getContract, claimTo } from "thirdweb";
import { base } from "thirdweb/chains";

const client = createThirdwebClient({ 
  clientId: process.env.THIRDWEB_CLIENT_ID 
});

async function mintNFT(walletAddress: string, wasFree: boolean) {
  const contract = getContract({
    client,
    address: "0x6a0DbB7e447B8f681afbe5ec8b1573e6FaFf7ba2",
    chain: base,
  });

  const tx = await claimTo({
    contract,
    to: walletAddress,
    quantity: 1n,
  });

  return {
    transactionHash: tx.transactionHash,
    tokenId: tx.id?.toString(),
  };
}
```

### Implement Farcaster Premium Check

Use Neynar API or Farcaster Hub to check premium status:

```typescript
async function checkFarcasterPremium(fid: number): Promise<boolean> {
  const response = await fetch(
    `https://api.neynar.com/v2/farcaster/user/bulk?fids=${fid}`,
    {
      headers: {
        api_key: process.env.NEYNAR_API_KEY,
      },
    }
  );
  
  const data = await response.json();
  return data.users[0]?.power_badge === true;
}
```

### Implement Cast Posting

Use Neynar or direct Farcaster Hub integration:

```typescript
async function postCast(fid: number, message: string) {
  const response = await fetch('https://api.neynar.com/v2/farcaster/cast', {
    method: 'POST',
    headers: {
      'api_key': process.env.NEYNAR_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      signer_uuid: 'your_signer_uuid',
      text: message,
    }),
  });
  
  const data = await response.json();
  return { hash: data.cast.hash };
}
```

## Step 4: Frontend SDK Integration

Install Farcaster Mini-App SDK:

```bash
npm install @farcaster/miniapp-sdk
```

Update `client/src/lib/farcaster.ts` to use real SDK:

```typescript
import sdk from "@farcaster/miniapp-sdk";

async login() {
  const context = await sdk.context;
  const fid = context.user.fid;
  const username = context.user.username;
  const pfpUrl = context.user.pfpUrl;
  
  // Verify with backend...
}
```

## Step 5: Deploy

1. Click "Deploy" in Replit
2. Your app will be live at `https://your-app.replit.app`
3. Test the Farcaster Mini-App in Warpcast

## Step 6: Publish to Farcaster

1. Ensure `farcaster.json` is accessible at:
   `https://your-app.replit.app/farcaster.json`

2. Share your Mini-App URL in a Farcaster cast

3. Users can add it to their Farcaster client

## Testing Checklist

- [ ] Farcaster authentication works
- [ ] Premium status detection is accurate
- [ ] Minting works on Base network
- [ ] Transaction hashes are valid
- [ ] Cast posts to Farcaster after mint
- [ ] Webhook receives events correctly
- [ ] Free mints for premium users
- [ ] Paid mints for non-premium users

## Troubleshooting

**Webhook not receiving events:**
- Check `webhookUrl` in `farcaster.json`
- Ensure endpoint returns 200 status
- Verify signature validation

**Minting fails:**
- Check Thirdweb client ID is set
- Verify contract address is correct
- Ensure wallet has Base ETH for gas

**Premium detection not working:**
- Verify Neynar API key
- Check FID is valid
- Test with known premium accounts

## Resources

- Farcaster Mini-Apps Docs: https://miniapps.farcaster.xyz/
- Thirdweb Docs: https://portal.thirdweb.com/
- Neynar API: https://docs.neynar.com/
