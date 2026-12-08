-- BackToYou Initial Database Schema & Row Level Security
-- Tagline: "Your item comes back to you."

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Shared updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT UNIQUE,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  reward_points INTEGER NOT NULL DEFAULT 0 CHECK (reward_points >= 0),
  is_suspended BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

CREATE TRIGGER trg_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Auto-create a profile row whenever a new auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Helper function to check admin role without triggering RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_suspended = FALSE
  );
$$;

-- 2. REPORTS
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL CHECK (report_type IN ('lost', 'found')),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  color TEXT,
  brand TEXT,
  event_date DATE NOT NULL,
  location_name TEXT NOT NULL,
  approx_lat DOUBLE PRECISION,
  approx_lng DOUBLE PRECISION,
  description TEXT NOT NULL,
  public_image_url TEXT,
  original_image_path TEXT,
  private_secret_detail TEXT,
  private_hint TEXT,
  ai_tags TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'open' CHECK (
    status IN ('open', 'processing', 'match_found', 'claim_pending', 'verified', 'recovered', 'closed')
  ),
  is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_user_id ON public.reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_type_status ON public.reports(report_type, status);
CREATE INDEX IF NOT EXISTS idx_reports_category ON public.reports(category);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON public.reports(created_at DESC);

CREATE TRIGGER trg_reports_updated_at
BEFORE UPDATE ON public.reports
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Safe public view omitting private verification details and restricted original paths
CREATE OR REPLACE VIEW public.public_reports AS
SELECT
  id,
  user_id,
  report_type,
  title,
  category,
  color,
  brand,
  event_date,
  location_name,
  approx_lat,
  approx_lng,
  description,
  public_image_url,
  ai_tags,
  status,
  created_at,
  updated_at
FROM public.reports
WHERE is_flagged = FALSE;

-- 3. MATCHES
CREATE TABLE IF NOT EXISTS public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lost_report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  found_report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  confidence_score NUMERIC(5,2) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 100),
  category_score NUMERIC(5,2),
  description_score NUMERIC(5,2),
  visual_score NUMERIC(5,2),
  color_brand_score NUMERIC(5,2),
  location_score NUMERIC(5,2),
  date_score NUMERIC(5,2),
  explanation JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'claimed', 'dismissed', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_matches_pair UNIQUE (lost_report_id, found_report_id)
);

CREATE INDEX IF NOT EXISTS idx_matches_lost_report ON public.matches(lost_report_id);
CREATE INDEX IF NOT EXISTS idx_matches_found_report ON public.matches(found_report_id);
CREATE INDEX IF NOT EXISTS idx_matches_confidence ON public.matches(confidence_score DESC);

CREATE TRIGGER trg_matches_updated_at
BEFORE UPDATE ON public.matches
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. CLAIMS
CREATE TABLE IF NOT EXISTS public.claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES public.matches(id) ON DELETE SET NULL,
  lost_report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  found_report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  claimant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  finder_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'needs_review', 'verified', 'rejected', 'disputed')
  ),
  ai_confidence NUMERIC(5,2),
  ai_recommendation TEXT CHECK (ai_recommendation IN ('approve', 'reject', 'human_review')),
  ai_explanation TEXT,
  reviewer_notes TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_claims_claimant ON public.claims(claimant_id);
CREATE INDEX IF NOT EXISTS idx_claims_finder ON public.claims(finder_id);
CREATE INDEX IF NOT EXISTS idx_claims_status ON public.claims(status);

CREATE TRIGGER trg_claims_updated_at
BEFORE UPDATE ON public.claims
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. VERIFICATION QUESTIONS
CREATE TABLE IF NOT EXISTS public.verification_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id UUID NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE,
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  claimant_answer TEXT,
  ai_match_confidence NUMERIC(5,2),
  is_verified BOOLEAN,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verification_claim ON public.verification_questions(claim_id);
CREATE INDEX IF NOT EXISTS idx_verification_report ON public.verification_questions(report_id);

CREATE TRIGGER trg_verification_questions_updated_at
BEFORE UPDATE ON public.verification_questions
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. MESSAGES
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id UUID NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_claim_created ON public.messages(claim_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_messages_recipient_unread ON public.messages(recipient_id, is_read);

-- 7. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (
    type IN ('match_found', 'claim_submitted', 'verification_result', 'new_message', 'handover_update', 'item_recovered', 'system')
  ),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  link_url TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(user_id, is_read, created_at DESC);

-- 8. REWARDS
CREATE TABLE IF NOT EXISTS public.rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  report_id UUID REFERENCES public.reports(id) ON DELETE SET NULL,
  claim_id UUID REFERENCES public.claims(id) ON DELETE SET NULL,
  points INTEGER NOT NULL CHECK (points >= 0),
  badge_key TEXT CHECK (badge_key IN ('first_finder', 'good_samaritan', 'recovery_hero', 'community_champion')),
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_rewards_user_claim_reason UNIQUE (user_id, claim_id, reason)
);

CREATE INDEX IF NOT EXISTS idx_rewards_user ON public.rewards(user_id, created_at DESC);

-- 9. QR TAGS
CREATE TABLE IF NOT EXISTS public.qr_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  item_category TEXT NOT NULL,
  safe_description TEXT NOT NULL,
  recovery_token TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  scan_count INTEGER NOT NULL DEFAULT 0 CHECK (scan_count >= 0),
  last_scanned_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_qr_tags_user ON public.qr_tags(user_id);
CREATE INDEX IF NOT EXISTS idx_qr_tags_token ON public.qr_tags(recovery_token);

CREATE TRIGGER trg_qr_tags_updated_at
BEFORE UPDATE ON public.qr_tags
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. HANDOVERS
CREATE TABLE IF NOT EXISTS public.handovers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id UUID NOT NULL UNIQUE REFERENCES public.claims(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  finder_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  suggested_location TEXT,
  scheduled_at TIMESTAMPTZ,
  safety_notes TEXT,
  status TEXT NOT NULL DEFAULT 'waiting_for_handover' CHECK (
    status IN (
      'waiting_for_handover',
      'location_suggested',
      'handover_scheduled',
      'finder_confirmed',
      'owner_confirmed',
      'successfully_reunited'
    )
  ),
  finder_confirmed_at TIMESTAMPTZ,
  owner_confirmed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_handovers_owner ON public.handovers(owner_id);
CREATE INDEX IF NOT EXISTS idx_handovers_finder ON public.handovers(finder_id);
CREATE INDEX IF NOT EXISTS idx_handovers_status ON public.handovers(status);

CREATE TRIGGER trg_handovers_updated_at
BEFORE UPDATE ON public.handovers
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 11. AGENT LOGS
CREATE TABLE IF NOT EXISTS public.agent_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID REFERENCES public.reports(id) ON DELETE SET NULL,
  claim_id UUID REFERENCES public.claims(id) ON DELETE SET NULL,
  agent_name TEXT NOT NULL CHECK (
    agent_name IN ('vision', 'matching', 'verification', 'privacy', 'notification', 'handover', 'orchestrator')
  ),
  status TEXT NOT NULL CHECK (status IN ('idle', 'processing', 'completed', 'failed')),
  execution_mode TEXT NOT NULL DEFAULT 'demo' CHECK (execution_mode IN ('live', 'demo')),
  task_description TEXT NOT NULL,
  output_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  error_message TEXT,
  duration_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agent_logs_report ON public.agent_logs(report_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_agent_logs_agent ON public.agent_logs(agent_name, created_at DESC);

-- =====================================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qr_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.handovers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_logs ENABLE ROW LEVEL SECURITY;

-- PROFILES POLICIES
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "profiles_insert_self" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id AND role = 'user');

CREATE POLICY "profiles_update_own_safe" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (
    (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()))
    OR public.is_admin()
  );

-- REPORTS POLICIES
CREATE POLICY "reports_select_authorized" ON public.reports
  FOR SELECT USING (
    auth.uid() = user_id
    OR public.is_admin()
    OR (status IN ('open', 'processing', 'match_found', 'claim_pending') AND is_flagged = FALSE)
  );

CREATE POLICY "reports_insert_own" ON public.reports
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "reports_update_own_or_admin" ON public.reports
  FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "reports_delete_own_or_admin" ON public.reports
  FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

-- MATCHES POLICIES
CREATE POLICY "matches_select_involved_or_admin" ON public.matches
  FOR SELECT USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.reports r
      WHERE r.id IN (lost_report_id, found_report_id) AND r.user_id = auth.uid()
    )
  );

CREATE POLICY "matches_manage_admin" ON public.matches
  FOR ALL USING (public.is_admin());

-- CLAIMS POLICIES
CREATE POLICY "claims_select_participants_or_admin" ON public.claims
  FOR SELECT USING (auth.uid() = claimant_id OR auth.uid() = finder_id OR public.is_admin());

CREATE POLICY "claims_insert_claimant" ON public.claims
  FOR INSERT WITH CHECK (auth.uid() = claimant_id);

CREATE POLICY "claims_update_participants_or_admin" ON public.claims
  FOR UPDATE USING (auth.uid() = claimant_id OR auth.uid() = finder_id OR public.is_admin());

-- VERIFICATION QUESTIONS POLICIES
CREATE POLICY "verification_select_participants_or_admin" ON public.verification_questions
  FOR SELECT USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.claims c
      WHERE c.id = claim_id AND (c.claimant_id = auth.uid() OR c.finder_id = auth.uid())
    )
  );

CREATE POLICY "verification_insert_claimant_or_admin" ON public.verification_questions
  FOR INSERT WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.claims c
      WHERE c.id = claim_id AND c.claimant_id = auth.uid()
    )
  );

CREATE POLICY "verification_update_participants_or_admin" ON public.verification_questions
  FOR UPDATE USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.claims c
      WHERE c.id = claim_id AND (c.claimant_id = auth.uid() OR c.finder_id = auth.uid())
    )
  );

-- MESSAGES POLICIES (restricted to approved claim participants)
CREATE POLICY "messages_select_participants" ON public.messages
  FOR SELECT USING (
    public.is_admin()
    OR (
      (auth.uid() = sender_id OR auth.uid() = recipient_id)
      AND EXISTS (
        SELECT 1 FROM public.claims c
        WHERE c.id = claim_id AND c.status = 'verified'
      )
    )
  );

CREATE POLICY "messages_insert_participants" ON public.messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM public.claims c
      WHERE c.id = claim_id
        AND c.status = 'verified'
        AND (c.claimant_id = auth.uid() OR c.finder_id = auth.uid())
    )
  );

CREATE POLICY "messages_update_read_recipient" ON public.messages
  FOR UPDATE USING (auth.uid() = recipient_id OR public.is_admin());

-- NOTIFICATIONS POLICIES
CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());

-- REWARDS POLICIES
CREATE POLICY "rewards_select_own_or_admin" ON public.rewards
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- QR TAGS POLICIES
CREATE POLICY "qr_tags_select_own_or_admin" ON public.qr_tags
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "qr_tags_insert_own" ON public.qr_tags
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "qr_tags_update_own_or_admin" ON public.qr_tags
  FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "qr_tags_delete_own_or_admin" ON public.qr_tags
  FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

-- HANDOVERS POLICIES
CREATE POLICY "handovers_select_participants_or_admin" ON public.handovers
  FOR SELECT USING (auth.uid() = owner_id OR auth.uid() = finder_id OR public.is_admin());

CREATE POLICY "handovers_update_participants_or_admin" ON public.handovers
  FOR UPDATE USING (auth.uid() = owner_id OR auth.uid() = finder_id OR public.is_admin());

-- AGENT LOGS POLICIES (admin and report owner, never exposing secret details)
CREATE POLICY "agent_logs_select_owner_or_admin" ON public.agent_logs
  FOR SELECT USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.reports r
      WHERE r.id = report_id AND r.user_id = auth.uid()
    )
  );
