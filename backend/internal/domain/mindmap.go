package domain

import (
	"encoding/json"
	"time"
)

// MindMapOwnerType represents who owns the mind map
type MindMapOwnerType string

const (
	MindMapOwnerTypeAdmin MindMapOwnerType = "ADMIN"
	MindMapOwnerTypeUser  MindMapOwnerType = "USER"
)

// MindMap represents a mind map template or user-created map
type MindMap struct {
	ID                int64            `db:"id" json:"id"`
	DayNumber         int              `db:"day_number" json:"dayNumber"`
	CertificationSlug string           `db:"certification_slug" json:"certificationSlug"`
	ObjectiveSlug     string           `db:"objective_slug" json:"objectiveSlug"`
	Title             string           `db:"title" json:"title"`
	TitleFr           *string          `db:"title_fr" json:"titleFr,omitempty"`
	Description       *string          `db:"description" json:"description,omitempty"`
	TemplateData      json.RawMessage  `db:"template_data" json:"templateData"`
	OwnerType         MindMapOwnerType `db:"owner_type" json:"ownerType"`
	OwnerID           *int64           `db:"owner_id" json:"ownerId,omitempty"`
	IsActive          bool             `db:"is_active" json:"isActive"`
	CreatedAt         time.Time        `db:"created_at" json:"createdAt"`
	UpdatedAt         time.Time        `db:"updated_at" json:"updatedAt"`
}

// MindMapWithMeta includes computed fields for GraphQL responses
type MindMapWithMeta struct {
	MindMap
	IsFavorite  bool                 `json:"isFavorite"`
	UserOverlay *UserMindMapOverlay  `json:"userOverlay,omitempty"`
}

// UserMindMapOverlay stores user-specific customizations on a mind map
type UserMindMapOverlay struct {
	ID            int64           `db:"id" json:"id"`
	UserID        int64           `db:"user_id" json:"userId"`
	MindMapID     int64           `db:"mind_map_id" json:"mindMapId"`
	OverlayData   json.RawMessage `db:"overlay_data" json:"overlayData,omitempty"`
	NodePositions json.RawMessage `db:"node_positions" json:"nodePositions,omitempty"`
	CustomNotes   json.RawMessage `db:"custom_notes" json:"customNotes,omitempty"`
	LastEditedAt  time.Time       `db:"last_edited_at" json:"lastEditedAt"`
	CreatedAt     time.Time       `db:"created_at" json:"createdAt"`
}

// UserMindMapFavorite tracks starred mind maps
type UserMindMapFavorite struct {
	ID        int64     `db:"id" json:"id"`
	UserID    int64     `db:"user_id" json:"userId"`
	MindMapID int64     `db:"mind_map_id" json:"mindMapId"`
	CreatedAt time.Time `db:"created_at" json:"createdAt"`
}

// MindMapFavoriteWithMap includes the full mind map for favorites list
type MindMapFavoriteWithMap struct {
	UserMindMapFavorite
	MindMap *MindMap `json:"mindMap"`
}

// ============================================
// CONSTELLATION NAVIGATION TYPES
// ============================================

// ConstellationDay represents a day in the constellation navigation
type ConstellationDay struct {
	ID             int                          `json:"id"`
	Label          string                       `json:"label"`
	Certifications []ConstellationCertification `json:"certifications"`
}

// ConstellationCertification represents a certification in the constellation
type ConstellationCertification struct {
	Slug       string                    `json:"slug"`
	Name       string                    `json:"name"`
	Color      string                    `json:"color"`
	Objectives []ConstellationObjective  `json:"objectives"`
}

// ConstellationObjective represents an objective in the constellation
type ConstellationObjective struct {
	Slug       string  `json:"slug"`
	Name       string  `json:"name"`
	HasMindMap bool    `json:"hasMindMap"`
	MindMapID  *string `json:"mindMapId,omitempty"`
}

// ============================================
// INPUT TYPES FOR MUTATIONS
// ============================================

// CreateMindMapInput for creating a new mind map
type CreateMindMapInput struct {
	DayNumber         int             `json:"dayNumber"`
	CertificationSlug string          `json:"certificationSlug"`
	ObjectiveSlug     string          `json:"objectiveSlug"`
	Title             string          `json:"title"`
	TitleFr           *string         `json:"titleFr,omitempty"`
	TemplateData      json.RawMessage `json:"templateData"`
}

// UpdateMindMapInput for updating mind map template
type UpdateMindMapInput struct {
	ID           int64           `json:"id"`
	TemplateData json.RawMessage `json:"templateData"`
}

// SaveMindMapOverlayInput for saving user overlay
type SaveMindMapOverlayInput struct {
	MindMapID     int64           `json:"mindMapId"`
	OverlayData   json.RawMessage `json:"overlayData,omitempty"`
	NodePositions json.RawMessage `json:"nodePositions,omitempty"`
	CustomNotes   json.RawMessage `json:"customNotes,omitempty"`
}

// GetMindMapByObjectiveInput for querying by objective coordinates
type GetMindMapByObjectiveInput struct {
	DayNumber         int    `json:"dayNumber"`
	CertificationSlug string `json:"certificationSlug"`
	ObjectiveSlug     string `json:"objectiveSlug"`
}

// ============================================
// REACT FLOW DATA STRUCTURES
// ============================================
// These match the React Flow library's expected format

// MindMapNodeData represents the data field of a React Flow node
type MindMapNodeData struct {
	Label    string  `json:"label"`
	LabelFr  *string `json:"labelFr,omitempty"`
	Color    *string `json:"color,omitempty"`
	Shape    *string `json:"shape,omitempty"`
	Icon     *string `json:"icon,omitempty"`
	Content  *string `json:"content,omitempty"`
	UserNote *string `json:"userNote,omitempty"`
}

// MindMapNode represents a React Flow node
type MindMapNode struct {
	ID       string          `json:"id"`
	Type     string          `json:"type"`
	Position MindMapPosition `json:"position"`
	Data     MindMapNodeData `json:"data"`
}

// MindMapPosition represents x,y coordinates
type MindMapPosition struct {
	X float64 `json:"x"`
	Y float64 `json:"y"`
}

// MindMapEdge represents a React Flow edge
type MindMapEdge struct {
	ID       string  `json:"id"`
	Source   string  `json:"source"`
	Target   string  `json:"target"`
	Label    *string `json:"label,omitempty"`
	Type     *string `json:"type,omitempty"`
	Animated *bool   `json:"animated,omitempty"`
}

// MindMapViewport represents the viewport state
type MindMapViewport struct {
	X    float64 `json:"x"`
	Y    float64 `json:"y"`
	Zoom float64 `json:"zoom"`
}

// MindMapTemplateData represents the full template structure
type MindMapTemplateData struct {
	Nodes    []MindMapNode    `json:"nodes"`
	Edges    []MindMapEdge    `json:"edges"`
	Viewport *MindMapViewport `json:"viewport,omitempty"`
}
