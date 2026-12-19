const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('ai_coach_token');
  const customKey = localStorage.getItem('ai_coach_gemini_key');

  const headers = {
    ...options.headers
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Inject custom API key if provided by user in settings
  if (customKey && options.body && !(options.body instanceof FormData)) {
    try {
      const parsed = JSON.parse(options.body);
      if (!parsed.customApiKey) {
        parsed.customApiKey = customKey;
        options.body = JSON.stringify(parsed);
      }
    } catch (e) {
      // not json, ignore
    }
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    const contentType = response.headers.get('content-type') || '';
    let data;
    if (contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      try {
        data = JSON.parse(text);
      } catch (e) {
        data = { message: text || `HTTP ${response.status} ${response.statusText}` };
      }
    }

    if (!response.ok) {
      throw new Error(data.message || `API request failed (${response.status})`);
    }

    return data;
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error("Unable to connect to backend server. Make sure the backend is running on port 5050.");
    }
    throw err;
  }
}

export const api = {
  // Health
  checkHealth: () => request('/health'),

  // Auth
  auth: {
    login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    demoLogin: () => request('/auth/demo-login', { method: 'POST' }),
    getProfile: () => request('/auth/profile'),
    updateProfile: (updates) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(updates) }),
    forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    resetPassword: (payload) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) })
  },

  // Interviews
  interviews: {
    setup: (config) => request('/interviews/setup', { method: 'POST', body: JSON.stringify(config) }),
    getById: (id) => request(`/interviews/${id}`),
    getNextQuestion: (id) => request(`/interviews/${id}/next-question`, { method: 'POST', body: JSON.stringify({}) }),
    submitAnswer: (id, payload) => request(`/interviews/${id}/answer`, { method: 'POST', body: JSON.stringify(payload) }),
    complete: (id) => request(`/interviews/${id}/complete`, { method: 'POST', body: JSON.stringify({}) }),
    list: () => request('/interviews')
  },


  // Coding
  coding: {
    getProblems: () => request('/coding/problems'),
    getProblemById: (id) => request(`/coding/problems/${id}`),
    execute: (payload) => request('/coding/execute', { method: 'POST', body: JSON.stringify(payload) }),
    evaluate: (payload) => request('/coding/evaluate', { method: 'POST', body: JSON.stringify(payload) })
  },

  // Progress & Dashboard
  progress: {
    getDashboard: () => request('/progress/dashboard'),
    getAnalytics: () => request('/progress/analytics'),
    getPlan: () => request('/progress/plan'),
    generatePlan: () => request('/progress/plan/generate', { method: 'POST', body: JSON.stringify({}) }),
    updateTask: (payload) => request('/progress/plan/task', { method: 'PUT', body: JSON.stringify(payload) })
  },

  // Question Bank & Practice
  questions: {
    getAll: (params = {}) => {
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
      );
      const query = new URLSearchParams(cleanParams).toString();
      return request(`/questions${query ? `?${query}` : ''}`);
    },
    getBookmarked: () => request('/questions/bookmarked'),
    toggleBookmark: (questionId) => request(`/questions/${questionId}/bookmark`, { method: 'POST' }),
    practiceAnswer: (payload) => request('/questions/practice-answer', { method: 'POST', body: JSON.stringify(payload) })
  }
};
