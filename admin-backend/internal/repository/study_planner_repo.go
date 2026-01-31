package repository

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

type StudyPlannerRepository struct {
	db *pgxpool.Pool
}

func NewStudyPlannerRepository(db *pgxpool.Pool) *StudyPlannerRepository {
	return &StudyPlannerRepository{db: db}
}

type StudyPlan struct {
	ID                  int64      `json:"id"`
	StudentID           int64      `json:"studentId"`
	StudentName         string     `json:"studentName"`
	StudentEmail        string     `json:"studentEmail"`
	Name                string     `json:"name"`
	ExamDate            *time.Time `json:"examDate,omitempty"`
	TotalTasks          int        `json:"totalTasks"`
	CompletedTasks      int        `json:"completedTasks"`
	CompletionPercentage float64   `json:"completionPercentage"`
	CreatedAt           time.Time  `json:"createdAt"`
	UpdatedAt           time.Time  `json:"updatedAt"`
}

type StudyTask struct {
	ID            int64      `json:"id"`
	PlanID        int64      `json:"planId"`
	Title         string     `json:"title"`
	Description   *string    `json:"description,omitempty"`
	TaskType      string     `json:"taskType"`
	ScheduledDate *time.Time `json:"scheduledDate,omitempty"`
	DueDate       *time.Time `json:"dueDate,omitempty"`
	Status        string     `json:"status"`
	CompletedAt   *time.Time `json:"completedAt,omitempty"`
	Sequence      int        `json:"sequence"`
	CreatedAt     time.Time  `json:"createdAt"`
}

type StudyPlanFilter struct {
	Page      int
	PageSize  int
	StudentID *int64
}

type PaginatedStudyPlans struct {
	Items      []StudyPlan `json:"items"`
	TotalCount int64       `json:"totalCount"`
	Page       int         `json:"page"`
	PageSize   int         `json:"pageSize"`
	TotalPages int         `json:"totalPages"`
}

func (r *StudyPlannerRepository) GetAllPlans(ctx context.Context, filter StudyPlanFilter) (*PaginatedStudyPlans, error) {
	// Count total
	countQuery := `
		SELECT COUNT(*)
		FROM study_plans sp
		JOIN students st ON sp.student_id = st.id
		JOIN users u ON st.user_id = u.id
		WHERE 1=1`
	args := []interface{}{}
	argPos := 1

	if filter.StudentID != nil {
		countQuery += fmt.Sprintf(" AND sp.student_id = $%d", argPos)
		args = append(args, *filter.StudentID)
		argPos++
	}

	var totalCount int64
	if err := r.db.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, fmt.Errorf("count study plans: %w", err)
	}

	// Main query
	query := `
		SELECT
			sp.id, sp.student_id, u.first_name || ' ' || u.last_name as student_name,
			u.email, sp.name, sp.exam_date,
			COALESCE((SELECT COUNT(*) FROM study_tasks WHERE plan_id = sp.id), 0) as total_tasks,
			COALESCE((SELECT COUNT(*) FROM study_tasks WHERE plan_id = sp.id AND status = 'COMPLETED'), 0) as completed_tasks,
			sp.created_at, sp.updated_at
		FROM study_plans sp
		JOIN students st ON sp.student_id = st.id
		JOIN users u ON st.user_id = u.id
		WHERE 1=1`

	args = []interface{}{}
	argPos = 1

	if filter.StudentID != nil {
		query += fmt.Sprintf(" AND sp.student_id = $%d", argPos)
		args = append(args, *filter.StudentID)
		argPos++
	}

	query += " ORDER BY sp.created_at DESC"
	query += fmt.Sprintf(" LIMIT $%d OFFSET $%d", argPos, argPos+1)
	args = append(args, filter.PageSize, (filter.Page-1)*filter.PageSize)

	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query study plans: %w", err)
	}
	defer rows.Close()

	plans := []StudyPlan{}
	for rows.Next() {
		var p StudyPlan
		if err := rows.Scan(
			&p.ID, &p.StudentID, &p.StudentName, &p.StudentEmail,
			&p.Name, &p.ExamDate, &p.TotalTasks, &p.CompletedTasks,
			&p.CreatedAt, &p.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scan study plan: %w", err)
		}
		if p.TotalTasks > 0 {
			p.CompletionPercentage = float64(p.CompletedTasks) / float64(p.TotalTasks) * 100
		}
		plans = append(plans, p)
	}

	totalPages := int(totalCount) / filter.PageSize
	if int(totalCount)%filter.PageSize > 0 {
		totalPages++
	}

	return &PaginatedStudyPlans{
		Items:      plans,
		TotalCount: totalCount,
		Page:       filter.Page,
		PageSize:   filter.PageSize,
		TotalPages: totalPages,
	}, nil
}

func (r *StudyPlannerRepository) GetPlanByID(ctx context.Context, id int64) (*StudyPlan, error) {
	query := `
		SELECT
			sp.id, sp.student_id, u.first_name || ' ' || u.last_name as student_name,
			u.email, sp.name, sp.exam_date,
			COALESCE((SELECT COUNT(*) FROM study_tasks WHERE plan_id = sp.id), 0) as total_tasks,
			COALESCE((SELECT COUNT(*) FROM study_tasks WHERE plan_id = sp.id AND status = 'COMPLETED'), 0) as completed_tasks,
			sp.created_at, sp.updated_at
		FROM study_plans sp
		JOIN students st ON sp.student_id = st.id
		JOIN users u ON st.user_id = u.id
		WHERE sp.id = $1`

	var p StudyPlan
	if err := r.db.QueryRow(ctx, query, id).Scan(
		&p.ID, &p.StudentID, &p.StudentName, &p.StudentEmail,
		&p.Name, &p.ExamDate, &p.TotalTasks, &p.CompletedTasks,
		&p.CreatedAt, &p.UpdatedAt,
	); err != nil {
		return nil, fmt.Errorf("get study plan: %w", err)
	}
	if p.TotalTasks > 0 {
		p.CompletionPercentage = float64(p.CompletedTasks) / float64(p.TotalTasks) * 100
	}

	return &p, nil
}

func (r *StudyPlannerRepository) GetPlanTasks(ctx context.Context, planID int64) ([]StudyTask, error) {
	query := `
		SELECT id, plan_id, title, description, task_type, scheduled_date,
			   due_date, status, completed_at, sequence, created_at
		FROM study_tasks
		WHERE plan_id = $1
		ORDER BY sequence ASC, scheduled_date ASC`

	rows, err := r.db.Query(ctx, query, planID)
	if err != nil {
		return nil, fmt.Errorf("query tasks: %w", err)
	}
	defer rows.Close()

	tasks := []StudyTask{}
	for rows.Next() {
		var t StudyTask
		if err := rows.Scan(
			&t.ID, &t.PlanID, &t.Title, &t.Description, &t.TaskType,
			&t.ScheduledDate, &t.DueDate, &t.Status, &t.CompletedAt,
			&t.Sequence, &t.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("scan task: %w", err)
		}
		tasks = append(tasks, t)
	}

	return tasks, nil
}
