package main

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestServeHTTP_UnauthorizedOnRegisteredRoute(t *testing.T) {
	plugin := Plugin{}
	plugin.router = plugin.initRouter()

	// Register a trivial route so middleware can run.
	plugin.router.HandleFunc("/api/v1/test", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	}).Methods(http.MethodGet)

	w := httptest.NewRecorder()
	r := httptest.NewRequest(http.MethodGet, "/api/v1/test", nil)
	// No Mattermost-User-ID header — middleware must reject with 401.

	plugin.ServeHTTP(nil, w, r)

	assert.Equal(t, http.StatusUnauthorized, w.Code)
}
