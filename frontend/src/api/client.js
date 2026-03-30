export const createApiClient = (baseUrl) => (endpoint) => async (payload) => {
  const response = await fetch(`${baseUrl}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `HTTP Error: ${response.status}`);
  }

  return data;
};
