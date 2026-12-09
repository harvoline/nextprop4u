-- ==============================================================================
-- NextProp4U Marketplace v2.0 Schema (Supabase PostgreSQL)
-- Strictly isolates Public Verified Marketplace from Private Telegram CRM.
-- Includes full Row-Level Security (RLS), LPPEH Act 242 fields, PDPA 2024 consent,
-- Lead Attribution (UTM/GCLID/FBCLID/TTCLID), and Phase 3 Monetization tables.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. User Profiles (Buyers, Owners, Verified RENs, Admins)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'owner', 'agent', 'admin')),
    full_name TEXT NOT NULL,
    email TEXT,
    whatsapp_e164 TEXT,
    phone_verified_at TIMESTAMPTZ,
    ren_number TEXT,
    designation TEXT CHECK (designation IN ('REN', 'PEA', 'REA', 'Owner')),
    agency_name TEXT,
    agency_reg_no TEXT,
    verification_status TEXT NOT NULL DEFAULT 'unverified'
        CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Public Marketplace Property Listings (Verified & Authorized Only)
CREATE TABLE IF NOT EXISTS public.listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    publisher_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    purpose TEXT NOT NULL DEFAULT 'sale' CHECK (purpose IN ('sale', 'rent')),
    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'pending_review', 'published', 'sold', 'rented', 'expired', 'rejected')),
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    property_type TEXT NOT NULL DEFAULT 'condo'
        CHECK (property_type IN ('condo', 'apartment', 'terrace', 'semi_d', 'bungalow', 'townhouse', 'commercial', 'land')),
    price_myr NUMERIC(14, 2) NOT NULL CHECK (price_myr >= 0),
    sqft INTEGER CHECK (sqft IS NULL OR sqft > 0),
    land_sqft INTEGER CHECK (land_sqft IS NULL OR land_sqft > 0),
    bedrooms SMALLINT NOT NULL DEFAULT 3 CHECK (bedrooms >= 0),
    bathrooms SMALLINT NOT NULL DEFAULT 2 CHECK (bathrooms >= 0),
    parking SMALLINT NOT NULL DEFAULT 1 CHECK (parking >= 0),
    furnishing TEXT DEFAULT 'Partially Furnished'
        CHECK (furnishing IN ('Unfurnished', 'Partially Furnished', 'Fully Furnished')),
    tenure TEXT DEFAULT 'Leasehold' CHECK (tenure IN ('Freehold', 'Leasehold')),
    bumi_lot BOOLEAN NOT NULL DEFAULT FALSE,
    state TEXT NOT NULL DEFAULT 'Kuala Lumpur',
    city TEXT NOT NULL DEFAULT 'Kuala Lumpur',
    area TEXT NOT NULL DEFAULT 'Setapak',
    postcode TEXT,
    address_line TEXT,
    lat DOUBLE PRECISION,
    lng DOUBLE PRECISION,
    highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
    cover_image_url TEXT,
    -- LPPEH / BOVAEA Act 242 Mandatory Display Fields
    agent_name TEXT NOT NULL DEFAULT 'Pasukan NextProp4U',
    agent_ren_no TEXT,
    agent_designation TEXT NOT NULL DEFAULT 'Perunding Hartanah Berdaftar',
    agency_name TEXT NOT NULL DEFAULT 'NextProp4U Platform',
    agency_reg_no TEXT,
    contact_whatsapp TEXT NOT NULL DEFAULT '601158683907',
    owner_consent_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    -- Merchandising, Freshness & Analytics
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    featured_until TIMESTAMPTZ,
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '60 days'),
    views_count INTEGER NOT NULL DEFAULT 0,
    whatsapp_clicks INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_listings_public_browse
    ON public.listings (purpose, status, is_featured DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listings_area_price
    ON public.listings (area, purpose, price_myr) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_listings_title_trgm
    ON public.listings USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_listings_area_trgm
    ON public.listings USING gin (area gin_trgm_ops);

-- 3. Listing Media (Cloudflare R2 WebP Images + Duplicate Hash Detection)
CREATE TABLE IF NOT EXISTS public.listing_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    r2_key TEXT NOT NULL,
    public_url TEXT NOT NULL,
    alt_text TEXT,
    width INTEGER,
    height INTEGER,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_cover BOOLEAN NOT NULL DEFAULT FALSE,
    sha256_hash TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_listing_media_listing_id
    ON public.listing_media (listing_id, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_listing_media_sha256
    ON public.listing_media (sha256_hash) WHERE sha256_hash IS NOT NULL;

-- 4. Full-Funnel Leads & Paid Ads Attribution (PDPA 2024 Audited)
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ref_code TEXT NOT NULL UNIQUE,
    listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
    listing_slug TEXT,
    source_page TEXT NOT NULL,
    channel TEXT NOT NULL CHECK (channel IN ('whatsapp', 'form', 'calculator_cta', 'phone')),
    name TEXT,
    phone TEXT,
    email TEXT,
    message TEXT,
    budget_myr NUMERIC(14, 2),
    -- Paid Ads Attribution
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    utm_term TEXT,
    utm_content TEXT,
    gclid TEXT,
    fbclid TEXT,
    ttclid TEXT,
    fbp TEXT,
    fbc TEXT,
    event_id TEXT,
    -- Pipeline & Offline Conversion Feedback Loop
    stage TEXT NOT NULL DEFAULT 'new'
        CHECK (stage IN ('new', 'contacted', 'viewing_booked', 'booking_paid', 'closed_won', 'lost')),
    deal_value_myr NUMERIC(14, 2),
    pdpa_consent_at TIMESTAMPTZ,
    conversion_uploaded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_stage ON public.leads (stage);
CREATE INDEX IF NOT EXISTS idx_leads_listing_id ON public.leads (listing_id);

-- 5. Monetization Orders & Immutable Credit Ledger (Phase 3 Ready)
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
    package_code TEXT NOT NULL,
    amount_myr NUMERIC(10, 2) NOT NULL CHECK (amount_myr >= 0),
    sst_myr NUMERIC(10, 2) NOT NULL DEFAULT 0,
    gateway TEXT NOT NULL CHECK (gateway IN ('chip', 'billplz', 'stripe')),
    gateway_tx_id TEXT UNIQUE,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
    webhook_payload JSONB,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.credit_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    delta_credits INTEGER NOT NULL,
    reason TEXT NOT NULL,
    order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
    listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_credit_ledger_order_id
    ON public.credit_ledger (order_id)
    WHERE order_id IS NOT NULL;

-- 6. Moderation Audit Trail (LPPEH & Anti-Fraud)
CREATE TABLE IF NOT EXISTS public.moderation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL CHECK (action IN ('approved', 'rejected', 'expired', 'featured', 'unfeatured', 'reported')),
    reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Safe Atomic Counter RPCs (Avoids opening UPDATE on public.listings)
CREATE OR REPLACE FUNCTION public.increment_listing_views(p_listing_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
    IF auth.role() IN ('anon', 'authenticated') THEN
        RAISE EXCEPTION 'Forbidden: service_role required';
    END IF;

    UPDATE public.listings
    SET views_count = views_count + 1
    WHERE id = p_listing_id AND status IN ('published', 'sold', 'rented');
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_listing_whatsapp(p_listing_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
    IF auth.role() IN ('anon', 'authenticated') THEN
        RAISE EXCEPTION 'Forbidden: service_role required';
    END IF;

    UPDATE public.listings
    SET whatsapp_clicks = whatsapp_clicks + 1
    WHERE id = p_listing_id AND status IN ('published', 'sold', 'rented');
END;
$$;

-- Atomic Payment Fulfillment RPC (transitions pending/failed -> paid + credits + featured boost in 1 TX)
CREATE OR REPLACE FUNCTION public.fulfill_paid_order(
    p_order_id UUID,
    p_credits INTEGER,
    p_reason TEXT,
    p_featured_days INTEGER,
    p_webhook_payload JSONB
)
RETURNS TABLE(fulfilled BOOLEAN, already_paid BOOLEAN)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_order public.orders%ROWTYPE;
BEGIN
    IF auth.role() IN ('anon', 'authenticated') THEN
        RAISE EXCEPTION 'Forbidden: service_role required';
    END IF;

    SELECT * INTO v_order
    FROM public.orders
    WHERE id = p_order_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN QUERY SELECT FALSE, FALSE;
        RETURN;
    END IF;

    IF v_order.status = 'paid' THEN
        RETURN QUERY SELECT FALSE, TRUE;
        RETURN;
    END IF;

    IF v_order.status NOT IN ('pending', 'failed') THEN
        RETURN QUERY SELECT FALSE, FALSE;
        RETURN;
    END IF;

    UPDATE public.orders
    SET status = 'paid',
        paid_at = NOW(),
        webhook_payload = p_webhook_payload,
        updated_at = NOW()
    WHERE id = v_order.id;

    INSERT INTO public.credit_ledger (user_id, delta_credits, reason, order_id, listing_id)
    VALUES (v_order.user_id, p_credits, p_reason, v_order.id, v_order.listing_id)
    ON CONFLICT (order_id) WHERE order_id IS NOT NULL DO NOTHING;

    IF v_order.listing_id IS NOT NULL AND v_order.package_code = 'spotlight_14d' AND p_featured_days > 0 THEN
        UPDATE public.listings
        SET is_featured = TRUE,
            featured_until = NOW() + make_interval(days => p_featured_days),
            updated_at = NOW()
        WHERE id = v_order.listing_id
          AND publisher_id = v_order.user_id;
    END IF;

    RETURN QUERY SELECT TRUE, FALSE;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_listing_views(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_listing_views(UUID) TO service_role;

REVOKE ALL ON FUNCTION public.increment_listing_whatsapp(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_listing_whatsapp(UUID) TO service_role;

REVOKE ALL ON FUNCTION public.fulfill_paid_order(UUID, INTEGER, TEXT, INTEGER, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fulfill_paid_order(UUID, INTEGER, TEXT, INTEGER, JSONB) TO service_role;

-- ==============================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES — STRICT BY DEFAULT
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users read/update ONLY non-privileged fields; role & verification strictly service_role/admin
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
    FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (full_name, whatsapp_e164, updated_at) ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.guard_profile_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
    IF auth.role() IN ('anon', 'authenticated') THEN
        IF NEW.role IS DISTINCT FROM OLD.role
           OR NEW.verification_status IS DISTINCT FROM OLD.verification_status
           OR NEW.phone_verified_at IS DISTINCT FROM OLD.phone_verified_at
           OR NEW.ren_number IS DISTINCT FROM OLD.ren_number
           OR NEW.designation IS DISTINCT FROM OLD.designation
           OR NEW.agency_name IS DISTINCT FROM OLD.agency_name
           OR NEW.agency_reg_no IS DISTINCT FROM OLD.agency_reg_no THEN
            RAISE EXCEPTION 'Insufficient privileges to modify protected profile attributes';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_privileged_columns ON public.profiles;
CREATE TRIGGER trg_guard_profile_privileged_columns
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.guard_profile_privileged_columns();

-- Listings: public can only read published/sold/rented listings; owners read own drafts
DROP POLICY IF EXISTS "listings_public_read" ON public.listings;
CREATE POLICY "listings_public_read" ON public.listings
    FOR SELECT USING (
        status IN ('published', 'sold', 'rented')
        OR auth.uid() = publisher_id
    );

-- Listing Media: public can read media for visible listings
DROP POLICY IF EXISTS "listing_media_public_read" ON public.listing_media;
CREATE POLICY "listing_media_public_read" ON public.listing_media
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.listings l
            WHERE l.id = listing_media.listing_id
              AND (l.status IN ('published', 'sold', 'rented') OR l.publisher_id = auth.uid())
        )
    );

-- Leads: strictly no public SELECT/INSERT via anon key (server API uses service role)
DROP POLICY IF EXISTS "leads_publisher_read_own" ON public.leads;
CREATE POLICY "leads_publisher_read_own" ON public.leads
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.listings l
            WHERE l.id = leads.listing_id AND l.publisher_id = auth.uid()
        )
    );

-- Orders & Credit Ledger: users read only their own rows; writes via verified server webhook
DROP POLICY IF EXISTS "orders_select_own" ON public.orders;
CREATE POLICY "orders_select_own" ON public.orders
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "credit_ledger_select_own" ON public.credit_ledger;
CREATE POLICY "credit_ledger_select_own" ON public.credit_ledger
    FOR SELECT USING (auth.uid() = user_id);

-- Lock down internal legacy CRM PII tables so public anon key cannot read/write them via PostgREST or Realtime
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY['portal_state', 'social_leads', 'property_listings'] LOOP
        IF EXISTS (
            SELECT 1 FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = tbl
        ) THEN
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
            EXECUTE format('DROP POLICY IF EXISTS "%s_deny_anon" ON public.%I', tbl, tbl);
            EXECUTE format('CREATE POLICY "%s_deny_anon" ON public.%I FOR ALL USING (FALSE) WITH CHECK (FALSE)', tbl, tbl);
        END IF;
    END LOOP;
END $$;
