package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

type MindMapRepository struct {
	db *pgxpool.Pool
}

func NewMindMapRepository(db *pgxpool.Pool) *MindMapRepository {
	return &MindMapRepository{db: db}
}

type MindMap struct {
	ID                int64     `json:"id"`
	DayNumber         *int16    `json:"dayNumber,omitempty"`
	CertificationSlug *string   `json:"certificationSlug,omitempty"`
	ObjectiveSlug     *string   `json:"objectiveSlug,omitempty"`
	Title             string    `json:"title"`
	TitleFr           *string   `json:"titleFr,omitempty"`
	Description       *string   `json:"description,omitempty"`
	TemplateData      *string   `json:"templateData,omitempty"`
	OwnerType         string    `json:"ownerType"`
	OwnerID           *int64    `json:"ownerId,omitempty"`
	OwnerName         string    `json:"ownerName,omitempty"`
	OwnerEmail        string    `json:"ownerEmail,omitempty"`
	IsActive          bool      `json:"isActive"`
	CreatedAt         time.Time `json:"createdAt"`
	UpdatedAt         time.Time `json:"updatedAt"`
}

type MindMapFilter struct {
	Page      int
	PageSize  int
	OwnerType *string
	OwnerID   *int64
}

type PaginatedMindMaps struct {
	Items      []MindMap `json:"items"`
	TotalCount int64     `json:"totalCount"`
	Page       int       `json:"page"`
	PageSize   int       `json:"pageSize"`
	TotalPages int       `json:"totalPages"`
}

func (r *MindMapRepository) GetAllMindMaps(ctx context.Context, filter MindMapFilter) (*PaginatedMindMaps, error) {
	// Count total
	countQuery := `SELECT COUNT(*) FROM mind_maps mm WHERE 1=1`
	args := []interface{}{}
	argPos := 1

	if filter.OwnerType != nil {
		countQuery += fmt.Sprintf(" AND mm.owner_type = $%d", argPos)
		args = append(args, *filter.OwnerType)
		argPos++
	}
	if filter.OwnerID != nil {
		countQuery += fmt.Sprintf(" AND mm.owner_id = $%d", argPos)
		args = append(args, *filter.OwnerID)
		argPos++
	}

	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count mind maps: %w", err)
	}

	// Main query - LEFT JOIN to get owner name/email if owner_type is 'USER'
	query := `
		SELECT
			mm.id, mm.day_number, mm.certification_slug, mm.objective_slug,
			mm.title, mm.title_fr, mm.description, mm.template_data,
			mm.owner_type, mm.owner_id,
			COALESCE(u.first_name || ' ' || u.last_name, 'System') as owner_name,
			COALESCE(u.email, '') as owner_email,
			mm.is_active, mm.created_at, mm.updated_at
		FROM mind_maps mm
		LEFT JOIN students st ON mm.owner_id = st.id AND mm.owner_type = 'USER'
		LEFT JOIN users u ON st.user_id = u.id
		WHERE 1=1`

	args = []interface{}{}
	argPos = 1

	if filter.OwnerType != nil {
		query += fmt.Sprintf(" AND mm.owner_type = $%d", argPos)
		args = append(args, *filter.OwnerType)
		argPos++
	}
	if filter.OwnerID != nil {
		query += fmt.Sprintf(" AND mm.owner_id = $%d", argPos)
		args = append(args, *filter.OwnerID)
		argPos++
	}

	query += " ORDER BY mm.created_at DESC"
	query += fmt.Sprintf(" LIMIT $%d OFFSET $%d", argPos, argPos+1)
	args = append(args, filter.PageSize, (filter.Page-1)*filter.PageSize)

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query mind maps: %w", err)
	}
	defer rows.Close()

	maps := []MindMap{}
	for rows.Next() {
		var m MindMap
		if err := rows.Scan(
			&m.ID, &m.DayNumber, &m.CertificationSlug, &m.ObjectiveSlug,
			&m.Title, &m.TitleFr, &m.Description, &m.TemplateData,
			&m.OwnerType, &m.OwnerID, &m.OwnerName, &m.OwnerEmail,
			&m.IsActive, &m.CreatedAt, &m.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scan mind map: %w", err)
		}
		maps = append(maps, m)
	}

	totalPages := int(totalCount) / filter.PageSize
	if int(totalCount)%filter.PageSize > 0 {
		totalPages++
	}

	return &PaginatedMindMaps{
		Items:      maps,
		TotalCount: totalCount,
		Page:       filter.Page,
		PageSize:   filter.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *MindMapRepository) GetMindMapByID(ctx context.Context, id int64) (*MindMap, error) {
	query := `
		SELECT
			mm.id, mm.day_number, mm.certification_slug, mm.objective_slug,
			mm.title, mm.title_fr, mm.description, mm.template_data,
			mm.owner_type, mm.owner_id,
			COALESCE(u.first_name || ' ' || u.last_name, 'System') as owner_name,
			COALESCE(u.email, '') as owner_email,
			mm.is_active, mm.created_at, mm.updated_at
		FROM mind_maps mm
		LEFT JOIN students st ON mm.owner_id = st.id AND mm.owner_type = 'USER'
		LEFT JOIN users u ON st.user_id = u.id
		WHERE mm.id = $1`

	var m MindMap
	if err := r.db.QueryRow(ctx, query, id).Scan(
		&m.ID, &m.DayNumber, &m.CertificationSlug, &m.ObjectiveSlug,
		&m.Title, &m.TitleFr, &m.Description, &m.TemplateData,
		&m.OwnerType, &m.OwnerID, &m.OwnerName, &m.OwnerEmail,
		&m.IsActive, &m.CreatedAt, &m.UpdatedAt,
	); err != nil {
		return nil, fmt.Errorf("get mind map: %w", err)
	}

	return &m, nil
}
