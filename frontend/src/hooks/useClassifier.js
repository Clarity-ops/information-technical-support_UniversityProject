import { useState } from 'react';
import { classifyDocument } from '../api/client.js';

export const useClassifier = (baseUrl) => {
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const classify = async (data) => {
    setStatus('loading');
    setError(null);
    setResult(null);

    try {
      const response = await classifyDocument(baseUrl, data);
      setResult(response.category || response.result || response);
      setStatus('success');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  };

  return { status, result, error, classify };
};
