import { useLocation } from 'react-router-dom';
import { apiUrl, authHeaders } from '../apiBase';
import { useState } from 'react';
import Card from '../components/common/Card';

const base = apiUrl('/api/analyze/text');
const maxLength = 12000;

async function submit(url, options) {
  const response = await fetch(url, {
    method: 'POST',
    ...options,
    headers: { ...authHeaders(), ...(options?.headers || {}) },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(typeof data.detail === 'string' ? data.detail : 'The text could not be checked.');
  return data;
}

export default function TextAnalyze() {
  const { state } = useLocation();
  const [mode, setMode] = useState(() => state?.textImage ? 'image' : 'paste');
  const [detector, setDetector] = useState('general');
  const [pastedText, setPastedText] = useState(() => state?.pastedText ?? '');
  const [extractedText, setExtractedText] = useState(null);
  const [image, setImage] = useState(() => state?.textImage ?? null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const fromImage = mode === 'image';
  const text = fromImage ? (extractedText ?? '') : pastedText;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  async function run(action, work) {
    setBusy(action);
    setError('');
    setResult(null);
    try {
      await work();
    } catch (failure) {
      setError(failure instanceof TypeError ? 'The local text checker could not be reached.' : failure.message);
    } finally {
      setBusy('');
    }
  }

  function extract() {
    run('extract', async () => {
      setExtractedText(null);
      const body = new FormData();
      body.append('file', image);
      const data = await submit(base + '/extract', { body });
      setExtractedText(data.text);
    });
  }

  function analyze(event) {
    event.preventDefault();
    run('analyze', async () => {
      setResult(await submit(base, {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, detector }),
      }));
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Card className="space-y-4 p-6">
        <h1 className="text-2xl font-bold text-white">Check text</h1>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Text source">
          {[['image', 'Text from an image'], ['paste', 'Paste text']].map(([key, label]) => (
            <button key={key} type="button" disabled={Boolean(busy)} aria-pressed={mode === key}
              className={'rounded-lg px-4 py-2 text-sm font-semibold ' + (mode === key ? 'bg-blue-600 text-white' : 'border border-slate-700 text-gray-300')}
              onClick={() => { setMode(key); setResult(null); setError(''); }}>
              {label}
            </button>
          ))}
        </div>
        <label className="block text-sm text-gray-300">
          Text detector
          <select value={detector} disabled={Boolean(busy)} onChange={(event) => { setDetector(event.target.value); setResult(null); }}
            className="ml-3 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
            <option value="general">General writing</option>
            <option value="raid">General writing (previous trained model)</option>
            <option value="qa">Question-and-answer text (experimental)</option>
          </select>
        </label>
        {fromImage && (
          <div className="space-y-3 rounded-lg border border-slate-700 p-4">
            <label className="block text-sm font-semibold text-white" htmlFor="text-image">Upload an image with English text</label>
            <p className="text-sm text-gray-400">JPG, PNG, or WebP up to 10 MB.</p>
            <input id="text-image" type="file" accept=".jpg,.jpeg,.png,.webp" disabled={Boolean(busy)}
              className="block max-w-full text-sm text-gray-300"
              onChange={(event) => { setImage(event.target.files[0] || null); setExtractedText(null); setResult(null); setError(''); }} />
            <button type="button" onClick={extract} disabled={!image || Boolean(busy)}
              className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {busy === 'extract' ? 'Reading image…' : 'Extract text'}
            </button>
          </div>
        )}
        {(!fromImage || extractedText !== null) && (
          <form onSubmit={analyze} className="space-y-3">
            <label className="block text-sm font-semibold text-white" htmlFor="scan-text">{fromImage ? 'Extracted text' : 'Paste your text here'}</label>
            <p className="text-sm text-gray-400">{fromImage ? 'Review the extracted text and fix any mistakes before checking.' : 'Paste English text to check it for signs of AI writing.'} The check needs at least 50 words.</p>
            <textarea id="scan-text" rows={10} maxLength={maxLength} disabled={Boolean(busy)} value={text}
              onChange={(event) => { (fromImage ? setExtractedText : setPastedText)(event.target.value); setResult(null); setError(''); }}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white focus:border-blue-400 focus:outline-none" />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-gray-400">{words} words · {text.length.toLocaleString()}/12,000 characters</span>
              <button type="submit" disabled={Boolean(busy) || words < 50 || text.length > maxLength} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                {busy === 'analyze' ? 'Checking text…' : 'Check text'}
              </button>
            </div>
          </form>
        )}
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      </Card>
      {result && (
        <Card className="space-y-2 p-6" aria-live="polite">
          <h2 className="text-xl font-semibold text-white">{result.verdict}</h2>
          <p className="text-sm text-gray-300">Model score {(result.score * 100).toFixed(1)}% · {result.words} words checked</p>
          <p className="text-sm text-gray-400">The score describes writing patterns. It cannot establish who wrote the text.</p>
        </Card>
      )}
    </div>
  );
}






