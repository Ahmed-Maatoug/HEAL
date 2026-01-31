package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/admin-backend/internal/domain"
)

type UserRepository struct {
	db *pgxpool.Pool
}

func NewUserRepository(db *pgxpool.Pool) *UserRepository {
	return &UserRepository{db: db}
}

func (r *UserRepository) GetAll(ctx context.Context, params domain.PaginationParams, role string, status string, search string) (*domain.PaginatedResult[domain.User], error) {
	baseQuery := `FROM users WHERE 1=1`
	args := []interface{}{}
	argIndex := 1

	if role != "" {
		baseQuery += fmt.Sprintf(" AND role = $%d", argIndex)
		args = append(args, role)
		argIndex++
	}
	if status != "" {
		baseQuery += fmt.Sprintf(" AND status = $%d", argIndex)
		args = append(args, status)
		argIndex++
	}
	if search != "" {
		baseQuery += fmt.Sprintf(" AND (first_name ILIKE $%d OR last_name ILIKE $%d OR email ILIKE $%d)", argIndex, argIndex, argIndex)
		args = append(args, "%"+search+"%")
		argIndex++
	}

	// Count query
	countQuery := "SELECT COUNT(*) " + baseQuery
	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count users: %w", err)
	}

	// Data query with pagination
	dataQuery := `SELECT id, email, first_name, last_name, phone_number, profile_picture_url,
		role, status, email_verified, email_verified_at, onboarding_completed_at,
		last_login_at, created_at, updated_at ` + baseQuery +
		fmt.Sprintf(" ORDER BY created_at DESC LIMIT $%d OFFSET $%d", argIndex, argIndex+1)
	args = append(args, params.PageSize, params.Offset())

	rows, err := r.db.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, fmt.Errorf("query users: %w", err)
	}
	defer rows.Close()

	users := []domain.User{}
	for rows.Next() {
		var u domain.User
		if err := rows.Scan(&u.ID, &u.Email, &u.FirstName, &u.LastName, &u.PhoneNumber,
			&u.ProfilePictureURL, &u.Role, &u.Status, &u.EmailVerified, &u.EmailVerifiedAt,
			&u.OnboardingCompletedAt, &u.LastLoginAt, &u.CreatedAt, &u.UpdatedAt); err != nil {
			return nil, fmt.Errorf("scan user: %w", err)
		}
		users = append(users, u)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.User]{
		Items:      users,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *UserRepository) GetByID(ctx context.Context, id int64) (*domain.User, error) {
	query := `SELECT id, email, first_name, last_name, phone_number, profile_picture_url,
		role, status, email_verified, email_verified_at, onboarding_completed_at,
		last_login_at, created_at, updated_at
		FROM users WHERE id = $1`

	var u domain.User
	err := r.db.QueryRow(ctx, query, id).Scan(&u.ID, &u.Email, &u.FirstName, &u.LastName,
		&u.PhoneNumber, &u.ProfilePictureURL, &u.Role, &u.Status, &u.EmailVerified,
		&u.EmailVerifiedAt, &u.OnboardingCompletedAt, &u.LastLoginAt, &u.CreatedAt, &u.UpdatedAt)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get user by id: %w", err)
	}
	return &u, nil
}

func (r *UserRepository) GetByEmail(ctx context.Context, email string) (*domain.User, error) {
	query := `SELECT id, email, password_hash, first_name, last_name, phone_number, profile_picture_url,
		role, status, email_verified, email_verified_at, onboarding_completed_at,
		last_login_at, created_at, updated_at
		FROM users WHERE email = $1`

	var u domain.User
	err := r.db.QueryRow(ctx, query, email).Scan(&u.ID, &u.Email, &u.PasswordHash, &u.FirstName, &u.LastName,
		&u.PhoneNumber, &u.ProfilePictureURL, &u.Role, &u.Status, &u.EmailVerified,
		&u.EmailVerifiedAt, &u.OnboardingCompletedAt, &u.LastLoginAt, &u.CreatedAt, &u.UpdatedAt)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get user by email: %w", err)
	}
	return &u, nil
}

func (r *UserRepository) UpdateLastLogin(ctx context.Context, id int64) error {
	query := `UPDATE users SET last_login_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

func (r *UserRepository) Create(ctx context.Context, u *domain.User) error {
	query := `INSERT INTO users (email, password_hash, first_name, last_name, phone_number,
		role, status, email_verified, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()) RETURNING id, created_at, updated_at`

	return r.db.QueryRow(ctx, query, u.Email, u.PasswordHash, u.FirstName, u.LastName,
		u.PhoneNumber, u.Role, u.Status, u.EmailVerified).Scan(&u.ID, &u.CreatedAt, &u.UpdatedAt)
}

func (r *UserRepository) Update(ctx context.Context, u *domain.User) error {
	query := `UPDATE users SET first_name = $1, last_name = $2, phone_number = $3,
		profile_picture_url = $4, role = $5, status = $6, updated_at = NOW()
		WHERE id = $7`

	_, err := r.db.Exec(ctx, query, u.FirstName, u.LastName, u.PhoneNumber,
		u.ProfilePictureURL, u.Role, u.Status, u.ID)
	return err
}

func (r *UserRepository) UpdateStatus(ctx context.Context, id int64, status domain.UserStatus) error {
	query := `UPDATE users SET status = $1, updated_at = NOW() WHERE id = $2`
	_, err := r.db.Exec(ctx, query, status, id)
	return err
}

func (r *UserRepository) UpdateRole(ctx context.Context, id int64, role domain.UserRole) error {
	query := `UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2`
	_, err := r.db.Exec(ctx, query, role, id)
	return err
}

func (r *UserRepository) Delete(ctx context.Context, id int64) error {
	// Soft delete - set status to INACTIVE
	return r.UpdateStatus(ctx, id, domain.StatusInactive)
}

// Student-specific methods
func (r *UserRepository) GetAllStudents(ctx context.Context, params domain.PaginationParams, universityID int64, search string) (*domain.PaginatedResult[domain.Student], error) {
	baseQuery := `FROM students s JOIN users u ON s.user_id = u.id WHERE u.role = 'STUDENT'`
	args := []interface{}{}
	argIndex := 1

	if universityID > 0 {
		baseQuery += fmt.Sprintf(" AND s.university_id = $%d", argIndex)
		args = append(args, universityID)
		argIndex++
	}
	if search != "" {
		baseQuery += fmt.Sprintf(" AND (u.first_name ILIKE $%d OR u.last_name ILIKE $%d OR u.email ILIKE $%d)", argIndex, argIndex, argIndex)
		args = append(args, "%"+search+"%")
		argIndex++
	}

	// Count
	countQuery := "SELECT COUNT(*) " + baseQuery
	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count students: %w", err)
	}

	// Data
	dataQuery := `SELECT s.id, s.user_id, s.university_id, s.year_of_study, s.class_level,
		s.learning_streak, s.last_streak_date, s.total_study_time_minutes, s.last_activity_at, s.created_at,
		u.id, u.email, u.first_name, u.last_name, u.phone_number, u.profile_picture_url,
		u.role, u.status, u.email_verified, u.created_at, u.updated_at ` + baseQuery +
		fmt.Sprintf(" ORDER BY s.created_at DESC LIMIT $%d OFFSET $%d", argIndex, argIndex+1)
	args = append(args, params.PageSize, params.Offset())

	rows, err := r.db.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, fmt.Errorf("query students: %w", err)
	}
	defer rows.Close()

	students := []domain.Student{}
	for rows.Next() {
		var s domain.Student
		var u domain.User
		if err := rows.Scan(&s.ID, &s.UserID, &s.UniversityID, &s.YearOfStudy, &s.ClassLevel,
			&s.LearningStreak, &s.LastStreakDate, &s.TotalStudyTimeMinutes, &s.LastActivityAt, &s.CreatedAt,
			&u.ID, &u.Email, &u.FirstName, &u.LastName, &u.PhoneNumber, &u.ProfilePictureURL,
			&u.Role, &u.Status, &u.EmailVerified, &u.CreatedAt, &u.UpdatedAt); err != nil {
			return nil, fmt.Errorf("scan student: %w", err)
		}
		s.User = &u
		students = append(students, s)
	}

	totalPages := int(totalCount) / params.PageSize
	if int(totalCount)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.Student]{
		Items:      students,
		TotalCount: totalCount,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *UserRepository) GetStudentByID(ctx context.Context, id int64) (*domain.Student, error) {
	query := `SELECT s.id, s.user_id, s.university_id, s.year_of_study, s.class_level,
		s.learning_streak, s.last_streak_date, s.total_study_time_minutes, s.last_activity_at, s.created_at,
		u.id, u.email, u.first_name, u.last_name, u.phone_number, u.profile_picture_url,
		u.role, u.status, u.email_verified, u.created_at, u.updated_at
		FROM students s JOIN users u ON s.user_id = u.id WHERE s.id = $1`

	var s domain.Student
	var u domain.User
	err := r.db.QueryRow(ctx, query, id).Scan(&s.ID, &s.UserID, &s.UniversityID, &s.YearOfStudy, &s.ClassLevel,
		&s.LearningStreak, &s.LastStreakDate, &s.TotalStudyTimeMinutes, &s.LastActivityAt, &s.CreatedAt,
		&u.ID, &u.Email, &u.FirstName, &u.LastName, &u.PhoneNumber, &u.ProfilePictureURL,
		&u.Role, &u.Status, &u.EmailVerified, &u.CreatedAt, &u.UpdatedAt)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("get student by id: %w", err)
	}
	s.User = &u
	return &s, nil
}

// University methods
func (r *UserRepository) GetAllUniversities(ctx context.Context) ([]domain.University, error) {
	query := `SELECT id, name, code, city, country FROM universities ORDER BY name`
	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("query universities: %w", err)
	}
	defer rows.Close()

	universities := []domain.University{}
	for rows.Next() {
		var u domain.University
		if err := rows.Scan(&u.ID, &u.Name, &u.Code, &u.City, &u.Country); err != nil {
			return nil, fmt.Errorf("scan university: %w", err)
		}
		universities = append(universities, u)
	}
	return universities, nil
}

func (r *UserRepository) CreateUniversity(ctx context.Context, u *domain.University) error {
	query := `INSERT INTO universities (name, code, city, country) VALUES ($1, $2, $3, $4) RETURNING id`
	return r.db.QueryRow(ctx, query, u.Name, u.Code, u.City, u.Country).Scan(&u.ID)
}

func (r *UserRepository) UpdateUniversity(ctx context.Context, u *domain.University) error {
	query := `UPDATE universities SET name = $1, code = $2, city = $3, country = $4 WHERE id = $5`
	_, err := r.db.Exec(ctx, query, u.Name, u.Code, u.City, u.Country, u.ID)
	return err
}

func (r *UserRepository) DeleteUniversity(ctx context.Context, id int64) error {
	query := `DELETE FROM universities WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}
