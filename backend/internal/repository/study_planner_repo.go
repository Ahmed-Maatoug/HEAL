package repository

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/neurovers/heal/backend/internal/domain"
)

type StudyPlannerRepository struct {
	db *pgxpool.Pool
}

func NewStudyPlannerRepository(db *pgxpool.Pool) *StudyPlannerRepository {
	return &StudyPlannerRepository{db: db}
}

// Plan operations

func (r *StudyPlannerRepository) GetPlansByStudent(ctx context.Context, studentID int64) ([]*domain.StudyPlan, error) {
	query := `
		SELECT id, student_id, name, exam_date, created_at, updated_at
		FROM study_plans
		WHERE student_id = $1
		ORDER BY created_at DESC`

	rows, err := r.db.Query(ctx, query, studentID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var plans []*domain.StudyPlan
	for rows.Next() {
		p := &domain.StudyPlan{}
		err := rows.Scan(
			&p.ID, &p.StudentID, &p.Name, &p.ExamDate, &p.CreatedAt, &p.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		plans = append(plans, p)
	}
	return plans, nil
}

func (r *StudyPlannerRepository) GetPlanByID(ctx context.Context, id int64) (*domain.StudyPlan, error) {
	query := `
		SELECT id, student_id, name, exam_date, created_at, updated_at
		FROM study_plans
		WHERE id = $1`

	p := &domain.StudyPlan{}
	err := r.db.QueryRow(ctx, query, id).Scan(
		&p.ID, &p.StudentID, &p.Name, &p.ExamDate, &p.CreatedAt, &p.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return p, nil
}

func (r *StudyPlannerRepository) CreatePlan(ctx context.Context, p *domain.StudyPlan) error {
	query := `
		INSERT INTO study_plans (student_id, name, exam_date)
		VALUES ($1, $2, $3)
		RETURNING id, created_at, updated_at`

	return r.db.QueryRow(ctx, query,
		p.StudentID, p.Name, p.ExamDate,
	).Scan(&p.ID, &p.CreatedAt, &p.UpdatedAt)
}

func (r *StudyPlannerRepository) UpdatePlan(ctx context.Context, p *domain.StudyPlan) error {
	query := `
		UPDATE study_plans
		SET name = $2, exam_date = $3, updated_at = NOW()
		WHERE id = $1
		RETURNING updated_at`

	return r.db.QueryRow(ctx, query,
		p.ID, p.Name, p.ExamDate,
	).Scan(&p.UpdatedAt)
}

func (r *StudyPlannerRepository) DeletePlan(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, "DELETE FROM study_plans WHERE id = $1", id)
	return err
}

// Task operations

func (r *StudyPlannerRepository) GetTasksByPlan(ctx context.Context, planID int64) ([]*domain.StudyTask, error) {
	query := `
		SELECT id, plan_id, title, task_type, linked_module_id, linked_deck_id, linked_exam_id,
		       due_date, time_estimate_minutes, completed, completed_at, created_at
		FROM study_tasks
		WHERE plan_id = $1
		ORDER BY due_date ASC NULLS LAST, created_at ASC`

	rows, err := r.db.Query(ctx, query, planID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var tasks []*domain.StudyTask
	for rows.Next() {
		t := &domain.StudyTask{}
		err := rows.Scan(
			&t.ID, &t.PlanID, &t.Title, &t.TaskType, &t.LinkedModuleID, &t.LinkedDeckID,
			&t.LinkedExamID, &t.DueDate, &t.TimeEstimateMinutes, &t.Completed, &t.CompletedAt, &t.CreatedAt,
		)
		if err != nil {
			return nil, err
		}
		tasks = append(tasks, t)
	}
	return tasks, nil
}

func (r *StudyPlannerRepository) GetTaskByID(ctx context.Context, id int64) (*domain.StudyTask, error) {
	query := `
		SELECT id, plan_id, title, task_type, linked_module_id, linked_deck_id, linked_exam_id,
		       due_date, time_estimate_minutes, completed, completed_at, created_at
		FROM study_tasks
		WHERE id = $1`

	t := &domain.StudyTask{}
	err := r.db.QueryRow(ctx, query, id).Scan(
		&t.ID, &t.PlanID, &t.Title, &t.TaskType, &t.LinkedModuleID, &t.LinkedDeckID,
		&t.LinkedExamID, &t.DueDate, &t.TimeEstimateMinutes, &t.Completed, &t.CompletedAt, &t.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return t, nil
}

func (r *StudyPlannerRepository) CreateTask(ctx context.Context, t *domain.StudyTask) error {
	query := `
		INSERT INTO study_tasks (plan_id, title, task_type, linked_module_id, linked_deck_id,
		                         linked_exam_id, due_date, time_estimate_minutes)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING id, created_at`

	return r.db.QueryRow(ctx, query,
		t.PlanID, t.Title, t.TaskType, t.LinkedModuleID, t.LinkedDeckID,
		t.LinkedExamID, t.DueDate, t.TimeEstimateMinutes,
	).Scan(&t.ID, &t.CreatedAt)
}

func (r *StudyPlannerRepository) UpdateTask(ctx context.Context, t *domain.StudyTask) error {
	query := `
		UPDATE study_tasks
		SET title = $2, task_type = $3, linked_module_id = $4, linked_deck_id = $5,
		    linked_exam_id = $6, due_date = $7, time_estimate_minutes = $8
		WHERE id = $1`

	_, err := r.db.Exec(ctx, query,
		t.ID, t.Title, t.TaskType, t.LinkedModuleID, t.LinkedDeckID,
		t.LinkedExamID, t.DueDate, t.TimeEstimateMinutes,
	)
	return err
}

func (r *StudyPlannerRepository) DeleteTask(ctx context.Context, id int64) error {
	_, err := r.db.Exec(ctx, "DELETE FROM study_tasks WHERE id = $1", id)
	return err
}

func (r *StudyPlannerRepository) CompleteTask(ctx context.Context, id int64) (*domain.StudyTask, error) {
	query := `
		UPDATE study_tasks
		SET completed = true, completed_at = NOW()
		WHERE id = $1
		RETURNING id, plan_id, title, task_type, linked_module_id, linked_deck_id, linked_exam_id,
		          due_date, time_estimate_minutes, completed, completed_at, created_at`

	t := &domain.StudyTask{}
	err := r.db.QueryRow(ctx, query, id).Scan(
		&t.ID, &t.PlanID, &t.Title, &t.TaskType, &t.LinkedModuleID, &t.LinkedDeckID,
		&t.LinkedExamID, &t.DueDate, &t.TimeEstimateMinutes, &t.Completed, &t.CompletedAt, &t.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return t, nil
}

func (r *StudyPlannerRepository) GetTodaysTasks(ctx context.Context, studentID int64) ([]*domain.StudyTask, error) {
	today := time.Now().Truncate(24 * time.Hour)
	tomorrow := today.Add(24 * time.Hour)

	query := `
		SELECT t.id, t.plan_id, t.title, t.task_type, t.linked_module_id, t.linked_deck_id, t.linked_exam_id,
		       t.due_date, t.time_estimate_minutes, t.completed, t.completed_at, t.created_at
		FROM study_tasks t
		JOIN study_plans p ON t.plan_id = p.id
		WHERE p.student_id = $1 AND t.due_date >= $2 AND t.due_date < $3 AND t.completed = false
		ORDER BY t.due_date ASC`

	rows, err := r.db.Query(ctx, query, studentID, today, tomorrow)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var tasks []*domain.StudyTask
	for rows.Next() {
		t := &domain.StudyTask{}
		err := rows.Scan(
			&t.ID, &t.PlanID, &t.Title, &t.TaskType, &t.LinkedModuleID, &t.LinkedDeckID,
			&t.LinkedExamID, &t.DueDate, &t.TimeEstimateMinutes, &t.Completed, &t.CompletedAt, &t.CreatedAt,
		)
		if err != nil {
			return nil, err
		}
		tasks = append(tasks, t)
	}
	return tasks, nil
}

func (r *StudyPlannerRepository) GetOverdueTasks(ctx context.Context, studentID int64) ([]*domain.StudyTask, error) {
	today := time.Now().Truncate(24 * time.Hour)

	query := `
		SELECT t.id, t.plan_id, t.title, t.task_type, t.linked_module_id, t.linked_deck_id, t.linked_exam_id,
		       t.due_date, t.time_estimate_minutes, t.completed, t.completed_at, t.created_at
		FROM study_tasks t
		JOIN study_plans p ON t.plan_id = p.id
		WHERE p.student_id = $1 AND t.due_date < $2 AND t.completed = false
		ORDER BY t.due_date ASC`

	rows, err := r.db.Query(ctx, query, studentID, today)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var tasks []*domain.StudyTask
	for rows.Next() {
		t := &domain.StudyTask{}
		err := rows.Scan(
			&t.ID, &t.PlanID, &t.Title, &t.TaskType, &t.LinkedModuleID, &t.LinkedDeckID,
			&t.LinkedExamID, &t.DueDate, &t.TimeEstimateMinutes, &t.Completed, &t.CompletedAt, &t.CreatedAt,
		)
		if err != nil {
			return nil, err
		}
		tasks = append(tasks, t)
	}
	return tasks, nil
}

func (r *StudyPlannerRepository) GetPlanStats(ctx context.Context, planID int64) (completedTasks, totalTasks int, err error) {
	query := `
		SELECT
			COUNT(*) as total,
			COUNT(*) FILTER (WHERE completed = true) as completed
		FROM study_tasks
		WHERE plan_id = $1`

	err = r.db.QueryRow(ctx, query, planID).Scan(&totalTasks, &completedTasks)
	return
}
