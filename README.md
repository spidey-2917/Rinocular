# Rinocular — Silent Debt Radar (Frontend V1)

Silent Debt Radar helps young Indians track what they owe, check EMI costs, spot heavy repayment months, and plan their way out of debt—without linking a bank account.

---

## Quick Start (for Teammates)

Requires **Node.js 18+** and **npm**.

```bash
npm install
npm run dev
```

- Dev server: `http://localhost:5173/`
- Production build check: `npm run build` (`tsc && vite build`, outputs to `dist/`)

---

## Routes

| Route | Component | Purpose |
|---|---|---|
| `/` | `src/pages/LandingPage.tsx` | Split hero (`Know the true cost. / Skip the guesswork. / Own the decision.`), RBI Guidelines brief, and expandable preview cards (`04`, `02`, `03`). |
| `/auth` | `src/pages/AuthPage.tsx` | Sign-up / Sign-in (`Google`, `Apple`, `Email`), currently calling `loginOrSignup` in `RadarContext` and navigating to `/app`. |
| `/app` | `src/pages/DashboardHubPage.tsx` | 8-tab Financial Command Center grid, Profile dropdown menu, Upcoming Features section, and StarkMinimalFooter. |
| `/app?trap=1` … `8` | `src/components/traps/TrapRenderer.tsx` | Direct deep-links to any of the 8 modules. |

---

## Where to Wire Backend APIs

Currently all persistence uses browser `localStorage` (`silent_debt_radar_v1_state`) inside **`src/context/RadarContext.tsx`**:

1. **Auth & Session (`src/pages/AuthPage.tsx`, `src/context/RadarContext.tsx`)**
   - `loginOrSignup(payload)` & `logout()` manage `UserSession` (`signedIn`, `firstName`, `lastName`, `email`, `provider`, `onboardingCompleted`).
   - Replace client-side `localStorage` session handling with JWT/session endpoints + OAuth callbacks.
2. **User Financial State (`src/context/RadarContext.tsx` & `src/types/radar.ts`)**
   - Data models: `EssentialsProfile`, `BnplLoanItem`, `CreditCardItem`, `PersonalIouItem`.
   - Context actions ready to back with REST/GraphQL endpoints:
     - `updateEssentials(patch)`
     - `addLoan(loan)`, `markLoanKilled(id, redirectToBuffer)`, `deleteLoan(id)`
     - `upsertCard(card)`, `addCard(card)`
     - `addIou(iou)`, `advanceIouMilestone(id)`
     - `resetDemoData()`
3. **RBI Digital Lending Apps (DLA) Register (`src/data/rbiLenders.ts`)**
   - Seeded dataset `RBI_LENDERS` (`14` entries) + `checkLenderWhitelist(query)` helper for Tab 4 (`Trap4RbiShield`).
   - Replace or sync `RBI_LENDERS` from a backend RBI DLA lookup service.
4. **Client Calculation Engine (`src/utils/finance.ts`)**
   - Pure calculation helpers (`computeSafeToSpend`, `buildCollisionTimeline`, `computeMinimumDueImpact`, `computeTrueCostXRay`, `computeEscapePlan`, `computeCardUtilization`, `parseSmsBillText`) shared by the UI.

---

## Project Structure

```text
public/
  rinocular-logo.png          # Transparent shield logo asset
  _redirects                  # SPA fallback for static hosts
src/
  App.tsx                     # React Router routes (/, /auth, /app)
  index.css                   # Theme surfaces, frosted-glass & hover-sweep styles
  types/radar.ts              # Shared TypeScript interfaces
  context/RadarContext.tsx    # App state & localStorage persistence (swap with API)
  data/rbiLenders.ts          # Seeded RBI DLA whitelist dataset
  utils/finance.ts            # Pure debt, GST, APR, collision & CIBIL math helpers
  pages/
    LandingPage.tsx           # /
    AuthPage.tsx              # /auth
    DashboardHubPage.tsx      # /app
  components/
    BrandLogo.tsx             # Header/footer Rinocular mark + wordmark
    CurrencyMatrixBackground.tsx # /app falling currency-matrix canvas
    GuardNetUpcoming.tsx      # Upcoming Features 3-card showcase
    InfoHint.tsx              # Portal-rendered [i] field guide tooltips
    StarkMinimalFooter.tsx    # Footer + Go to Home Page auth-aware routing
    traps/
      TrapRenderer.tsx        # Module switcher (Traps 1..8)
      Traps1to4.tsx           # Tabs 1-4 UIs
      Traps5to8.tsx           # Tabs 5-8 UIs
RinocularBackground.tsx       # Standalone background component export
```
