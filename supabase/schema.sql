-- =========================================================================
-- IPRIME SPORTSWEAR PAYMENT SYSTEM - COMPLETE SQL DATABASE SCHEMA
-- Execute this entire script in your Supabase SQL Editor:
-- https://ywcceqhsaoouujxqhydw.supabase.co
-- =========================================================================

-- 0. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ORGANIZATIONS / CLUBS TABLE
CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TEAMS TABLE
CREATE TABLE IF NOT EXISTS public.teams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    category TEXT NOT NULL DEFAULT 'Registration',
    amount_per_member NUMERIC(12, 2) NOT NULL DEFAULT 1000.00,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. MEMBERS TABLE
CREATE TABLE IF NOT EXISTS public.members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    contact_number TEXT,
    email TEXT,
    amount_due NUMERIC(12, 2) NOT NULL DEFAULT 1000.00,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    txn_id TEXT NOT NULL UNIQUE,
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
    amount NUMERIC(12, 2) NOT NULL,
    payment_method TEXT NOT NULL, -- 'GCash', 'Maya', 'Bank Transfer', 'Cash', 'Other'
    reference_number TEXT,
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    receipt_url TEXT,
    notes TEXT,
    verification_status TEXT NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'REJECTED'
    approval_date TIMESTAMPTZ,
    admin_remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. ACTIVITY LOGS TABLE
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    user_role TEXT NOT NULL DEFAULT 'ADMIN', -- 'ADMIN', 'GUEST', 'SYSTEM'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. SYSTEM SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.system_settings (
    id INT PRIMARY KEY DEFAULT 1,
    currency_symbol TEXT DEFAULT '₱',
    organization_name TEXT DEFAULT 'IPRIME SPORTSWEAR',
    gcash_number TEXT DEFAULT '0917-123-4567',
    gcash_name TEXT DEFAULT 'Collection Admin',
    maya_number TEXT DEFAULT '0917-123-4567',
    maya_name TEXT DEFAULT 'Collection Admin',
    bank_details TEXT DEFAULT 'BDO Unibank - Acct No: 1234-5678-9012'
);

-- Insert Default System Settings
INSERT INTO public.system_settings (id, currency_symbol, organization_name, gcash_number, gcash_name, maya_number, maya_name, bank_details)
VALUES (1, '₱', 'IPRIME SPORTSWEAR', '0917-123-4567', 'Collection Admin', '0917-123-4567', 'Collection Admin', 'BDO Unibank - Acct No: 1234-5678-9012')
ON CONFLICT (id) DO UPDATE SET
    organization_name = EXCLUDED.organization_name,
    currency_symbol = EXCLUDED.currency_symbol;

-- =========================================================================
-- INDEXES FOR FAST QUERYING
-- =========================================================================

CREATE INDEX IF NOT EXISTS idx_teams_org ON public.teams(organization_id);
CREATE INDEX IF NOT EXISTS idx_members_team ON public.members(team_id);
CREATE INDEX IF NOT EXISTS idx_payments_team ON public.payments(team_id);
CREATE INDEX IF NOT EXISTS idx_payments_member ON public.payments(member_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(verification_status);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Permissive policies allowing both anon API and authenticated users to operate
-- =========================================================================

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Public Read Organizations" ON public.organizations;
DROP POLICY IF EXISTS "Public Read Teams" ON public.teams;
DROP POLICY IF EXISTS "Public Read Members" ON public.members;
DROP POLICY IF EXISTS "Public Read Payments" ON public.payments;
DROP POLICY IF EXISTS "Public Read Settings" ON public.system_settings;
DROP POLICY IF EXISTS "Public Read Logs" ON public.activity_logs;

DROP POLICY IF EXISTS "Admin Insert Organizations" ON public.organizations;
DROP POLICY IF EXISTS "Admin Update Organizations" ON public.organizations;
DROP POLICY IF EXISTS "Admin Delete Organizations" ON public.organizations;

DROP POLICY IF EXISTS "Admin Insert Teams" ON public.teams;
DROP POLICY IF EXISTS "Admin Update Teams" ON public.teams;
DROP POLICY IF EXISTS "Admin Delete Teams" ON public.teams;

DROP POLICY IF EXISTS "Admin Insert Members" ON public.members;
DROP POLICY IF EXISTS "Admin Update Members" ON public.members;
DROP POLICY IF EXISTS "Admin Delete Members" ON public.members;

DROP POLICY IF EXISTS "Admin Insert Payments" ON public.payments;
DROP POLICY IF EXISTS "Admin Update Payments" ON public.payments;
DROP POLICY IF EXISTS "Admin Delete Payments" ON public.payments;

DROP POLICY IF EXISTS "Admin Insert Logs" ON public.activity_logs;
DROP POLICY IF EXISTS "Admin Update Settings" ON public.system_settings;

-- PERMISSIVE PUBLIC / ANON / AUTHENTICATED POLICIES
CREATE POLICY "Enable All Access Organizations" ON public.organizations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable All Access Teams" ON public.teams FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable All Access Members" ON public.members FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable All Access Payments" ON public.payments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable All Access Logs" ON public.activity_logs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable All Access Settings" ON public.system_settings FOR ALL USING (true) WITH CHECK (true);
