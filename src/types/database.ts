export type UserRole = 'user' | 'admin';

export type ReportType = 'lost' | 'found';

export type ReportStatus =
  | 'open'
  | 'processing'
  | 'match_found'
  | 'claim_pending'
  | 'verified'
  | 'recovered'
  | 'closed';

export type MatchStatus = 'pending' | 'claimed' | 'dismissed' | 'resolved';

export type ClaimStatus =
  | 'pending'
  | 'needs_review'
  | 'verified'
  | 'rejected'
  | 'disputed';

export type AgentName =
  | 'vision'
  | 'matching'
  | 'verification'
  | 'privacy'
  | 'notification'
  | 'handover'
  | 'orchestrator';

export type AgentStatus = 'idle' | 'processing' | 'completed' | 'failed';

export type HandoverStatus =
  | 'waiting_for_handover'
  | 'location_suggested'
  | 'handover_scheduled'
  | 'finder_confirmed'
  | 'owner_confirmed'
  | 'successfully_reunited';

export type BadgeKey =
  | 'first_finder'
  | 'good_samaritan'
  | 'recovery_hero'
  | 'community_champion';

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  avatar_url: string | null;
  role: UserRole;
  reward_points: number;
  is_suspended: boolean;
  created_at: string;
  updated_at: string;
}

export interface ItemReport {
  id: string;
  user_id: string;
  report_type: ReportType;
  title: string;
  category: string;
  color: string | null;
  brand: string | null;
  event_date: string;
  location_name: string;
  approx_lat: number | null;
  approx_lng: number | null;
  description: string;
  public_image_url: string | null;
  original_image_path?: string | null;
  private_secret_detail?: string | null;
  private_hint?: string | null;
  ai_tags: string[];
  status: ReportStatus;
  is_flagged: boolean;
  created_at: string;
  updated_at: string;
}

export interface ItemMatch {
  id: string;
  lost_report_id: string;
  found_report_id: string;
  confidence_score: number;
  category_score: number | null;
  description_score: number | null;
  visual_score: number | null;
  color_brand_score: number | null;
  location_score: number | null;
  date_score: number | null;
  explanation: string[];
  status: MatchStatus;
  created_at: string;
  updated_at: string;
}

export interface Claim {
  id: string;
  match_id: string | null;
  lost_report_id: string;
  found_report_id: string;
  claimant_id: string;
  finder_id: string;
  status: ClaimStatus;
  ai_confidence: number | null;
  ai_recommendation: 'approve' | 'reject' | 'human_review' | null;
  ai_explanation: string | null;
  reviewer_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface VerificationQuestion {
  id: string;
  claim_id: string;
  report_id: string;
  question_text: string;
  claimant_answer: string | null;
  ai_match_confidence: number | null;
  is_verified: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  claim_id: string;
  sender_id: string;
  recipient_id: string;
  body: string;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type:
    | 'match_found'
    | 'claim_submitted'
    | 'verification_result'
    | 'new_message'
    | 'handover_update'
    | 'item_recovered'
    | 'system';
  title: string;
  body: string;
  link_url: string | null;
  is_read: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface RewardEntry {
  id: string;
  user_id: string;
  report_id: string | null;
  claim_id: string | null;
  points: number;
  badge_key: BadgeKey | null;
  reason: string;
  created_at: string;
}

export interface QrTag {
  id: string;
  user_id: string;
  label: string;
  item_category: string;
  safe_description: string;
  recovery_token: string;
  is_active: boolean;
  scan_count: number;
  last_scanned_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Handover {
  id: string;
  claim_id: string;
  owner_id: string;
  finder_id: string;
  suggested_location: string | null;
  scheduled_at: string | null;
  safety_notes: string | null;
  status: HandoverStatus;
  finder_confirmed_at: string | null;
  owner_confirmed_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AgentLog {
  id: string;
  report_id: string | null;
  claim_id: string | null;
  agent_name: AgentName;
  status: AgentStatus;
  execution_mode: 'live' | 'demo';
  task_description: string;
  output_summary: Record<string, unknown>;
  error_message: string | null;
  duration_ms: number | null;
  created_at: string;
}
