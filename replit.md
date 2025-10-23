# Debt Manager - Mobile Web Application

## Overview

A mobile-first debt management web application that helps users track debts, log payments, and compare different payoff strategies (Avalanche, Snowball, Custom). The application provides detailed financial projections, payment history, and an intuitive interface for managing multiple debts.

**Core Purpose:** Enable users to visualize their debt payoff journey, compare strategies, and make informed decisions about debt repayment.

**Target Platform:** Mobile web browsers with responsive design principles following Material Design and fintech UI patterns.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React with TypeScript and Vite as the build tool

**Design System:**
- **UI Library:** Radix UI primitives for accessible, unstyled components
- **Styling:** Tailwind CSS with custom design tokens following Material Design principles
- **Theme System:** Light/dark mode support with HSL color variables stored in CSS custom properties
- **Typography:** Inter for UI text, JetBrains Mono for financial numbers (improved readability and alignment)

**State Management:**
- **Server State:** TanStack Query (React Query) for API data fetching, caching, and synchronization
- **Local State:** React hooks (useState, useEffect) for component-level state
- **Form State:** React Hook Form with Zod validation (via @hookform/resolvers)

**Routing:**
- **Pattern:** Tab-based navigation (no client-side routing library)
- **Navigation:** Bottom navigation bar with 4 main sections (Debts, Strategies, Payments, Settings)
- **State:** Active tab controlled via local state in App component

**Key Design Decisions:**
- **Mobile-First:** Optimized for touch interfaces with minimum 44px touch targets
- **Single-Page Application:** All views rendered conditionally based on active tab
- **Progressive Enhancement:** Works without JavaScript for basic content display

### Backend Architecture

**Framework:** Express.js with TypeScript

**API Design:**
- **Pattern:** RESTful JSON API
- **Authentication:** Replit Auth using OpenID Connect (OIDC) with Passport.js
- **Session Management:** Express sessions stored in PostgreSQL via connect-pg-simple
- **Authorization:** Route-level middleware (`isAuthenticated`) for protected endpoints

**Key Endpoints:**
- `GET /api/auth/user` - Get current authenticated user
- `GET /api/debts` - List all debts for user
- `POST /api/debts` - Create new debt
- `PUT /api/debts/:id` - Update debt
- `DELETE /api/debts/:id` - Delete debt
- `GET /api/payments/:debtId` - Get payments for debt
- `POST /api/payments` - Log new payment

**Development Server:**
- **Development:** Vite dev server with HMR (Hot Module Replacement) in middleware mode
- **Production:** Static file serving from compiled build directory
- **API Logging:** Request/response logging middleware for debugging

### Data Storage

**Database:** PostgreSQL (via Neon serverless driver for edge compatibility)

**ORM:** Drizzle ORM for type-safe database queries

**Schema Design:**

1. **Users Table** - Authentication data from Replit Auth
   - Fields: id, email, firstName, lastName, profileImageUrl, timestamps
   - Purpose: Store user profile information

2. **Sessions Table** - Session storage for Replit Auth
   - Fields: sid (session ID), sess (session data as JSONB), expire timestamp
   - Purpose: Persistent session management across server restarts

3. **Debts Table** - Core debt tracking
   - Fields: id, userId, name, totalOwed, currentBalance, interestRate, minimumPayment, strategy
   - Relationships: Foreign key to users with cascade delete
   - Strategy Field: Stores user's chosen payoff strategy (normal, avalanche, snowball, custom)

4. **Payments Table** - Payment history tracking
   - Fields: id, debtId, amount, date, principal, interest, balanceAfter
   - Relationships: Foreign key to debts with cascade delete
   - Purpose: Track all payments made toward debts

**Migration Strategy:**
- Drizzle Kit for schema migrations
- Migrations stored in `/migrations` directory
- Schema defined in TypeScript (`shared/schema.ts`)

**Type Safety:**
- Shared types between frontend and backend via `shared/schema.ts`
- Drizzle Zod for runtime validation matching database schema
- Type inference from Drizzle schema definitions

### Authentication & Authorization

**Provider:** Replit Authentication (OpenID Connect)

**Flow:**
1. Unauthenticated users see landing page
2. Login redirects to Replit OIDC provider
3. Callback creates/updates user in database
4. Session stored in PostgreSQL
5. Frontend checks auth status via `/api/auth/user` endpoint

**Session Configuration:**
- 7-day session lifetime
- HTTP-only, secure cookies
- Session data stored server-side in PostgreSQL
- Auto-refresh on activity

**Authorization Pattern:**
- User ID extracted from session claims (`req.user.claims.sub`)
- All data operations filtered by user ID
- Cascade deletes ensure data isolation

### External Dependencies

**Third-Party Services:**
- **Replit Auth:** User authentication and identity management
- **Neon Database:** Serverless PostgreSQL hosting
- **Google Fonts:** Inter and JetBrains Mono typography

**UI Component Libraries:**
- **Radix UI:** 20+ accessible, unstyled component primitives
- **Lucide React:** Icon library
- **date-fns:** Date formatting and manipulation
- **cmdk:** Command palette component (if needed)
- **Vaul:** Drawer component for mobile interactions

**Development Tools:**
- **Vite Plugins:** Runtime error overlay, cartographer (Replit integration), dev banner
- **TypeScript:** Strict mode enabled for type safety
- **ESBuild:** Production bundling for server code

**Styling Dependencies:**
- **Tailwind CSS:** Utility-first CSS framework
- **class-variance-authority:** Component variant management
- **tailwind-merge + clsx:** Conditional class name utilities
- **PostCSS + Autoprefixer:** CSS processing

**Build & Deployment:**
- **Development:** tsx for running TypeScript directly
- **Production:** Vite build for client, ESBuild for server
- **Environment Variables:** DATABASE_URL, SESSION_SECRET, REPL_ID, ISSUER_URL