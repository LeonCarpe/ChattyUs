// ─── Locale ───────────────────────────────────────────────────────────────────

export type Locale = 'es' | 'en'

// ─── Enum types ───────────────────────────────────────────────────────────────

export type CaseStatus       = 'OPEN' | 'RESOLVED' | 'ARCHIVED'
export type RelationshipType = 'DATING' | 'LONG_TERM' | 'MARRIED' | 'SEPARATED' | 'OTHER'
export type CaseCategory     = 'COMMUNICATION' | 'JEALOUSY' | 'TRUST' | 'BREAKUP' | 'INFIDELITY' | 'DISTANCE' | 'FAMILY' | 'INTIMACY' | 'OTHER'
export type OutcomeRating    = 'POSITIVE' | 'MIXED' | 'NEGATIVE'
export type AdvisoryStyle    = 'DIRECT' | 'EMPATHETIC' | 'ANALYTICAL'

// ─── DB Row types ─────────────────────────────────────────────────────────────

export interface User {
  id:            string
  email:         string
  name:          string | null
  username:      string | null
  image_url:     string | null
  bio:           string | null
  password_hash: string | null
  created_at:    string
  updated_at:    string
}

export interface UserReputation {
  user_id:           string
  advice_count:      number
  positive_outcomes: number
  total_outcomes:    number
  success_rate:      number
  expertise_tags:    CaseCategory[]
  advisory_style:    AdvisoryStyle | null
  updated_at:        string
}

export interface Case {
  id:                string
  author_id:         string | null
  title:             string
  context:           string
  category:          CaseCategory
  relationship_type: RelationshipType
  duration:          string | null
  option_a:          string
  option_b:          string
  option_c:          string | null
  is_anonymous:      boolean
  status:            CaseStatus
  response_count:    number
  response_cap:      number
  language:          Locale
  created_at:        string
  updated_at:        string
  resolved_at:       string | null
  followup_sent_at:  string | null
}

export interface Response {
  id:              string
  case_id:         string
  author_id:       string | null
  chosen_option:   string
  reasoning:       string
  past_experience: string | null
  quality_score:   number
  helpfulness:     number | null
  clarity:         number | null
  relevance:       number | null
  creator_rating:  number | null
  is_flagged:      boolean
  created_at:      string
  updated_at:      string
}

export interface Outcome {
  id:             string
  case_id:        string
  chosen_option:  string
  outcome_rating: OutcomeRating
  description:    string | null
  submitted_at:   string
}

// ─── Rich types with joins ────────────────────────────────────────────────────

export interface AuthorSnippet {
  id:        string
  username:  string | null
  name:      string | null
  image_url: string | null
}

export interface CaseWithAuthor extends Case {
  author:         AuthorSnippet | null
  outcome_rating: OutcomeRating | null
  outcome_option: string | null
}

export interface ResponseWithAuthor extends Response {
  author: (AuthorSnippet & {
    success_rate:    number
    advice_count:    number
    expertise_tags:  CaseCategory[]
    advisory_style:  AdvisoryStyle | null
  }) | null
  vote_count: number
}

export interface CaseDetail extends Case {
  author:    AuthorSnippet | null
  responses: ResponseWithAuthor[]
  outcome:   (Outcome & { helpful_response_ids: string[] }) | null
  bookmark_count:  number
  follower_count:  number
}

export interface UserProfile extends User {
  reputation:     UserReputation | null
  case_count:     number
  response_count: number
}

// ─── Form input types ─────────────────────────────────────────────────────────

export interface CreateCaseInput {
  title:            string
  context:          string
  category:         CaseCategory
  relationshipType: RelationshipType
  duration:         string
  optionA:          string
  optionB:          string
  optionC?:         string
  isAnonymous:      boolean
}

export interface SubmitResponseInput {
  caseId:         string
  chosenOption:   'A' | 'B' | 'C'
  reasoning:      string
  pastExperience?: string
}

export interface SubmitOutcomeInput {
  caseId:              string
  chosenOption:        'A' | 'B' | 'C' | 'OTHER'
  outcomeRating:       OutcomeRating
  description?:        string
  helpfulResponseIds:  string[]
}

export interface RateResponseInput {
  responseId:  string
  helpfulness: number
  clarity:     number
  relevance:   number
}

// ─── Label maps (Spanish fallbacks – prefer useTranslations in components) ────

export const CATEGORY_LABELS: Record<CaseCategory, string> = {
  COMMUNICATION: 'Comunicación',
  JEALOUSY:      'Celos',
  TRUST:         'Confianza',
  BREAKUP:       'Ruptura',
  INFIDELITY:    'Infidelidad',
  DISTANCE:      'Distancia',
  FAMILY:        'Familia',
  INTIMACY:      'Intimidad',
  OTHER:         'Otro',
}

export const RELATIONSHIP_LABELS: Record<RelationshipType, string> = {
  DATING:    'Saliendo',
  LONG_TERM: 'Larga duración',
  MARRIED:   'Casados',
  SEPARATED: 'Separados',
  OTHER:     'Otro',
}

export const OUTCOME_LABELS: Record<OutcomeRating, string> = {
  POSITIVE: 'Fue bien',
  MIXED:    'Resultado mixto',
  NEGATIVE: 'No funcionó',
}

export const STATUS_LABELS: Record<CaseStatus, string> = {
  OPEN:     'Abierto',
  RESOLVED: 'Resuelto',
  ARCHIVED: 'Archivado',
}
