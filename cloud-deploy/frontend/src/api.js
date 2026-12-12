import { apiUrl, authHeaders } from './apiBase';

export async function analyzeImage(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(apiUrl('/api/analyze/image'), {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  });
  if (!response.ok) {
    let errorMsg = `Server error (HTTP ${response.status})`;
    try {
      const errData = await response.json();
      if (errData.detail) errorMsg = errData.detail;
      else if (errData.error) errorMsg = errData.error;
    } catch (_) {}
    throw new Error(errorMsg);
  }

  return await response.json();
}


