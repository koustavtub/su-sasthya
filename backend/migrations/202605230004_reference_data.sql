-- Reference / lookup tables for hospitals, departments, degrees, lab tests, OT rooms
-- These tables back the searchable dropdowns throughout the application.

-- ─── Hospitals ────────────────────────────────────────────────────────────────

CREATE TABLE ref_hospitals (
    id          VARCHAR(64) PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    short_name  VARCHAR(64),
    type        VARCHAR(32) NOT NULL CHECK (type IN (
                    'medical_college', 'district', 'super_specialty', 'central', 'private_aided'
                )),
    district    VARCHAR(100) NOT NULL,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ref_hospitals_district ON ref_hospitals(district);
CREATE INDEX idx_ref_hospitals_type     ON ref_hospitals(type);

-- ─── Departments ──────────────────────────────────────────────────────────────

CREATE TABLE ref_departments (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    category    VARCHAR(64) NOT NULL DEFAULT 'clinical',
    is_active   BOOLEAN NOT NULL DEFAULT TRUE
);

-- ─── Doctor Degrees ───────────────────────────────────────────────────────────

CREATE TABLE ref_doctor_degrees (
    code        VARCHAR(32) PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    level       VARCHAR(32) NOT NULL CHECK (level IN (
                    'undergraduate', 'postgraduate_diploma', 'postgraduate_degree',
                    'superspecialty', 'fellowship', 'doctorate'
                )),
    is_active   BOOLEAN NOT NULL DEFAULT TRUE
);

-- ─── Lab Tests ────────────────────────────────────────────────────────────────

CREATE TABLE ref_lab_tests (
    code        VARCHAR(32) PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    category    VARCHAR(64) NOT NULL,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_ref_lab_tests_category ON ref_lab_tests(category);

-- ─── OT Rooms ─────────────────────────────────────────────────────────────────

CREATE TABLE ref_ot_rooms (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    specialty   VARCHAR(100),
    is_active   BOOLEAN NOT NULL DEFAULT TRUE
);

-- ─── Surgical Procedures ──────────────────────────────────────────────────────

CREATE TABLE ref_surgical_procedures (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL UNIQUE,
    specialty   VARCHAR(100),
    is_active   BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_ref_surgical_proc_specialty ON ref_surgical_procedures(specialty);

-- ─── Add degree column to doctors ─────────────────────────────────────────────
-- Stores the primary qualification code, e.g. "MD", "MS", "DNB"

ALTER TABLE doctors ADD COLUMN degree VARCHAR(64);
