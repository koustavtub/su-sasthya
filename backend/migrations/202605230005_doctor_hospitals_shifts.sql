-- Doctor ↔ hospital assignments and recurring OPD shift templates

CREATE TABLE doctor_hospitals (
    doctor_id   UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    hospital_id VARCHAR(64) NOT NULL REFERENCES ref_hospitals(id),
    is_primary  BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (doctor_id, hospital_id)
);

CREATE INDEX idx_doctor_hospitals_hospital ON doctor_hospitals(hospital_id);

CREATE TABLE doctor_opd_shifts (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id     UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    hospital_id   VARCHAR(64) NOT NULL REFERENCES ref_hospitals(id),
    day_of_week   SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    start_time    TIME NOT NULL,
    end_time      TIME NOT NULL,
    slot_minutes  SMALLINT NOT NULL DEFAULT 30 CHECK (slot_minutes > 0),
    max_patients  SMALLINT,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (end_time > start_time)
);

CREATE INDEX idx_doctor_opd_shifts_doctor ON doctor_opd_shifts(doctor_id);
CREATE INDEX idx_doctor_opd_shifts_hospital ON doctor_opd_shifts(hospital_id);
CREATE INDEX idx_doctor_opd_shifts_day ON doctor_opd_shifts(day_of_week);
