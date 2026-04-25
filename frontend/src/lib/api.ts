import { cookies } from 'next/headers';

const API_BASE_URL = process.env.INTERNAL_API_URL || 'http://backend:8000';

export async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  // Obtain the token from cookies (only works in Server Components/Actions)
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token')?.value;

  if (!token) {
    throw new Error('No auth token found');
  }

  // Merge headers, adding the Authorization Bearer token
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    cache: options.cache || 'no-store',
  });

  if (!response.ok) {
    // Depending on the API, it might return a JSON with a 'detail' field for errors
    let errorMessage = `API Error: ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.detail || errorMessage;
    } catch (e) {
      // Not JSON
    }
    
    if (response.status === 401 || response.status === 403) {
      console.error('Authentication Error:', errorMessage);
      // Let the caller handle it (e.g., redirect to login)
    }
    
    throw new Error(errorMessage);
  }

  return response.json();
}
