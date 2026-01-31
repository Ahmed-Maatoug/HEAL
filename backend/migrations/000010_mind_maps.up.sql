-- Migration: Mind Maps Feature
-- Created: 2026-01-23
-- Description: Tables for mind map templates, user overlays, and favorites

-- ============================================
-- MIND MAPS TABLE
-- ============================================
-- Stores both admin-created templates and user-created personal mind maps
-- Uses slug-based composite keys to link to objectives without a separate entity

CREATE TABLE mind_maps (
    id BIGSERIAL PRIMARY KEY,

    -- Composite key to identify the objective (Day -> Certification -> Objective)
    day_number SMALLINT NOT NULL CHECK (day_number IN (1, 2)),
    certification_slug VARCHAR(100) NOT NULL,
    objective_slug VARCHAR(150) NOT NULL,

    -- Content
    title VARCHAR(255) NOT NULL,
    title_fr VARCHAR(255),
    description TEXT,
    template_data JSONB NOT NULL DEFAULT '{"nodes":[],"edges":[]}',

    -- Ownership: ADMIN for templates, USER for personal maps
    owner_type VARCHAR(20) NOT NULL DEFAULT 'ADMIN' CHECK (owner_type IN ('ADMIN', 'USER')),
    owner_id BIGINT REFERENCES users(id) ON DELETE CASCADE,

    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Each objective can have only ONE admin template
CREATE UNIQUE INDEX idx_mindmaps_admin_unique
    ON mind_maps(day_number, certification_slug, objective_slug)
    WHERE owner_type = 'ADMIN';

-- Fast lookup by objective coordinates
CREATE INDEX idx_mindmaps_objective
    ON mind_maps(day_number, certification_slug, objective_slug);

-- Fast lookup for user's personal mind maps
CREATE INDEX idx_mindmaps_owner
    ON mind_maps(owner_id)
    WHERE owner_id IS NOT NULL;

-- GIN index for JSONB queries on template_data
CREATE INDEX idx_mindmaps_template_gin
    ON mind_maps USING GIN (template_data);

-- Active admin templates for constellation navigation
CREATE INDEX idx_mindmaps_active_admin
    ON mind_maps(day_number, certification_slug)
    WHERE owner_type = 'ADMIN' AND is_active = true;


-- ============================================
-- USER MIND MAP OVERLAYS TABLE
-- ============================================
-- Stores user-specific customizations on top of templates
-- Separates user changes from base template for easy reset

CREATE TABLE user_mind_map_overlays (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mind_map_id BIGINT NOT NULL REFERENCES mind_maps(id) ON DELETE CASCADE,

    -- User's modifications (node positions, colors, etc.)
    overlay_data JSONB DEFAULT '{}',

    -- Extracted node positions for quick access
    node_positions JSONB DEFAULT '{}',

    -- User's personal notes per node (nodeId -> note text)
    custom_notes JSONB DEFAULT '{}',

    last_edited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Each user can have only one overlay per mind map
    CONSTRAINT unique_user_mindmap UNIQUE (user_id, mind_map_id)
);

-- Fast lookup by user
CREATE INDEX idx_overlays_user ON user_mind_map_overlays(user_id);

-- Fast lookup by mind map
CREATE INDEX idx_overlays_mindmap ON user_mind_map_overlays(mind_map_id);


-- ============================================
-- USER MIND MAP FAVORITES TABLE
-- ============================================
-- Tracks which mind maps a user has starred/favorited

CREATE TABLE user_mind_map_favorites (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mind_map_id BIGINT NOT NULL REFERENCES mind_maps(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Each user can favorite a mind map only once
    CONSTRAINT unique_favorite UNIQUE (user_id, mind_map_id)
);

-- Fast lookup by user for favorites list
CREATE INDEX idx_favorites_user ON user_mind_map_favorites(user_id);

-- Fast check if a specific mind map is favorited
CREATE INDEX idx_favorites_mindmap ON user_mind_map_favorites(mind_map_id);


-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================

CREATE OR REPLACE FUNCTION update_mind_map_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_mind_maps_updated_at
    BEFORE UPDATE ON mind_maps
    FOR EACH ROW
    EXECUTE FUNCTION update_mind_map_updated_at();

CREATE OR REPLACE FUNCTION update_overlay_last_edited()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_edited_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_overlays_last_edited
    BEFORE UPDATE ON user_mind_map_overlays
    FOR EACH ROW
    EXECUTE FUNCTION update_overlay_last_edited();


-- ============================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================

COMMENT ON TABLE mind_maps IS 'Stores mind map templates (admin) and personal maps (user) for medical decision flowcharts';
COMMENT ON COLUMN mind_maps.day_number IS 'Exam day (1 or 2) from course hierarchy';
COMMENT ON COLUMN mind_maps.certification_slug IS 'URL-safe certification name (e.g., cardiologie-ccv)';
COMMENT ON COLUMN mind_maps.objective_slug IS 'URL-safe objective name (e.g., syndromes-coronariens-aigus)';
COMMENT ON COLUMN mind_maps.template_data IS 'React Flow compatible JSON: {nodes: [...], edges: [...], viewport?: {...}}';
COMMENT ON COLUMN mind_maps.owner_type IS 'ADMIN for shared templates, USER for personal mind maps';

COMMENT ON TABLE user_mind_map_overlays IS 'User-specific customizations layered on top of mind map templates';
COMMENT ON COLUMN user_mind_map_overlays.overlay_data IS 'Full overlay structure (merged with template on client)';
COMMENT ON COLUMN user_mind_map_overlays.node_positions IS 'Quick-access map of nodeId -> {x, y} positions';
COMMENT ON COLUMN user_mind_map_overlays.custom_notes IS 'Map of nodeId -> user note text';

COMMENT ON TABLE user_mind_map_favorites IS 'Tracks starred/favorited mind maps per user';
