export async function analyzeImage(file) {
  const formData = new FormData();
  formData.append('file', file);

  let response;
  try {
    response = await fetch('/api/analyze/image', {
      method: 'POST',
      body: formData,
    });
  } catch (proxyError) {
    // Fallback to direct backend port if Vite proxy is bypassed
    response = await fetch('http://localhost:5000/api/analyze/image', {
      method: 'POST',
      body: formData,
    });
  }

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

