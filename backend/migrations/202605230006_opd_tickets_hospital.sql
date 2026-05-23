-- Scope OPD queue tokens per hospital (sequential per day)

ALTER TABLE opd_tickets
    ADD COLUMN hospital_id VARCHAR(64) REFERENCES ref_hospitals(id);

UPDATE opd_tickets SET hospital_id = '10156' WHERE hospital_id IS NULL;

ALTER TABLE opd_tickets ALTER COLUMN hospital_id SET NOT NULL;

ALTER TABLE opd_tickets DROP CONSTRAINT IF EXISTS opd_tickets_token_key;

CREATE UNIQUE INDEX idx_opd_tickets_hospital_token
    ON opd_tickets (hospital_id, token);

CREATE UNIQUE INDEX idx_opd_tickets_hospital_day_queue
    ON opd_tickets (hospital_id, ((issued_at AT TIME ZONE 'UTC')::date), queue_number);

CREATE INDEX idx_opd_tickets_hospital_issued_at ON opd_tickets (hospital_id, issued_at);
