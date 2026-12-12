import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiUrl } from '../apiBase';

const ForensicsContext = createContext();
const AUTH_STORAGE_KEY = 'afa_auth_session';

function readStoredHistory(email) {
  if (!email) return [];
  try {
    const raw = localStorage.getItem(`afa_history_${email}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredAuth() {
  for (const store of [localStorage, sessionStorage]) {
    try {
      const raw = store.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.token && parsed?.user) return parsed;
      }
    } catch {}
  }
  return { token: null, user: null };
}

function saveStoredAuth(session, rememberMe) {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  if (!session?.token || !session?.user) return;
  const target = rememberMe ? localStorage : sessionStorage;
  target.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function ForensicsProvider({ children }) {
  const initialAuth = readStoredAuth();
  const [currentResult, setCurrentResult] = useState(null);
  const [token, setToken] = useState(initialAuth.token);
  const [user, setUser] = useState(initialAuth.user);
  const [history, setHistory] = useState(() => readStoredHistory(initialAuth.user?.email));

  useEffect(() => {
    setHistory(readStoredHistory(user?.email));
  }, [user?.email]);

  useEffect(() => {
    if (!user?.email) return;
    try {
      localStorage.setItem(`afa_history_${user.email}`, JSON.stringify(history));
    } catch {}
  }, [history, user?.email]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetch(apiUrl('/api/auth/me'), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          saveStoredAuth(null, true);
          setToken(null);
          setUser(null);
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (data?.user) setUser(data.user);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  const login = async (email, password, rememberMe = true) => {
    const res = await fetch(apiUrl('/api/auth/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || 'Invalid email or password.');
    }
    saveStoredAuth({ token: data.token, user: data.user }, rememberMe);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const res = await fetch(apiUrl('/api/auth/register'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || 'Could not create account.');
    }
    saveStoredAuth({ token: data.token, user: data.user }, true);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    saveStoredAuth(null, true);
    setToken(null);
    setUser(null);
    setCurrentResult(null);
    setHistory([]);
  };

  const applyRealAnalysisResult = (data, file, previewUrl = null) => {
    let generatedPreview = previewUrl;
    if (!generatedPreview && typeof File !== 'undefined' && file instanceof File && file.type?.startsWith('image/')) {
      try {
        generatedPreview = URL.createObjectURL(file);
      } catch (_e) {
        generatedPreview = null;
      }
    }

    const lowerAssess = (data?.assessment || '').toLowerCase();
    const isNotAuth = lowerAssess.includes('not authentic') || lowerAssess.includes('unauthentic') || lowerAssess.includes('ai') || lowerAssess.includes('synthetic') || lowerAssess.includes('fake');
    const isAuthentic = !isNotAuth && (lowerAssess.includes('authentic') || lowerAssess.includes('human') || lowerAssess.includes('natural'));
    const isManipulated = lowerAssess.includes('manipulated');
    const statusType = isAuthentic ? 'success' : (isManipulated ? 'warning' : 'danger');

    const fileName = file?.name || data?.filename || 'analyzed_artifact.jpg';
    const fileSize = file?.size ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : '1.24 MB';

    const newResult = {
      id: data?.id || `AFA-2026-000${Math.floor(100 + Math.random() * 900)}`,
      filename: fileName,
      fileType: data?.fileType || 'image',
      fileSize: fileSize,
      sha256: data?.sha256 || 'Unavailable',
      resolution: data?.resolution || 'N/A',
      analysisDate: new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' }),
      confidence: typeof data?.confidence === 'number' ? data.confidence : (parseFloat(data?.confidence) || 85.0),
      assessment: data?.assessment || (isAuthentic ? 'Likely Authentic' : 'Likely AI Generated'),
      status: data?.status || (isAuthentic ? 'Authentic Capture' : 'High Confidence'),
      summary: data?.summary || '',
      evidenceCards: Array.isArray(data?.evidenceCards) ? data.evidenceCards : [],
      timeline: Array.isArray(data?.timeline) ? data.timeline : [],
      previewUrl: generatedPreview,
      heatmapUrl: data?.heatmap_url || data?.heatmapUrl || null,
      aiScore: data?.aiScore !== undefined ? data.aiScore : data?.ai_probability,
      ai_probability: data?.ai_probability !== undefined ? data.ai_probability : data?.aiScore,
      verdict: data?.verdict || (isAuthentic ? 'no strong AI indicators found' : (isNotAuth ? 'strong AI indicators' : 'inconclusive')),
      signals: Array.isArray(data?.signals) ? data.signals : [],
      reason: data?.reason || null,
      disclaimer: data?.disclaimer || null,
      baseline_stats: data?.baseline_stats || null,
      forced_by_metadata: Boolean(data?.forced_by_metadata),
    };

    setCurrentResult(newResult);

    const newHistoryItem = {
      id: newResult.id,
      file: fileName,
      type: 'Image Forensics',
      fileType: 'image',
      result: newResult.assessment,
      statusType: statusType,
      confidence: `${newResult.confidence}%`,
      date: 'Just now',
      size: fileSize,
    };

    setHistory((prev) => [newHistoryItem, ...prev]);
    return newResult;
  };

  return (
    <ForensicsContext.Provider
      value={{
        currentResult,
        setCurrentResult,
        history,
        setHistory,
        user,
        setUser,
        token,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        applyRealAnalysisResult,
      }}
    >
      {children}
    </ForensicsContext.Provider>
  );
}

export function useForensics() {
  const context = useContext(ForensicsContext);
  if (!context) {
    throw new Error('useForensics must be used within a ForensicsProvider');
  }
  return context;
}
