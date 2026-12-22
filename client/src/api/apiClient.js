/**
 * Sends a request to the backend API and parses JSON responses consistently.
 * Throws a readable Error when the server responds with a non-2xx status code.
 */
export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(endpoint, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.error || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}
