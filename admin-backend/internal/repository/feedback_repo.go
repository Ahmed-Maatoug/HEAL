package repository

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/admin-backend/internal/domain"
)

type FeedbackRepository struct {
	db *pgxpool.Pool
}

func NewFeedbackRepository(db *pgxpool.Pool) *FeedbackRepository {
	return &FeedbackRepository{db: db}
}

// ============================================
// REVIEWS
// ============================================

func (r *FeedbackRepository) GetAllReviews(ctx context.Context, params domain.PaginationParams, isApproved *bool) (*domain.PaginatedResult[domain.Review], error) {
	countQuery := `SELECT COUNT(*) FROM reviews WHERE ($1::boolean IS NULL OR is_approved = $1)`
	var total int64
	if err := r.db.QueryRow(ctx, countQuery, isApproved).Scan(&total); err != nil {
		return nil, err
	}

	query := `
		SELECT r.id, r.user_id, r.reviewer_name, r.reviewer_role, r.reviewer_institution,
		       r.content, r.rating, r.is_approved, r.is_featured, r.admin_notes,
		       r.created_at, r.updated_at,
		       COALESCE(u.email, '') as user_email
		FROM reviews r
		LEFT JOIN users u ON r.user_id = u.id
		WHERE ($1::boolean IS NULL OR r.is_approved = $1)
		ORDER BY r.created_at DESC
		LIMIT $2 OFFSET $3
	`

	rows, err := r.db.Query(ctx, query, isApproved, params.PageSize, params.Offset())
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var reviews []domain.Review
	for rows.Next() {
		var review domain.Review
		if err := rows.Scan(
			&review.ID, &review.UserID, &review.ReviewerName, &review.ReviewerRole,
			&review.ReviewerInstitution, &review.Content, &review.Rating,
			&review.IsApproved, &review.IsFeatured, &review.AdminNotes,
			&review.CreatedAt, &review.UpdatedAt, &review.UserEmail,
		); err != nil {
			return nil, err
		}
		reviews = append(reviews, review)
	}

	totalPages := int(total) / params.PageSize
	if int(total)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.Review]{
		Items:      reviews,
		TotalCount: total,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *FeedbackRepository) GetReviewByID(ctx context.Context, id int64) (*domain.Review, error) {
	query := `
		SELECT r.id, r.user_id, r.reviewer_name, r.reviewer_role, r.reviewer_institution,
		       r.content, r.rating, r.is_approved, r.is_featured, r.admin_notes,
		       r.created_at, r.updated_at,
		       COALESCE(u.email, '') as user_email
		FROM reviews r
		LEFT JOIN users u ON r.user_id = u.id
		WHERE r.id = $1
	`
	var review domain.Review
	err := r.db.QueryRow(ctx, query, id).Scan(
		&review.ID, &review.UserID, &review.ReviewerName, &review.ReviewerRole,
		&review.ReviewerInstitution, &review.Content, &review.Rating,
		&review.IsApproved, &review.IsFeatured, &review.AdminNotes,
		&review.CreatedAt, &review.UpdatedAt, &review.UserEmail,
	)
	if err != nil {
		return nil, err
	}
	return &review, nil
}

func (r *FeedbackRepository) UpdateReview(ctx context.Context, id int64, isApproved, isFeatured bool, adminNotes *string) error {
	query := `
		UPDATE reviews
		SET is_approved = $2, is_featured = $3, admin_notes = $4, updated_at = NOW()
		WHERE id = $1
	`
	_, err := r.db.Exec(ctx, query, id, isApproved, isFeatured, adminNotes)
	return err
}

func (r *FeedbackRepository) DeleteReview(ctx context.Context, id int64) error {
	query := `DELETE FROM reviews WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

// ============================================
// ERROR REPORTS
// ============================================

func (r *FeedbackRepository) GetAllErrorReports(ctx context.Context, params domain.PaginationParams, status string, category string) (*domain.PaginatedResult[domain.ErrorReport], error) {
	countQuery := `
		SELECT COUNT(*) FROM error_reports 
		WHERE ($1 = '' OR status = $1) AND ($2 = '' OR category = $2)
	`
	var total int64
	if err := r.db.QueryRow(ctx, countQuery, status, category).Scan(&total); err != nil {
		return nil, err
	}

	query := `
		SELECT er.id, er.user_id, er.question_id, er.exam_id, er.category, er.description,
		       er.status, er.admin_notes, er.resolved_by, er.resolved_at,
		       er.created_at, er.updated_at,
		       COALESCE(u.email, '') as user_email,
		       COALESCE(CONCAT(u.first_name, ' ', u.last_name), '') as user_name,
		       COALESCE(q.question_text, '') as question_text,
		       COALESCE(e.title, '') as exam_title
		FROM error_reports er
		LEFT JOIN users u ON er.user_id = u.id
		LEFT JOIN questions q ON er.question_id = q.id
		LEFT JOIN exams e ON er.exam_id = e.id
		WHERE ($1 = '' OR er.status = $1) AND ($2 = '' OR er.category = $2)
		ORDER BY er.created_at DESC
		LIMIT $3 OFFSET $4
	`

	rows, err := r.db.Query(ctx, query, status, category, params.PageSize, params.Offset())
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var reports []domain.ErrorReport
	for rows.Next() {
		var report domain.ErrorReport
		if err := rows.Scan(
			&report.ID, &report.UserID, &report.QuestionID, &report.ExamID,
			&report.Category, &report.Description, &report.Status,
			&report.AdminNotes, &report.ResolvedBy, &report.ResolvedAt,
			&report.CreatedAt, &report.UpdatedAt,
			&report.UserEmail, &report.UserName, &report.QuestionText, &report.ExamTitle,
		); err != nil {
			return nil, err
		}
		reports = append(reports, report)
	}

	totalPages := int(total) / params.PageSize
	if int(total)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.ErrorReport]{
		Items:      reports,
		TotalCount: total,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *FeedbackRepository) GetErrorReportByID(ctx context.Context, id int64) (*domain.ErrorReport, error) {
	query := `
		SELECT er.id, er.user_id, er.question_id, er.exam_id, er.category, er.description,
		       er.status, er.admin_notes, er.resolved_by, er.resolved_at,
		       er.created_at, er.updated_at,
		       COALESCE(u.email, '') as user_email,
		       COALESCE(CONCAT(u.first_name, ' ', u.last_name), '') as user_name,
		       COALESCE(q.question_text, '') as question_text,
		       COALESCE(e.title, '') as exam_title
		FROM error_reports er
		LEFT JOIN users u ON er.user_id = u.id
		LEFT JOIN questions q ON er.question_id = q.id
		LEFT JOIN exams e ON er.exam_id = e.id
		WHERE er.id = $1
	`
	var report domain.ErrorReport
	err := r.db.QueryRow(ctx, query, id).Scan(
		&report.ID, &report.UserID, &report.QuestionID, &report.ExamID,
		&report.Category, &report.Description, &report.Status,
		&report.AdminNotes, &report.ResolvedBy, &report.ResolvedAt,
		&report.CreatedAt, &report.UpdatedAt,
		&report.UserEmail, &report.UserName, &report.QuestionText, &report.ExamTitle,
	)
	if err != nil {
		return nil, err
	}
	return &report, nil
}

func (r *FeedbackRepository) UpdateErrorReportStatus(ctx context.Context, id int64, status string, adminNotes *string, resolvedBy *int64) error {
	var resolvedAt *time.Time
	if status == "resolved" || status == "rejected" {
		now := time.Now()
		resolvedAt = &now
	}

	query := `
		UPDATE error_reports
		SET status = $2, admin_notes = $3, resolved_by = $4, resolved_at = $5, updated_at = NOW()
		WHERE id = $1
	`
	_, err := r.db.Exec(ctx, query, id, status, adminNotes, resolvedBy, resolvedAt)
	return err
}

func (r *FeedbackRepository) DeleteErrorReport(ctx context.Context, id int64) error {
	query := `DELETE FROM error_reports WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

// ============================================
// UNIVERSITY CHANGE REQUESTS
// ============================================

func (r *FeedbackRepository) GetAllUniversityChangeRequests(ctx context.Context, params domain.PaginationParams, status string) (*domain.PaginatedResult[domain.UniversityChangeRequest], error) {
	countQuery := `
		SELECT COUNT(*) FROM university_change_requests 
		WHERE ($1 = '' OR status = $1)
	`
	var total int64
	if err := r.db.QueryRow(ctx, countQuery, status).Scan(&total); err != nil {
		return nil, err
	}

	query := `
		SELECT ucr.id, ucr.user_id, ucr.student_id, ucr.current_university_id,
		       ucr.requested_university_id, ucr.reason, ucr.status,
		       ucr.admin_notes, ucr.processed_by, ucr.processed_at,
		       ucr.created_at, ucr.updated_at,
		       COALESCE(u.email, '') as user_email,
		       COALESCE(CONCAT(u.first_name, ' ', u.last_name), '') as user_name,
		       COALESCE(cu.name, '') as current_university_name,
		       COALESCE(ru.name, '') as requested_university_name
		FROM university_change_requests ucr
		LEFT JOIN users u ON ucr.user_id = u.id
		LEFT JOIN universities cu ON ucr.current_university_id = cu.id
		LEFT JOIN universities ru ON ucr.requested_university_id = ru.id
		WHERE ($1 = '' OR ucr.status = $1)
		ORDER BY ucr.created_at DESC
		LIMIT $2 OFFSET $3
	`

	rows, err := r.db.Query(ctx, query, status, params.PageSize, params.Offset())
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var requests []domain.UniversityChangeRequest
	for rows.Next() {
		var req domain.UniversityChangeRequest
		if err := rows.Scan(
			&req.ID, &req.UserID, &req.StudentID, &req.CurrentUniversityID,
			&req.RequestedUniversityID, &req.Reason, &req.Status,
			&req.AdminNotes, &req.ProcessedBy, &req.ProcessedAt,
			&req.CreatedAt, &req.UpdatedAt,
			&req.UserEmail, &req.UserName,
			&req.CurrentUniversityName, &req.RequestedUniversityName,
		); err != nil {
			return nil, err
		}
		requests = append(requests, req)
	}

	totalPages := int(total) / params.PageSize
	if int(total)%params.PageSize > 0 {
		totalPages++
	}

	return &domain.PaginatedResult[domain.UniversityChangeRequest]{
		Items:      requests,
		TotalCount: total,
		Page:       params.Page,
		PageSize:   params.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *FeedbackRepository) GetUniversityChangeRequestByID(ctx context.Context, id int64) (*domain.UniversityChangeRequest, error) {
	query := `
		SELECT ucr.id, ucr.user_id, ucr.student_id, ucr.current_university_id,
		       ucr.requested_university_id, ucr.reason, ucr.status,
		       ucr.admin_notes, ucr.processed_by, ucr.processed_at,
		       ucr.created_at, ucr.updated_at,
		       COALESCE(u.email, '') as user_email,
		       COALESCE(CONCAT(u.first_name, ' ', u.last_name), '') as user_name,
		       COALESCE(cu.name, '') as current_university_name,
		       COALESCE(ru.name, '') as requested_university_name
		FROM university_change_requests ucr
		LEFT JOIN users u ON ucr.user_id = u.id
		LEFT JOIN universities cu ON ucr.current_university_id = cu.id
		LEFT JOIN universities ru ON ucr.requested_university_id = ru.id
		WHERE ucr.id = $1
	`
	var req domain.UniversityChangeRequest
	err := r.db.QueryRow(ctx, query, id).Scan(
		&req.ID, &req.UserID, &req.StudentID, &req.CurrentUniversityID,
		&req.RequestedUniversityID, &req.Reason, &req.Status,
		&req.AdminNotes, &req.ProcessedBy, &req.ProcessedAt,
		&req.CreatedAt, &req.UpdatedAt,
		&req.UserEmail, &req.UserName,
		&req.CurrentUniversityName, &req.RequestedUniversityName,
	)
	if err != nil {
		return nil, err
	}
	return &req, nil
}

func (r *FeedbackRepository) ProcessUniversityChangeRequest(ctx context.Context, id int64, status string, adminNotes *string, processedBy int64) error {
	now := time.Now()

	// Start a transaction
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	// Update the request
	updateQuery := `
		UPDATE university_change_requests
		SET status = $2, admin_notes = $3, processed_by = $4, processed_at = $5, updated_at = NOW()
		WHERE id = $1
	`
	_, err = tx.Exec(ctx, updateQuery, id, status, adminNotes, processedBy, now)
	if err != nil {
		return err
	}

	// If approved, update the student's university
	if status == "approved" {
		// Get request details
		var studentID int64
		var requestedUniversityID *int64
		err = tx.QueryRow(ctx, "SELECT student_id, requested_university_id FROM university_change_requests WHERE id = $1", id).
			Scan(&studentID, &requestedUniversityID)
		if err != nil {
			return err
		}

		// Update student's university
		if requestedUniversityID != nil {
			_, err = tx.Exec(ctx, "UPDATE students SET university_id = $1 WHERE id = $2", requestedUniversityID, studentID)
			if err != nil {
				return err
			}
		}
	}

	return tx.Commit(ctx)
}

func (r *FeedbackRepository) DeleteUniversityChangeRequest(ctx context.Context, id int64) error {
	query := `DELETE FROM university_change_requests WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

// ============================================
// STATS
// ============================================

func (r *FeedbackRepository) GetFeedbackStats(ctx context.Context) (map[string]interface{}, error) {
	stats := make(map[string]interface{})

	// Reviews count
	var totalReviews, pendingReviews, approvedReviews int64
	r.db.QueryRow(ctx, "SELECT COUNT(*) FROM reviews").Scan(&totalReviews)
	r.db.QueryRow(ctx, "SELECT COUNT(*) FROM reviews WHERE is_approved = false").Scan(&pendingReviews)
	r.db.QueryRow(ctx, "SELECT COUNT(*) FROM reviews WHERE is_approved = true").Scan(&approvedReviews)

	// Error reports count
	var totalErrors, pendingErrors, resolvedErrors int64
	r.db.QueryRow(ctx, "SELECT COUNT(*) FROM error_reports").Scan(&totalErrors)
	r.db.QueryRow(ctx, "SELECT COUNT(*) FROM error_reports WHERE status = 'pending'").Scan(&pendingErrors)
	r.db.QueryRow(ctx, "SELECT COUNT(*) FROM error_reports WHERE status = 'resolved'").Scan(&resolvedErrors)

	// University change requests count
	var totalRequests, pendingRequests int64
	r.db.QueryRow(ctx, "SELECT COUNT(*) FROM university_change_requests").Scan(&totalRequests)
	r.db.QueryRow(ctx, "SELECT COUNT(*) FROM university_change_requests WHERE status = 'pending'").Scan(&pendingRequests)

	stats["reviews"] = map[string]int64{
		"total":    totalReviews,
		"pending":  pendingReviews,
		"approved": approvedReviews,
	}
	stats["errorReports"] = map[string]int64{
		"total":    totalErrors,
		"pending":  pendingErrors,
		"resolved": resolvedErrors,
	}
	stats["universityChangeRequests"] = map[string]int64{
		"total":   totalRequests,
		"pending": pendingRequests,
	}

	return stats, nil
}
