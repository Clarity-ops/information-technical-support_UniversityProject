export const createApiClient = (baseUrl) => (endpoint) => async (payload) =>
  (
    await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  ).json();
