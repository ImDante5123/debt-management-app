# Design Guidelines: Debt Manager Mobile Web App

## Design Approach
**System:** Material Design with Fintech UI Principles  
**Rationale:** Information-dense financial application requiring clarity, trust, and efficient data display on mobile screens. Drawing inspiration from Mint, YNAB, and modern fintech apps for mobile-first financial management.

**Key Principles:**
- Trust through clarity: Clean data presentation with clear visual hierarchy
- Mobile-first interactions: Touch-friendly targets, swipe gestures
- Scannable information: Dense data without overwhelming users
- Action-oriented: Quick access to primary tasks (add debt, log payment)

## Color Palette

**Light Mode:**
- Primary: 220 85% 55% (Trustworthy blue)
- Success: 145 65% 45% (Positive progress)
- Warning: 35 90% 55% (Attention for high interest)
- Error: 0 75% 55% (Overdue/alerts)
- Background: 220 15% 98%
- Surface: 0 0% 100%
- Text Primary: 220 15% 15%
- Text Secondary: 220 10% 45%

**Dark Mode:**
- Primary: 220 80% 65%
- Success: 145 60% 50%
- Warning: 35 85% 60%
- Error: 0 70% 60%
- Background: 220 15% 8%
- Surface: 220 12% 12%
- Text Primary: 220 15% 95%
- Text Secondary: 220 10% 70%

## Typography
**Font Family:** Inter (Google Fonts) for UI, JetBrains Mono for financial numbers  
**Scale:**
- Hero numbers: text-4xl font-bold (total debt, payoff estimates)
- Section headers: text-xl font-semibold
- Card titles: text-lg font-medium
- Body/labels: text-sm font-normal
- Financial data: text-base font-mono (for number alignment)
- Caption/metadata: text-xs text-secondary

## Layout System
**Spacing Units:** Tailwind 2, 3, 4, 6, 8, 12, 16  
**Container:** max-w-md mx-auto px-4 (optimized for mobile)  
**Grid:** Single column on mobile, optional 2-column for tablet (md:grid-cols-2)  
**Card spacing:** p-4 gap-3 for content, p-6 for larger cards  
**Section spacing:** space-y-6 for stacked sections

## Component Library

### Navigation
**Bottom Navigation Bar (Mobile):**
- Fixed bottom bar with 4 tabs: Debts, Strategies, Payments, Settings
- Icons + labels, active state with primary color fill
- Height: h-16 with safe-area-inset-bottom for iOS

**Top App Bar:**
- Sticky header with page title, total debt summary
- Action buttons (+ Add Debt) in top-right
- Height: h-14 with shadow-sm

### Debt Cards
**Individual Debt Card:**
- Surface background with rounded-xl border
- Header: Debt name (bold) + menu icon
- Key metrics in 2-column grid:
  - Balance (large, primary)
  - Interest rate (with warning color if >10%)
  - Minimum payment
  - Next due date
- Progress bar showing payoff progress
- Quick actions: "Log Payment" button (primary)
- Expandable section for payment history

### Data Display
**Summary Cards (Dashboard):**
- Compact stat cards in grid
- Large number (text-3xl) with label below
- Icon in top-right corner
- Subtle gradient background for visual interest

**Payment Breakdown Table:**
- Compact table with alternating row colors
- Fixed header row
- Columns: Date, Amount, Principal, Interest, Balance
- Mobile: Stack columns vertically on narrow screens

**Strategy Comparison:**
- Horizontal swipe carousel of strategy cards
- Each card shows: Strategy name, total interest, payoff date
- Visual indicator for recommended strategy
- Tap to expand for detailed breakdown

### Forms & Inputs
**Add/Edit Debt Form:**
- Floating label inputs with validation states
- Currency inputs with $ prefix
- Percentage inputs with % suffix
- Date pickers for due dates
- Form actions: Primary "Save" + ghost "Cancel"

**Payment Logger:**
- Modal/bottom sheet on mobile
- Quick amount buttons ($50, $100, Minimum, Full)
- Date picker (defaults to today)
- Confirmation before logging

### Buttons
**Variants:**
- Primary: Solid with primary color, white text
- Secondary: Outline with primary border
- Ghost: Text only for tertiary actions
- Danger: Red for delete actions

**Sizing:**
- Default: h-10 px-4 text-sm (thumb-friendly 44px min)
- Large: h-12 px-6 text-base (for primary CTAs)
- Small: h-8 px-3 text-xs (for inline actions)

### Visual Feedback
**Empty States:**
- Centered illustration or icon
- Encouraging message
- Primary action button to add first debt

**Loading States:**
- Skeleton screens for card loading
- Spinner for calculations
- Shimmer effect for progressive loading

**Success/Error Toasts:**
- Top toast notifications
- Auto-dismiss after 3s
- Action button for undo where applicable

## Animations
**Minimal Motion:**
- Card entry: Subtle fade + translate (150ms)
- Navigation transitions: Slide (200ms)
- Number updates: Count-up animation for totals
- NO decorative animations or parallax effects

## Mobile-Specific Considerations
**Touch Interactions:**
- Minimum 44px touch targets
- Swipe to delete on payment history items
- Pull-to-refresh on debt list
- Swipe between strategy cards

**Safe Areas:**
- Bottom navigation respects safe-area-inset
- Full-height modals account for notch/status bar

**PWA Features:**
- App icon and splash screen
- Offline data persistence
- Add to home screen prompt

## Images
**Hero/Illustration Usage:** NO large hero image - this is a data-dense utility app. Use subtle background gradients or patterns instead.

**Icons:** Material Icons via CDN for consistency across navigation, actions, and status indicators. Use outlined style for modern, clean appearance.