import { useState, useCallback } from 'react';
import { createApiClient } from '../api/client.js';

export const useClassifier = (baseUrl) => {
  const [state, setState] = useState({
    status: 'idle',
    result: null,
    error: null,
  });

  const classify = useCallback(
    async (text) => {
      setState((prev) => ({ ...prev, status: 'loading', error: null }));
      try {
        const apiCall = createApiClient(baseUrl)('/api/classify');
        const data = await apiCall({ text });
        setState({ status: 'success', result: data.category, error: null });
      } catch (error) {
        setState({ status: 'error', result: null, error: error.message });
      }
    },
    [baseUrl],
  );

  const reset = useCallback(
    () => setState({ status: 'idle', result: null, error: null }),
    [],
  );

  return { ...state, classify, reset };
};
