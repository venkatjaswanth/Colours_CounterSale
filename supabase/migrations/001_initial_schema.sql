-- 001_initial_schema.sql
-- Restaurant Stall Counter POS System - Core PostgreSQL Schema

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Administrator Profiles (Single-Admin Internal POS)
CREATE TABLE IF NOT EXISTS admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  must_change_password BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Menu Items (Soft-archivable via is_active)
CREATE TABLE IF NOT EXISTS menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Concurrency-Safe Daily Token Counters (Asia/Kolkata calendar date)
CREATE TABLE IF NOT EXISTS daily_token_counters (
  token_date DATE PRIMARY KEY,
  last_token INTEGER NOT NULL DEFAULT 0 CHECK (last_token >= 0)
);

-- 4. Global Sequential Bill Number Sequence
CREATE SEQUENCE IF NOT EXISTS bill_number_seq START 1 INCREMENT 1;

-- 5. Confirmed Bills
CREATE TABLE IF NOT EXISTS bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_number TEXT UNIQUE NOT NULL,
  token_number INTEGER NOT NULL CHECK (token_number > 0),
  token_date DATE NOT NULL,
  idempotency_key UUID UNIQUE NOT NULL,
  total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
  total_quantity INTEGER NOT NULL CHECK (total_quantity > 0),
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  created_by UUID REFERENCES admin_profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_bills_token_date_number UNIQUE (token_date, token_number)
);

-- 6. Immutable Bill Line Item Snapshots
CREATE TABLE IF NOT EXISTS bill_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id UUID NOT NULL REFERENCES bills(id) ON DELETE RESTRICT,
  menu_item_id UUID NOT NULL REFERENCES menu_items(id) ON DELETE RESTRICT,
  item_name_snapshot TEXT NOT NULL,
  unit_price_snapshot NUMERIC(10, 2) NOT NULL CHECK (unit_price_snapshot >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total NUMERIC(10, 2) NOT NULL CHECK (line_total >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for fast Counter Sale, Bills history, and Analytics queries
CREATE INDEX IF NOT EXISTS idx_menu_items_active_name ON menu_items (is_active, name);
CREATE INDEX IF NOT EXISTS idx_bills_created_at_desc ON bills (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bills_status_created_at ON bills (status, created_at);
CREATE INDEX IF NOT EXISTS idx_bills_token_date_num ON bills (token_date, token_number);
CREATE INDEX IF NOT EXISTS idx_bill_items_bill_id ON bill_items (bill_id);
CREATE INDEX IF NOT EXISTS idx_bill_items_menu_item_id ON bill_items (menu_item_id);
