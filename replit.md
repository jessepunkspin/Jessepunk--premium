# JessePunk Legends - Farcaster Mini-App

## Overview

JessePunk Legends is a Farcaster Mini-App that enables users to mint NFTs directly within the Farcaster social network. The application integrates with the Base blockchain (Chain ID 8453) to facilitate NFT minting, stores user data and mint records in a PostgreSQL database, and handles Farcaster-specific webhooks for notifications and lifecycle events.

The app is built as a full-stack TypeScript application with a React frontend and Express backend, designed to run on Replit's hosting platform.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tools**
- React 18 with TypeScript for the UI layer
- Vite as the build tool and development server
- Wouter for client-side routing (lightweight React Router alternative)
- TanStack Query (React Query) for server state management

**UI Component System**
- Radix UI primitives for accessible, unstyled components
- Tailwind CSS with custom theming for styling
- shadcn/ui design system (New York variant)
- Custom theme with purple/Farcaster branding (`--color-primary: hsl(262 80% 65%)`)
- Framer Motion for animations

**State Management**
- Zustand for client-side state (authentication, minting status)
- Two primary stores:
  - `useFarcaster`: Manages Farcaster authentication state (FID, username, profile picture)
  - `useMint`: Manages NFT minting workflow and transaction state

**Design Decisions**
- Component-first architecture with atomic design principles
- Type-safe props using TypeScript and Zod schemas
- Mobile-first responsive design
- Custom Vite plugin (`vite-plugin-meta-images`) to dynamically update OpenGraph meta tags with deployment URL

### Backend Architecture

**Server Framework**
- Express.js with TypeScript
- HTTP server created via Node's `http` module for potential WebSocket support
- Custom middleware for JSON parsing with raw body preservation (for webhook signature verification)

**Routing & API Structure**
- Route registration in `server/routes.ts`
- Primary endpoints:
  - `POST /api/webhook`: Handles Farcaster Mini-App lifecycle events
  - `POST /api/mint`: NFT minting endpoint (stubbed for implementation)
  - `POST /api/auth/verify`: User authentication verification

**Development vs Production**
- Development: Uses Vite middleware mode for hot module replacement
- Production: Serves pre-built static files from `dist/public`
- Custom logging middleware with timestamp formatting

**Build Process**
- esbuild bundles server code with selective dependency bundling
- Allowlist system for dependencies to bundle (reduces cold start time)
- Separate client build via Vite
- Single output: `dist/` directory containing both client and server artifacts

### Data Layer

**Database**
- PostgreSQL via Neon serverless driver (`@neondatabase/serverless`)
- WebSocket-based connection pooling
- Database schema managed with Drizzle ORM

**Schema Design** (shared/schema.ts)

Three primary tables:

1. **users**: Farcaster user profiles
   - `fid` (integer, unique): Farcaster ID
   - `username`, `pfpUrl`: Profile information
   - `isPremium`: Boolean flag for premium features

2. **mints**: NFT mint transaction records
   - `fid`: Links to user
   - `walletAddress`, `transactionHash`, `tokenId`: Blockchain data
   - `wasFree`: Boolean flag indicating if mint was free

3. **notificationTokens**: Farcaster notification tokens
   - `fid`: Links to user
   - `token`, `url`: Notification delivery credentials
   - Unique token constraint

**Data Access Pattern**
- Repository pattern via `DatabaseStorage` class implementing `IStorage` interface
- Methods for CRUD operations on all entities
- Upsert pattern for user records (insert or update based on FID)

**Type Safety**
- Drizzle Zod integration generates runtime validators from schema
- Exported TypeScript types for select and insert operations
- Shared types between client and server via `@shared` alias

### Authentication & Authorization

**Farcaster Integration**
- Mock authentication system for development (auto-logs in with FID 1337)
- Production authentication via Farcaster Frame validator
- Account association signature in `farcaster.json` manifest
- FID-based user identification throughout the system

**Session Management**
- Currently uses mock sessions
- Designed for JWT or cookie-based sessions in production
- User verification endpoint at `/api/auth/verify`

### External Dependencies

**Blockchain Integration**
- Thirdweb SDK for NFT contract interaction
- Base blockchain (Chain ID: 8453)
- NFT contract address: `0x6a0DbB7e447B8f681afbe5ec8b1573e6FaFf7ba2`
- Environment variable: `THIRDWEB_CLIENT_ID`

**Farcaster Platform**
- Farcaster Frame/Mini-App specification (vNext)
- Webhook integration for app lifecycle events:
  - `miniapp_added`: User installs the app
  - `miniapp_removed`: User uninstalls the app
  - `notifications_enabled/disabled`: Notification preference changes
- Optional Neynar API integration for webhook verification (`NEYNAR_API_KEY`)

**Infrastructure Services**
- Replit deployment platform
- Automatic domain assignment (`*.replit.app`)
- Environment secrets management via Replit's secrets system
- Development tools:
  - `@replit/vite-plugin-cartographer`: Code navigation
  - `@replit/vite-plugin-dev-banner`: Development mode indicator
  - `@replit/vite-plugin-runtime-error-modal`: Error overlay

**NPM Dependencies**
- Core: `express`, `drizzle-orm`, `@neondatabase/serverless`
- UI: `react`, `@radix-ui/*` (25+ component packages), `tailwindcss`
- Farcaster: `@farcaster/core`
- Utilities: `zod`, `nanoid`, `date-fns`, `ws`
- Build: `vite`, `esbuild`, `tsx`

**Database Provisioning**
- Requires `DATABASE_URL` environment variable
- Uses Neon serverless PostgreSQL
- Schema migration via `drizzle-kit push`