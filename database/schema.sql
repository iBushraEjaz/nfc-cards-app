-- ============================================================
-- Smart NFC Employee ID System — Database Schema
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------
-- Company (single row — global branding & social links)
-- ------------------------------------------------------------
CREATE TABLE company (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(100)    NOT NULL,
    logo_url        TEXT,
    website         TEXT,
    linkedin        TEXT,
    instagram       TEXT,
    twitter         TEXT,
    whatsapp        TEXT,
    updated_at      TIMESTAMPTZ     DEFAULT NOW()
);

-- ------------------------------------------------------------
-- Users (authentication — admin & employee roles)
-- ------------------------------------------------------------
CREATE TABLE users (
    id              SERIAL PRIMARY KEY,
    email           VARCHAR(150)    NOT NULL UNIQUE,
    hashed_password TEXT            NOT NULL,
    role            VARCHAR(20)     NOT NULL CHECK (role IN ('admin', 'employee')),
    is_active       BOOLEAN         DEFAULT TRUE,
    created_at      TIMESTAMPTZ     DEFAULT NOW()
);

-- ------------------------------------------------------------
-- Employees (profile data — linked to a user account)
-- ------------------------------------------------------------
CREATE TABLE employees (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name       VARCHAR(100)    NOT NULL,
    job_title       VARCHAR(100)    NOT NULL,
    department      VARCHAR(100),
    slug            VARCHAR(120)    NOT NULL UNIQUE,   -- e.g. khalid-h
    photo_url       TEXT,
    phone           VARCHAR(30),
    email           VARCHAR(150),
    is_active       BOOLEAN         DEFAULT TRUE,
    created_at      TIMESTAMPTZ     DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     DEFAULT NOW()
);

-- ------------------------------------------------------------
-- Auto-update updated_at on employees row change
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_employees_updated_at
BEFORE UPDATE ON employees
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ------------------------------------------------------------
-- Indexes
-- ------------------------------------------------------------
CREATE INDEX idx_employees_slug     ON employees(slug);
CREATE INDEX idx_employees_active   ON employees(is_active);
CREATE INDEX idx_users_email        ON users(email);
