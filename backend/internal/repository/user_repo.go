package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type UserRepository struct {
	db *pgxpool.Pool
}

func NewUserRepository(db *pgxpool.Pool) *UserRepository {
	return &UserRepository{db: db}
}

// User operations
func (r *UserRepository) Create(ctx context.Context, user *domain.User) error {
	query := `
		INSERT INTO users (email, password_hash, first_name, last_name, phone_number,
		                   profile_picture_url, role, status, email_verified, email_verified_at,
		                   google_id, facebook_id)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
		RETURNING id, created_at, updated_at
	`
	return r.db.QueryRow(ctx, query,
		user.Email, user.PasswordHash, user.FirstName, user.LastName,
		user.PhoneNumber, user.ProfilePictureURL, user.Role, user.Status,
		user.EmailVerified, user.EmailVerifiedAt,
		user.GoogleID, user.FacebookID,
	).Scan(&user.ID, &user.CreatedAt, &user.UpdatedAt)
}

func (r *UserRepository) GetByID(ctx context.Context, id int64) (*domain.User, error) {
	user := &domain.User{}
	query := `
		SELECT id, email, password_hash, first_name, last_name, phone_number,
		       profile_picture_url, role, status, email_verified, email_verified_at,
		       onboarding_completed_at, last_login_at, google_id, facebook_id,
		       created_at, updated_at
		FROM users WHERE id = $1
	`
	err := r.db.QueryRow(ctx, query, id).Scan(
		&user.ID, &user.Email, &user.PasswordHash, &user.FirstName, &user.LastName,
		&user.PhoneNumber, &user.ProfilePictureURL, &user.Role, &user.Status,
		&user.EmailVerified, &user.EmailVerifiedAt, &user.OnboardingCompletedAt,
		&user.LastLoginAt, &user.GoogleID, &user.FacebookID,
		&user.CreatedAt, &user.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get user by ID: %w", err)
	}
	return user, nil
}

func (r *UserRepository) GetByEmail(ctx context.Context, email string) (*domain.User, error) {
	user := &domain.User{}
	query := `
		SELECT id, email, password_hash, first_name, last_name, phone_number,
		       profile_picture_url, role, status, email_verified, email_verified_at,
		       onboarding_completed_at, last_login_at, google_id, facebook_id,
		       created_at, updated_at
		FROM users WHERE LOWER(email) = LOWER($1)
	`
	err := r.db.QueryRow(ctx, query, email).Scan(
		&user.ID, &user.Email, &user.PasswordHash, &user.FirstName, &user.LastName,
		&user.PhoneNumber, &user.ProfilePictureURL, &user.Role, &user.Status,
		&user.EmailVerified, &user.EmailVerifiedAt, &user.OnboardingCompletedAt,
		&user.LastLoginAt, &user.GoogleID, &user.FacebookID,
		&user.CreatedAt, &user.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get user by email: %w", err)
	}
	return user, nil
}

func (r *UserRepository) Update(ctx context.Context, user *domain.User) error {
	query := `
		UPDATE users SET
			first_name = $2, last_name = $3, phone_number = $4,
			profile_picture_url = $5, updated_at = NOW()
		WHERE id = $1
		RETURNING updated_at
	`
	return r.db.QueryRow(ctx, query,
		user.ID, user.FirstName, user.LastName, user.PhoneNumber, user.ProfilePictureURL,
	).Scan(&user.UpdatedAt)
}

func (r *UserRepository) UpdatePassword(ctx context.Context, userID int64, passwordHash string) error {
	query := `UPDATE users SET password_hash = $2, updated_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, userID, passwordHash)
	return err
}

func (r *UserRepository) VerifyEmail(ctx context.Context, userID int64) error {
	query := `UPDATE users SET email_verified = TRUE, email_verified_at = NOW(), updated_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, userID)
	return err
}

func (r *UserRepository) UpdateLastLogin(ctx context.Context, userID int64) error {
	query := `UPDATE users SET last_login_at = NOW(), updated_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, userID)
	return err
}

func (r *UserRepository) CompleteOnboarding(ctx context.Context, userID int64) error {
	query := `UPDATE users SET onboarding_completed_at = NOW(), updated_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, userID)
	return err
}

func (r *UserRepository) EmailExists(ctx context.Context, email string) (bool, error) {
	var exists bool
	query := `SELECT EXISTS(SELECT 1 FROM users WHERE LOWER(email) = LOWER($1))`
	err := r.db.QueryRow(ctx, query, email).Scan(&exists)
	return exists, err
}

// GetByGoogleID returns a user by their Google ID
func (r *UserRepository) GetByGoogleID(ctx context.Context, googleID string) (*domain.User, error) {
	user := &domain.User{}
	query := `
		SELECT id, email, password_hash, first_name, last_name, phone_number,
		       profile_picture_url, role, status, email_verified, email_verified_at,
		       onboarding_completed_at, last_login_at, google_id, facebook_id,
		       created_at, updated_at
		FROM users WHERE google_id = $1
	`
	err := r.db.QueryRow(ctx, query, googleID).Scan(
		&user.ID, &user.Email, &user.PasswordHash, &user.FirstName, &user.LastName,
		&user.PhoneNumber, &user.ProfilePictureURL, &user.Role, &user.Status,
		&user.EmailVerified, &user.EmailVerifiedAt, &user.OnboardingCompletedAt,
		&user.LastLoginAt, &user.GoogleID, &user.FacebookID,
		&user.CreatedAt, &user.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get user by Google ID: %w", err)
	}
	return user, nil
}

// GetByFacebookID returns a user by their Facebook ID
func (r *UserRepository) GetByFacebookID(ctx context.Context, facebookID string) (*domain.User, error) {
	user := &domain.User{}
	query := `
		SELECT id, email, password_hash, first_name, last_name, phone_number,
		       profile_picture_url, role, status, email_verified, email_verified_at,
		       onboarding_completed_at, last_login_at, google_id, facebook_id,
		       created_at, updated_at
		FROM users WHERE facebook_id = $1
	`
	err := r.db.QueryRow(ctx, query, facebookID).Scan(
		&user.ID, &user.Email, &user.PasswordHash, &user.FirstName, &user.LastName,
		&user.PhoneNumber, &user.ProfilePictureURL, &user.Role, &user.Status,
		&user.EmailVerified, &user.EmailVerifiedAt, &user.OnboardingCompletedAt,
		&user.LastLoginAt, &user.GoogleID, &user.FacebookID,
		&user.CreatedAt, &user.UpdatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get user by Facebook ID: %w", err)
	}
	return user, nil
}

// LinkGoogleAccount links a Google account to an existing user
func (r *UserRepository) LinkGoogleAccount(ctx context.Context, userID int64, googleID string) error {
	query := `UPDATE users SET google_id = $2, updated_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, userID, googleID)
	return err
}

// LinkFacebookAccount links a Facebook account to an existing user
func (r *UserRepository) LinkFacebookAccount(ctx context.Context, userID int64, facebookID string) error {
	query := `UPDATE users SET facebook_id = $2, updated_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, userID, facebookID)
	return err
}

// Student operations
func (r *UserRepository) CreateStudent(ctx context.Context, student *domain.Student) error {
	query := `
		INSERT INTO students (user_id, university_id, year_of_study, class_level)
		VALUES ($1, $2, $3, $4)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		student.UserID, student.UniversityID, student.YearOfStudy, student.ClassLevel,
	).Scan(&student.ID, &student.CreatedAt)
}

func (r *UserRepository) GetStudentByUserID(ctx context.Context, userID int64) (*domain.Student, error) {
	student := &domain.Student{}
	query := `
		SELECT id, user_id, university_id, year_of_study, class_level,
		       faculty, student_status, promotion, specialty,
		       learning_streak, last_streak_date, total_study_time_minutes,
		       last_activity_at, created_at
		FROM students WHERE user_id = $1
	`
	err := r.db.QueryRow(ctx, query, userID).Scan(
		&student.ID, &student.UserID, &student.UniversityID, &student.YearOfStudy,
		&student.ClassLevel, &student.Faculty, &student.StudentStatus,
		&student.Promotion, &student.Specialty,
		&student.LearningStreak, &student.LastStreakDate,
		&student.TotalStudyTimeMinutes, &student.LastActivityAt, &student.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get student by user ID: %w", err)
	}
	return student, nil
}

func (r *UserRepository) UpdateStudent(ctx context.Context, student *domain.Student) error {
	query := `
		UPDATE students SET
			university_id = $2, year_of_study = $3, class_level = $4,
			last_activity_at = NOW()
		WHERE user_id = $1
	`
	_, err := r.db.Exec(ctx, query,
		student.UserID, student.UniversityID, student.YearOfStudy, student.ClassLevel,
	)
	return err
}

// UpdateStudentProfile updates the student's profile fields (faculty, status, promotion, specialty)
func (r *UserRepository) UpdateStudentProfile(ctx context.Context, student *domain.Student) error {
	query := `
		UPDATE students SET
			faculty = $2,
			student_status = $3,
			promotion = $4,
			specialty = $5,
			last_activity_at = NOW()
		WHERE user_id = $1
	`
	_, err := r.db.Exec(ctx, query,
		student.UserID, student.Faculty, student.StudentStatus,
		student.Promotion, student.Specialty,
	)
	return err
}

// GetAccountInfo returns account information for the profile page
func (r *UserRepository) GetAccountInfo(ctx context.Context, userID int64) (*domain.AccountInfo, error) {
	user, err := r.GetByID(ctx, userID)
	if err != nil {
		return nil, err
	}
	if user == nil {
		return nil, fmt.Errorf("user not found")
	}

	// Build connected accounts from google_id/facebook_id columns
	connectedAccounts := make([]*domain.ConnectedAccount, 0, 2)
	if user.GoogleID != nil && *user.GoogleID != "" {
		connectedAccounts = append(connectedAccounts, &domain.ConnectedAccount{
			Provider:    "google",
			Email:       &user.Email,
			ConnectedAt: user.CreatedAt, // Use created_at as we don't track link time separately
		})
	}
	if user.FacebookID != nil && *user.FacebookID != "" {
		connectedAccounts = append(connectedAccounts, &domain.ConnectedAccount{
			Provider:    "facebook",
			Email:       &user.Email,
			ConnectedAt: user.CreatedAt, // Use created_at as we don't track link time separately
		})
	}

	return &domain.AccountInfo{
		CreatedAt:         user.CreatedAt,
		LastLoginAt:       user.LastLoginAt,
		EmailVerified:     user.EmailVerified,
		ConnectedAccounts: connectedAccounts,
	}, nil
}

func (r *UserRepository) UpdateStreak(ctx context.Context, studentID int64) (int, error) {
	var newStreak int
	query := `
		UPDATE students SET
			learning_streak = CASE
				WHEN last_streak_date = CURRENT_DATE - INTERVAL '1 day' THEN learning_streak + 1
				WHEN last_streak_date = CURRENT_DATE THEN learning_streak
				ELSE 1
			END,
			last_streak_date = CURRENT_DATE
		WHERE id = $1
		RETURNING learning_streak
	`
	err := r.db.QueryRow(ctx, query, studentID).Scan(&newStreak)
	return newStreak, err
}

func (r *UserRepository) AddStudyTime(ctx context.Context, studentID int64, minutes int) error {
	query := `
		UPDATE students SET
			total_study_time_minutes = total_study_time_minutes + $2,
			last_activity_at = NOW()
		WHERE id = $1
	`
	_, err := r.db.Exec(ctx, query, studentID, minutes)
	return err
}

// Refresh token operations
func (r *UserRepository) CreateRefreshToken(ctx context.Context, token *domain.RefreshToken) error {
	query := `
		INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
		VALUES ($1, $2, $3)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		token.UserID, token.TokenHash, token.ExpiresAt,
	).Scan(&token.ID, &token.CreatedAt)
}

func (r *UserRepository) GetRefreshToken(ctx context.Context, tokenHash string) (*domain.RefreshToken, error) {
	token := &domain.RefreshToken{}
	query := `
		SELECT id, user_id, token_hash, expires_at, created_at, revoked_at
		FROM refresh_tokens
		WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > NOW()
	`
	err := r.db.QueryRow(ctx, query, tokenHash).Scan(
		&token.ID, &token.UserID, &token.TokenHash, &token.ExpiresAt,
		&token.CreatedAt, &token.RevokedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get refresh token: %w", err)
	}
	return token, nil
}

func (r *UserRepository) RevokeRefreshToken(ctx context.Context, tokenHash string) error {
	query := `UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1`
	_, err := r.db.Exec(ctx, query, tokenHash)
	return err
}

func (r *UserRepository) RevokeAllUserTokens(ctx context.Context, userID int64) error {
	query := `UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL`
	_, err := r.db.Exec(ctx, query, userID)
	return err
}

// Password reset operations
func (r *UserRepository) CreatePasswordReset(ctx context.Context, reset *domain.PasswordReset) error {
	query := `
		INSERT INTO password_resets (user_id, token_hash, expires_at)
		VALUES ($1, $2, $3)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		reset.UserID, reset.TokenHash, reset.ExpiresAt,
	).Scan(&reset.ID, &reset.CreatedAt)
}

func (r *UserRepository) GetPasswordReset(ctx context.Context, tokenHash string) (*domain.PasswordReset, error) {
	reset := &domain.PasswordReset{}
	query := `
		SELECT id, user_id, token_hash, expires_at, used_at, created_at
		FROM password_resets
		WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()
	`
	err := r.db.QueryRow(ctx, query, tokenHash).Scan(
		&reset.ID, &reset.UserID, &reset.TokenHash, &reset.ExpiresAt,
		&reset.UsedAt, &reset.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get password reset: %w", err)
	}
	return reset, nil
}

func (r *UserRepository) MarkPasswordResetUsed(ctx context.Context, id int64) error {
	query := `UPDATE password_resets SET used_at = NOW() WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

// Social account operations
func (r *UserRepository) CreateSocialAccount(ctx context.Context, account *domain.SocialAccount) error {
	query := `
		INSERT INTO social_accounts (user_id, provider, provider_user_id, email, access_token, refresh_token)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		account.UserID, account.Provider, account.ProviderUserID,
		account.Email, account.AccessToken, account.RefreshToken,
	).Scan(&account.ID, &account.CreatedAt)
}

func (r *UserRepository) GetSocialAccount(ctx context.Context, provider, providerUserID string) (*domain.SocialAccount, error) {
	account := &domain.SocialAccount{}
	query := `
		SELECT id, user_id, provider, provider_user_id, email, access_token, refresh_token, created_at
		FROM social_accounts
		WHERE provider = $1 AND provider_user_id = $2
	`
	err := r.db.QueryRow(ctx, query, provider, providerUserID).Scan(
		&account.ID, &account.UserID, &account.Provider, &account.ProviderUserID,
		&account.Email, &account.AccessToken, &account.RefreshToken, &account.CreatedAt,
	)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get social account: %w", err)
	}
	return account, nil
}

func (r *UserRepository) UpdateSocialAccountTokens(ctx context.Context, id int64, accessToken, refreshToken string) error {
	query := `UPDATE social_accounts SET access_token = $2, refresh_token = $3 WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id, accessToken, refreshToken)
	return err
}

// GetSocialAccountsByUserID returns all linked social accounts for a user
func (r *UserRepository) GetSocialAccountsByUserID(ctx context.Context, userID int64) ([]*domain.SocialAccount, error) {
	query := `
		SELECT id, user_id, provider, provider_user_id, email, access_token, refresh_token, created_at
		FROM social_accounts
		WHERE user_id = $1
	`
	rows, err := r.db.Query(ctx, query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to get social accounts: %w", err)
	}
	defer rows.Close()

	var accounts []*domain.SocialAccount
	for rows.Next() {
		account := &domain.SocialAccount{}
		if err := rows.Scan(
			&account.ID, &account.UserID, &account.Provider, &account.ProviderUserID,
			&account.Email, &account.AccessToken, &account.RefreshToken, &account.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan social account: %w", err)
		}
		accounts = append(accounts, account)
	}
	return accounts, nil
}

// HasPasswordSet checks if a user has a password set (not social-only)
func (r *UserRepository) HasPasswordSet(ctx context.Context, userID int64) (bool, error) {
	var hasPassword bool
	query := `SELECT password_hash IS NOT NULL AND password_hash != '' FROM users WHERE id = $1`
	err := r.db.QueryRow(ctx, query, userID).Scan(&hasPassword)
	if err == pgx.ErrNoRows {
		return false, nil
	}
	return hasPassword, err
}

// ResetAccountProgress clears all learning progress for a student using a transaction
func (r *UserRepository) ResetAccountProgress(ctx context.Context, studentID int64) ([]string, error) {
	tablesCleared := []string{}

	err := r.WithTx(ctx, func(tx pgx.Tx) error {
		// Delete submission_answers first (depends on exam_submissions)
		_, err := tx.Exec(ctx, `
			DELETE FROM submission_answers
			WHERE submission_id IN (SELECT id FROM exam_submissions WHERE student_id = $1)
		`, studentID)
		if err != nil {
			return fmt.Errorf("failed to delete submission_answers: %w", err)
		}
		tablesCleared = append(tablesCleared, "submission_answers")

		// Delete exam_submissions
		_, err = tx.Exec(ctx, `DELETE FROM exam_submissions WHERE student_id = $1`, studentID)
		if err != nil {
			return fmt.Errorf("failed to delete exam_submissions: %w", err)
		}
		tablesCleared = append(tablesCleared, "exam_submissions")

		// Delete question_history
		_, err = tx.Exec(ctx, `DELETE FROM question_history WHERE student_id = $1`, studentID)
		if err != nil {
			return fmt.Errorf("failed to delete question_history: %w", err)
		}
		tablesCleared = append(tablesCleared, "question_history")

		// Delete lesson_progress
		_, err = tx.Exec(ctx, `DELETE FROM lesson_progress WHERE student_id = $1`, studentID)
		if err != nil {
			return fmt.Errorf("failed to delete lesson_progress: %w", err)
		}
		tablesCleared = append(tablesCleared, "lesson_progress")

		// Reset student stats
		_, err = tx.Exec(ctx, `
			UPDATE students SET
				learning_streak = 0,
				last_streak_date = NULL,
				total_study_time_minutes = 0,
				last_activity_at = NULL
			WHERE id = $1
		`, studentID)
		if err != nil {
			return fmt.Errorf("failed to reset student stats: %w", err)
		}

		return nil
	})

	if err != nil {
		return nil, err
	}

	return tablesCleared, nil
}

// University operations
func (r *UserRepository) GetAllUniversities(ctx context.Context) ([]*domain.University, error) {
	query := `SELECT id, name, code, city, country, created_at FROM universities ORDER BY name`
	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("failed to get universities: %w", err)
	}
	defer rows.Close()

	var universities []*domain.University
	for rows.Next() {
		u := &domain.University{}
		if err := rows.Scan(&u.ID, &u.Name, &u.Code, &u.City, &u.Country, &u.CreatedAt); err != nil {
			return nil, fmt.Errorf("failed to scan university: %w", err)
		}
		universities = append(universities, u)
	}
	return universities, nil
}

func (r *UserRepository) GetUniversityByID(ctx context.Context, id int64) (*domain.University, error) {
	u := &domain.University{}
	query := `SELECT id, name, code, city, country, created_at FROM universities WHERE id = $1`
	err := r.db.QueryRow(ctx, query, id).Scan(&u.ID, &u.Name, &u.Code, &u.City, &u.Country, &u.CreatedAt)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get university: %w", err)
	}
	return u, nil
}

// Activity log operations
func (r *UserRepository) LogActivity(ctx context.Context, activity *domain.UserActivityLog) error {
	query := `
		INSERT INTO user_activity_log (user_id, activity_type, title, description, metadata)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, created_at
	`
	return r.db.QueryRow(ctx, query,
		activity.UserID, activity.ActivityType, activity.Title, activity.Description, activity.Metadata,
	).Scan(&activity.ID, &activity.CreatedAt)
}

func (r *UserRepository) GetRecentActivity(ctx context.Context, userID int64, limit int) ([]*domain.UserActivityLog, error) {
	query := `
		SELECT id, user_id, activity_type, title, description, metadata, created_at
		FROM user_activity_log
		WHERE user_id = $1
		ORDER BY created_at DESC
		LIMIT $2
	`
	rows, err := r.db.Query(ctx, query, userID, limit)
	if err != nil {
		return nil, fmt.Errorf("failed to get recent activity: %w", err)
	}
	defer rows.Close()

	var activities []*domain.UserActivityLog
	for rows.Next() {
		a := &domain.UserActivityLog{}
		if err := rows.Scan(&a.ID, &a.UserID, &a.ActivityType, &a.Title, &a.Description, &a.Metadata, &a.CreatedAt); err != nil {
			return nil, fmt.Errorf("failed to scan activity: %w", err)
		}
		activities = append(activities, a)
	}
	return activities, nil
}

// Transaction helper
func (r *UserRepository) WithTx(ctx context.Context, fn func(tx pgx.Tx) error) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	if err := fn(tx); err != nil {
		return err
	}

	return tx.Commit(ctx)
}

// Batch user loader for DataLoader
func (r *UserRepository) GetUsersByIDs(ctx context.Context, ids []int64) ([]*domain.User, error) {
	query := `
		SELECT id, email, password_hash, first_name, last_name, phone_number,
		       profile_picture_url, role, status, email_verified, email_verified_at,
		       onboarding_completed_at, last_login_at, google_id, facebook_id,
		       created_at, updated_at
		FROM users WHERE id = ANY($1)
	`
	rows, err := r.db.Query(ctx, query, ids)
	if err != nil {
		return nil, fmt.Errorf("failed to get users by IDs: %w", err)
	}
	defer rows.Close()

	userMap := make(map[int64]*domain.User)
	for rows.Next() {
		user := &domain.User{}
		if err := rows.Scan(
			&user.ID, &user.Email, &user.PasswordHash, &user.FirstName, &user.LastName,
			&user.PhoneNumber, &user.ProfilePictureURL, &user.Role, &user.Status,
			&user.EmailVerified, &user.EmailVerifiedAt, &user.OnboardingCompletedAt,
			&user.LastLoginAt, &user.GoogleID, &user.FacebookID,
			&user.CreatedAt, &user.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan user: %w", err)
		}
		userMap[user.ID] = user
	}

	// Return in the same order as requested IDs
	result := make([]*domain.User, len(ids))
	for i, id := range ids {
		result[i] = userMap[id]
	}
	return result, nil
}

// Batch student loader for DataLoader
func (r *UserRepository) GetStudentsByUserIDs(ctx context.Context, userIDs []int64) ([]*domain.Student, error) {
	query := `
		SELECT id, user_id, university_id, year_of_study, class_level,
		       faculty, student_status, promotion, specialty,
		       learning_streak, last_streak_date, total_study_time_minutes,
		       last_activity_at, created_at
		FROM students WHERE user_id = ANY($1)
	`
	rows, err := r.db.Query(ctx, query, userIDs)
	if err != nil {
		return nil, fmt.Errorf("failed to get students by user IDs: %w", err)
	}
	defer rows.Close()

	studentMap := make(map[int64]*domain.Student)
	for rows.Next() {
		student := &domain.Student{}
		if err := rows.Scan(
			&student.ID, &student.UserID, &student.UniversityID, &student.YearOfStudy,
			&student.ClassLevel, &student.Faculty, &student.StudentStatus,
			&student.Promotion, &student.Specialty,
			&student.LearningStreak, &student.LastStreakDate,
			&student.TotalStudyTimeMinutes, &student.LastActivityAt, &student.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("failed to scan student: %w", err)
		}
		studentMap[student.UserID] = student
	}

	// Return in the same order as requested IDs
	result := make([]*domain.Student, len(userIDs))
	for i, id := range userIDs {
		result[i] = studentMap[id]
	}
	return result, nil
}
