-- Run this SQL in your Supabase SQL Editor or via the Database panel in Summon
-- This creates the users table with all required fields

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create an index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);

-- Create an index on name for search performance
CREATE INDEX IF NOT EXISTS idx_users_name ON users (name);

-- Create an index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users (created_at DESC);

-- Auto-update updated_at on row changes
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy: allow anonymous users to read all users (public listing)
CREATE POLICY "users_anon_select" ON users
  FOR SELECT TO anon USING (true);

-- Policy: allow anonymous users to insert users (open MVP)
CREATE POLICY "users_anon_insert" ON users
  FOR INSERT TO anon WITH CHECK (true);

-- Policy: allow anonymous users to update users (open MVP)
CREATE POLICY "users_anon_update" ON users
  FOR UPDATE TO anon USING (true);

-- Policy: allow anonymous users to delete users (open MVP)
CREATE POLICY "users_anon_delete" ON users
  FOR DELETE TO anon USING (true);
