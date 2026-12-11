import { Link } from 'react-router-dom';
import Card from '../components/common/Card';
import { useForensics } from '../context/ForensicsContext';

const aiVerdicts = new Set(['metadata claim', 'possible ai signal (unverified)']);
const searchTools = [
  ['Google Lens', 'https://lens.google.com/'],
  ['TinEye', 'https://tineye.com/'],
  ['Bing Visual Search', 'https://www.bing.com/visualsearch'],
];
const actionClass = 'inline-block rounded-lg border border-slate-700 px-4 py-2 text-sm text-white hover:border-blue-500';

function downloadReport(result, label, fields, evidence) {
  const report = [
    'AI Forensics Assistant',
    label,
    result.summary,
    '',
    ...fields.map(([name, value]) => name + ': ' + value),
    '',
    'Detector evidence',
    ...evidence.map(({ title, value, description }) => title + ': ' + value + '\n' + description),
  ].join('\n');
  const url = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = result.id + '-report.txt';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Results() {
  const { currentResult: result } = useForensics();

  if (!result?.previewUrl) {
    return (
      <Card className="mx-auto max-w-xl space-y-5 p-6 text-center">
        <h1 className="text-2xl font-bold text-white">Check an image</h1>
        <Link to="/analyze" className={actionClass}>Upload image</Link>
      </Card>
    );
  }

  let label = 'No strong AI signs found';
  if (aiVerdicts.has(result.verdict)) {
    label = 'Likely AI-generated';
  } else if (result.reason?.includes('at least 512 pixels')) {
    label = 'Image too small to check';
  }
  const fields = [
    ['File name', result.filename],
    ['Image size', result.resolution],
    ['File size', result.fileSize],
    ['Scan date', result.analysisDate],
    ['Report ID', result.id],
    ['File fingerprint (SHA-256)', result.sha256],
  ];
  const evidence = result.evidenceCards || [];

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-10">
      <Card className="grid items-center gap-6 p-6 sm:grid-cols-2">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-white">{label}</h1>
          <p className="text-sm text-gray-300">{result.summary}</p>
          <div className="flex flex-wrap gap-2">
            <Link to="/analyze" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Check another image</Link>
            <button className={actionClass} type="button" onClick={() => downloadReport(result, label, fields, evidence)}>Download report</button>
          </div>
        </div>
        <img src={result.previewUrl} alt="Uploaded image" className="mx-auto max-h-80 w-full rounded-lg object-contain" />
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="space-y-4 p-5">
          <h2 className="text-lg font-semibold text-white">File details</h2>
          <dl className="grid gap-3 text-sm">
            {fields.map(([name, value]) => (
              <div key={name}>
                <dt className="text-gray-400">{name}</dt>
                <dd className="break-all text-gray-100">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card className="space-y-4 p-5">
          <h2 className="text-lg font-semibold text-white">Detector evidence</h2>
          <div className="rounded-lg border border-slate-700 p-3">
            <h3 className="font-semibold text-white">AI label in file</h3>
            <p className="text-sm text-gray-300">{result.forced_by_metadata ? 'Found an AI claim. Its signature was not verified.' : 'No supported AI label was found.'}</p>
            {result.forced_by_metadata && result.reason && <p className="mt-1 text-xs text-gray-400">{result.reason}</p>}
          </div>
          {evidence.filter(item => item.id !== 'preview').map(item => (
            <div className="rounded-lg border border-slate-700 p-3" key={item.id}>
              <h3 className="font-semibold text-white">{item.title}</h3>
              <p className="text-sm text-gray-200">{item.value}</p>
              <p className="mt-1 text-xs text-gray-400">{item.description}</p>
            </div>
          ))}
          <p className="text-sm text-gray-400">Camera details and editing heatmap are unavailable in this preview.</p>
        </Card>
      </div>

      <Card className="space-y-3 p-5">
        <h2 className="text-lg font-semibold text-white">Trace this image</h2>
        <p className="text-sm text-gray-400">Open a search tool and upload the image there to look for earlier copies.</p>
        <div className="flex flex-wrap gap-2">
          {searchTools.map(([name, url]) => <a className={actionClass} key={name} href={url} target="_blank" rel="noreferrer">{name}</a>)}
          <a className={actionClass} href={result.previewUrl} download={result.filename}>Download original</a>
        </div>
      </Card>
    </div>
  );
}


