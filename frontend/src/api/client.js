const BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.message || (data.errors ? data.errors.map(e => e.message).join(', ') : 'Network error');
    throw new Error(errorMsg);
  }

  return data;
}

export const api = {
  // Session Plan Generation
  generatePlan: (payload) =>
    request('/sessions/generate', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  // Session CRUD
  createSession: (payload) =>
    request('/sessions', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  fetchSessions: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/sessions${query ? `?${query}` : ''}`);
  },

  fetchSessionById: (id) => request(`/sessions/${id}`),

  updateSession: (id, payload) =>
    request(`/sessions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    }),

  deleteSession: (id) =>
    request(`/sessions/${id}`, {
      method: 'DELETE'
    }),

  // Real-time Logs & AI Interventions
  createLog: (sessionId, payload) =>
    request(`/sessions/${sessionId}/logs`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  requestIntervention: (sessionId, payload) =>
    request(`/sessions/${sessionId}/intervene`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  fetchRetrospective: (sessionId, payload = {}) =>
    request(`/sessions/${sessionId}/retrospective`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  // Analytics
  fetchAnalytics: () => request('/analytics'),

  // Templates
  fetchTemplates: () => request('/templates'),

  createTemplate: (payload) =>
    request('/templates', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  deleteTemplate: (id) =>
    request(`/templates/${id}`, {
      method: 'DELETE'
    })
};

export default api;
