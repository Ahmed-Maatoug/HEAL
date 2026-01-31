package events

import (
	"context"
	"log"
	"sync"
)

// InMemoryEmitter is a simple in-memory event emitter for pub/sub
type InMemoryEmitter struct {
	handlers    map[EventType][]EventHandler
	allHandlers []EventHandler
	mu          sync.RWMutex
}

// NewInMemoryEmitter creates a new in-memory event emitter
func NewInMemoryEmitter() *InMemoryEmitter {
	return &InMemoryEmitter{
		handlers:    make(map[EventType][]EventHandler),
		allHandlers: make([]EventHandler, 0),
	}
}

// Subscribe registers a handler for a specific event type
func (e *InMemoryEmitter) Subscribe(eventType EventType, handler EventHandler) {
	e.mu.Lock()
	defer e.mu.Unlock()
	e.handlers[eventType] = append(e.handlers[eventType], handler)
}

// SubscribeAll registers a handler for all event types
func (e *InMemoryEmitter) SubscribeAll(handler EventHandler) {
	e.mu.Lock()
	defer e.mu.Unlock()
	e.allHandlers = append(e.allHandlers, handler)
}

// Emit publishes an event to all registered handlers asynchronously
// Handlers are called in goroutines to not block the caller
func (e *InMemoryEmitter) Emit(ctx context.Context, event Event) error {
	e.mu.RLock()
	handlers := make([]EventHandler, 0, len(e.handlers[event.Type])+len(e.allHandlers))
	handlers = append(handlers, e.handlers[event.Type]...)
	handlers = append(handlers, e.allHandlers...)
	e.mu.RUnlock()

	if len(handlers) == 0 {
		return nil
	}

	// Use a background context for async handlers to prevent cancellation
	// when the HTTP request completes. The original context may be canceled
	// after the response is sent, which would cause database operations to fail.
	bgCtx := context.Background()

	// Process handlers asynchronously to not block the caller
	for _, handler := range handlers {
		go func(h EventHandler) {
			if err := h.HandleEvent(bgCtx, event); err != nil {
				log.Printf("[EventEmitter] Error handling event %s for user %d: %v",
					event.Type, event.UserID, err)
			}
		}(handler)
	}

	return nil
}

// EmitSync publishes an event and waits for all handlers to complete
// Use this when you need to ensure handlers have processed before continuing
func (e *InMemoryEmitter) EmitSync(ctx context.Context, event Event) error {
	e.mu.RLock()
	handlers := make([]EventHandler, 0, len(e.handlers[event.Type])+len(e.allHandlers))
	handlers = append(handlers, e.handlers[event.Type]...)
	handlers = append(handlers, e.allHandlers...)
	e.mu.RUnlock()

	if len(handlers) == 0 {
		return nil
	}

	var wg sync.WaitGroup
	wg.Add(len(handlers))

	for _, handler := range handlers {
		go func(h EventHandler) {
			defer wg.Done()
			if err := h.HandleEvent(ctx, event); err != nil {
				log.Printf("[EventEmitter] Error handling event %s for user %d: %v",
					event.Type, event.UserID, err)
			}
		}(handler)
	}

	wg.Wait()
	return nil
}

// HandlerCount returns the number of handlers registered for an event type
func (e *InMemoryEmitter) HandlerCount(eventType EventType) int {
	e.mu.RLock()
	defer e.mu.RUnlock()
	return len(e.handlers[eventType]) + len(e.allHandlers)
}
