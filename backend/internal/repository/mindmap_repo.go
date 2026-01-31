package repository

import (
	"context"
	"encoding/json"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type MindMapRepository struct {
	db *pgxpool.Pool
}

func NewMindMapRepository(db *pgxpool.Pool) *MindMapRepository {
	return &MindMapRepository{db: db}
}

// ============================================
// MIND MAP CRUD
// ============================================

// GetMindMapByID retrieves a mind map by its ID
func (r *MindMapRepository) GetMindMapByID(ctx context.Context, id int64) (*domain.MindMap, error) {
	query := `
		SELECT id, day_number, certification_slug, objective_slug,
			   title, title_fr, description, template_data,
			   owner_type, owner_id, is_active, created_at, updated_at
		FROM mind_maps
		WHERE id = $1 AND is_active = true
	`
	var mm domain.MindMap
	err := r.db.QueryRow(ctx, query, id).Scan(
		&mm.ID, &mm.DayNumber, &mm.CertificationSlug, &mm.ObjectiveSlug,
		&mm.Title, &mm.TitleFr, &mm.Description, &mm.TemplateData,
		&mm.OwnerType, &mm.OwnerID, &mm.IsActive, &mm.CreatedAt, &mm.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get mind map by ID: %w", err)
	}
	return &mm, nil
}

// GetMindMapByObjective retrieves the admin template for a specific objective
func (r *MindMapRepository) GetMindMapByObjective(ctx context.Context, dayNumber int, certSlug, objSlug string) (*domain.MindMap, error) {
	query := `
		SELECT id, day_number, certification_slug, objective_slug,
			   title, title_fr, description, template_data,
			   owner_type, owner_id, is_active, created_at, updated_at
		FROM mind_maps
		WHERE day_number = $1 AND certification_slug = $2 AND objective_slug = $3
			  AND owner_type = 'ADMIN' AND is_active = true
		LIMIT 1
	`
	var mm domain.MindMap
	err := r.db.QueryRow(ctx, query, dayNumber, certSlug, objSlug).Scan(
		&mm.ID, &mm.DayNumber, &mm.CertificationSlug, &mm.ObjectiveSlug,
		&mm.Title, &mm.TitleFr, &mm.Description, &mm.TemplateData,
		&mm.OwnerType, &mm.OwnerID, &mm.IsActive, &mm.CreatedAt, &mm.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get mind map by objective: %w", err)
	}
	return &mm, nil
}

// GetUserMindMaps retrieves all mind maps created by a user
func (r *MindMapRepository) GetUserMindMaps(ctx context.Context, userID int64) ([]domain.MindMap, error) {
	query := `
		SELECT id, day_number, certification_slug, objective_slug,
			   title, title_fr, description, template_data,
			   owner_type, owner_id, is_active, created_at, updated_at
		FROM mind_maps
		WHERE owner_id = $1 AND owner_type = 'USER' AND is_active = true
		ORDER BY updated_at DESC
	`
	rows, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user mind maps: %w", err)
	}
	defer rows.Close()

	var mindMaps []domain.MindMap
	for rows.Next() {
		var mm domain.MindMap
		err := rows.Scan(
			&mm.ID, &mm.DayNumber, &mm.CertificationSlug, &mm.ObjectiveSlug,
			&mm.Title, &mm.TitleFr, &mm.Description, &mm.TemplateData,
			&mm.OwnerType, &mm.OwnerID, &mm.IsActive, &mm.CreatedAt, &mm.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan mind map: %w", err)
		}
		mindMaps = append(mindMaps, mm)
	}
	return mindMaps, nil
}

// CreateMindMap creates a new mind map
func (r *MindMapRepository) CreateMindMap(ctx context.Context, input *domain.CreateMindMapInput, ownerType domain.MindMapOwnerType, ownerID *int64) (*domain.MindMap, error) {
	query := `
		INSERT INTO mind_maps (day_number, certification_slug, objective_slug, title, title_fr, template_data, owner_type, owner_id)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING id, day_number, certification_slug, objective_slug, title, title_fr, description, template_data, owner_type, owner_id, is_active, created_at, updated_at
	`

	templateData := input.TemplateData
	if templateData == nil {
		templateData = json.RawMessage(`{"nodes":[],"edges":[]}`)
	}

	var mm domain.MindMap
	err := r.db.QueryRow(ctx, query,
		input.DayNumber, input.CertificationSlug, input.ObjectiveSlug,
		input.Title, input.TitleFr, templateData, ownerType, ownerID,
	).Scan(
		&mm.ID, &mm.DayNumber, &mm.CertificationSlug, &mm.ObjectiveSlug,
		&mm.Title, &mm.TitleFr, &mm.Description, &mm.TemplateData,
		&mm.OwnerType, &mm.OwnerID, &mm.IsActive, &mm.CreatedAt, &mm.UpdatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create mind map: %w", err)
	}
	return &mm, nil
}

// UpdateMindMapTemplate updates the template data of a mind map
func (r *MindMapRepository) UpdateMindMapTemplate(ctx context.Context, id int64, templateData json.RawMessage) (*domain.MindMap, error) {
	query := `
		UPDATE mind_maps
		SET template_data = $2, updated_at = NOW()
		WHERE id = $1 AND is_active = true
		RETURNING id, day_number, certification_slug, objective_slug, title, title_fr, description, template_data, owner_type, owner_id, is_active, created_at, updated_at
	`
	var mm domain.MindMap
	err := r.db.QueryRow(ctx, query, id, templateData).Scan(
		&mm.ID, &mm.DayNumber, &mm.CertificationSlug, &mm.ObjectiveSlug,
		&mm.Title, &mm.TitleFr, &mm.Description, &mm.TemplateData,
		&mm.OwnerType, &mm.OwnerID, &mm.IsActive, &mm.CreatedAt, &mm.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, fmt.Errorf("mind map not found")
	}
	if err != nil {
		return nil, fmt.Errorf("failed to update mind map template: %w", err)
	}
	return &mm, nil
}

// DeleteMindMap soft-deletes a mind map (sets is_active to false)
func (r *MindMapRepository) DeleteMindMap(ctx context.Context, id int64, userID int64) error {
	// Only allow deletion of user's own mind maps
	query := `
		UPDATE mind_maps
		SET is_active = false, updated_at = NOW()
		WHERE id = $1 AND owner_id = $2 AND owner_type = 'USER'
	`
	result, err := r.db.Exec(ctx, query, id, userID)
	if err != nil {
		return fmt.Errorf("failed to delete mind map: %w", err)
	}
	if result.RowsAffected() == 0 {
		return fmt.Errorf("mind map not found or not owned by user")
	}
	return nil
}

// ============================================
// USER OVERLAYS
// ============================================

// GetUserOverlay retrieves user's overlay for a mind map
func (r *MindMapRepository) GetUserOverlay(ctx context.Context, userID, mindMapID int64) (*domain.UserMindMapOverlay, error) {
	query := `
		SELECT id, user_id, mind_map_id, overlay_data, node_positions, custom_notes, last_edited_at, created_at
		FROM user_mind_map_overlays
		WHERE user_id = $1 AND mind_map_id = $2
	`
	var overlay domain.UserMindMapOverlay
	err := r.db.QueryRow(ctx, query, userID, mindMapID).Scan(
		&overlay.ID, &overlay.UserID, &overlay.MindMapID,
		&overlay.OverlayData, &overlay.NodePositions, &overlay.CustomNotes,
		&overlay.LastEditedAt, &overlay.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get user overlay: %w", err)
	}
	return &overlay, nil
}

// SaveUserOverlay creates or updates a user's overlay
func (r *MindMapRepository) SaveUserOverlay(ctx context.Context, input *domain.SaveMindMapOverlayInput, userID int64) (*domain.UserMindMapOverlay, error) {
	query := `
		INSERT INTO user_mind_map_overlays (user_id, mind_map_id, overlay_data, node_positions, custom_notes)
		VALUES ($1, $2, $3, $4, $5)
		ON CONFLICT (user_id, mind_map_id) DO UPDATE SET
			overlay_data = COALESCE($3, user_mind_map_overlays.overlay_data),
			node_positions = COALESCE($4, user_mind_map_overlays.node_positions),
			custom_notes = COALESCE($5, user_mind_map_overlays.custom_notes),
			last_edited_at = NOW()
		RETURNING id, user_id, mind_map_id, overlay_data, node_positions, custom_notes, last_edited_at, created_at
	`

	overlayData := input.OverlayData
	if overlayData == nil {
		overlayData = json.RawMessage(`{}`)
	}
	nodePositions := input.NodePositions
	if nodePositions == nil {
		nodePositions = json.RawMessage(`{}`)
	}
	customNotes := input.CustomNotes
	if customNotes == nil {
		customNotes = json.RawMessage(`{}`)
	}

	var overlay domain.UserMindMapOverlay
	err := r.db.QueryRow(ctx, query, userID, input.MindMapID, overlayData, nodePositions, customNotes).Scan(
		&overlay.ID, &overlay.UserID, &overlay.MindMapID,
		&overlay.OverlayData, &overlay.NodePositions, &overlay.CustomNotes,
		&overlay.LastEditedAt, &overlay.CreatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to save user overlay: %w", err)
	}
	return &overlay, nil
}

// ResetUserOverlay deletes user's overlay (restores to template)
func (r *MindMapRepository) ResetUserOverlay(ctx context.Context, userID, mindMapID int64) error {
	query := `DELETE FROM user_mind_map_overlays WHERE user_id = $1 AND mind_map_id = $2`
	_, err := r.db.Exec(ctx, query, userID, mindMapID)
	if err != nil {
		return fmt.Errorf("failed to reset user overlay: %w", err)
	}
	return nil
}

// ============================================
// FAVORITES
// ============================================

// IsFavorite checks if a mind map is favorited by a user
func (r *MindMapRepository) IsFavorite(ctx context.Context, userID, mindMapID int64) (bool, error) {
	query := `SELECT EXISTS(SELECT 1 FROM user_mind_map_favorites WHERE user_id = $1 AND mind_map_id = $2)`
	var exists bool
	err := r.db.QueryRow(ctx, query, userID, mindMapID).Scan(&exists)
	if err != nil {
		return false, fmt.Errorf("failed to check favorite: %w", err)
	}
	return exists, nil
}

// ToggleFavorite adds or removes a favorite
func (r *MindMapRepository) ToggleFavorite(ctx context.Context, userID, mindMapID int64) (bool, error) {
	// Check if already favorited
	isFav, err := r.IsFavorite(ctx, userID, mindMapID)
	if err != nil {
		return false, err
	}

	if isFav {
		// Remove favorite
		query := `DELETE FROM user_mind_map_favorites WHERE user_id = $1 AND mind_map_id = $2`
		_, err := r.db.Exec(ctx, query, userID, mindMapID)
		if err != nil {
			return false, fmt.Errorf("failed to remove favorite: %w", err)
		}
		return false, nil
	}

	// Add favorite
	query := `INSERT INTO user_mind_map_favorites (user_id, mind_map_id) VALUES ($1, $2)`
	_, err = r.db.Exec(ctx, query, userID, mindMapID)
	if err != nil {
		return false, fmt.Errorf("failed to add favorite: %w", err)
	}
	return true, nil
}

// GetUserFavorites retrieves all favorites for a user with mind map details
func (r *MindMapRepository) GetUserFavorites(ctx context.Context, userID int64) ([]domain.MindMapFavoriteWithMap, error) {
	query := `
		SELECT f.id, f.user_id, f.mind_map_id, f.created_at,
			   m.id, m.day_number, m.certification_slug, m.objective_slug,
			   m.title, m.title_fr, m.description, m.template_data,
			   m.owner_type, m.owner_id, m.is_active, m.created_at, m.updated_at
		FROM user_mind_map_favorites f
		JOIN mind_maps m ON f.mind_map_id = m.id
		WHERE f.user_id = $1 AND m.is_active = true
		ORDER BY f.created_at DESC
	`
	rows, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get user favorites: %w", err)
	}
	defer rows.Close()

	var favorites []domain.MindMapFavoriteWithMap
	for rows.Next() {
		var fav domain.MindMapFavoriteWithMap
		var mm domain.MindMap
		err := rows.Scan(
			&fav.ID, &fav.UserID, &fav.MindMapID, &fav.CreatedAt,
			&mm.ID, &mm.DayNumber, &mm.CertificationSlug, &mm.ObjectiveSlug,
			&mm.Title, &mm.TitleFr, &mm.Description, &mm.TemplateData,
			&mm.OwnerType, &mm.OwnerID, &mm.IsActive, &mm.CreatedAt, &mm.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan favorite: %w", err)
		}
		fav.MindMap = &mm
		favorites = append(favorites, fav)
	}
	return favorites, nil
}

// ============================================
// CONSTELLATION NAVIGATION
// ============================================

// GetMindMapExistence returns a map of objective slugs that have mind maps for a day
func (r *MindMapRepository) GetMindMapExistence(ctx context.Context, dayNumber int) (map[string]int64, error) {
	query := `
		SELECT objective_slug, id
		FROM mind_maps
		WHERE day_number = $1 AND owner_type = 'ADMIN' AND is_active = true
	`
	rows, err := r.db.Query(ctx, query, dayNumber)
	if err != nil {
		return nil, fmt.Errorf("failed to get mind map existence: %w", err)
	}
	defer rows.Close()

	result := make(map[string]int64)
	for rows.Next() {
		var slug string
		var id int64
		if err := rows.Scan(&slug, &id); err != nil {
			return nil, fmt.Errorf("failed to scan mind map existence: %w", err)
		}
		result[slug] = id
	}
	return result, nil
}

// GetAllAdminMindMaps returns all admin mind maps (for constellation navigation)
func (r *MindMapRepository) GetAllAdminMindMaps(ctx context.Context) ([]domain.MindMap, error) {
	query := `
		SELECT id, day_number, certification_slug, objective_slug,
			   title, title_fr, description, template_data,
			   owner_type, owner_id, is_active, created_at, updated_at
		FROM mind_maps
		WHERE owner_type = 'ADMIN' AND is_active = true
		ORDER BY day_number, certification_slug, objective_slug
	`
	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("failed to get all admin mind maps: %w", err)
	}
	defer rows.Close()

	var mindMaps []domain.MindMap
	for rows.Next() {
		var mm domain.MindMap
		err := rows.Scan(
			&mm.ID, &mm.DayNumber, &mm.CertificationSlug, &mm.ObjectiveSlug,
			&mm.Title, &mm.TitleFr, &mm.Description, &mm.TemplateData,
			&mm.OwnerType, &mm.OwnerID, &mm.IsActive, &mm.CreatedAt, &mm.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan mind map: %w", err)
		}
		mindMaps = append(mindMaps, mm)
	}
	return mindMaps, nil
}

// GetMindMapIDsForObjectives returns mind map IDs for given objective slugs
func (r *MindMapRepository) GetMindMapIDsForObjectives(ctx context.Context, dayNumber int, certSlug string, objectiveSlugs []string) (map[string]int64, error) {
	if len(objectiveSlugs) == 0 {
		return make(map[string]int64), nil
	}

	query := `
		SELECT objective_slug, id
		FROM mind_maps
		WHERE day_number = $1 AND certification_slug = $2
			  AND objective_slug = ANY($3)
			  AND owner_type = 'ADMIN' AND is_active = true
	`
	rows, err := r.db.Query(ctx, query, dayNumber, certSlug, objectiveSlugs)
	if err != nil {
		return nil, fmt.Errorf("failed to get mind map IDs for objectives: %w", err)
	}
	defer rows.Close()

	result := make(map[string]int64)
	for rows.Next() {
		var slug string
		var id int64
		if err := rows.Scan(&slug, &id); err != nil {
			return nil, fmt.Errorf("failed to scan mind map ID: %w", err)
		}
		result[slug] = id
	}
	return result, nil
}
