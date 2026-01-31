package handlers

import (
	"net/http"

	"github.com/neurovers/heal/admin-backend/internal/domain"
	"github.com/neurovers/heal/admin-backend/internal/repository"
)

type FlashcardHandler struct {
	repo *repository.FlashcardRepository
}

func NewFlashcardHandler(repo *repository.FlashcardRepository) *FlashcardHandler {
	return &FlashcardHandler{repo: repo}
}

// Deck handlers
func (h *FlashcardHandler) GetAllDecks(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)

	var isPublic *bool
	if r.URL.Query().Has("isPublic") {
		val := r.URL.Query().Get("isPublic") == "true"
		isPublic = &val
	}

	result, err := h.repo.GetAllDecks(r.Context(), params, isPublic)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *FlashcardHandler) GetDeckByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid deck id")
		return
	}

	deck, err := h.repo.GetDeckByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if deck == nil {
		WriteNotFound(w, "deck not found")
		return
	}
	WriteSuccess(w, deck)
}

func (h *FlashcardHandler) CreateDeck(w http.ResponseWriter, r *http.Request) {
	var d domain.FlashcardDeck
	if err := DecodeJSON(r, &d); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if d.Name == "" {
		WriteBadRequest(w, "name is required")
		return
	}

	if err := h.repo.CreateDeck(r.Context(), &d); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, d)
}

func (h *FlashcardHandler) UpdateDeck(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid deck id")
		return
	}

	var d domain.FlashcardDeck
	if err := DecodeJSON(r, &d); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}
	d.ID = id

	if err := h.repo.UpdateDeck(r.Context(), &d); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, d)
}

func (h *FlashcardHandler) DeleteDeck(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid deck id")
		return
	}

	if err := h.repo.DeleteDeck(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "deck deleted successfully")
}

// Flashcard handlers
func (h *FlashcardHandler) GetAllCards(w http.ResponseWriter, r *http.Request) {
	params := domain.NewPaginationParams(
		ParseIntQuery(r, "page", 1),
		ParseIntQuery(r, "pageSize", 20),
	)
	deckID := int64(ParseIntQuery(r, "deckId", 0))

	if deckID == 0 {
		WriteBadRequest(w, "deckId is required")
		return
	}

	result, err := h.repo.GetAllCards(r.Context(), params, deckID)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, result)
}

func (h *FlashcardHandler) GetCardByID(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid card id")
		return
	}

	card, err := h.repo.GetCardByID(r.Context(), id)
	if err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	if card == nil {
		WriteNotFound(w, "flashcard not found")
		return
	}
	WriteSuccess(w, card)
}

func (h *FlashcardHandler) CreateCard(w http.ResponseWriter, r *http.Request) {
	var c domain.Flashcard
	if err := DecodeJSON(r, &c); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if c.DeckID == 0 || c.Front == "" || c.Back == "" {
		WriteBadRequest(w, "deckId, front, and back are required")
		return
	}

	if err := h.repo.CreateCard(r.Context(), &c); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, c)
}

func (h *FlashcardHandler) UpdateCard(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid card id")
		return
	}

	var c domain.Flashcard
	if err := DecodeJSON(r, &c); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}
	c.ID = id

	if err := h.repo.UpdateCard(r.Context(), &c); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteSuccess(w, c)
}

func (h *FlashcardHandler) DeleteCard(w http.ResponseWriter, r *http.Request) {
	id, err := ParseInt64Param(r, "id")
	if err != nil {
		WriteBadRequest(w, "invalid card id")
		return
	}

	if err := h.repo.DeleteCard(r.Context(), id); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteMessage(w, "flashcard deleted successfully")
}

func (h *FlashcardHandler) BulkCreateCards(w http.ResponseWriter, r *http.Request) {
	var cards []domain.Flashcard
	if err := DecodeJSON(r, &cards); err != nil {
		WriteBadRequest(w, "invalid request body")
		return
	}

	if len(cards) == 0 {
		WriteBadRequest(w, "at least one card is required")
		return
	}

	if err := h.repo.BulkCreateCards(r.Context(), cards); err != nil {
		WriteInternalError(w, err.Error())
		return
	}
	WriteCreated(w, cards)
}
