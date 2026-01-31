package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/admin-backend/internal/domain"
)

type CertificationRepository struct {
	db *pgxpool.Pool
}

func NewCertificationRepository(db *pgxpool.Pool) *CertificationRepository {
	return &CertificationRepository{db: db}
}

// Certification Days
func (r *CertificationRepository) GetAllDays(ctx context.Context) ([]domain.CertificationDay, error) {
	query := `SELECT id, name, name_fr, description, sequence FROM certification_days ORDER BY sequence`
	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("query certification days: %w", err)
	}
	defer rows.Close()

	days := []domain.CertificationDay{}
	for rows.Next() {
		var d domain.CertificationDay
		if err := rows.Scan(&d.ID, &d.Name, &d.NameFr, &d.Description, &d.Sequence); err != nil {
			return nil, fmt.Errorf("scan certification day: %w", err)
		}
		days = append(days, d)
	}
	return days, nil
}

func (r *CertificationRepository) GetDayByID(ctx context.Context, id int64) (*domain.CertificationDay, error) {
	query := `SELECT id, name, name_fr, description, sequence FROM certification_days WHERE id = $1`
	var d domain.CertificationDay
	err := r.db.QueryRow(ctx, query, id).Scan(&d.ID, &d.Name, &d.NameFr, &d.Description, &d.Sequence)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get certification day: %w", err)
	}
	return &d, nil
}

func (r *CertificationRepository) CreateDay(ctx context.Context, d *domain.CertificationDay) error {
	query := `INSERT INTO certification_days (name, name_fr, description, sequence)
		VALUES ($1, $2, $3, $4) RETURNING id`
	return r.db.QueryRow(ctx, query, d.Name, d.NameFr, d.Description, d.Sequence).Scan(&d.ID)
}

func (r *CertificationRepository) UpdateDay(ctx context.Context, d *domain.CertificationDay) error {
	query := `UPDATE certification_days SET name = $1, name_fr = $2, description = $3, sequence = $4 WHERE id = $5`
	_, err := r.db.Exec(ctx, query, d.Name, d.NameFr, d.Description, d.Sequence, d.ID)
	return err
}

func (r *CertificationRepository) DeleteDay(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, `DELETE FROM certification_days WHERE id = $1`, id)
	return err
}

// Certification Specialties
func (r *CertificationRepository) GetAllSpecialties(ctx context.Context, dayID int64) ([]domain.CertificationSpecialty, error) {
	query := `SELECT id, day_id, name, slug, description, icon_url, sequence, is_active
		FROM certification_specialties WHERE 1=1`
	args := []interface{}{}

	if dayID > 0 {
		query += " AND day_id = $1"
		args = append(args, dayID)
	}
	query += " ORDER BY sequence"

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query certification specialties: %w", err)
	}
	defer rows.Close()

	specialties := []domain.CertificationSpecialty{}
	for rows.Next() {
		var s domain.CertificationSpecialty
		if err := rows.Scan(&s.ID, &s.DayID, &s.Name, &s.Slug, &s.Description, &s.IconURL,
			&s.Sequence, &s.IsActive); err != nil {
			return nil, fmt.Errorf("scan certification specialty: %w", err)
		}
		specialties = append(specialties, s)
	}
	return specialties, nil
}

func (r *CertificationRepository) GetSpecialtyByID(ctx context.Context, id int64) (*domain.CertificationSpecialty, error) {
	query := `SELECT id, day_id, name, slug, description, icon_url, sequence, is_active
		FROM certification_specialties WHERE id = $1`
	var s domain.CertificationSpecialty
	err := r.db.QueryRow(ctx, query, id).Scan(&s.ID, &s.DayID, &s.Name, &s.Slug, &s.Description,
		&s.IconURL, &s.Sequence, &s.IsActive)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get certification specialty: %w", err)
	}
	return &s, nil
}

func (r *CertificationRepository) CreateSpecialty(ctx context.Context, s *domain.CertificationSpecialty) error {
	query := `INSERT INTO certification_specialties (day_id, name, slug, description, icon_url, sequence, is_active)
		VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`
	return r.db.QueryRow(ctx, query, s.DayID, s.Name, s.Slug, s.Description, s.IconURL,
		s.Sequence, s.IsActive).Scan(&s.ID)
}

func (r *CertificationRepository) UpdateSpecialty(ctx context.Context, s *domain.CertificationSpecialty) error {
	query := `UPDATE certification_specialties SET day_id = $1, name = $2, slug = $3, description = $4,
		icon_url = $5, sequence = $6, is_active = $7 WHERE id = $8`
	_, err := r.db.Exec(ctx, query, s.DayID, s.Name, s.Slug, s.Description, s.IconURL,
		s.Sequence, s.IsActive, s.ID)
	return err
}

func (r *CertificationRepository) DeleteSpecialty(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, `DELETE FROM certification_specialties WHERE id = $1`, id)
	return err
}

// Certification Series
func (r *CertificationRepository) GetAllSeries(ctx context.Context, params domain.PaginationParams, specialtyID int64) (*domain.PaginatedResult[domain.CertificationSeries], error) {
	baseQuery := `FROM certification_series WHERE 1=1`
	args := []interface{}{}
	argIndex := 1

	if specialtyID > 0 {
		baseQuery += fmt.Sprintf(" AND certification_specialty_id = $%d", argIndex)
		args = append(args, specialtyID)
		argIndex++
	}

	countQuery := "SELECT COUNT(*) " + baseQuery
	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count certification series: %w", err)
	}

	dataQuery := `SELECT id, certification_specialty_id, exam_id, name, slug, description,
		estimated_time_minutes, difficulty, sequence, is_active ` + baseQuery +
		fmt.Sprintf(" ORDER BY sequence LIMIT $%d OFFSET $%d", argIndex, argIndex+1)
	args = append(args, params.PageSize, params.Offset())

	rows, err := r.db.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, fmt.Errorf("query certification series: %w", err)
	}
	defer rows.Close()

	series := []domain.CertificationSeries{}
	for rows.Next() {
		var s domain.CertificationSeries
		if err := rows.Scan(&s.ID, &s.CertificationSpecialtyID, &s.ExamID, &s.Name, &s.Slug,
			&s.Description, &s.EstimatedTimeMinutes, &s.Difficulty, &s.Sequence, &s.IsActive); err != nil {
			return nil, fmt.Errorf("scan certification series: %w", err)
		}
		series = append(series, s)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.CertificationSeries]{
		Items:      series,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *CertificationRepository) GetSeriesByID(ctx context.Context, id int64) (*domain.CertificationSeries, error) {
	query := `SELECT id, certification_specialty_id, exam_id, name, slug, description,
		estimated_time_minutes, difficulty, sequence, is_active
		FROM certification_series WHERE id = $1`
	var s domain.CertificationSeries
	err := r.db.QueryRow(ctx, query, id).Scan(&s.ID, &s.CertificationSpecialtyID, &s.ExamID,
		&s.Name, &s.Slug, &s.Description, &s.EstimatedTimeMinutes, &s.Difficulty,
		&s.Sequence, &s.IsActive)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get certification series: %w", err)
	}
	return &s, nil
}

func (r *CertificationRepository) CreateSeries(ctx context.Context, s *domain.CertificationSeries) error {
	query := `INSERT INTO certification_series (certification_specialty_id, exam_id, name, slug,
		description, estimated_time_minutes, difficulty, sequence, is_active)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`
	return r.db.QueryRow(ctx, query, s.CertificationSpecialtyID, s.ExamID, s.Name, s.Slug,
		s.Description, s.EstimatedTimeMinutes, s.Difficulty, s.Sequence, s.IsActive).Scan(&s.ID)
}

func (r *CertificationRepository) UpdateSeries(ctx context.Context, s *domain.CertificationSeries) error {
	query := `UPDATE certification_series SET certification_specialty_id = $1, exam_id = $2, name = $3,
		slug = $4, description = $5, estimated_time_minutes = $6, difficulty = $7, sequence = $8,
		is_active = $9 WHERE id = $10`
	_, err := r.db.Exec(ctx, query, s.CertificationSpecialtyID, s.ExamID, s.Name, s.Slug,
		s.Description, s.EstimatedTimeMinutes, s.Difficulty, s.Sequence, s.IsActive, s.ID)
	return err
}

func (r *CertificationRepository) DeleteSeries(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, `DELETE FROM certification_series WHERE id = $1`, id)
	return err
}
