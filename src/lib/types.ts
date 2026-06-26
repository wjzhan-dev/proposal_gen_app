// ============================================================
// Core TypeScript interfaces for the Proposal Generation Platform
// ============================================================

/** A single section within a proposal (11 total) */
export interface ProposalSection {
  slug: SectionSlug;
  title: string;
  content: string;
  subtitle?: string;
  /** Key-value detail pairs (e.g., Date, Venue, Dress Code) */
  details?: DetailItem[];
  /** List items (e.g., activities, awards) */
  items?: string[];
  /** Budget table rows */
  rows?: BudgetRow[];
}

export type SectionSlug =
  | 'cover'
  | 'intro'
  | 'team'
  | 'overview'
  | 'details'
  | 'schedule'
  | 'activities'
  | 'awards'
  | 'menu'
  | 'budget'
  | 'closing';

export interface DetailItem {
  label: string;
  value: string;
}

export interface BudgetRow {
  label: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

/** The full AI-generated proposal content stored as JSONB */
export interface ProposalContent {
  title: string;
  sections: ProposalSection[];
  totalAmount: number; // in dollars (decimal)
}

/** Database row shape (mirrors public.proposals) */
export interface Proposal {
  id: string;
  user_id: string;
  title: string;
  client_name: string;
  client_email: string;
  client_company: string;
  user_description: string;
  content: ProposalContent;
  total_amount: number; // cents
  status: 'draft' | 'published';
  public_slug: string | null;
  signature_data: string | null;
  signed_at: string | null;
  payment_status: 'unpaid' | 'processing' | 'paid' | 'failed';
  stripe_payment_intent_id: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

/** User profile (extends Supabase auth.users) */
export interface Profile {
  id: string;
  full_name: string | null;
  company: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}
