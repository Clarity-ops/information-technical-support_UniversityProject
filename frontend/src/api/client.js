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

export const classifyDocument = async (baseUrl, data) => {
  const options = {
    method: 'POST',
  };

  if (data instanceof FormData) {
    options.body = data;
  } else {
    options.headers = {
      'Content-Type': 'application/json',
    };
    options.body = JSON.stringify(data);
  }

  const endpoint = baseUrl.endsWith('/api/classify')
    ? baseUrl
    : `${baseUrl}/api/classify`;

  try {
    const response = await fetch(endpoint, options);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Помилка обробки на сервері');
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error.message === 'Failed to fetch'
        ? 'Сервер недоступний. Перевірте термінал бекенду.'
        : error.message,
    );
  }
};
