// API client for communicating with the server
const API_BASE_URL = '';

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      let details: any = null;
      
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorMessage;
        details = errorData.details;
      } catch {
        // If we can't parse the error response, use the default message
      }
      
      throw new ApiError(errorMessage, response.status, details);
    }

    // Handle 204 No Content responses
    if (response.status === 204) {
      return null as T;
    }

    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError('Network error: ' + (error as Error).message, 0);
  }
}

// Categories API
export const categoriesApi = {
  getAll: () => apiRequest('/api/categories'),
  create: (data: any) => apiRequest('/api/categories', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiRequest(`/api/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiRequest(`/api/categories/${id}`, {
    method: 'DELETE',
  }),
};

// Products API
export const productsApi = {
  getAll: (categoryId?: number) => {
    const params = categoryId ? `?categoryId=${categoryId}` : '';
    return apiRequest(`/api/products${params}`);
  },
  create: (data: any) => apiRequest('/api/products', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiRequest(`/api/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiRequest(`/api/products/${id}`, {
    method: 'DELETE',
  }),
};

// Bairros API
export const bairrosApi = {
  getAll: () => apiRequest('/api/bairros'),
  create: (data: any) => apiRequest('/api/bairros', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiRequest(`/api/bairros/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiRequest(`/api/bairros/${id}`, {
    method: 'DELETE',
  }),
};

// Pedidos API
export const pedidosApi = {
  getAll: () => apiRequest('/api/pedidos'),
  getById: (id: string) => apiRequest(`/api/pedidos/${id}`),
  getByCodigo: (codigo: string) => apiRequest(`/api/pedidos/codigo/${codigo}`),
  create: (data: any) => apiRequest('/api/pedidos', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: string, data: any) => apiRequest(`/api/pedidos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: string) => apiRequest(`/api/pedidos/${id}`, {
    method: 'DELETE',
  }),
};

// System Settings API
export const settingsApi = {
  getAll: () => apiRequest('/api/settings'),
  getByKey: (key: string) => apiRequest(`/api/settings/${key}`),
  create: (data: any) => apiRequest('/api/settings', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (key: string, value: string) => apiRequest(`/api/settings/${key}`, {
    method: 'PUT',
    body: JSON.stringify({ value }),
  }),
};

// Page Visits API (for analytics)
export const analyticsApi = {
  createVisit: (data: any) => apiRequest('/api/page-visits', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getVisits: (limit?: number) => {
    const params = limit ? `?limit=${limit}` : '';
    return apiRequest(`/api/page-visits${params}`);
  },
};

// Client Origins API
export const clientOriginsApi = {
  create: (data: any) => apiRequest('/api/client-origins', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

// Ice Flavors API
export const iceFlavorsApi = {
  getAll: () => apiRequest('/api/ice-flavors'),
  create: (data: any) => apiRequest('/api/ice-flavors', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiRequest(`/api/ice-flavors/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiRequest(`/api/ice-flavors/${id}`, {
    method: 'DELETE',
  }),
};

// Alcohol Options API
export const alcoholOptionsApi = {
  getAll: () => apiRequest('/api/alcohol-options'),
  create: (data: any) => apiRequest('/api/alcohol-options', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiRequest(`/api/alcohol-options/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiRequest(`/api/alcohol-options/${id}`, {
    method: 'DELETE',
  }),
};

export { ApiError, apiRequest };