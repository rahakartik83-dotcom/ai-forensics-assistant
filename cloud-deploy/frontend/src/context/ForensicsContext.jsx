import React, { createContext, useContext, useState } from 'react';
import { DEFAULT_ANALYSIS_RESULT, RECENT_ANALYSES } from '../data/mockData';

const ForensicsContext = createContext();

export function ForensicsProvider({ children }) {
  const [currentResult, setCurrentResult] = useState(DEFAULT_ANALYSIS_RESULT);
  const [history, setHistory] = useState(RECENT_ANALYSES);
  const [user, setUser] = useState({
    name: 'Kartikey Raha',
    email: 'kartikey@example.com',
    role: 'Lead Forensic Investigator',
    organization: 'Digital Forensics Lab',
  });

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
      ...DEFAULT_ANALYSIS_RESULT,
      id: data?.id || `AFA-2026-000${Math.floor(100 + Math.random() * 900)}`,
      filename: fileName,
      fileType: data?.fileType || 'image',
      fileSize: fileSize,
      sha256: data?.sha256 || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      resolution: data?.resolution || '2048 x 2048 px',
      analysisDate: new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' }),
      confidence: typeof data?.confidence === 'number' ? data.confidence : (parseFloat(data?.confidence) || 85.0),
      assessment: data?.assessment || (isAuthentic ? 'Likely Authentic' : 'Likely AI Generated'),
      status: data?.status || (isAuthentic ? 'Authentic Capture' : 'High Confidence'),
      summary: data?.summary || DEFAULT_ANALYSIS_RESULT.summary,
      evidenceCards: Array.isArray(data?.evidenceCards) && data.evidenceCards.length > 0 ? data.evidenceCards : DEFAULT_ANALYSIS_RESULT.evidenceCards,
      timeline: Array.isArray(data?.timeline) && data.timeline.length > 0 ? data.timeline : DEFAULT_ANALYSIS_RESULT.timeline,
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
