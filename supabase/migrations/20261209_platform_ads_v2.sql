-- ==============================================================================
-- NextProp4U Platform Paid Ads Engine (Incremental Migration v2.1)
-- Dedicated display / sponsor ad placements separate from organic listings.
-- Includes strict RLS, privilege escalation guard triggers, and service-only RPCs.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.platform_ads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    advertiser_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    slot_key TEXT NOT NULL CHECK (
        slot_key IN ('home_showcase', 'directory_infeed', 'calculator_partner', 'listing_sidebar')
    ),
    status TEXT NOT NULL DEFAULT 'pending_review' CHECK (
        status IN ('draft', 'pending_review', 'active', 'paused', 'rejected', 'ended')
    ),
    tier TEXT NOT NULL DEFAULT 'standard' CHECK (
        tier IN ('standard', 'premium', 'takeover')
    ),
    priority_weight SMALLINT NOT NULL DEFAULT 1 CHECK (priority_weight BETWEEN 1 AND 10),
    sponsor_name TEXT NOT NULL,
    badge_text TEXT NOT NULL DEFAULT 'Ruangan Tajaan',
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL DEFAULT '',
    image_url TEXT NOT NULL,
    cta_label TEXT NOT NULL DEFAULT 'Lihat Tawaran',
    target_url TEXT NOT NULL,
    target_areas TEXT[] NOT NULL DEFAULT '{}',
    target_purpose TEXT NOT NULL DEFAULT 'all' CHECK (target_purpose IN ('all', 'sale', 'rent')),
    target_calculators TEXT[] NOT NULL DEFAULT '{}',
    starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ends_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
    impressions_count INTEGER NOT NULL DEFAULT 0 CHECK (impressions_count >= 0),
    clicks_count INTEGER NOT NULL DEFAULT 0 CHECK (clicks_count >= 0),
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_platform_ads_serving
    ON public.platform_ads (slot_key, status, starts_at, ends_at)
    WHERE status = 'active';

CREATE INDEX IF NOT EXISTS idx_platform_ads_advertiser
    ON public.platform_ads (advertiser_id, created_at DESC);

-- Safe atomic impression & click counters (service_role ONLY, hardened search_path & schedule window)
CREATE OR REPLACE FUNCTION public.increment_ad_impressions(p_ad_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
    IF auth.role() IN ('anon', 'authenticated') THEN
        RAISE EXCEPTION 'Forbidden: service_role required';
    END IF;

    UPDATE public.platform_ads
    SET impressions_count = impressions_count + 1
    WHERE id = p_ad_id
      AND status = 'active'
      AND starts_at <= NOW()
      AND ends_at >= NOW();
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_ad_clicks(p_ad_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
    IF auth.role() IN ('anon', 'authenticated') THEN
        RAISE EXCEPTION 'Forbidden: service_role required';
    END IF;

    UPDATE public.platform_ads
    SET clicks_count = clicks_count + 1
    WHERE id = p_ad_id
      AND status = 'active'
      AND starts_at <= NOW()
      AND ends_at >= NOW();
END;
$$;

-- Lock down ALL SECURITY DEFINER RPCs to service_role ONLY (prevents direct PostgREST anon/user abuse)
REVOKE ALL ON FUNCTION public.increment_ad_impressions(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_ad_impressions(UUID) TO service_role;

REVOKE ALL ON FUNCTION public.increment_ad_clicks(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_ad_clicks(UUID) TO service_role;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'fulfill_paid_order' AND pronamespace = 'public'::regnamespace) THEN
        EXECUTE 'REVOKE ALL ON FUNCTION public.fulfill_paid_order(UUID, INTEGER, TEXT, INTEGER, JSONB) FROM PUBLIC, anon, authenticated';
        EXECUTE 'GRANT EXECUTE ON FUNCTION public.fulfill_paid_order(UUID, INTEGER, TEXT, INTEGER, JSONB) TO service_role';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'increment_listing_views' AND pronamespace = 'public'::regnamespace) THEN
        EXECUTE 'REVOKE ALL ON FUNCTION public.increment_listing_views(UUID) FROM PUBLIC, anon, authenticated';
        EXECUTE 'GRANT EXECUTE ON FUNCTION public.increment_listing_views(UUID) TO service_role';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'increment_listing_whatsapp' AND pronamespace = 'public'::regnamespace) THEN
        EXECUTE 'REVOKE ALL ON FUNCTION public.increment_listing_whatsapp(UUID) FROM PUBLIC, anon, authenticated';
        EXECUTE 'GRANT EXECUTE ON FUNCTION public.increment_listing_whatsapp(UUID) TO service_role';
    END IF;
END;
$$;

-- Strict RLS Policies (all mutations are mediated by server API routes using service_role)
ALTER TABLE public.platform_ads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "platform_ads_public_active_read" ON public.platform_ads;
CREATE POLICY "platform_ads_public_active_read" ON public.platform_ads
    FOR SELECT USING (
        (status = 'active' AND starts_at <= NOW() AND ends_at >= NOW())
        OR auth.uid() = advertiser_id
    );

DROP POLICY IF EXISTS "platform_ads_advertiser_insert" ON public.platform_ads;
DROP POLICY IF EXISTS "platform_ads_advertiser_update_own" ON public.platform_ads;
REVOKE INSERT, UPDATE, DELETE ON public.platform_ads FROM anon, authenticated;

-- Defense-in-depth trigger on platform_ads: prevent post-approval bait-and-switch or billing manipulation
CREATE OR REPLACE FUNCTION public.guard_platform_ads_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
    IF auth.role() IN ('anon', 'authenticated') THEN
        IF NEW.advertiser_id IS DISTINCT FROM OLD.advertiser_id
           OR NEW.slot_key IS DISTINCT FROM OLD.slot_key
           OR NEW.tier IS DISTINCT FROM OLD.tier
           OR NEW.priority_weight IS DISTINCT FROM OLD.priority_weight
           OR NEW.badge_text IS DISTINCT FROM OLD.badge_text
           OR NEW.impressions_count IS DISTINCT FROM OLD.impressions_count
           OR NEW.clicks_count IS DISTINCT FROM OLD.clicks_count
           OR NEW.starts_at IS DISTINCT FROM OLD.starts_at
           OR NEW.ends_at IS DISTINCT FROM OLD.ends_at
           OR NEW.rejection_reason IS DISTINCT FROM OLD.rejection_reason THEN
            RAISE EXCEPTION 'Insufficient privileges to modify protected ad placement/billing fields';
        END IF;

        IF OLD.status <> 'draft' AND (
            NEW.sponsor_name IS DISTINCT FROM OLD.sponsor_name
            OR NEW.title IS DISTINCT FROM OLD.title
            OR NEW.subtitle IS DISTINCT FROM OLD.subtitle
            OR NEW.image_url IS DISTINCT FROM OLD.image_url
            OR NEW.cta_label IS DISTINCT FROM OLD.cta_label
            OR NEW.target_url IS DISTINCT FROM OLD.target_url
            OR NEW.target_areas IS DISTINCT FROM OLD.target_areas
            OR NEW.target_purpose IS DISTINCT FROM OLD.target_purpose
            OR NEW.target_calculators IS DISTINCT FROM OLD.target_calculators
        ) THEN
            RAISE EXCEPTION 'Approved/submitted ad creatives cannot be modified directly';
        END IF;

        IF NEW.status IS DISTINCT FROM OLD.status
           AND NOT (OLD.status = 'active' AND NEW.status = 'paused')
           AND NOT (OLD.status = 'paused' AND NEW.status = 'active' AND OLD.ends_at >= NOW())
           AND NOT (OLD.status = 'draft' AND NEW.status = 'pending_review') THEN
            RAISE EXCEPTION 'Advertisers may only submit drafts or pause/resume active non-expired campaigns';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_platform_ads_privileged_columns ON public.platform_ads;
CREATE TRIGGER trg_guard_platform_ads_privileged_columns
    BEFORE UPDATE ON public.platform_ads
    FOR EACH ROW
    EXECUTE FUNCTION public.guard_platform_ads_privileged_columns();

-- Listings: revoke direct client UPDATE/DELETE (mediated via /api/user/listings/[id]) + defense-in-depth trigger
DROP POLICY IF EXISTS "listings_publisher_update_own" ON public.listings;
REVOKE UPDATE, DELETE ON public.listings FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.guard_listing_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
    IF auth.role() IN ('anon', 'authenticated') THEN
        IF NEW.publisher_id IS DISTINCT FROM OLD.publisher_id
           OR NEW.slug IS DISTINCT FROM OLD.slug
           OR NEW.expires_at IS DISTINCT FROM OLD.expires_at
           OR NEW.cover_image_url IS DISTINCT FROM OLD.cover_image_url
           OR NEW.agent_ren_no IS DISTINCT FROM OLD.agent_ren_no
           OR NEW.agency_name IS DISTINCT FROM OLD.agency_name
           OR NEW.agency_reg_no IS DISTINCT FROM OLD.agency_reg_no
           OR NEW.owner_consent_confirmed IS DISTINCT FROM OLD.owner_consent_confirmed
           OR NEW.is_featured IS DISTINCT FROM OLD.is_featured
           OR NEW.featured_until IS DISTINCT FROM OLD.featured_until
           OR NEW.views_count IS DISTINCT FROM OLD.views_count
           OR NEW.whatsapp_clicks IS DISTINCT FROM OLD.whatsapp_clicks THEN
            RAISE EXCEPTION 'Insufficient privileges to modify protected listing or LPPEH fields';
        END IF;

        IF NEW.status IS DISTINCT FROM OLD.status THEN
            IF NEW.status IN ('sold', 'rented') AND OLD.status <> 'published' THEN
                RAISE EXCEPTION 'Only published listings may be marked sold or rented';
            ELSIF NEW.status NOT IN ('sold', 'rented', 'draft', 'pending_review') THEN
                RAISE EXCEPTION 'Publishers cannot self-approve listings; submit for moderation';
            END IF;
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_listing_privileged_columns ON public.listings;
CREATE TRIGGER trg_guard_listing_privileged_columns
    BEFORE UPDATE ON public.listings
    FOR EACH ROW
    EXECUTE FUNCTION public.guard_listing_privileged_columns();
