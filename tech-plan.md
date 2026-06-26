# Proposal Generation Platform — Implementation Plan

## Context

Building a full-stack proposal generation platform from scratch. The proposal template follows an **Apple-style minimalistic design** — clean typography, generous whitespace, subtle shadows, and a monochrome palette with a single blue accent. The goal is to build a web app where users sign in, describe an event, get an AI-generated proposal using this template, publish it as a public URL, and let clients sign + pay on that page.

**Tech decisions confirmed:**
- Next.js 14+ App Router, TypeScript, Tailwind CSS
- Supabase Auth + PostgreSQL
- DeepSeek V4 Pro for AI text generation (via OpenAI SDK with custom base URL)
- Canvas-based draw signature
- Stripe payments (fixed amount from proposal)
- One-shot AI generation (paste description → full proposal → manual edit)
- Cloudflare Pages hosting
- Apple-style minimalistic proposal template

---

## Project Folder Structure (Standardized Next.js App Router)

```
proposal_gen_app/
├── .env.local
├── .env.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── postcss.config.mjs
│
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx                       # Root layout (providers, fonts, metadata)
│   │   ├── page.tsx                         # Landing → redirect based on auth
│   │   │
│   │   ├── (auth)/                          # Route group: unauthenticated pages
│   │   │   ├── layout.tsx                   # Auth layout (centered card, no chrome)
│   │   │   ├── signin/
│   │   │   │   └── page.tsx                 # Supabase Auth UI
│   │   │   └── signup/
│   │   │       └── page.tsx                 # Registration (or merged with signin)
│   │   │
│   │   ├── (dashboard)/                     # Route group: authenticated pages
│   │   │   ├── layout.tsx                   # Protected layout (sidebar + navbar)
│   │   │   ├── dashboard/
│   │   │   │   ├── page.tsx                 # Proposals list (card grid)
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx             # Create with AI (description → generate)
│   │   │   │   └── proposals/
│   │   │   │       └── [id]/
│   │   │   │           └── page.tsx         # Edit/publish proposal
│   │   │   └── settings/
│   │   │       └── page.tsx                 # User profile/settings
│   │   │
│   │   ├── p/                               # Public pages (no auth)
│   │   │   └── [slug]/
│   │   │       ├── page.tsx                 # Public proposal (view + sign + pay)
│   │   │       └── success/
│   │   │           └── page.tsx             # Success animation
│   │   │
│   │   └── api/                             # API routes
│   │       ├── auth/
│   │       │   └── callback/
│   │       │       └── route.ts             # Supabase auth callback
│   │       ├── proposals/
│   │       │   ├── route.ts                 # GET (list) + POST (create)
│   │       │   └── [id]/
│   │       │       └── route.ts             # GET + PUT + DELETE
│   │       ├── generate/
│   │       │   └── route.ts                 # POST — AI proposal generation
│   │       ├── stripe/
│   │       │   ├── create-payment-intent/
│   │       │   │   └── route.ts             # POST
│   │       │   └── webhook/
│   │       │       └── route.ts             # POST
│   │       └── signature/
│   │           └── route.ts                 # POST — save signature
│   │
│   ├── components/
│   │   ├── ui/                              # Design-system primitives
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── card.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── spinner.tsx
│   │   │   ├── skeleton.tsx
│   │   │   └── dialog.tsx
│   │   ├── layout/
│   │   │   ├── navbar.tsx
│   │   │   ├── sidebar.tsx
│   │   │   └── dashboard-layout.tsx
│   │   ├── proposal/                        # Apple-style template components
│   │   │   ├── ProposalTemplate.tsx          # Orchestrator — renders all sections
│   │   │   ├── CoverSection.tsx
│   │   │   ├── IntroSection.tsx
│   │   │   ├── TeamSection.tsx
│   │   │   ├── OverviewSection.tsx
│   │   │   ├── DetailsSection.tsx
│   │   │   ├── ScheduleSection.tsx
│   │   │   ├── ActivitiesSection.tsx
│   │   │   ├── AwardsSection.tsx
│   │   │   ├── MenuSection.tsx
│   │   │   ├── BudgetSection.tsx
│   │   │   ├── ClosingSection.tsx
│   │   │   └── ProposalEditor.tsx           # Tab-per-section inline editing
│   │   ├── signature/
│   │   │   ├── SignaturePad.tsx
│   │   │   └── SignatureDisplay.tsx
│   │   ├── payment/
│   │   │   ├── PaymentButton.tsx
│   │   │   └── PaymentForm.tsx
│   │   └── animations/
│   │       ├── SuccessAnimation.tsx
│   │       └── Confetti.tsx
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                    # Browser client
│   │   │   ├── server.ts                    # Server client (cookies)
│   │   │   └── middleware.ts                # Auth helper
│   │   ├── stripe/
│   │   │   └── client.ts                    # Stripe SDK init
│   │   ├── deepseek.ts                      # OpenAI SDK → DeepSeek API
│   │   ├── utils.ts                         # cn(), formatCurrency(), slug generation
│   │   ├── types.ts                         # ProposalContent, Section, TableRow
│   │   └── constants.ts                     # Design tokens, section definitions
│   │
│   ├── hooks/
│   │   ├── useUser.ts
│   │   ├── useProposal.ts
│   │   └── useDebounce.ts
│   │
│   └── middleware.ts                        # Supabase session refresh
│
├── public/
│   └── images/                              # Static icons, placeholder images
│
└── supabase/
    └── migrations/
        └── 001_initial_schema.sql
```

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                  Cloudflare Pages                     │
│  ┌──────────┐  ┌───────────┐  ┌──────────────────┐  │
│  │ /signin  │  │ /dashboard │  │ /p/[slug]        │  │
│  │ Auth UI  │  │ Proposals  │  │ Public (no auth) │  │
│  └────┬─────┘  └─────┬─────┘  └────────┬─────────┘  │
│       │              │                  │             │
│  ┌────▼──────────────▼──────────────────▼─────────┐  │
│  │              Next.js API Routes                 │  │
│  │  /api/generate  /api/proposals  /api/stripe/*   │  │
│  └────┬──────────────┬──────────────────┬─────────┘  │
└───────┼──────────────┼──────────────────┼────────────┘
        │              │                  │
   ┌────▼────┐   ┌────▼────┐      ┌─────▼─────┐
   │ DeepSeek│   │ Supabase│      │  Stripe   │
   │  V4 Pro │   │  (Auth  │      │ (Payments)│
   │  (AI)   │   │  + DB)  │      └───────────┘
   └─────────┘   └─────────┘
```

**Route groups used:**
- `(auth)/` — groups signin/signup under a centered-card layout (no sidebar)
- `(dashboard)/` — groups all dashboard pages under a protected sidebar+navbar layout
- `p/` — outside any group; public, no chrome, no auth

---

## Database Schema (Supabase PostgreSQL)

### Tables

**profiles** — extends Supabase auth.users
- `id` UUID PK → auth.users(id)
- `full_name` TEXT
- `company` TEXT
- `avatar_url` TEXT
- `created_at`, `updated_at` TIMESTAMPTZ

**proposals** — core entity
- `id` UUID PK (gen_random_uuid)
- `user_id` UUID FK → auth.users(id)
- `title` TEXT
- `client_name`, `client_email`, `client_company` TEXT
- `user_description` TEXT (original 1-2 paragraph input)
- `content` JSONB (11-section proposal content — see types below)
- `total_amount` INTEGER (cents, USD)
- `status` TEXT: 'draft' | 'published'
- `public_slug` TEXT UNIQUE
- `signature_data` TEXT (base64 PNG data URL)
- `signed_at` TIMESTAMPTZ
- `payment_status` TEXT: 'unpaid' | 'processing' | 'paid' | 'failed'
- `stripe_payment_intent_id` TEXT
- `paid_at` TIMESTAMPTZ
- `created_at`, `updated_at` TIMESTAMPTZ

### RLS Policies
- Profiles: users can view/update their own
- Proposals: users have full CRUD on their own; **anyone can SELECT published proposals** (for public page)
- Auto-create profile trigger on auth signup

### Content JSONB Structure
```typescript
interface ProposalContent {
  sections: {
    slug: string;      // "cover", "intro", "team", "overview", "details",
                       // "schedule", "activities", "awards", "menu",
                       // "budget", "closing"
    title: string;
    content: string;
    subtitle?: string;
    details?: Record<string, string>[];
    items?: string[];
    rows?: { label: string; description: string; quantity: number; unitPrice: number; total: number }[];
  }[];
  totalAmount?: number;
}
```

---

## Application Routes

| Route | Auth | Purpose |
|-------|------|---------|
| `/` | No | Landing → redirect to /dashboard or /signin |
| `/signin` | No | Supabase Auth (email/password + Google OAuth) |
| `/signup` | No | Registration (or merged with signin) |
| `/dashboard` | Yes | List all user's proposals |
| `/dashboard/new` | Yes | AI generation flow (paste description → generate) |
| `/dashboard/proposals/[id]` | Yes | Edit proposal sections, publish |
| `/dashboard/settings` | Yes | User profile/settings |
| `/p/[slug]` | **No** | Public proposal (view + sign + pay) |
| `/p/[slug]/success` | **No** | Success animation after signing + paying |

### API Routes

| Route | Method | Auth | Purpose |
|-------|--------|------|---------|
| `/api/auth/callback` | GET | No | Supabase auth callback |
| `/api/proposals` | GET/POST | Yes | List / create proposals |
| `/api/proposals/[id]` | GET/PUT/DELETE | Yes | Single proposal CRUD |
| `/api/generate` | POST | Yes | AI proposal generation (DeepSeek) |
| `/api/stripe/create-payment-intent` | POST | No | Create Stripe PaymentIntent |
| `/api/stripe/webhook` | POST | No | Stripe webhook handler |
| `/api/signature` | POST | No | Save client signature |

---

## Apple-Style Minimalistic Template Design

### Design Tokens

```
Colors:
  Background:        #FFFFFF (white)
  Surface:           #F5F5F7 (light gray — card backgrounds, alternate sections)
  Text Primary:      #1D1D1F (near-black — headings)
  Text Secondary:    #6E6E73 (medium gray — body text)
  Text Tertiary:     #AEAEB2 (light gray — captions, labels)
  Accent:            #0071E3 (Apple blue — links, buttons, highlights)
  Divider:           #D2D2D7 (1px borders, separators)
  Success:           #34C759 (green — payment confirmation)

Typography (system font stack — no Google Fonts needed):
  Headings:  -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif
  Body:      -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif
  Mono:      "SF Mono", SFMono-Regular, ui-monospace, monospace

Sizing:
  Section padding:   py-24 md:py-32 (96–128px vertical)
  Container:         max-w-4xl (896px) or max-w-5xl (1024px) for wide tables
  Heading sizes:     text-5xl (cover), text-3xl (section titles), text-xl (subsections)
  Body size:         text-base or text-lg leading-relaxed
  Card radius:       rounded-2xl (16px) or rounded-3xl (24px)
  Shadow:            shadow-sm or shadow-md (subtle, never heavy)
```

### Template Sections (11 total)

All sections are presentational, receive their data as props, and render within `max-w-4xl mx-auto` containers with `py-24` vertical spacing. No decorative SVG elements — the design relies on typography, whitespace, and subtle cards.

1. **CoverSection** — Full-viewport hero. Centered proposal title in `text-5xl md:text-6xl lg:text-7xl` bold, subtitle in `text-xl text-secondary`, subtle gradient background (`from-white via-gray-50 to-white`), large bottom padding. No decorative shapes — just typography and space.

2. **IntroSection** — "Introduction" / "Preface" — Two-column layout on desktop (single column on mobile). Large `text-3xl` section heading, body text in `text-lg leading-relaxed text-secondary`. Extreme whitespace around text blocks.

3. **TeamSection** — "Our Team" — Clean profile cards: large circular photo placeholder (gray circle), name in bold below, title/role in `text-secondary`. Cards in a centered flex row with generous gaps. No colored bars or decorations.

4. **OverviewSection** — "Event Overview" — Large hero text area followed by 3 stat cards in a row. Each stat card: white background, `rounded-2xl`, `shadow-sm`, large number in accent blue, label in `text-secondary`. Clean and minimal.

5. **DetailsSection** — "Key Details" — Simple two-column grid. Left column: label in `text-secondary` (small caps style). Right column: value in primary text. Generous row spacing with 1px `#D2D2D7` dividers between rows. No background colors on labels.

6. **ScheduleSection** — "Schedule / Timeline" — Clean vertical list. Each item: time in `text-secondary` on the left, event name in bold, brief description below. Subtle 1px left-border line connecting items, no colored dots or accents. Minimal timeline.

7. **ActivitiesSection** — "Activities" — Card grid (2-column on desktop, 1 on mobile). Each card: white, `rounded-2xl`, `shadow-sm`, subtle top border (2px, accent blue on hover), title in bold, description in `text-secondary`. Clean hover: slight scale + shadow increase.

8. **AwardsSection** — "Awards & Recognition" — Three-column card layout. Each card: centered, white, `rounded-2xl`, award name in bold, description below. No gold/silver/bronze colors — single accent used sparingly. Icons as thin-line SVGs (or emoji).

9. **MenuSection** — "Food & Beverage" — Clean stacked cards for each menu category. Category name in bold on white card with `shadow-sm`, items listed below with prices right-aligned in `text-secondary`. Minimal borders.

10. **BudgetSection** — "Budget" — Clean table with minimal styling. Header row: `text-secondary` small caps, no background fill. Data rows: alternating white/`#F5F5F7` backgrounds (subtle). Total row: bold, with a single 1px line above. No colored backgrounds. Currency right-aligned.

11. **ClosingSection** — "Thank You" — Centered, massive whitespace. "Thank You" in `text-6xl` bold, contact details below in `text-secondary`, subtle "We look forward to working with you" in body text. No frames or decorative borders.

### Interactive Components
- **ProposalTemplate** — renders all 11 sections in order, handles `@media print` CSS (page breaks, margins)
- **SignaturePad** — HTML5 Canvas with PointerEvent API, 500×200px, save as PNG base64, styled minimally with 1px border and rounded corners
- **PaymentForm** — Stripe Elements wrapper (`<PaymentElement>` + confirm), white card with `shadow-sm` and `rounded-2xl`
- **SuccessAnimation** — canvas-confetti bursts + SVG animated checkmark, white background, clean typography
- **ProposalEditor** — tab-per-section inline editing, auto-save on blur, minimal form styling

---

## AI Integration (DeepSeek V4 Pro)

**Approach:** OpenAI SDK (`openai` npm package) configured with `baseURL: 'https://api.deepseek.com/v1'`. DeepSeek provides an OpenAI-compatible API, so the SDK works seamlessly — just point it at DeepSeek's endpoint.

**Flow:**
1. User pastes 1-2 paragraph description on `/dashboard/new`
2. Frontend calls `POST /api/generate` with `{ description }`
3. Server uses OpenAI SDK (pointed at DeepSeek) to send a structured prompt requesting JSON with all 11 sections filled
4. DeepSeek returns `response_format: { type: 'json_object' }` with full `ProposalContent`
5. Server creates proposal record in Supabase, returns it to client
6. Client redirects to `/dashboard/proposals/[id]` for editing

**Implementation (`lib/deepseek.ts`):**

```typescript
import OpenAI from 'openai';

const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY!,
  baseURL: 'https://api.deepseek.com/v1',
});

export async function generateProposalContent(
  description: string
): Promise<ProposalContent> {
  const response = await deepseek.chat.completions.create({
    model: 'deepseek-v4-pro',
    messages: [
      {
        role: 'system',
        content: `You are a professional proposal writer. Generate clean, 
minimalist, Apple-style proposal content. Be concise and elegant.`,
      },
      {
        role: 'user',
        content: `Generate a complete event proposal based on this description:
"${description}"

Return a JSON object with this structure:
{
  "proposalTitle": "...",
  "sections": [
    { "slug": "cover", "title": "...", "subtitle": "...", "content": "..." },
    { "slug": "intro", "title": "Introduction", "content": "..." },
    { "slug": "team", "title": "Our Team", "content": "...", "details": [...] },
    ... (all 11 sections)
  ],
  "totalAmount": 0
}`,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
    max_tokens: 8000,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error('No content generated');
  return JSON.parse(content) as ProposalContent;
}
```

**Prompt strategy:** System prompt defines professional proposal writer persona with an Apple-minimal tone (concise, elegant, confident). User prompt includes the description + exact JSON schema. For budget, AI auto-generates line items and calculates totals.

---

## Stripe Integration

**Flow:**
1. Client views `/p/[slug]`, sees proposal, draws signature
2. After signing, payment section unlocks
3. Client clicks "Pay Now" → `POST /api/stripe/create-payment-intent` returns `clientSecret`
4. Stripe Elements renders card input → `stripe.confirmPayment()`
5. Webhook at `/api/stripe/webhook` receives `payment_intent.succeeded` → updates DB
6. Page auto-redirects to success page when both signature AND payment complete

**Environment variables needed:**
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`

---

## E-Signature Implementation

- HTML5 Canvas with `PointerEvent` (unified mouse + touch)
- `touchAction: 'none'` to prevent scroll on mobile
- 500×200px canvas, CSS scales to container
- Styled with 1px `#D2D2D7` border, `rounded-xl`, subtle `shadow-sm`
- "Sign above" placeholder label in `text-tertiary`
- "Clear" and "Save Signature" buttons in Apple-button style
- On save: converts canvas to PNG data URL → `POST /api/signature` → stored in DB
- Saved signature displayed as `<img>` with "Change" option

---

## Success Animation

- Full-screen white overlay (not colored gradient — minimal)
- `canvas-confetti`: bursts from left/right corners for 2.5s (subtle, not overwhelming)
- SVG checkmark: animated `stroke-dashoffset` in accent blue (`#0071E3`)
- Large "Proposal Accepted" heading in `text-5xl` bold, fades in
- "Thank you for your signature and payment" in `text-secondary`
- "Download PDF" button in Apple-blue style (triggers `window.print()`)

---

## Implementation Order

### Phase 1: Foundation
1. `npx create-next-app` with TypeScript + Tailwind + App Router + `src/` directory
2. Install dependencies: `openai`, `@supabase/supabase-js`, `@supabase/ssr`, `stripe`, `@stripe/stripe-js`, `@stripe/react-stripe-js`, `canvas-confetti`, `nanoid`
3. Create `lib/types.ts`, `lib/utils.ts`, `lib/constants.ts` (design tokens + section definitions)
4. Set up Supabase clients: `lib/supabase/client.ts`, `lib/supabase/server.ts`, `lib/supabase/middleware.ts`
5. Run SQL migration in Supabase (profiles + proposals tables, RLS, auto-profile trigger)
6. Build `(auth)/signin/page.tsx` + `(auth)/signup/page.tsx` with Supabase Auth UI
7. Create `app/api/auth/callback/route.ts`
8. Create `src/middleware.ts` for session refresh + dashboard route protection
9. Build `(dashboard)/layout.tsx` — protected layout with sidebar + navbar

### Phase 2: Template Design (Apple Minimalism)
10. Create `globals.css` — Apple system font stack, page layout, print styles, keyframe animations, Tailwind base overrides
11. Build all 11 template section components (CoverSection through ClosingSection) with Apple-minimal styling:
    - Pure white backgrounds, `max-w-4xl` containers, `py-24` spacing
    - System fonts, `text-primary`/`text-secondary` color tokens
    - White cards with `rounded-2xl` + `shadow-sm`
    - Clean tables with minimal 1px dividers
12. Build `ProposalTemplate.tsx` orchestrator — renders all 11 sections, print CSS

### Phase 3: AI Generation
13. Create `lib/deepseek.ts` — OpenAI SDK wrapper pointed at `https://api.deepseek.com/v1`
14. Build `app/api/generate/route.ts` — POST handler with structured prompting
15. Build `(dashboard)/dashboard/new/page.tsx` — description textarea → loading → redirect to editor

### Phase 4: Dashboard & Editing
16. Build `app/api/proposals/route.ts` (GET list + POST create)
17. Build `app/api/proposals/[id]/route.ts` (GET + PUT + DELETE)
18. Build `(dashboard)/dashboard/page.tsx` — proposals card grid with status badges
19. Build `ProposalEditor.tsx` — tab-per-section editing with auto-save (debounced PUT)
20. Build `(dashboard)/dashboard/proposals/[id]/page.tsx` — edit page with preview/edit toggle
21. Publish flow: generate unique slug via `nanoid(12)`, set `status='published'`, update DB

### Phase 5: Public Page
22. Build `p/[slug]/page.tsx` — fetch by slug, render ProposalTemplate, conditionally show signature + payment sections
23. Ensure RLS policy allows public SELECT on published proposals

### Phase 6: Signature
24. Build `SignaturePad.tsx` + `SignatureDisplay.tsx` with Apple-minimal styling
25. Build `app/api/signature/route.ts` — POST handler
26. Integrate signature into public page

### Phase 7: Payments
27. Set up `lib/stripe/client.ts` (server-side Stripe init)
28. Build `app/api/stripe/create-payment-intent/route.ts`
29. Build `app/api/stripe/webhook/route.ts`
30. Build `PaymentForm.tsx` with Stripe Elements, Apple-minimal card style
31. Integrate payment into public page

### Phase 8: Success & Polish
32. Build `Confetti.tsx` + `SuccessAnimation.tsx` (minimal white overlay style)
33. Build `p/[slug]/success/page.tsx`
34. End-to-end testing of full flow

### Phase 9: Deployment
35. Configure `@cloudflare/next-on-pages` adapter
36. Set up `wrangler.toml`
37. Deploy to Cloudflare Pages, configure all env vars in dashboard
38. Register Stripe webhook endpoint for production URL

---

## Dependencies

**Production:**
| Package | Purpose |
|---------|---------|
| `next` ^14.2 | Framework |
| `react`, `react-dom` ^18.3 | UI |
| `typescript` ^5 | Type safety |
| `tailwindcss` ^3.4 | Styling |
| `openai` ^4 | DeepSeek API via OpenAI SDK (baseURL override) |
| `@supabase/supabase-js` ^2.45 | Supabase client |
| `@supabase/ssr` ^0.5 | Server-side auth helpers |
| `stripe` ^17 | Stripe server SDK |
| `@stripe/stripe-js` ^5 | Stripe client loader |
| `@stripe/react-stripe-js` ^3 | Stripe React components |
| `canvas-confetti` ^1.9 | Success confetti |
| `nanoid` ^5 | URL slug generation |

**Dev:**
| Package | Purpose |
|---------|---------|
| `@types/react`, `@types/node` | Type defs |
| `@types/canvas-confetti` | Confetti type defs |
| `@cloudflare/next-on-pages` | Cloudflare adapter |
| `wrangler` | Cloudflare CLI |
| `eslint-config-next` | Linting |

---

## Verification

1. Sign up/sign in flow works end-to-end via Supabase Auth
2. Create proposal: describe event → AI generates 11-section content → redirects to editor
3. Edit each section, update budget, publish → generates unique public slug
4. Visit public URL in incognito: proposal renders with full Apple-minimal template design, no auth
5. Draw signature on canvas → saves to DB → signature display appears
6. Stripe payment: create PaymentIntent → enter test card → payment succeeds
7. Webhook fires → proposal marked paid → auto-redirect to success page
8. Success animation: confetti + animated SVG checkmark in accent blue + download button
9. Print/download generates proper A4-formatted PDF via browser print
10. Deploy to Cloudflare Pages, test production URL end-to-end
