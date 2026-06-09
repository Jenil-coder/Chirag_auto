-- ==========================================
-- CHIRAG AUTO ADVISER
-- MIGRATION: ADD VEHICLE GENERAL DETAILS & TAX DETAILS
-- ==========================================

ALTER TABLE vehicles
ADD COLUMN class VARCHAR(100),
ADD COLUMN make VARCHAR(150),
ADD COLUMN model_year INT,
ADD COLUMN cylinder INT,
ADD COLUMN hp INT,
ADD COLUMN rlw DECIMAL(10,2),
ADD COLUMN uw DECIMAL(10,2),
ADD COLUMN plw DECIMAL(10,2),
ADD COLUMN sc_ind INT,

ADD COLUMN tax_upto_date DATE,
ADD COLUMN tax_paid_date DATE,
ADD COLUMN tax_amount DECIMAL(12,2),
ADD COLUMN tax_receipt_no VARCHAR(100),
ADD COLUMN tax_penalty DECIMAL(12,2),
ADD COLUMN tax_interest DECIMAL(12,2),
ADD COLUMN tax_type ENUM('YEARLY','HALF_YEARLY');
