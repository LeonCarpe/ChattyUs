-- Chatty Us – Neon PostgreSQL schema
-- Run in the Neon Console SQL Editor (https://console.neon.tech)

-- ── Enums ────────────────────────────────────────────────────────────────────

CREATE TYPE case_status       AS ENUM ('OPEN', 'RESOLVED', 'ARCHIVED');
CREATE TYPE relationship_type AS ENUM ('DATING', 'LONG_TERM', 'MARRIED', 'SEPARATED', 'OTHER');
CREATE TYPE case_category     AS ENUM ('COMMUNICATION', 'JEALOUSY', 'TRUST', 'BREAKUP', 'INFIDELITY', 'DISTANCE', 'FAMILY', 'INTIMACY', 'OTHER');
CREATE TYPE outcome_rating    AS ENUM ('POSITIVE', 'MIXED', 'NEGATIVE');
CREATE TYPE advisory_style    AS ENUM ('DIRECT', 'EMPATHETIC', 'ANALYTICAL');

-- ── Users ─────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    email         TEXT UNIQUE NOT NULL,
    name          TEXT,
    username      TEXT UNIQUE,
    image_url     TEXT,
    bio           TEXT,
    password_hash TEXT,                     -- NULL for Google OAuth users
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS users_email_idx    ON users(email);
CREATE INDEX IF NOT EXISTS users_username_idx ON users(username);

-- ── User Reputations ──────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS user_reputations (
    user_id           TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    advice_count      INT     NOT NULL DEFAULT 0,
    positive_outcomes INT     NOT NULL DEFAULT 0,
    total_outcomes    INT     NOT NULL DEFAULT 0,
    success_rate      FLOAT   NOT NULL DEFAULT 0,
    expertise_tags    case_category[] NOT NULL DEFAULT '{}',
    advisory_style    advisory_style,
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Cases ─────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS cases (
    id                TEXT          PRIMARY KEY DEFAULT gen_random_uuid()::text,
    author_id         TEXT          REFERENCES users(id),
    title             TEXT          NOT NULL,
    context           TEXT          NOT NULL,
    category          case_category NOT NULL,
    relationship_type relationship_type NOT NULL,
    duration          TEXT,
    option_a          TEXT,
    option_b          TEXT,
    option_c          TEXT,
    is_anonymous      BOOLEAN       NOT NULL DEFAULT FALSE,
    status            case_status   NOT NULL DEFAULT 'OPEN',
    response_count    INT           NOT NULL DEFAULT 0,
    response_cap      INT           NOT NULL DEFAULT 20,
    language          TEXT          NOT NULL DEFAULT 'es' CHECK (language IN ('es', 'en')),
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    resolved_at       TIMESTAMPTZ,
    followup_sent_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS cases_author_id_idx       ON cases(author_id);
CREATE INDEX IF NOT EXISTS cases_status_idx          ON cases(status);
CREATE INDEX IF NOT EXISTS cases_category_idx        ON cases(category);
CREATE INDEX IF NOT EXISTS cases_created_at_idx      ON cases(created_at DESC);
CREATE INDEX IF NOT EXISTS cases_language_idx        ON cases(language);
CREATE INDEX IF NOT EXISTS cases_language_status_idx ON cases(language, status);

-- ── Migrations (run if upgrading existing DB) ─────────────────────────────────
-- Add language column (i18n migration):
-- ALTER TABLE cases ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'es' CHECK (language IN ('es', 'en'));
-- CREATE INDEX IF NOT EXISTS cases_language_idx ON cases(language);
-- CREATE INDEX IF NOT EXISTS cases_language_status_idx ON cases(language, status);

-- Remove options requirement (options removed from app):
-- ALTER TABLE cases ALTER COLUMN option_a DROP NOT NULL;
-- ALTER TABLE cases ALTER COLUMN option_b DROP NOT NULL;
-- ALTER TABLE responses ALTER COLUMN chosen_option DROP NOT NULL;
-- ALTER TABLE outcomes ALTER COLUMN chosen_option DROP NOT NULL;

-- ── Responses ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS responses (
    id              TEXT  PRIMARY KEY DEFAULT gen_random_uuid()::text,
    case_id         TEXT  NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    author_id       TEXT  REFERENCES users(id),
    chosen_option   TEXT,               -- 'A' | 'B' | 'C' (deprecated, kept for old data)
    reasoning       TEXT  NOT NULL,
    past_experience TEXT,
    quality_score   FLOAT NOT NULL DEFAULT 0,
    helpfulness     INT,                -- 1-5 rated by case creator
    clarity         INT,                -- 1-5 rated by case creator
    relevance       INT,                -- 1-5 rated by case creator
    creator_rating  FLOAT,
    is_flagged      BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS responses_case_id_idx      ON responses(case_id);
CREATE INDEX IF NOT EXISTS responses_author_id_idx    ON responses(author_id);
CREATE INDEX IF NOT EXISTS responses_quality_idx      ON responses(quality_score DESC);

-- ── Response Votes ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS response_votes (
    response_id TEXT NOT NULL REFERENCES responses(id) ON DELETE CASCADE,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vote_type   TEXT NOT NULL,          -- 'quality' | 'spam'
    PRIMARY KEY (response_id, user_id)
);

-- Migration for existing databases:
-- ALTER TABLE response_votes ADD CONSTRAINT response_votes_user_id_fkey
--   FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- ── Outcomes ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS outcomes (
    id             TEXT           PRIMARY KEY DEFAULT gen_random_uuid()::text,
    case_id        TEXT           UNIQUE NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    chosen_option  TEXT,
    outcome_rating outcome_rating NOT NULL,
    description    TEXT,
    submitted_at   TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- ── Outcome ↔ Helpful Responses (many-to-many) ───────────────────────────────

CREATE TABLE IF NOT EXISTS outcome_helpful_responses (
    outcome_id  TEXT NOT NULL REFERENCES outcomes(id)  ON DELETE CASCADE,
    response_id TEXT NOT NULL REFERENCES responses(id) ON DELETE CASCADE,
    PRIMARY KEY (outcome_id, response_id)
);

-- ── Bookmarks ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS bookmarks (
    user_id    TEXT        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    case_id    TEXT        NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, case_id)
);

-- ── Case Follows ──────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS case_follows (
    user_id    TEXT        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    case_id    TEXT        NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, case_id)
);
