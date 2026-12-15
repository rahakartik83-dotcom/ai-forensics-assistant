import { useLocation } from 'react-router-dom';
import { apiUrl, authHeaders } from '../apiBase';
import { useEffect, useRef, useState } from 'react';
import Card from '../components/common/Card';

const supported = /\.(mp4|mov|webm)$/i;
const maxBytes = 100 * 1024 * 1024;

function displayRate(ratio) {
  const [numerator, denominator] = (ratio || '').split('/').map(Number);
  return numerator && denominator ? (numerator / denominator).toFixed(2) + ' fps' : 'Unavailable';
}

export default function VideoAnalyze() {
  const { state } = useLocation();
  const [file, setFile] = useState(() => state?.videoFile ?? null);
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const player = useRef(null);

  useEffect(() => {
    if (!file) {
      setUrl('');
      return;
    }
    const preview = URL.createObjectURL(file);
    setUrl(preview);
    return () => URL.revokeObjectURL(preview);
  }, [file]);

  function selectFile(event) {
    const selected = event.target.files[0] || null;
    setResult(null);
    setError('');
    if (selected && (!supported.test(selected.name) || selected.size > maxBytes)) {
      setFile(null);
      event.target.value = '';
      setError('Choose an MP4, MOV, or WebM file up to 100 MB.');
      return;
    }
    setFile(selected);
  }

  async function analyze(event) {
    event.preventDefault();
    if (!file || busy) return;
    setBusy(true);
    setError('');
    setResult(null);
    const body = new FormData();
    body.append('file', file);
    try {
      const response = await fetch(apiUrl('/api/analyze/video'), {
        method: 'POST',
        headers: authHeaders(),
        body,
      });
      const scan = await response.json();
      if (!response.ok) throw new Error(typeof scan.detail === 'string' ? scan.detail : 'The video could not be checked.');
      setResult(scan);
    } catch (failure) {
      setError(failure instanceof TypeError ? 'The local video checker could not be reached.' : failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-10">
      <Card className="space-y-4 p-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Video Forensics</h1>
          <p className="mt-1 text-sm text-gray-300">Check five frames from across a video for signs of AI generation.</p>
        </div>
        <form className="space-y-3" onSubmit={analyze}>
          <label className="block text-sm font-semibold text-white" htmlFor="video-upload">Choose a video</label>
          <p className="text-sm text-gray-400">MP4, MOV, or WebM, up to 100 MB and two minutes.</p>
          <input id="video-upload" type="file" accept=".mp4,.mov,.webm" onChange={selectFile} disabled={busy} className="block max-w-full text-sm text-gray-300" />
          <button type="submit" disabled={!file || busy} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {busy ? 'Checking video…' : 'Check video'}
          </button>
        </form>
        {url && <video key={url} src={url} ref={player} controls preload="metadata" className="max-h-96 w-full rounded-lg bg-black" />}
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      </Card>
      {result && (
        <>
          <Card className="space-y-4 p-6">
            <h2 className="text-xl font-bold text-white">{result.verdict}</h2>
            <p className="text-sm text-gray-300">{result.flagged} of {result.checked} checked frames showed possible AI signs.</p>
            <p className="text-sm text-gray-400">The scan covers sampled frames. It cannot verify the entire clip, audio, or edits between frames.</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {result.frames.map((frame) => (
                <div key={frame.time} className="overflow-hidden rounded-lg border border-slate-700">
                  {frame.thumbnail && <img src={frame.thumbnail} alt={'Sampled frame near ' + frame.time + ' seconds'} className="aspect-video w-full bg-black object-contain" />}
                  <div className="space-y-1 p-3">
                    <button type="button" className="text-sm font-semibold text-blue-300 hover:underline"
                      onClick={() => { if (player.current?.readyState) player.current.currentTime = frame.time; }}>
                      {frame.time.toFixed(2)} s
                    </button>
                    <p className="text-sm text-gray-200">{frame.status}</p>
                    {frame.confirmation_score != null && <p className="text-xs text-gray-400">Visual check score {(frame.confirmation_score * 100).toFixed(1)}%</p>}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-2 p-6">
            <h2 className="text-lg font-semibold text-white">Trained video check</h2>
            {result.trained ? (
              <>
                <p className="text-sm font-semibold text-gray-200">
                  {result.trained.flagged ? 'Possible AI signs detected' : 'No strong AI signs detected by this check'}
                </p>
                <p className="text-sm text-gray-400">Method used · {result.trained.name}</p>
              </>
            ) : <p className="text-sm text-gray-400">This check could not score the video.</p>}
            <p className="text-sm text-gray-400">
              On 170 fresh test clips, this check scored 90.0%. It caught only one of six extra Seedance 2.5 clips.
            </p>
          </Card>
          {result.motion && (
            <Card className="space-y-2 p-6">
              <h2 className="text-lg font-semibold text-white">Motion and texture check (experimental)</h2>
              <p className="text-sm font-semibold text-gray-200">
                {result.motion.flagged ? 'Possible AI signs detected' : 'No strong AI signs detected by this check'}
              </p>
              <p className="text-sm text-gray-400">
                Model score {(result.motion.score * 100).toFixed(1)}%. This is a separate check on short segments and can flag real clips by mistake.
              </p>
            </Card>
          )}
          <Card className="space-y-3 p-6">
            <h2 className="text-lg font-semibold text-white">Video details</h2>
            <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              {[
                ['File name', result.filename], ['Duration', result.duration.toFixed(2) + ' s'],
                ['Resolution', result.resolution], ['Frame rate', displayRate(result.frame_rate)],
                ['Video codec', result.codec || 'Unavailable'], ['Audio track', result.audio ? 'Present' : 'None'],
                ['File size', (result.bytes / 1048576).toFixed(2) + ' MB'],
              ].map(([label, value]) => (
                <div key={label}><dt className="text-gray-400">{label}</dt><dd className="break-words text-gray-100">{value}</dd></div>
              ))}
              <div className="col-span-full"><dt className="text-gray-400">File fingerprint (SHA-256)</dt><dd className="break-all font-mono text-gray-100">{result.sha256}</dd></div>
            </dl>
          </Card>
        </>
      )}
    </div>
  );
}



