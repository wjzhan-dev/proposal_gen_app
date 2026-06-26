-- =============================================
-- Proposal Generation Platform — Initial Schema
-- Safe first-run migration (no destructive ops)
-- =============================================

-- PROFILES TABLE (extends Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name  TEXT,
  company    TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- PROPOSALS TABLE
CREATE TABLE IF NOT EXISTS public.proposals (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title                    TEXT NOT NULL DEFAULT 'Untitled Proposal',
  client_name              TEXT DEFAULT '',
  client_email             TEXT DEFAULT '',
  client_company           TEXT DEFAULT '',
  user_description         TEXT DEFAULT '',
  content                  JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_amount             INTEGER NOT NULL DEFAULT 0,
  status                   TEXT NOT NULL DEFAULT 'draft'
                           CHECK (status IN ('draft', 'published')),
  public_slug              TEXT UNIQUE DEFAULT NULL,
  signature_data           TEXT DEFAULT NULL,
  signed_at                TIMESTAMPTZ DEFAULT NULL,
  payment_status           TEXT NOT NULL DEFAULT 'unpaid'
                           CHECK (payment_status IN ('unpaid', 'processing', 'paid', 'failed')),
  stripe_payment_intent_id TEXT DEFAULT NULL,
  paid_at                  TIMESTAMPTZ DEFAULT NULL,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_proposals_user_id ON public.proposals(user_id);
CREATE INDEX IF NOT EXISTS idx_proposals_public_slug ON public.proposals(public_slug) WHERE public_slug IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_proposals_status ON public.proposals(status);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_proposals_updated_at
  BEFORE UPDATE ON public.proposals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Proposals: owner has full access
CREATE POLICY "Users can view own proposals"
  ON public.proposals FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create proposals"
  ON public.proposals FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own proposals"
  ON public.proposals FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own proposals"
  ON public.proposals FOR DELETE
  USING (auth.uid() = user_id);

-- Public read for published proposals (enables client-facing pages)
CREATE POLICY "Anyone can view published proposals"
  ON public.proposals FOR SELECT
  USING (status = 'published' AND public_slug IS NOT NULL);
