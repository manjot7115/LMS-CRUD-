const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const TOKEN_KEY = 'lms_token';

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(endpoint, options = {}) {
  const { method = 'GET', body, headers = {}, skipAuthRedirect = false } = options;
  const token = getStoredToken();

  const requestHeaders = { ...headers };
  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the server. Please ensure the backend is running on port 3000.',
      0
    );
  }

  const contentType = response.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => '');
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuthRedirect) {
      setStoredToken(null);
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }
    const message = data?.message || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

/**
 * Workaround for a known backend bug in POST /students and POST /faculty/register
 * where the document is saved to MongoDB before an undefined `Model` reference
 * triggers a 500 Internal server error.
 */
async function postWithPersistenceCheck(endpoint, payload, fetchList, matchPredicate) {
  try {
    return await request(endpoint, { method: 'POST', body: payload });
  } catch (error) {
    if (error.status === 500) {
      const list = await fetchList().catch(() => []);
      const created = Array.isArray(list) ? list.find(matchPredicate) : null;
      if (created) {
        return {
          message: 'Record saved in database (backend returned 500 on response formatting).',
          recoveredFrom500: true,
          record: created,
        };
      }
    }
    throw error;
  }
}

export const authApi = {
  login: (credentials) =>
    request('/auth/login', {
      method: 'POST',
      body: credentials,
      skipAuthRedirect: true,
    }),
  me: () => request('/auth/me'),
};

export const courseApi = {
  getAll: () => request('/courses'),
  getById: (id) => request(`/courses/${id}`),
  create: (payload) => request('/courses', { method: 'POST', body: payload }),
  update: (id, payload) => request(`/courses/${id}`, { method: 'PATCH', body: payload }),
  remove: (id) => request(`/courses/${id}`, { method: 'DELETE' }),
};

export const studentApi = {
  getAll: () => request('/students'),
  getById: (id) => request(`/students/${id}`),
  create: (payload) =>
    postWithPersistenceCheck(
      '/students',
      payload,
      () => request('/students'),
      (s) => s.studentId?.toUpperCase() === payload.studentId?.trim().toUpperCase()
    ),
  update: (id, payload) => request(`/students/${id}`, { method: 'PATCH', body: payload }),
  remove: (id) => request(`/students/${id}`, { method: 'DELETE' }),
};

export const facultyApi = {
  getAll: () => request('/faculty'),
  getById: (id) => request(`/faculty/${id}`),
  register: (payload) =>
    postWithPersistenceCheck(
      '/faculty/register',
      payload,
      () => request('/faculty'),
      (f) => f.employeeId?.toUpperCase() === payload.employeeId?.trim().toUpperCase()
    ),
  updateMe: (payload) => request('/faculty/me', { method: 'PATCH', body: payload }),
};
